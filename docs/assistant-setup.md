# Digi — the website AI assistant

Digi is the AI growth co-pilot in the bottom-right corner of every page. The site is a static export on Apache/cPanel. `public/api/chat.php` is copied into the export as `/api/chat.php` and makes the OpenRouter call on the server. **The browser never receives the OpenRouter key.**

## Files

| File | What it is |
|---|---|
| `public/api/chat.php` | The server endpoint: knowledge base, rate limit, OpenRouter call, and validation of everything the model returns. |
| `components/assistant/Assistant.tsx` | The launcher, mounted in `app/layout.tsx`. It loads the panel on first intent. |
| `components/assistant/Panel.tsx` | The chat: answers, chips, cards, "Show me", the growth plan. |
| `components/assistant/catalog.ts` | Every service, case study, section and plan question Digi can show, plus offline answers. |
| `dgclicks-chat-config.php` | **Private.** Digi's OpenRouter key and optional chat settings. Gitignored. Never inside `public/` or `public_html`. Contact forms use [EmailJS](contact-setup.md). |

## Configure the key on the server

Put a file named `dgclicks-chat-config.php` **one level above** the web root, next to `public_html`, not inside it:

```
/home/<account>/dgclicks-chat-config.php   ← here
/home/<account>/public_html/               ← the site
```

```php
<?php
return [
    'openrouter_api_key' => 'sk-or-v1-…',
    'model' => 'google/gemini-3.8-flash', // optional
];
```

Alternatively, set the `OPENROUTER_API_KEY` (and optionally `OPENROUTER_MODEL`) environment variables for PHP. The host needs PHP 8 with cURL and JSON. Until the key exists, the endpoint returns 503 and Digi runs on its built-in quick answers.

Set a monthly credit limit on the key in the OpenRouter dashboard. Each chat reply costs well under a cent on the default model.

## Check it after deploying

- `https://digiclicks.ca/api/chat.php` in a browser (a GET request) must return `{"error":"Method not allowed"}` with status 405.
- If you see an HTML page instead, `api/chat.php` wasn't uploaded or PHP isn't enabled.
- `https://digiclicks.ca/dgclicks-chat-config.php` must return 404. If it doesn't, the config is inside `public_html`: move it up one level.

## Local development

`npm run dev` starts the PHP endpoint in Docker on port 8767 (when Docker is running and the private config exists), then Next.js. `/api/chat-dev/` is rewritten to it. Without Docker or the config, the site still runs and Digi uses quick answers. `npm run dev:chat` refuses to start without live chat; `npm run dev:plain` skips it.

## Changing what Digi knows

- **Facts:** the `$KNOWLEDGE` block in `public/api/chat.php` (services, case studies with approved results only, contact details, rules).
- **What it can show:** `components/assistant/catalog.ts`. If you add a service or case study there, add its id to the allowlists at the top of the validation section in `chat.php`, and to the id lists in the prompt formats.

Digi never quotes prices, timelines or unapproved results, and never claims to have sent or booked anything. Visitors book through `/contact` or email the plan from the plan card.

## Safety

- Same-origin requests only.
- 14 requests a minute and 120 an hour per IP.
- The last 14 messages, up to 1,400 characters each.
- Every card, link target and "show me" section the model returns is checked against the allowlists before it reaches the page.
