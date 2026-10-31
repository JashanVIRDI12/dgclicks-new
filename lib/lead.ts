/* ————————————————————————————————————————————————————————————————
   Enquiries — one path for every form on the site (the contact page's
   work order and the service-page forms).

   sendLead() sends the shared EmailJS template from the browser. The
   moment EmailJS confirms the request,
   goToThankYou() fades the page out and loads /thank-you/ as a full
   page load (which fades in), so every tag in the GTM container sees
   an ordinary page view of the thank-you URL. Nothing waits on an
   animation. The details that page needs travel in sessionStorage and
   are read once; a reload or a direct visit gets the plain version,
   and no second conversion.

   The layout's head script records where the visit began (first page,
   external referrer) in sessionStorage; it is only ever sent with an
   enquiry, so the team can see which page or campaign brought it in.
   ———————————————————————————————————————————————————————————————— */

import emailjs from "@emailjs/browser";

const EMAILJS_SERVICE_ID = "service_svpnuxo";
const EMAILJS_TEMPLATE_ID = "template_yl33euo";
const EMAILJS_PUBLIC_KEY = "CPKkPzb_cxAkwuW-b";
const ARRIVAL_KEY = "dg-arrival";
const SOURCE_KEY = "dg-src";
export const THANK_YOU_PATH = "/thank-you/";

export type Lead = {
  /** Which form: "contact", or "service:/services/seo-services/". */
  form: string;
  /** Leads the email's subject, e.g. "SEO enquiry" (default "New work order"). */
  topic?: string;
  name: string;
  email: string;
  company?: string;
  phone?: string;
  service?: string;
  message: string;
  extras?: { label: string; value: string }[];
};

export type Receipt = {
  reference: string;
  received: string;
};

/** What the thank-you page shows: the enquiry and its receipt. */
export type Arrival = Lead & Receipt & { dated: string };

function leadSource(): { landing?: string; referrer?: string } {
  try {
    const raw = sessionStorage.getItem(SOURCE_KEY);
    if (!raw) return {};
    const s = JSON.parse(raw) as { l?: unknown; r?: unknown };
    return {
      landing: typeof s.l === "string" ? s.l.slice(0, 300) : undefined,
      referrer: typeof s.r === "string" ? s.r.slice(0, 300) : undefined,
    };
  } catch {
    return {};
  }
}

/**
 * Send an enquiry through EmailJS. The template's `message` variable
 * contains every answer, including service-page extras, so even a basic
 * Contact Us template receives the complete work order. Other common
 * template variables are supplied separately for custom layouts.
 */
export async function sendLead(lead: Lead, _openedAt: number, trap = ""): Promise<Receipt> {
  if (trap) throw new Error("Please try again or email us directly.");
  if (!lead.name.trim() || !/^\S+@\S+\.\S+$/.test(lead.email.trim())) {
    throw new Error("Please add your name and a valid email address.");
  }

  const now = new Date();
  const random = new Uint8Array(2);
  crypto.getRandomValues(random);
  const reference = `WO-${String(now.getFullYear()).slice(-2)}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}-${Array.from(random, (byte) => byte.toString(16).padStart(2, "0")).join("").toUpperCase()}`;
  const subject = `${lead.topic || "New work order"} from ${lead.name} [${reference}]`;
  const source = leadSource();
  const extras = (lead.extras ?? []).filter(({ value }) => value.trim());
  const details = [
    `Reference: ${reference}`,
    `Name: ${lead.name}`,
    `Email: ${lead.email}`,
    lead.phone && `Phone: ${lead.phone}`,
    lead.company && `Company / website: ${lead.company}`,
    lead.service && `Service: ${lead.service}`,
    ...extras.map(({ label, value }) => `${label}: ${value}`),
    `Form: ${lead.form}`,
    `Page: ${window.location.pathname}`,
    source.landing && `First page: ${source.landing}`,
    source.referrer && `Referrer: ${source.referrer}`,
    "",
    "Project brief:",
    lead.message.trim() || "No brief provided.",
  ].filter((line) => line !== undefined).join("\n");

  try {
    const result = await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, {
      title: subject,
      subject,
      name: lead.name,
      email: lead.email,
      from_name: lead.name,
      from_email: lead.email,
      reply_to: lead.email,
      to_email: "info@digiclicks.ca",
      phone: lead.phone || "",
      company: lead.company || "",
      service: lead.service || "",
      project_message: lead.message,
      message: details,
      extra_details: extras.map(({ label, value }) => `${label}: ${value}`).join("\n"),
      reference,
      form: lead.form,
      page: window.location.pathname,
      landing: source.landing || "",
      referrer: source.referrer || "",
      time: now.toLocaleString("en-CA", { dateStyle: "medium", timeStyle: "short" }),
    }, { publicKey: EMAILJS_PUBLIC_KEY });
    if (result.status !== 200) throw new Error("The email service did not confirm your message.");
    return { reference, received: new Date().toISOString() };
  } catch (err) {
    const status = typeof err === "object" && err !== null && "status" in err ? Number(err.status) : 0;
    if (status === 429) throw new Error("Too many requests. Please wait a minute and try again.");
    if (status === 400 || status === 401 || status === 403) {
      throw new Error("Our email service is unavailable. Please email us directly.");
    }
    if (err instanceof TypeError) throw new Error("We couldn’t reach our email service. Please try again.");
    throw new Error("Your message couldn’t be confirmed. Please try again or email us directly.");
  }
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "30 Sep 2026" — how the work order is dated. */
export function datedToday(d = new Date()) {
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

/** "4:12 pm" in the visitor's own clock. */
export function clockTime(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const h = d.getHours();
  return `${h % 12 || 12}:${String(d.getMinutes()).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
}

const reducedMotion = () => {
  try {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
};

/**
 * On to /thank-you/: the page fades out (globals.css), then the
 * thank-you page loads and fades in.
 */
export function goToThankYou(arrival: Arrival) {
  try {
    sessionStorage.setItem(ARRIVAL_KEY, JSON.stringify(arrival));
  } catch {
    /* The thank-you page still works; it just can't greet them by name. */
  }
  const root = document.documentElement;
  // Coming back with the Back button restores this page from memory:
  // bring it back into view rather than leave it faded out.
  window.addEventListener(
    "pageshow",
    (e: PageTransitionEvent) => {
      if (e.persisted) root.classList.remove("dg-leave");
    },
    { once: true },
  );
  if (reducedMotion()) {
    window.location.assign(THANK_YOU_PATH);
    return;
  }
  root.classList.add("dg-leave");
  window.setTimeout(() => window.location.assign(THANK_YOU_PATH), 260);
}

/** The enquiry that just arrived, read once. Null on a reload or a direct visit. */
export function takeArrival(): Arrival | null {
  try {
    const raw = sessionStorage.getItem(ARRIVAL_KEY);
    if (!raw) return null;
    sessionStorage.removeItem(ARRIVAL_KEY);
    const a = JSON.parse(raw) as Partial<Arrival>;
    if (typeof a.reference !== "string" || typeof a.name !== "string" || typeof a.email !== "string") return null;
    // Stale: sent long ago in this tab, then the tab wandered back here.
    const at = Date.parse(typeof a.received === "string" ? a.received : "");
    if (Number.isFinite(at) && Date.now() - at > 30 * 60 * 1000) return null;
    return {
      form: typeof a.form === "string" ? a.form : "contact",
      name: a.name,
      email: a.email,
      company: typeof a.company === "string" ? a.company : "",
      phone: typeof a.phone === "string" ? a.phone : "",
      service: typeof a.service === "string" ? a.service : "",
      message: typeof a.message === "string" ? a.message : "",
      reference: a.reference,
      received: typeof a.received === "string" ? a.received : new Date().toISOString(),
      dated: typeof a.dated === "string" ? a.dated : datedToday(),
    };
  } catch {
    return null;
  }
}

/** The conversion, for GTM: once per enquiry, never with personal details. */
export function trackLead(arrival: Arrival) {
  try {
    const w = window as unknown as { dataLayer?: Record<string, unknown>[] };
    w.dataLayer = w.dataLayer || [];
    w.dataLayer.push({
      event: "generate_lead",
      lead_form: arrival.form.startsWith("service:") ? "service_page" : "contact_page",
      lead_page: arrival.form.startsWith("service:") ? arrival.form.slice(8) : "/contact/",
      lead_service: arrival.service || "not specified",
      lead_reference: arrival.reference,
    });
  } catch {
    /* Analytics is optional. */
  }
}
