import type { CaseStudy } from "../types";
import { activeCoach } from "./active-coach";
import { bridgeForFreight } from "./bridge-for-freight";
import { deeGeeGraphics } from "./dee-gee-graphics";
import { harrierTransport } from "./harrier-transport";
import { phantomLogistics } from "./phantom-logistics";

/* ————————————————————————————————————————————————————————————————
   The case study registry. Array order is the order shown on the
   index and in prev/next navigation — Active Coach leads because it
   is the only study carrying client-supplied performance figures.

   Dee Gee Graphics is deliberately absent while its page is rebuilt.
   This array is the only source the site reads from, so leaving it
   out removes the study everywhere at once: the index listing, the
   hero logo wall and sector rail, the ItemList schema, prev/next, and
   `generateStaticParams` — and because the route sets
   `dynamicParams = false`, /case-studies/dee-gee-graphics 404s rather
   than rendering half-built. The study itself is untouched below; add
   it back to this array to publish it.
   ———————————————————————————————————————————————————————————————— */

export const CASE_STUDIES: readonly CaseStudy[] = [
  activeCoach,
  harrierTransport,
  phantomLogistics,
  bridgeForFreight,
];

export function getCaseStudy(slug: string): CaseStudy | undefined {
  return CASE_STUDIES.find((s) => s.slug === slug);
}

/** The study before and after `slug`, wrapping at both ends. */
export function getNeighbours(slug: string) {
  const i = CASE_STUDIES.findIndex((s) => s.slug === slug);
  if (i === -1) return { prev: undefined, next: undefined };
  const len = CASE_STUDIES.length;
  return {
    prev: CASE_STUDIES[(i - 1 + len) % len],
    next: CASE_STUDIES[(i + 1) % len],
  };
}

export { activeCoach, bridgeForFreight, deeGeeGraphics, harrierTransport, phantomLogistics };
