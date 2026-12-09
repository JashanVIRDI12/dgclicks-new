/* ————————————————————————————————————————————————————————————————
   CASE STUDIES — the shared content contract.

   Every case study is one `CaseStudy` object rendered by one renderer
   (`CaseStudyExperience`, "the case file, in four acts"), so the
   client-approved wording holds across every project without the
   markup being re-implemented per page. Field → where it is shown:

     title, overview, meta, year     — masthead and project strip
     about, challenges.lead          — 01 The challenge
     solution.overview / .approach   — 02 The approach
     solution.implementation,
       challenges.pairs, features,
       stack                         — 03 The solution
     results                         — 04 The results
     gallery                         — the pinned rail
     closing, testimonial            — the close
     image / covers, excerpt, tags   — the index (see presentation.ts)

   Optional fields exist so a study can omit what the brief did not
   supply (KPIs, team size, a booklet) rather than inventing it.
   ———————————————————————————————————————————————————————————————— */

import type { EcosystemContent, ServiceEntry } from "./ecosystem/types";

export const ACCENT = "#4D9FFF";
export const LIME = "#CEDB58";

/** §1 — one fact on the hero spec rail. `href` turns it into a link. */
export type MetaField = {
  label: string;
  value: string;
  href?: string;
  /** The link opens a project preview. */
  preview?: boolean;
};

/** §3 — one row of the challenge ↔ solution table. */
export type ChallengePair = {
  /** Short name for the tension, used as the row heading. */
  title: string;
  /** What the business faced. */
  challenge: string;
  /** What DigiClicks did about it. */
  solution: string;
};

/** §5 — one key feature or functional highlight. */
export type Feature = {
  title: string;
  copy: string;
};

/** §8 — one real capture. `width`/`height` are the file's true pixel
    dimensions, so the frame can be drawn at the capture's own aspect
    ratio and never crop it. */
export type Capture = {
  src: string;
  alt: string;
  width: number;
  height: number;
};

/** A capture shown on its own, with its own caption. */
export type GalleryShot = Capture & { caption: string };

/** One page of the site shown on both devices at once. */
export type DeviceCombo = {
  caption: string;
  desktop: Capture;
  phone: Capture;
};

/**
 * §8 — one gallery group. A group shows real captures (`shots` or
 * `combos`) or indexes surfaces we have no capture of (`items`);
 * `frame` picks the chrome drawn around them.
 *  - "carousel" — laptop with its phone attached, one page at a time
 *  - "phone" — device frame, for mobile-only captures
 *  - "plate" — a plain bordered plate at the file's own aspect ratio,
 *    for creative laid out at a fixed size (banners, social posts)
 *  - "lookbook" — a scrolling strip of printed pages, all one trim
 *    size, read left to right. Ecosystem study only.
 */
export type Group = {
  group: string;
  items?: readonly string[];
  shots?: readonly GalleryShot[];
  combos?: readonly DeviceCombo[];
  frame?: "carousel" | "phone" | "plate" | "lookbook";
};

/**
 * Brand marks for the stack. The current renderer shows stack entries
 * as text; the keys stay on the data so a product a brief names can
 * carry its mark again. A technology only earns a key when the client
 * brief actually names the product — generic capabilities ("keyword
 * tracking") stay as text, so no page ever shows a logo for a tool the
 * client never said they used.
 */
export type BrandIcon =
  | "html5"
  | "css"
  | "javascript"
  | "search-console"
  | "google-ads"
  | "meta"
  | "facebook"
  | "instagram"
  | "linkedin"
  | "adobe";

/**
 * Concept icons for capabilities and outcomes, not products — a
 * capability has no brand, so it never gets a logo. Kept on the data;
 * the current renderer sets these entries as text.
 */
export type CapabilityIcon =
  | "responsive"
  | "cms"
  | "mobile"
  | "layout"
  | "form"
  | "search"
  | "share"
  | "analytics"
  | "gauge"
  | "route"
  | "identity"
  | "booklet"
  | "template"
  | "calendar"
  | "layers"
  | "handshake"
  | "megaphone";

/** §6 — a named product, shown as a logo tile. */
export type StackTool = {
  name: string;
  icon: BrandIcon;
};

/** §6 — a capability with a concept icon, shown as a tile. */
export type StackCapability = {
  name: string;
  icon: CapabilityIcon;
};

/**
 * §6 — one stack category. `tools` are named products with a logo;
 * `items` are the capabilities that have no product behind them. A group
 * may carry either or both.
 */
export type StackGroup = {
  group: string;
  tools?: readonly StackTool[];
  /** Capability names with no icon, shown as plain pills. */
  items?: readonly string[];
  /** Capabilities with a concept icon, shown as a tile grid. */
  capabilities?: readonly StackCapability[];
  /**
   * Ecosystem study only: services each carrying their own drawn mark,
   * read by the §04 capability board. `capabilities` above is the
   * shared-icon equivalent for the standard Stack renderer, which
   * ignores this field.
   */
  services?: readonly ServiceEntry[];
  /** Ecosystem study only: one line on what this group is for. */
  groupNote?: string;
};

/**
 * One list on the spec sheet: what the client sells, or the scope of
 * what we delivered, exactly as the brief enumerates it. An item may
 * carry the brief's own one-line description of it.
 */
export type SpecList = {
  title: string;
  /** "sell": the client's own offer. "scope": what we built or covered. */
  kind: "sell" | "scope";
  items: readonly { name: string; copy?: string }[];
};

/** §7 — a measured outcome. Only ever populated from client-supplied numbers. */
export type Kpi = {
  value: string;
  label: string;
  /** Optional channel heading; figures are bucketed by it, in order. */
  group?: string;
};

/** §7 — a qualitative outcome. */
export type Impact = {
  title: string;
  copy: string;
  /** Optional concept icon; the card falls back to its index numeral. */
  icon?: CapabilityIcon;
};

export type CaseStudy = {
  /** URL segment under /case-studies. */
  slug: string;
  /** Client / project name. */
  client: string;
  /** §1 — the editorial headline for the project. */
  title: string;
  /**
   * Optional: the phrase of `title` the masthead sets in the client's
   * colour. Defaults to the client's name, for a title that names them;
   * a title that doesn't ("Taking a printing business from concept to
   * digital market") names its own phrase here instead.
   */
  titleAccent?: string;
  /** §1 — one or two paragraphs of project overview. */
  overview: readonly string[];
  /** §1 — industry, duration, services delivered, live link. */
  meta: readonly MetaField[];

  /** Lead photograph used on the hero and the index card. */
  image: string;
  imageAlt: string;
  /**
   * How that image is fitted in the frames that carry it. "cover"
   * (the default) is right for a photograph. "contain" is for artwork
   * that must not be cropped — a wordmark, say — and pads it inside
   * the frame instead of filling it.
   */
  imageFit?: "cover" | "contain";
  /**
   * Link-preview image, where `image` is artwork rather than a
   * photograph: a transparent wordmark makes a poor Open Graph card,
   * so a study using `imageFit: "contain"` can point social previews
   * at something with a full bleed. Falls back to `image`.
   */
  shareImage?: string;
  /**
   * Client wordmark. `logoDark` means the artwork itself is dark, so it needs
   * a white plate to stay legible; leave it off for light artwork, which gets
   * the black plate instead. (The comment here used to state the inverse — the
   * rendering has always keyed off "dark artwork → white plate".)
   */
  logo?: string;
  logoDark?: boolean;

  /**
   * Optional: the year the work shipped. No brief has supplied one yet,
   * so every study leaves it out and the project strip shows no year
   * rather than a guessed one.
   */
  year?: string;

  /**
   * Optional: the client's own words, approved for publication. Rendered
   * on the study only when present — no brief has supplied one yet, and
   * a quote is never written on a client's behalf.
   */
  testimonial?: {
    quote: string;
    /** Who said it, e.g. "Operations Manager". */
    name: string;
    /** Defaults to the study's client. */
    company?: string;
  };

  /**
   * Optional: the landing-page headline the brief supplies for the index
   * ("Multiple freight services. One clear digital experience."). Cards
   * fall back to the closing title where a brief gave none.
   */
  headline?: string;
  /** Index-card copy — the one-line pitch shown on /case-studies. */
  excerpt: string;
  /** Index-card tags: the services delivered, kept short. */
  tags: readonly string[];
  /** Index-card sector label. */
  sector: string;

  /**
   * The client's own service portfolio, lifted from the enumeration the
   * brief already makes in §2 — what *they* sell, not what DigiClicks
   * delivered (that is `tags`). Drives the reel on the client plate.
   */
  clientServices?: readonly string[];

  /**
   * Optional: the spec sheet's lists, where the brief enumerates more
   * than a flat service list — divisions, fleet, sectors, the pages of a
   * booklet — or describes each service in a line. Supersedes
   * `clientServices` on the spec sheet when present.
   */
  specLists?: readonly SpecList[];

  /** §2 — about the client and product overview, merged per the format. */
  about: {
    intro: readonly string[];
    businessOverview: readonly string[];
    /** Omit where the brief covers the same ground in §3 or §4. */
    projectSummary?: readonly string[];
  };

  /**
   * How §3 and §4 are laid out.
   * - "split" (default) — two sections: Business challenges, then Our solution.
   * - "merged" — one section carrying a facing Challenges | Solutions ledger,
   *   with the solution overview, approach and implementation beneath it.
   *   Requires `challenges.pairs`.
   */
  challengeSolutionLayout?: "split" | "merged";

  /** §3 — business challenges, paired with their solutions. */
  challenges: {
    /** Optional framing paragraphs above the table. */
    lead?: readonly string[];
    /** Column headings — some briefs use "Business Priority / DigiClicks Response". */
    challengeLabel?: string;
    solutionLabel?: string;
    /** Empty when the brief framed the section as priorities rather than pairs. */
    pairs?: readonly ChallengePair[];
    /** Optional priority checklist, used where the brief supplied one. */
    priorities?: {
      title: string;
      items: readonly string[];
    };
  };

  /** §4 — our solution: overview, approach, implementation. */
  solution: {
    overview: readonly string[];
    approach: {
      copy: readonly string[];
      /** Optional checklist rendered beneath the approach copy. */
      points?: readonly string[];
      /** Optional copy the brief sets after its checklist. */
      after?: readonly string[];
    };
    /**
     * Optional: a study documenting a company rather than a project has
     * no build to describe, and would otherwise have to invent one. The
     * approach card runs full width when this is absent.
     */
    implementation?: readonly string[];
  };

  /** §5 — key features / functional highlights. */
  features: readonly Feature[];
  /** Optional: the brief's own line introducing the features. */
  featuresLead?: string;

  /**
   * How §6 is laid out.
   * - "cards" (default) — a compact card per category.
   * - "bands" — a full-width band per category, capabilities left and
   *   logo tiles right. Implied by any group carrying `tools`, since a
   *   card is too tight to hold logos.
   */
  stackLayout?: "cards" | "bands";

  /** §6 — technology stack, grouped. */
  stack: readonly StackGroup[];

  /** §7 — business results. */
  results: {
    /** Client-supplied numbers only. Omitted when the brief had none. */
    kpis?: readonly Kpi[];
    /** Optional paragraph introducing the KPI ledger. */
    kpiNote?: string;
    /** Optional: a study with a strong figure ledger may carry no cards. */
    impact?: readonly Impact[];
    /**
     * How the outcomes are laid out.
     * - "cards" (default) — a grid of numbered cards.
     * - "timeline" — the drawn spine used by the services process
     *   section, with a node per outcome.
     */
    impactLayout?: "cards" | "timeline";
    /** Decorative photograph behind the timeline. Held very faint. */
    impactBackdrop?: string;
    /** Optional "performance improvements" narrative. */
    performance?: readonly string[];
  };

  /** §8 — project gallery, grouped by surface. */
  gallery: readonly Group[];

  /** §9 — the closing statement. */
  closing: {
    title: string;
    copy: readonly string[];
  };

  /**
   * Present on one study only: Dee Gee Graphics, our own parent
   * company, whose brief documents a two-unit business structure
   * rather than a client engagement. The renderer reads it to fill the
   * approach with the six-stage method (`features`), the solution with
   * the two units, and the results with the company's own scale. Every
   * other study leaves it undefined.
   */
  ecosystem?: EcosystemContent;

  /** Metadata for the route. */
  seo: {
    title: string;
    description: string;
  };
};

export type BriefBlock =
  | { kind: "heading"; level: 2 | 3 | 4; text: string }
  | { kind: "paragraph"; text: string }
  | { kind: "field"; label: string; value: string }
  | { kind: "list"; items: readonly string[] }
  | { kind: "gallery"; text: string };

/** Approved briefs keep their own headings, paragraphs and lists in source order. */
export type DocumentCaseStudy = Pick<
  CaseStudy,
  "slug" | "client" | "title" | "excerpt" | "headline" | "sector" | "meta" | "gallery" | "seo" | "titleAccent" | "shareImage"
> &
  Partial<Pick<CaseStudy, "image" | "imageAlt">> & {
    headline: string;
    subtitle?: string;
    landing: { name: string; sector?: string; services?: string };
    brief: readonly BriefBlock[];
  };

export type Study = CaseStudy | DocumentCaseStudy;
