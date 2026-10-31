import type { GalleryShot } from "../types";

/* ————————————————————————————————————————————————————————————————
   THE ECOSYSTEM STUDY — content the shared case study contract has
   no field for.

   Every other study documents an engagement: a client had a problem,
   we shipped something, here are the numbers. Dee Gee Graphics is not
   an engagement — it is the company DigiClicks came out of, and its
   brief is about a *structure*: one business, two specialized units,
   one identity carried across print and digital.

   `CaseStudy` already holds most of the copy (about, challenges,
   stack, features, results, gallery); this block adds only the parts
   that describe the split itself, which the shared renderer reads into
   the solution (the units) and the results (the scale).
   ———————————————————————————————————————————————————————————————— */

/**
 * Which half of the company a thing belongs to. This is the page's
 * whole colour logic: the physical side is gold — Dee Gee Graphics'
 * own foil — and the digital side is the DigiClicks azure. Nothing on
 * the page is tinted decoratively; a colour always names a unit.
 */
export type UnitSide = "physical" | "digital";

/**
 * §04 — the drawn marks for the capability board, one per service the
 * company actually names. Deliberately not the site's shared
 * `CapabilityIcon` set: that one stands for abstract capabilities
 * (analytics, forms, routes) and has no vocabulary for a channel
 * letter, a vinyl roll or a heat press. A print shop's catalogue is
 * made of specific objects, so the marks are specific objects.
 *
 * The current renderer sets these as text; the names stay on the data
 * so the drawn marks can return without re-auditing the list.
 */
export type ServiceIcon =
  /* print, signage & physical branding */
  | "van"
  | "fleet"
  | "storefront"
  | "channel-letters"
  | "window"
  | "mural"
  | "banner"
  | "card"
  | "garment"
  | "label"
  | "ladder"
  | "parcel"
  /* digital services */
  | "browser"
  | "seo"
  | "social"
  | "megaphone"
  | "content"
  | "funnel"
  | "landing"
  | "report"
  | "automation"
  | "ai"
  | "support"
  /* production capability */
  | "printer"
  | "vinyl-roll"
  | "fabrication"
  | "scissors"
  | "heat-press"
  | "proof"
  | "swatch"
  | "schedule"
  | "shield-check"
  /* digital capability */
  | "responsive"
  | "cms"
  | "sitemap"
  | "target"
  | "platforms"
  | "sliders"
  | "form"
  | "campaign-report"
  | "ai-flow";

/** §04 — one service on the capability board. */
export type ServiceEntry = {
  name: string;
  icon: ServiceIcon;
};

/**
 * §06 — one measure of what the ecosystem has shipped.
 *
 * The figure and the paragraph explaining it live on the same object
 * on purpose. The brief states them as a pair ("100+ Customers Served"
 * and the sentence under it), and an earlier pass kept them in two
 * separate arrays — `results.kpis` and `solution.implementation` —
 * which rendered as a row of numbers followed by three unrelated
 * paragraphs. Joining them here means the layout cannot separate them
 * again, and no index has to line up for the page to be correct.
 *
 * No icon: §04 immediately above is a board of forty-one marks, and a
 * small glyph over a 4.4rem numeral only competes with the figure it
 * is meant to introduce. This section belongs to the numbers.
 */
export type ScaleEntry = {
  /** The figure, set large. Not always a number: coverage is "CA + US". */
  value: string;
  /** What the figure counts. */
  label: string;
  /** The brief's paragraph for this measure. */
  copy: string;
};

/** §01 — one of the two specialized business units. */
export type BusinessUnit = {
  side: UnitSide;
  name: string;
  /** Rail label above the name: what this unit is, in two words. */
  kicker: string;
  /** What the unit is responsible for, in one sentence. */
  role: string;
  /** Where its work shows up / what it delivers. */
  surfaces: readonly string[];
};

export type EcosystemContent = {
  /** Exactly two — the page is a diptych and cannot render a third. */
  units: readonly [BusinessUnit, BusinessUnit];

  /** §01 — what having both units under one roof actually buys. */
  combined: {
    title: string;
    copy: readonly string[];
    /**
     * The surfaces one identity has to survive, ordered physical →
     * digital: the chain is tinted along that ramp, so the order is
     * content, not presentation.
     */
    touchpoints: readonly string[];
  };

  /**
   * §04 — the two row headings of the capability matrix. The matrix
   * reads `study.stack` as a 2 × 2: groups are taken in pairs, the
   * first of each pair being the physical column and the second the
   * digital one. See the stack comment in the study data file.
   */
  matrixRows: readonly [string, string];

  /** §06 — what the ecosystem has shipped, figure and narrative joined. */
  scale: readonly ScaleEntry[];

  /** §02 — the plate beside the client copy. */
  plate: GalleryShot;
};
