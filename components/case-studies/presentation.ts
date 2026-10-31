import type { CaseStudy, Kpi } from "./types";

/* ————————————————————————————————————————————————————————————————
   How the case study routes present the studies — never what they say.

   Everything a study says lives in studies/*.ts, in the client-approved
   wording. This file only decides how that copy is shown: which
   photograph carries a study and at what size, how the archive files it
   (what was built, which industry), and which of its own figures the
   index puts forward. No sentence below is new copy; the figures are
   looked up from the study's own `results`, so a number can only ever
   appear here if the brief supplied it.

   Covers are pre-sized (public/images/case-studies, -lg and -sm): the
   static export serves images unoptimised, so a phone would otherwise
   download the 4160px original of the Harrier photograph.

   Nothing here imports the registry, so client components can use it
   without shipping every study's copy; whatever needs the whole set is
   derived on the server in shown.ts.
   ———————————————————————————————————————————————————————————————— */

export type Cover = {
  lg: string;
  sm: string;
  /** The large file's true size, for aspect ratios. */
  width: number;
  height: number;
  alt: string;
  /** CSS object-position, where the subject sits off centre. */
  position?: string;
};

/** What a business came to us for — the archive's first filter. */
export type Need = "web" | "seo" | "ads" | "social" | "print" | "brand";
/** The archive's second filter. */
export type Industry = "freight" | "passenger" | "print";

export const NEEDS: readonly { id: Need; label: string }[] = [
  { id: "web", label: "Websites" },
  { id: "seo", label: "Search" },
  { id: "ads", label: "Paid ads" },
  { id: "social", label: "Social" },
  { id: "print", label: "Print & booklets" },
  { id: "brand", label: "Branding" },
];

export const INDUSTRIES: readonly { id: Industry; label: string }[] = [
  { id: "freight", label: "Freight & logistics" },
  { id: "passenger", label: "Passenger transport" },
  { id: "print", label: "Print & signage" },
];

/** The contact form's service chips (components/contact/ContactExperience). */
type ContactService = "Website Development" | "SEO" | "Performance Marketing" | "Social Media" | "Creative Design";

type Filing = {
  cover: Cover;
  /** Filed only under what the study's "Services delivered" names. */
  needs: readonly Need[];
  industry: Industry;
  /** Labels of the study's own KPIs to put forward, in order. */
  featured?: readonly string[];
  /** Footnote on whose figures they are, when it is not the client's. */
  figuresNote?: string;
  /** Pre-selected on the contact form from "Start a project like this". */
  service: ContactService;
};

const FILING: Record<string, Filing> = {
  "active-coach": {
    cover: {
      lg: "/images/case-studies/active-coach-lg.webp",
      sm: "/images/case-studies/active-coach-sm.webp",
      width: 1600,
      height: 1195,
      alt: "An Active Coach motor coach on a mountain highway",
      position: "38% 60%",
    },
    needs: ["web", "seo", "ads", "social", "print"],
    industry: "passenger",
    featured: [
      "Qualified leads from Google Ads campaigns",
      "Increase in organic website traffic",
      "Reduction in cost per qualified lead",
    ],
    service: "Website Development",
  },
  "harrier-transport": {
    cover: {
      lg: "/images/case-studies/harrier-transport-lg.webp",
      sm: "/images/case-studies/harrier-transport-sm.webp",
      width: 1920,
      height: 1434,
      alt: "A Harrier Transport tractor trailer on a highway at night, city lights behind",
      position: "55% 62%",
    },
    needs: ["web", "print", "social"],
    industry: "freight",
    service: "Website Development",
  },
  "phantom-logistics": {
    cover: {
      lg: "/images/case-studies/phantom-logistics-lg.webp",
      sm: "/images/case-studies/phantom-logistics-sm.webp",
      width: 1920,
      height: 1434,
      alt: "A Phantom Logistics tractor trailer at a freight terminal at dusk",
      position: "62% 58%",
    },
    needs: ["web", "print"],
    industry: "freight",
    service: "Website Development",
  },
  "bridge-for-freight": {
    cover: {
      lg: "/images/case-studies/bridge-for-freight-lg.webp",
      sm: "/images/case-studies/bridge-for-freight-sm.webp",
      width: 1280,
      height: 955,
      alt: "A Bridge for Freight truck crossing a bridge at night",
      position: "60% 55%",
    },
    needs: ["web", "print"],
    industry: "freight",
    service: "Website Development",
  },
  "dee-gee-graphics": {
    /* The lit shopfront, cut landscape out of the company's own
       lookbook (gallery/deegeegraphics/lookbook-02-storefront). */
    cover: {
      lg: "/images/case-studies/dee-gee-graphics-lg.webp",
      sm: "/images/case-studies/dee-gee-graphics-sm.webp",
      width: 1920,
      height: 1080,
      alt: "The illuminated Dee Gee Graphics sign on the Caledon shopfront at dusk",
      position: "78% 50%",
    },
    needs: ["print", "brand"],
    industry: "print",
    featured: ["projects delivered", "customers served"],
    figuresNote: "Our parent company",
    service: "Creative Design",
  },
};

/** A photograph with no study behind it: on the hero only, never linked. */
export const SMARTX: Cover = {
  lg: "/images/case-studies/smartx-logistics-lg.webp",
  sm: "/images/case-studies/smartx-logistics-sm.webp",
  width: 1920,
  height: 1072,
  alt: "A SmartX Logistics truck crossing a city bridge at sunset",
  position: "40% 60%",
};

function filing(study: CaseStudy): Filing {
  const f = FILING[study.slug];
  if (f) return f;
  /* A study added without a filing still renders: its own lead image,
     filed under websites, with no figures put forward. */
  return {
    cover: { lg: study.image, sm: study.image, width: 1600, height: 1000, alt: study.imageAlt },
    needs: ["web"],
    industry: "freight",
    service: "Website Development",
  };
}

export const coverOf = (study: CaseStudy) => filing(study).cover;
export const needsOf = (study: CaseStudy) => filing(study).needs;
export const industryOf = (study: CaseStudy) => filing(study).industry;
export const figuresNoteOf = (study: CaseStudy) => filing(study).figuresNote;

/** The study's own figures, in the order the index puts them forward. */
export function featuredOf(study: CaseStudy): Kpi[] {
  const kpis = study.results.kpis ?? [];
  return (filing(study).featured ?? [])
    .map((label) => kpis.find((k) => k.label === label))
    .filter((k): k is Kpi => Boolean(k));
}

/* ——— Figures, split so they can count up ——— */

export type Figure = {
  /** The figure exactly as the brief states it, e.g. "152K+". */
  raw: string;
  prefix: string;
  /** Null when the figure is not a number ("CA + US"): it never counts. */
  value: number | null;
  decimals: number;
  suffix: string;
};

export function parseFigure(raw: string): Figure {
  const m = raw.match(/^([^\d]*)(\d[\d,]*(?:\.\d+)?)(.*)$/);
  if (!m) return { raw, prefix: "", value: null, decimals: 0, suffix: "" };
  const num = m[2].replace(/,/g, "");
  return {
    raw,
    prefix: m[1],
    value: Number(num),
    decimals: num.includes(".") ? num.split(".")[1].length : 0,
    suffix: m[3],
  };
}

/* ——— Small lookups the detail page shares ——— */

/** The live site, from whichever meta field carries the link. */
export function liveLink(study: CaseStudy) {
  return study.meta.find((m) => m.href);
}

/** "Start a project like this": the work order pre-filled for the visitor. */
export function contactHref(study: CaseStudy) {
  const q = new URLSearchParams({
    service: filing(study).service,
    brief: `I've read the ${study.client} case study and I'd like to talk about something similar for my business.`,
  });
  return `/contact/?${q.toString()}`;
}

/**
 * Heavy gallery files with a lighter twin. The Dee Gee lookbook pages
 * are 2550 × 3300 print exports (up to 545 KB each); the rail shows them
 * at under 700px tall, so it reads the 1100px versions instead.
 */
const LIGHTER: Record<string, string> = Object.fromEntries(
  ["01-cover", "02-storefront", "03-contents", "04-about", "05-production", "06-studio"].map((p) => [
    `/gallery/deegeegraphics/lookbook-${p}.webp`,
    `/images/case-studies/dgg-lookbook-${p}-1100.webp`,
  ]),
);

export const lighter = (src: string) => LIGHTER[src] ?? src;
