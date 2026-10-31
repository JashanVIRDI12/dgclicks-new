# Contact form delivery and tracking

The contact work order and every service page quote form use `sendLead()` in `lib/lead.ts`. It sends through EmailJS using the supplied Gmail service (`service_svpnuxo`), Contact Us template (`template_yl33euo`), and public key. A successful EmailJS response creates a work order reference and redirects the visitor to `/thank-you/`. A rejected request leaves their answers in place and shows an email fallback. There is no automatic retry, which avoids duplicate enquiries when delivery status is uncertain.

The EmailJS template must send **To Email** `info@digiclicks.ca` (or `{{to_email}}`) and set **Reply-To** to `{{reply_to}}` or `{{email}}`. The code supplies the standard Contact Us variables `title`, `name`, `email`, `message`, and `time`. `message` contains the entire work order, including phone, company, service, extra service-page answers, source page, and reference. Individual variables are also available: `subject`, `from_name`, `from_email`, `reply_to`, `to_email`, `phone`, `company`, `service`, `project_message`, `extra_details`, `reference`, `form`, `page`, `landing`, and `referrer`.

EmailJS owns the recipient and delivery settings. The public key, service ID, and template ID identify the account and template; they do not reveal the template's recipient or prove that Gmail delivered the message. After deploying, send one real enquiry from the live site and check the configured inbox and Gmail spam folder. The EmailJS dashboard history can help diagnose rejected or undelivered messages. Local development uses the same live EmailJS service, so submitting a form locally also sends an email.

The previous `public/api/contact.php` remains in the repository for existing deployments, but the current forms do not call it. No cPanel mail routing or SPF change is needed for this EmailJS path.

## Conversion tracking

The `/thank-you/` route loads only after EmailJS confirms success. On that page, a fresh receipt pushes one `generate_lead` event to the GTM data layer with `lead_form`, `lead_page`, `lead_service`, and `lead_reference`. It sends no personal details to analytics. A reload or direct visit does not repeat the event. The route is `noindex` and excluded from the sitemap.

In Google Tag Manager (`GTM-MHBDF54Z`), create data layer variables for those four fields, a Custom Event trigger named `generate_lead`, and a GA4 Event tag with the same event name and measurement ID `G-JCRYQJG0P0`. Mark that event as a key event in GA4. Use the event for conversions rather than counting every thank-you page view.
