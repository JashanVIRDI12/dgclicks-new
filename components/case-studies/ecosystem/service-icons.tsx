import type { ReactNode } from "react";
import type { ServiceIcon } from "./types";

/* ————————————————————————————————————————————————————————————————
   §04 — the service marks.

   One drawn object per service the company names: a van for vehicle
   wraps, a raceway letter for channel letters, a roll for wrap prep, a
   platen for garment printing. The point is that a print shop's
   catalogue is a catalogue of *things*, and a wall of identical pills
   said nothing about any of them.

   Drawing rules, so forty-one marks read as one set:
     · 24 × 24 box, no fill, 1.5 stroke, round caps and joins
     · currentColor throughout — the tile decides gold or azure
     · one object per mark, sitting on the same optical baseline
     · no mark repeated across the four quadrants
   ———————————————————————————————————————————————————————————————— */

/* Exhaustive by construction: the map is typed against the union, so a
   name added there without a drawing here fails the build. */
const PATHS: Record<ServiceIcon, ReactNode> = {
  /* ——————————————— print, signage & physical branding ——————————————— */

  /* commercial vehicle wraps — a panel van in profile */
  van: (
    <>
      <path d="M2.5 14.5V8.2h10.2v6.3" />
      <path d="M12.7 8.8h3.6l3.9 3.9v1.8h-1.7" />
      <path d="M8.4 15.6h6.6" />
      <path d="M2.5 15.6h1.4" />
      <circle cx="6.2" cy="16.4" r="1.9" />
      <circle cx="16.9" cy="16.4" r="1.9" />
    </>
  ),
  /* fleet graphics — a second unit ranked behind the first */
  fleet: (
    <>
      <path d="M7.4 9.4V5.8h7.2v3.6" />
      <path d="M14.6 6.6h2.4l2.2 2.2v1.6h-1.2" />
      <circle cx="10.2" cy="10.6" r="1.2" />
      <circle cx="17.2" cy="10.6" r="1.2" />
      <path d="M2.6 17V11.6h7.8V17" />
      <path d="M10.4 12.2h2.7l2.4 2.4V17h-1.3" />
      <circle cx="5.6" cy="17.8" r="1.7" />
      <circle cx="13.2" cy="17.8" r="1.7" />
      <path d="M7.3 17.8h4.2" />
    </>
  ),
  /* storefront signage — awning over a shopfront */
  storefront: (
    <>
      <path d="M3 9.2h18l-2.1-4.4H5.1L3 9.2Z" />
      <path d="M4.6 9.2v10.6h14.8V9.2" />
      <path d="M9.4 19.8v-6.2h5.2v6.2" />
    </>
  ),
  /* channel letters — a built letter on its raceway, lit from behind */
  "channel-letters": (
    <>
      {/* a short arc over the apex only — spill light, not an awning */}
      <path d="M9.2 5.4a4.4 4.4 0 0 1 5.6 0" />
      <path d="M7 17 12 7.8l5 9.2" />
      <path d="M9.1 13.4h5.8" />
      <rect x="3.4" y="17.8" width="17.2" height="2.8" rx="0.7" />
    </>
  ),
  /* window and floor graphics — film applied over glazing */
  window: (
    <>
      <rect x="3.4" y="3.8" width="17.2" height="16.4" rx="1.2" />
      <path d="M12 3.8v16.4" />
      <path d="M3.4 12h17.2" />
      <path d="M4.9 19 10.5 13.4" />
      <path d="M4.9 15.2 8.7 19" />
    </>
  ),
  /* wall murals — the wall becomes the picture */
  mural: (
    <>
      <rect x="2.8" y="4.6" width="18.4" height="14.8" rx="1.2" />
      <path d="M4.8 17 9.8 10.4l3.4 4.2 2.6-3.2 3.8 5.6" />
      <circle cx="16.8" cy="8.6" r="1.5" />
    </>
  ),
  /* wide-format displays — a roll-up banner on its foot */
  banner: (
    <>
      <path d="M7 4h10v12.6H7z" />
      <path d="M9.6 8h4.8" />
      <path d="M9.6 11.2h2.8" />
      <path d="M12 16.6v3.2" />
      <path d="M5 19.8h14" />
    </>
  ),
  /* business cards and stationery — a card off the top of the stack */
  card: (
    <>
      <rect x="2.8" y="8" width="13.4" height="9.4" rx="1.2" />
      <rect x="7.8" y="5" width="13.4" height="9.4" rx="1.2" />
      <path d="M10.4 8.4h5.4" />
      <path d="M10.4 11h8" />
    </>
  ),
  /* custom garments — a tee, collar and all */
  garment: (
    <>
      <path d="M8.4 3.8 5 5.8 3 10.2l3.2 1.6v8.4h11.6v-8.4L21 10.2 19 5.8l-3.4-2" />
      <path d="M8.4 3.8c1.2 1.7 2.4 2.5 3.6 2.5s2.4-.8 3.6-2.5" />
    </>
  ),
  /* decals and labels — a die-cut tag */
  label: (
    <>
      <path d="M20.4 3.8h-6.6L3.4 14.2l6.4 6.4L20.4 10.2V3.8Z" />
      <circle cx="16.6" cy="7.6" r="1.3" />
    </>
  ),
  /* installation support — the ladder that gets the sign up */
  ladder: (
    <>
      <path d="M7.6 3v18" />
      <path d="M16.4 3v18" />
      <path d="M7.6 7.2h8.8" />
      <path d="M7.6 12h8.8" />
      <path d="M7.6 16.8h8.8" />
    </>
  ),
  /* shipping across Canada and the USA — a boxed parcel */
  parcel: (
    <>
      <path d="M12 3.6 4 8v8l8 4.4 8-4.4V8l-8-4.4Z" />
      <path d="M4 8l8 4.4L20 8" />
      <path d="M12 12.4v8" />
      <path d="M8 5.8l8 4.4" />
    </>
  ),

  /* ———————————————————— digital services ———————————————————— */

  /* website design and development — a browser frame */
  browser: (
    <>
      <rect x="3.2" y="4.2" width="17.6" height="15.6" rx="1.4" />
      <path d="M3.2 9h17.6" />
      <path d="M6.2 6.6h.01" />
      <path d="M8.8 6.6h.01" />
    </>
  ),
  /* search engine optimization — a lens with a rising trend inside */
  seo: (
    <>
      <circle cx="10.4" cy="10.4" r="6.6" />
      <path d="M15.2 15.2 20.8 20.8" />
      <path d="M7.6 12.4l2.4-2.6 1.6 1.4 2.2-2.6" />
      <path d="M11.4 8.6h2.4v2.2" />
    </>
  ),
  /* social media management — an audience graph */
  social: (
    <>
      <circle cx="12" cy="5.6" r="2.4" />
      <circle cx="5.4" cy="17.2" r="2.4" />
      <circle cx="18.6" cy="17.2" r="2.4" />
      <path d="M10.5 7.7 6.9 15.1" />
      <path d="M13.5 7.7 17.1 15.1" />
      <path d="M7.8 17.2h8.4" />
    </>
  ),
  /* paid media campaigns — a megaphone */
  megaphone: (
    <>
      <path d="M3.6 9.8v4.2L15 18.4V5.4L3.6 9.8Z" />
      <path d="M6.4 14.6 7.9 20h2.6l-1.6-4.8" />
      <path d="M18.4 9v6" />
      <path d="M21 7.6v8.8" />
    </>
  ),
  /* content strategy — a page being written */
  content: (
    <>
      <path d="M6 3.2h7.8L18 7.4v4.2" />
      <path d="M6 3.2v17.6h6.2" />
      <path d="M9 8.4h3.6" />
      <path d="M9 12h2.4" />
      <path d="M20.4 13.6 14.4 19.6l-3.2.8.8-3.2 6-6 2.4 2.4Z" />
    </>
  ),
  /* lead generation — a funnel */
  funnel: (
    <>
      <path d="M3.2 5h17.6l-7 8.4v5.8l-3.6 1.8v-7.6L3.2 5Z" />
    </>
  ),
  /* landing page development — a hero block and one button */
  landing: (
    <>
      <rect x="3.2" y="4.2" width="17.6" height="15.6" rx="1.4" />
      <path d="M3.2 8.4h17.6" />
      <rect x="6.2" y="11" width="7.4" height="3.2" rx="0.6" />
      <path d="M6.2 17h4.6" />
      <path d="M16.4 11h2.4" />
      <path d="M16.4 13.6h2.4" />
    </>
  ),
  /* performance reporting — bars off a baseline */
  report: (
    <>
      <path d="M3.4 20.2h17.2" />
      <path d="M7 20.2v-5.8" />
      <path d="M12 20.2V9.2" />
      <path d="M17 20.2v-8.6" />
      <path d="M4.4 6.6 9 4l4.6 3 5-2.4" />
    </>
  ),
  /* marketing automation — one step handing off to the next, unattended */
  automation: (
    <>
      <circle cx="5" cy="5.8" r="2.3" />
      <path d="M7.3 5.8h5.5a4.2 4.2 0 0 1 4.2 4.2v6" />
      <path d="M14.7 14.4 17 16.7l2.3-2.3" />
      <circle cx="5" cy="18.2" r="2.3" />
      <path d="M5 8.1v7.8" />
    </>
  ),
  /* AI enablement — a spark */
  ai: (
    <>
      <path d="M10.8 3.2l1.9 4.9 4.9 1.9-4.9 1.9-1.9 4.9-1.9-4.9L4 10l4.9-1.9 1.9-4.9Z" />
      <path d="M18 15.2l.9 2.3 2.3.9-2.3.9-.9 2.3-.9-2.3-2.3-.9 2.3-.9.9-2.3Z" />
    </>
  ),
  /* ongoing digital support — a headset on the desk */
  support: (
    <>
      <path d="M4 13.6v-1.4a8 8 0 0 1 16 0v1.4" />
      <path d="M4 13.4h2.4a.9.9 0 0 1 .9.9v3.2a.9.9 0 0 1-.9.9H4Z" />
      <path d="M20 13.4h-2.4a.9.9 0 0 0-.9.9v3.2a.9.9 0 0 0 .9.9H20Z" />
      <path d="M12.4 21h2.4a2 2 0 0 0 2-2" />
    </>
  ),

  /* ——————————————————— production capability ——————————————————— */

  /* wide-format printing — media roll feeding a wide press */
  printer: (
    <>
      <circle cx="6.6" cy="6" r="2.4" />
      <path d="M9 6h11.8" />
      <rect x="2.6" y="9.6" width="18.8" height="5.6" rx="1" />
      <path d="M6.4 15.2v5h11.2v-5" />
      <path d="M9 18.4h6" />
      <circle cx="18" cy="12.4" r="0.9" />
    </>
  ),
  /* vehicle wrap preparation — a roll of film on its side, core showing.
     Drawn as a cylinder rather than a disc with a tail off it: earlier
     passes came out as a key, then as a roll with a tiny screen under
     it. A cylinder is the shape nobody misreads, and nothing else in
     the set is one. */
  "vinyl-roll": (
    <>
      <path d="M4.4 6.4h13.2" />
      <path d="M4.4 17.6h13.2" />
      <ellipse cx="4.4" cy="12" rx="2.4" ry="5.6" />
      <path d="M17.6 6.4a2.4 5.6 0 0 1 0 11.2" />
      <ellipse cx="4.4" cy="12" rx="0.8" ry="1.8" />
    </>
  ),
  /* sign fabrication — a panel with an inset face and corner fixings */
  fabrication: (
    <>
      <rect x="3.2" y="5" width="17.6" height="14" rx="1.2" />
      <rect x="6.6" y="8.4" width="10.8" height="7.2" rx="0.6" />
      <circle cx="5.1" cy="6.9" r="0.8" />
      <circle cx="18.9" cy="6.9" r="0.8" />
      <circle cx="5.1" cy="17.1" r="0.8" />
      <circle cx="18.9" cy="17.1" r="0.8" />
    </>
  ),
  /* graphic finishing — the trim */
  scissors: (
    <>
      <path d="M6.2 5.4 15.4 16.6" />
      <path d="M17.8 5.4 8.6 16.6" />
      <circle cx="5.4" cy="18.4" r="2.2" />
      <circle cx="18.6" cy="18.4" r="2.2" />
    </>
  ),
  /* garment printing — the platen coming down */
  "heat-press": (
    <>
      <path d="M3.6 20.4h16.8" />
      <path d="M5.6 17.2h12.8" />
      <path d="M7.4 17.2v-3.4h9.2v3.4" />
      <path d="M12 13.8V7.4" />
      <path d="M7.8 7.4h8.4" />
      <path d="M12 4.2v3.2" />
    </>
  ),
  /* artwork proofing — the sheet, signed off */
  proof: (
    <>
      <path d="M6 3.2h8.2L18.4 7.4v13.4H6V3.2Z" />
      <path d="M14 3.2v4.4h4.4" />
      <path d="M9 14.6l2.2 2.2 4.2-4.4" />
    </>
  ),
  /* material selection — the substrate stack you pick from */
  swatch: (
    <>
      <path d="M12 3.2 3.4 7.4 12 11.6l8.6-4.2L12 3.2Z" />
      <path d="M3.4 12.2 12 16.4l8.6-4.2" />
      <path d="M3.4 16.6 12 20.8l8.6-4.2" />
    </>
  ),
  /* installation coordination — the booked date */
  schedule: (
    <>
      <rect x="3.2" y="5.2" width="17.6" height="15.6" rx="1.2" />
      <path d="M3.2 10h17.6" />
      <path d="M8 3.2v4" />
      <path d="M16 3.2v4" />
      <path d="M8.8 15l2.2 2.2 4.2-4.4" />
    </>
  ),
  /* quality control — nothing leaves unchecked */
  "shield-check": (
    <>
      <path d="M12 3.2 5.2 6v6.2c0 4 3 6.6 6.8 8.6 3.8-2 6.8-4.6 6.8-8.6V6L12 3.2Z" />
      <path d="M9 12l2.2 2.2 4-4.2" />
    </>
  ),

  /* ———————————————————— digital capability ———————————————————— */

  /* responsive website development — the two viewports */
  responsive: (
    <>
      <rect x="2.4" y="5" width="13" height="9.6" rx="1.2" />
      <path d="M2.4 18h12" />
      <rect x="16.8" y="9" width="4.8" height="11" rx="1.2" />
    </>
  ),
  /* content management systems — the store behind the pages */
  cms: (
    <>
      <path d="M4.2 6.4c0-1.3 3.5-2.4 7.8-2.4s7.8 1.1 7.8 2.4-3.5 2.4-7.8 2.4-7.8-1.1-7.8-2.4Z" />
      <path d="M4.2 6.4v11.2c0 1.3 3.5 2.4 7.8 2.4s7.8-1.1 7.8-2.4V6.4" />
      <path d="M4.2 12c0 1.3 3.5 2.4 7.8 2.4s7.8-1.1 7.8-2.4" />
    </>
  ),
  /* search-friendly website structure — the tree a crawler walks */
  sitemap: (
    <>
      <rect x="9" y="3.2" width="6" height="4.4" rx="1" />
      <rect x="2.8" y="16.4" width="6" height="4.4" rx="1" />
      <rect x="15.2" y="16.4" width="6" height="4.4" rx="1" />
      <path d="M12 7.6v4.4" />
      <path d="M5.8 16.4V12h12.4v4.4" />
    </>
  ),
  /* analytics and conversion tracking — the mark being hit */
  target: (
    <>
      <circle cx="12" cy="12" r="7.6" />
      <circle cx="12" cy="12" r="3.4" />
      <path d="M12 1.8v2.6" />
      <path d="M12 19.6v2.6" />
      <path d="M1.8 12h2.6" />
      <path d="M19.6 12h2.6" />
    </>
  ),
  /* social media platforms — the channels themselves */
  platforms: (
    <>
      <rect x="3.4" y="3.4" width="7.2" height="7.2" rx="1.6" />
      <rect x="13.4" y="3.4" width="7.2" height="7.2" rx="1.6" />
      <rect x="3.4" y="13.4" width="7.2" height="7.2" rx="1.6" />
      <rect x="13.4" y="13.4" width="7.2" height="7.2" rx="1.6" />
    </>
  ),
  /* advertising tools — the controls */
  sliders: (
    <>
      <path d="M3.4 6.6h10.2" />
      <path d="M18.2 6.6h2.4" />
      <path d="M3.4 12h2.6" />
      <path d="M10.6 12h10" />
      <path d="M3.4 17.4h7.4" />
      <path d="M15.4 17.4h5.2" />
      <circle cx="15.9" cy="6.6" r="2.1" />
      <circle cx="8.3" cy="12" r="2.1" />
      <circle cx="13.1" cy="17.4" r="2.1" />
    </>
  ),
  /* lead capture systems — the form and the cursor on it */
  form: (
    <>
      <rect x="3.2" y="4" width="17.6" height="16" rx="1.4" />
      <path d="M7 8.8h10" />
      <path d="M7 12.4h6" />
      <path d="M13.4 14.6 19.8 17l-2.7 1-1 2.8-2.7-6.2Z" />
    </>
  ),
  /* campaign reporting — the numbers, on a page */
  "campaign-report": (
    <>
      <rect x="4.2" y="3.2" width="15.6" height="17.6" rx="1.4" />
      <path d="M8.2 16.4v-3.2" />
      <path d="M12 16.4v-6.4" />
      <path d="M15.8 16.4V7.6" />
      <path d="M8.2 20.8v.01" />
    </>
  ),
  /* AI-supported workflows — the spark sitting in the middle of the run,
     drawn large enough to be the thing you notice */
  "ai-flow": (
    <>
      <circle cx="4.2" cy="12" r="2" />
      <circle cx="19.8" cy="5.6" r="2" />
      <circle cx="19.8" cy="18.4" r="2" />
      <path d="M6.1 11.2 9.6 9.8" />
      <path d="M6.1 12.8 9.6 14.2" />
      <path d="M16.6 7.2 14.4 8.4" />
      <path d="M16.6 16.8 14.4 15.6" />
      <path d="M12 7.4l1.2 3.4 3.4 1.2-3.4 1.2L12 16.6l-1.2-3.4L7.4 12l3.4-1.2L12 7.4Z" />
    </>
  ),
};

export function ServiceMark({
  name,
  className = "",
}: {
  name: ServiceIcon;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {PATHS[name]}
    </svg>
  );
}
