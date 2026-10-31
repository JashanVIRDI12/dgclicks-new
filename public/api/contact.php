<?php
/* ————————————————————————————————————————————————————————————————
   Enquiries — the contact page's work order and every service-page
   form. Server side.

   The site is a static export on Apache/cPanel; this file is copied
   into the export as /api/contact.php. It checks the enquiry, keeps a
   private copy outside public_html, emails it to the team and answers
   with a reference. The page only moves on to /thank-you/ once this
   says the email went out, so a thank-you page view is a real lead.

   Settings are optional and live in the same private file as the
   assistant's key, one level ABOVE public_html (dgclicks-chat-config.php):
     'contact_to'   => 'info@digiclicks.ca',        // or an array
     'contact_from' => 'no-reply@digiclicks.ca',
     'smtp'         => ['host' => 'mail.digiclicks.ca', 'port' => 465,
                        'secure' => 'ssl', 'user' => '…', 'pass' => '…'],
     'contact_log'  => false,                       // turn the private copy off
   Without 'smtp' it uses PHP's mail(), which cPanel hands to the
   server's own mail service. See docs/contact-setup.md.
   ———————————————————————————————————————————————————————————————— */
declare(strict_types=1);

// Problems go to the server's error log, never into the JSON answer.
ini_set('display_errors', '0');

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex');

date_default_timezone_set('America/Toronto');

function respond(int $status, array $body): void {
    http_response_code($status);
    echo json_encode($body, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

function str($value): string {
    return is_string($value) ? $value : '';
}

function clip(string $text, int $max): string {
    $text = trim($text);
    if (function_exists('mb_substr')) return mb_substr($text, 0, $max, 'UTF-8');
    return substr($text, 0, $max);
}

/** One line of text: no control characters, so nothing can break a header. */
function one_line(string $text, int $max): string {
    return clip((string) preg_replace('/[\x00-\x1F\x7F]+/u', ' ', $text), $max);
}

/** Paragraphs keep their line breaks; other control characters go. */
function multi_line(string $text, int $max): string {
    $text = str_replace(["\r\n", "\r"], "\n", $text);
    $text = (string) preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]+/u', '', $text);
    $text = (string) preg_replace("/\n{3,}/", "\n\n", $text);
    return clip($text, $max);
}

function h(string $text): string {
    return htmlspecialchars($text, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

/** RFC 2047 for anything that isn't plain ASCII (names, subjects). */
function mime_header(string $text): string {
    if (!preg_match('/[^\x20-\x7E]/', $text)) return $text;
    return '=?UTF-8?B?' . base64_encode($text) . '?=';
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Allow: POST');
    respond(405, ['ok' => false, 'error' => 'Method not allowed']);
}

/* ——— Same-origin only ——— */
$host = strtolower((string) ($_SERVER['HTTP_HOST'] ?? ''));
$origin = (string) ($_SERVER['HTTP_ORIGIN'] ?? '');
$originHost = strtolower((string) parse_url($origin, PHP_URL_HOST));
$requestHost = preg_replace('/:\d+$/', '', $host);
$local = ['localhost', '127.0.0.1'];
$localProxy = in_array($requestHost, $local, true) && in_array($originHost, $local, true);
if ($origin !== '' && $originHost !== $requestHost && !$localProxy) {
    respond(403, ['ok' => false, 'error' => 'Invalid origin']);
}
if (stripos((string) ($_SERVER['CONTENT_TYPE'] ?? ''), 'application/json') !== 0) {
    respond(415, ['ok' => false, 'error' => 'Unsupported request']);
}
if ((int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > 40000) {
    respond(413, ['ok' => false, 'error' => 'That brief is too long to send here — please email it to info@digiclicks.ca.']);
}

/* ——— Settings ——— */
$settings = [];
$privateConfig = dirname((string) ($_SERVER['DOCUMENT_ROOT'] ?? __DIR__)) . '/dgclicks-chat-config.php';
if (is_readable($privateConfig)) {
    $loaded = require $privateConfig;
    if (is_array($loaded)) $settings = $loaded;
}

/* ——— Per-IP rate limit: 5 in ten minutes, 20 a day ——— */
$now = time();
$limitFile = sys_get_temp_dir() . '/dgclicks-contact-' . hash('sha256', (string) ($_SERVER['REMOTE_ADDR'] ?? 'unknown')) . '.json';
$handle = fopen($limitFile, 'c+');
if ($handle === false || !flock($handle, LOCK_EX)) {
    respond(503, ['ok' => false, 'error' => 'We couldn’t take that just now.']);
}
$stored = json_decode((string) stream_get_contents($handle), true);
$sends = array_values(array_filter(is_array($stored) ? $stored : [], static fn($t) => is_int($t) && $t > $now - 86400));
$recent = array_filter($sends, static fn($t) => $t > $now - 600);
if (count($sends) >= 20 || count($recent) >= 5) {
    flock($handle, LOCK_UN);
    fclose($handle);
    respond(429, ['ok' => false, 'error' => 'That’s a lot of messages at once — please email us instead, or try again in a few minutes.']);
}
$sends[] = $now;
rewind($handle);
ftruncate($handle, 0);
fwrite($handle, json_encode($sends));
fflush($handle);
flock($handle, LOCK_UN);
fclose($handle);

/* ——— The enquiry ——— */
$input = json_decode((string) file_get_contents('php://input'), true);
if (!is_array($input)) respond(400, ['ok' => false, 'error' => 'Invalid request']);

$name = one_line(str($input['name'] ?? null), 100);
$email = one_line(str($input['email'] ?? null), 160);
$company = one_line(str($input['company'] ?? null), 160);
$phone = one_line(str($input['phone'] ?? null), 40);
$service = one_line(str($input['service'] ?? null), 80);
$message = multi_line(str($input['message'] ?? null), 5000);
$form = str($input['form'] ?? null);
$form = preg_match('#^[a-z0-9:/._-]{1,80}$#i', $form) ? $form : 'contact';
$topic = one_line(str($input['topic'] ?? null), 60);
$page = one_line(str($input['page'] ?? null), 120);
if (!preg_match('#^/[a-z0-9/_-]*$#i', $page)) $page = '/';

$extras = [];
if (is_array($input['extras'] ?? null)) {
    foreach (array_slice($input['extras'], 0, 8) as $extra) {
        if (!is_array($extra)) continue;
        $label = one_line(str($extra['label'] ?? null), 60);
        $value = one_line(str($extra['value'] ?? null), 500);
        if ($label !== '' && $value !== '') $extras[] = [$label, $value];
    }
}

// Where the visitor first arrived, for the team's own attribution.
$source = is_array($input['source'] ?? null) ? $input['source'] : [];
$landing = one_line(str($source['landing'] ?? null), 300);
if ($landing !== '' && $landing[0] !== '/') $landing = '';
$referrer = one_line(str($source['referrer'] ?? null), 300);
if ($referrer !== '' && !preg_match('#^https?://#i', $referrer)) $referrer = '';

if ($name === '') respond(422, ['ok' => false, 'error' => 'Please add your name.']);
if ($email === '' || filter_var($email, FILTER_VALIDATE_EMAIL) === false) {
    respond(422, ['ok' => false, 'error' => 'That email address doesn’t look right.']);
}

$reference = 'WO-' . date('ymd') . '-' . strtoupper(bin2hex(random_bytes(2)));
$received = date('c');

/* ——— Bots: a filled honeypot, an instant submit or a wall of links.
   They get the same answer as a person, and nothing is sent. ——— */
$elapsed = is_numeric($input['elapsed'] ?? null) ? (int) $input['elapsed'] : 0;
$links = preg_match_all('#https?://#i', $message);
if (str($input['hp'] ?? null) !== '' || $elapsed < 2500 || $links > 5) {
    respond(200, ['ok' => true, 'reference' => $reference, 'received' => $received]);
}

/* ——— A private copy first, so a lost email never means a lost lead.
   Outside public_html; the folder refuses web access and each file
   opens with an exit, in case a host serves it anyway. ——— */
$logSetting = $settings['contact_log'] ?? true;
if ($logSetting !== false) {
    $logDir = is_string($logSetting) && $logSetting !== ''
        ? $logSetting
        : dirname((string) ($_SERVER['DOCUMENT_ROOT'] ?? __DIR__)) . '/dgclicks-leads';
    if (!is_dir($logDir)) @mkdir($logDir, 0700, true);
    if (is_dir($logDir) && is_writable($logDir)) {
        $guard = $logDir . '/.htaccess';
        if (!is_file($guard)) @file_put_contents($guard, "Require all denied\nDeny from all\n");
        $logFile = $logDir . '/leads-' . date('Y-m') . '.php';
        $fresh = !is_file($logFile);
        $record = json_encode([
            'reference' => $reference, 'received' => $received, 'form' => $form, 'page' => $page,
            'name' => $name, 'email' => $email, 'phone' => $phone, 'company' => $company,
            'service' => $service, 'message' => $message, 'extras' => $extras,
            'landing' => $landing, 'referrer' => $referrer,
        ], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
        @file_put_contents($logFile, ($fresh ? "<?php exit; ?>\n" : '') . $record . "\n", FILE_APPEND | LOCK_EX);
        if ($fresh) @chmod($logFile, 0600);
    }
}

/* ——— The email ——— */
$to = $settings['contact_to'] ?? 'info@digiclicks.ca';
$to = array_values(array_filter(is_array($to) ? $to : [$to], static fn($a) => is_string($a) && filter_var($a, FILTER_VALIDATE_EMAIL)));
if (!$to) $to = ['info@digiclicks.ca'];
$from = (string) ($settings['contact_from'] ?? 'no-reply@digiclicks.ca');
if (!filter_var($from, FILTER_VALIDATE_EMAIL)) $from = 'no-reply@digiclicks.ca';
$fromDomain = substr((string) strrchr($from, '@'), 1);

$first = preg_split('/\s+/', $name)[0] ?? $name;
$when = date('D j M Y, g:i a T');
$subject = ($topic !== '' ? $topic : 'New work order') . ' from ' . $name . ($service !== '' ? ' · ' . $service : '') . ' [' . $reference . ']';
$headline = $service !== ''
    ? "{$first} wants to talk about {$service}."
    : ($message !== '' ? "{$first} sent a new brief." : "{$first} wants to talk.");
$brief = $message !== '' ? $message : 'No brief — they left it blank.';

$rows = [['From', $name], ['Email', $email]];
if ($phone !== '') $rows[] = ['Phone', $phone];
if ($company !== '') $rows[] = ['Company / website', $company];
if ($service !== '') $rows[] = ['Service', $service];
foreach ($extras as [$label, $value]) $rows[] = [$label, $value];

$sourceRows = [['Sent from', $page . '  (' . $form . ')']];
if ($landing !== '') $sourceRows[] = ['First page this visit', $landing];
if ($referrer !== '') $sourceRows[] = ['Came from', $referrer];

// Plain text.
$text = "New work order {$reference}\nReceived {$when}\n\n";
foreach ($rows as [$label, $value]) $text .= str_pad($label . ':', 20) . $value . "\n";
$text .= "\nThe brief\n---------\n{$brief}\n\n";
foreach ($sourceRows as [$label, $value]) $text .= str_pad($label . ':', 24) . $value . "\n";
$text .= "\nReply to this email to answer {$first} directly.\n";

// HTML: the work order, as an email.
$rowHtml = '';
foreach ($rows as [$label, $value]) {
    $shown = h($value);
    if ($label === 'Email') $shown = '<a href="mailto:' . h($value) . '" style="color:#14233A;">' . $shown . '</a>';
    if ($label === 'Phone') $shown = '<a href="tel:' . h((string) preg_replace('/[^\d+]/', '', $value)) . '" style="color:#14233A;">' . $shown . '</a>';
    $rowHtml .= '<tr><td style="padding:11px 0;border-bottom:1px solid #DEDAD0;font:500 11px/1.4 Menlo,Consolas,monospace;letter-spacing:.12em;text-transform:uppercase;color:#6B7A8C;width:170px;vertical-align:top;">'
        . h($label) . '</td><td style="padding:11px 0;border-bottom:1px solid #DEDAD0;font:15px/1.45 Helvetica,Arial,sans-serif;color:#14233A;">' . $shown . '</td></tr>';
}
$sourceHtml = '';
foreach ($sourceRows as [$label, $value]) {
    $sourceHtml .= '<tr><td style="padding:3px 12px 3px 0;font:12px/1.5 Helvetica,Arial,sans-serif;color:#8A96A5;white-space:nowrap;vertical-align:top;">' . h($label)
        . '</td><td style="padding:3px 0;font:12px/1.5 Menlo,Consolas,monospace;color:#5B6B80;word-break:break-all;">' . h($value) . '</td></tr>';
}
$replyHref = 'mailto:' . rawurlencode($email) . '?subject=' . rawurlencode('Re: your enquiry to Digi Clicks [' . $reference . ']');
$html = '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>' . h($subject) . '</title></head>'
    . '<body style="margin:0;padding:0;background:#E6E2D9;">'
    . '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#E6E2D9;"><tr><td align="center" style="padding:28px 12px;">'
    . '<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#F7F5F0;border-radius:4px;">'
    . '<tr><td style="padding:28px 32px 18px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>'
    . '<td style="font:700 20px/1 Helvetica,Arial,sans-serif;color:#14233A;">Digi Clicks</td>'
    . '<td align="right" style="font:500 11px/1.6 Menlo,Consolas,monospace;letter-spacing:.14em;color:#6B7A8C;">WORK ORDER<br>' . h($reference) . '</td>'
    . '</tr></table></td></tr>'
    . '<tr><td style="padding:0 32px;"><div style="height:2px;background:#14233A;line-height:2px;font-size:0;">&nbsp;</div></td></tr>'
    . '<tr><td style="padding:22px 32px 6px;"><p style="margin:0;font:600 22px/1.3 Helvetica,Arial,sans-serif;color:#14233A;">' . h($headline) . '</p>'
    . '<p style="margin:6px 0 0;font:14px/1.5 Helvetica,Arial,sans-serif;color:#6B7A8C;">Received ' . h($when) . '</p></td></tr>'
    . '<tr><td style="padding:10px 32px 0;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">' . $rowHtml . '</table></td></tr>'
    . '<tr><td style="padding:22px 32px 0;"><p style="margin:0 0 8px;font:500 11px/1.4 Menlo,Consolas,monospace;letter-spacing:.12em;color:#6B7A8C;">THE BRIEF</p>'
    . '<div style="padding:16px 18px;background:#FFFFFF;border:1px solid #DEDAD0;border-radius:4px;font:15px/1.6 Helvetica,Arial,sans-serif;color:' . ($message !== '' ? '#14233A' : '#8A96A5') . ';">' . nl2br(h($brief)) . '</div></td></tr>'
    . '<tr><td style="padding:24px 32px 6px;"><a href="' . h($replyHref) . '" style="display:inline-block;padding:12px 22px;background:#CEDB58;border-radius:999px;font:600 15px/1 Helvetica,Arial,sans-serif;color:#0A1528;text-decoration:none;">Reply to ' . h($first) . '</a>'
    . '<span style="font:13px/1.5 Helvetica,Arial,sans-serif;color:#8A96A5;">&nbsp;&nbsp;or just hit reply — it goes to them.</span></td></tr>'
    . '<tr><td style="padding:22px 32px 26px;"><div style="height:1px;background:#DEDAD0;line-height:1px;font-size:0;">&nbsp;</div>'
    . '<table role="presentation" cellpadding="0" cellspacing="0" style="margin-top:14px;">' . $sourceHtml . '</table></td></tr>'
    . '<tr><td style="padding:16px 32px;background:#14233A;border-top:3px solid #CEDB58;font:500 11px/1.5 Menlo,Consolas,monospace;letter-spacing:.12em;color:#DDE3EA;">THE SITE PROMISES A HUMAN REPLY WITHIN ONE BUSINESS DAY</td></tr>'
    . '</table></td></tr></table></body></html>';

$crlf = static fn(string $s): string => str_replace("\n", "\r\n", str_replace(["\r\n", "\r"], "\n", $s));
$boundary = 'dg_' . bin2hex(random_bytes(12));
$body = "--{$boundary}\r\n"
    . "Content-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: quoted-printable\r\n\r\n"
    . quoted_printable_encode($crlf($text)) . "\r\n"
    . "--{$boundary}\r\n"
    . "Content-Type: text/html; charset=UTF-8\r\nContent-Transfer-Encoding: quoted-printable\r\n\r\n"
    . quoted_printable_encode($crlf($html)) . "\r\n"
    . "--{$boundary}--\r\n";

$headers = [
    'From: ' . mime_header('Digi Clicks website') . ' <' . $from . '>',
    'Reply-To: ' . mime_header($name) . ' <' . $email . '>',
    'MIME-Version: 1.0',
    'Content-Type: multipart/alternative; boundary="' . $boundary . '"',
    'X-Digi-Reference: ' . $reference,
];
$encodedSubject = mime_header($subject);

/* ——— Delivery ——— */

/** A minimal SMTP client: implicit TLS (465), STARTTLS (587) or plain, with AUTH LOGIN. */
function smtp_send(array $cfg, string $from, array $to, string $message): bool {
    $server = (string) ($cfg['host'] ?? '');
    if ($server === '') return false;
    $port = (int) ($cfg['port'] ?? 587);
    $secure = strtolower((string) ($cfg['secure'] ?? ($port === 465 ? 'ssl' : ($port === 25 ? 'none' : 'tls'))));
    $verify = ($cfg['verify'] ?? true) !== false;
    $context = stream_context_create(['ssl' => [
        'verify_peer' => $verify, 'verify_peer_name' => $verify, 'allow_self_signed' => !$verify, 'peer_name' => $server,
    ]]);
    $socket = @stream_socket_client(($secure === 'ssl' ? 'ssl://' : 'tcp://') . $server . ':' . $port, $errno, $errstr, 15, STREAM_CLIENT_CONNECT, $context);
    if (!$socket) {
        error_log("contact.php: SMTP connect failed ({$errno}) {$errstr}");
        return false;
    }
    stream_set_timeout($socket, 20);
    $read = static function () use ($socket): array {
        $reply = '';
        while (($line = fgets($socket, 2048)) !== false) {
            $reply .= $line;
            if (strlen($line) < 4 || $line[3] === ' ') break;
        }
        return [(int) substr($reply, 0, 3), trim($reply)];
    };
    // $label is what an error names — never the credentials or the message.
    $command = static function (string $line, array $expect, string $label = '') use ($socket, $read): void {
        fwrite($socket, $line . "\r\n");
        [$code, $reply] = $read();
        if (!in_array($code, $expect, true)) {
            throw new RuntimeException(($label !== '' ? $label : $line) . " → {$reply}");
        }
    };
    try {
        [$code, $greeting] = $read();
        if ($code !== 220) throw new RuntimeException("greeting → {$greeting}");
        $helo = preg_replace('/[^a-z0-9.-]/i', '', substr((string) strrchr($from, '@'), 1)) ?: 'localhost';
        $command("EHLO {$helo}", [250]);
        if ($secure === 'tls') {
            $command('STARTTLS', [220]);
            $method = STREAM_CRYPTO_METHOD_TLSv1_2_CLIENT | (defined('STREAM_CRYPTO_METHOD_TLSv1_3_CLIENT') ? STREAM_CRYPTO_METHOD_TLSv1_3_CLIENT : 0);
            if (!@stream_socket_enable_crypto($socket, true, $method)) throw new RuntimeException('STARTTLS handshake failed');
            $command("EHLO {$helo}", [250]);
        }
        if (!empty($cfg['user'])) {
            $command('AUTH LOGIN', [334]);
            $command(base64_encode((string) $cfg['user']), [334], 'AUTH username');
            $command(base64_encode((string) ($cfg['pass'] ?? '')), [235], 'AUTH password');
        }
        $command("MAIL FROM:<{$from}>", [250]);
        foreach ($to as $recipient) $command("RCPT TO:<{$recipient}>", [250, 251]);
        $command('DATA', [354]);
        $command((string) preg_replace('/^\./m', '..', $message) . "\r\n.", [250], 'message');
        try {
            $command('QUIT', [221]);
        } catch (Throwable $ignored) {
        }
        fclose($socket);
        return true;
    } catch (Throwable $e) {
        error_log('contact.php: SMTP ' . $e->getMessage());
        fclose($socket);
        return false;
    }
}

$transport = (string) (getenv('DGCLICKS_MAIL_TRANSPORT') ?: ($settings['mail_transport'] ?? ''));
$smtp = is_array($settings['smtp'] ?? null) ? $settings['smtp'] : null;
$fullMessage = 'Date: ' . date('r') . "\r\n"
    . 'Message-ID: <' . bin2hex(random_bytes(12)) . '@' . $fromDomain . ">\r\n"
    . 'To: ' . implode(', ', $to) . "\r\n"
    . 'Subject: ' . $encodedSubject . "\r\n"
    . implode("\r\n", $headers) . "\r\n\r\n" . $body;

if ($transport === 'log') {
    // Development: keep the email as a file instead of sending it.
    $dir = sys_get_temp_dir() . '/dgclicks-mail';
    if (!is_dir($dir)) @mkdir($dir, 0700, true);
    $sent = @file_put_contents($dir . '/' . $reference . '.eml', $fullMessage) !== false;
} elseif ($smtp !== null) {
    $sent = smtp_send($smtp, $from, $to, $fullMessage);
} else {
    $headerBlock = implode("\r\n", $headers);
    $sent = @mail(implode(', ', $to), $encodedSubject, $body, $headerBlock, '-f' . $from);
    if (!$sent) $sent = @mail(implode(', ', $to), $encodedSubject, $body, $headerBlock);
}

if (!$sent) {
    error_log("contact.php: could not send {$reference}");
    respond(502, ['ok' => false, 'error' => 'Our mail server didn’t take it just now.']);
}

// `local`: development saved the email instead of sending it (the page says so).
respond(200, ['ok' => true, 'reference' => $reference, 'received' => $received] + ($transport === 'log' ? ['local' => true] : []));
