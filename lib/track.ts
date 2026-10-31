/* ————————————————————————————————————————————————————————————————
   One door into GTM's dataLayer for interaction events.

   The container (GTM-MHBDF54Z) decides what becomes a GA4 event; the
   site only describes what happened. Pushing is always safe: without
   GTM the array simply collects entries nobody reads, and a blocked
   tag manager never breaks the click that called this.
   ———————————————————————————————————————————————————————————————— */

type Params = Record<string, string | number | boolean | undefined>;

export function track(event: string, params: Params = {}) {
  if (typeof window === "undefined") return;
  try {
    const w = window as unknown as { dataLayer?: unknown[] };
    w.dataLayer = w.dataLayer || [];
    w.dataLayer.push({ event, ...params });
  } catch {
    /* analytics must never break the page */
  }
}

/* Digi, the site assistant, opens on this window event (see
   components/assistant/Assistant.tsx). `draft` is set into its composer
   without being sent, so the visitor finishes the question in their own
   words and nothing reaches the model they did not write. */
export function askDigi(draft?: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent("dg:ask-digi", { detail: { draft } }));
}
