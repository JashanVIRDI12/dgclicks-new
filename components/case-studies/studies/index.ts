import type { CaseStudy, Study } from "../types";
import { activeCoach } from "./active-coach";
import { activeTruckCenter } from "./active-truck-center";
import { bridgeForFreight } from "./bridge-for-freight";
import { deeGeeGraphics } from "./dee-gee-graphics";
import { harrierTransport } from "./harrier-transport";
import { hkUnited } from "./hk-united";
import { labelBros } from "./label-bros";
import { paylessTowing } from "./payless-towing";
import { phantomLogistics } from "./phantom-logistics";
import { princeGeorgeTowing } from "./prince-george-towing";

/* ————————————————————————————————————————————————————————————————
   The case study registry. Array order is the order shown on the
   index and in prev/next navigation — Active Coach leads because it
   is the only study carrying client-supplied performance figures.

   Dee Gee Graphics closes the set on purpose. It is not a client
   engagement but our own parent company, so it reads as the note the
   drawer ends on rather than a project competing with the studies in
   front of it. LabelBros, our own in-house label business, stands just
   before it, so the two studies of our own close the set together.

   The towing and fleet studies (HK United, Payless Towing, Prince
   George Towing) sit between the freight ones, so the reel alternates
   rather than running three trucking sites in a row.

   This array is the only source the site reads from: the index
   listing, the hero sector rail, prev/next and `generateStaticParams`
   all derive from it, so removing a study here removes it everywhere
   at once.
   ———————————————————————————————————————————————————————————————— */

export const CASE_STUDIES: readonly [CaseStudy, ...Study[]] = [
  activeCoach,
  harrierTransport,
  hkUnited,
  paylessTowing,
  phantomLogistics,
  princeGeorgeTowing,
  bridgeForFreight,
  activeTruckCenter,
  labelBros,
  deeGeeGraphics,
];

export function getCaseStudy(slug: string): Study | undefined {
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

export {
  activeCoach,
  activeTruckCenter,
  bridgeForFreight,
  deeGeeGraphics,
  harrierTransport,
  hkUnited,
  labelBros,
  paylessTowing,
  phantomLogistics,
  princeGeorgeTowing,
};
