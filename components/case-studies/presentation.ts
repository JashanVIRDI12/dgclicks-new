import type { Kpi, Study } from "./types";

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
export type Industry = "freight" | "towing" | "passenger" | "print";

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
  { id: "towing", label: "Towing & recovery" },
  { id: "passenger", label: "Passenger transport" },
  { id: "print", label: "Printing" },
];

/** The contact form's service chips (components/contact/ContactExperience). */
type ContactService = "Website Development" | "SEO" | "Performance Marketing" | "Social Media" | "Creative Design";

/**
 * The client's own brand world, worn by a study's navy sections (the
 * masthead, the spec sheet, Digi's debrief, the rail) so each study
 * reads as that business rather than as a template. Sampled from the
 * live site; the same worlds the home page's "stack of worlds" uses.
 */
export type World = {
  /** The sheet, as a CSS background. */
  bg: string;
  /** Its deepest colour: edges, device chrome, the section seams. */
  base: string;
  /** The client's signature colour: rules, dots, fills. Never body text. */
  accent: string;
  /** A tint of it that reads as text on `bg` (≥ 4.5:1). */
  ink: string;
};

/** A capture at its true pixel size. */
export type Shot = { src: string; width: number; height: number };

/** The live home page on both devices, for the masthead. */
export type SitePair = { desktop: Shot; phone: Shot; alt: string };

type Filing = {
  cover?: Cover;
  world: World;
  /** The live home page, desktop and phone, laid over the masthead photograph. */
  site?: SitePair;
  /** The whole home page in one long capture, scrolled by "the build". */
  full?: Shot & { alt: string };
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

/** The home page pair captured for the home page's work section (public/gallery/home). */
function homePair(slug: string, alt: string, desktopH = 937, phoneH = 969): SitePair {
  return {
    desktop: { src: `/gallery/home/${slug}-desktop.webp`, width: 1800, height: desktopH },
    phone: { src: `/gallery/home/${slug}-phone.webp`, width: 540, height: phoneH },
    alt,
  };
}

const FILING: Record<string, Filing> = {
  "active-coach": {
    world: {
      bg: "radial-gradient(120% 95% at 76% 38%, #2A2D33 0%, #141518 50%, #0A0B0D 100%)",
      base: "#0A0B0D",
      accent: "#CDD2DA",
      ink: "#CDD2DA",
    },
    site: homePair("active-coach", "Active Coach home page — Toronto's trusted luxury coach service for premium travel — over a Prevost coach, with call and online quote buttons"),
    full: { src: "/gallery/active-coach/site-full.webp", width: 1000, height: 7587, alt: "The whole Active Coach home page, from the coach hero and reviews through charter services, routes and summer trips to the footer" },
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
    world: {
      bg: "radial-gradient(120% 95% at 76% 34%, #62429A 0%, #3A2560 48%, #211434 100%)",
      base: "#1A0F2B",
      accent: "#B18CF0",
      ink: "#D6C4F5",
    },
    site: homePair("harrier-transport", "Harrier Transport home page — Crafting the future of Canadian transport — under a giant HARRIER wordmark and a line of trucks at dusk"),
    full: { src: "/gallery/harrier/site-full.webp", width: 1000, height: 6255, alt: "The whole Harrier Transport home page, from the HARRIER wordmark through services, proof figures, equipment, the five-step process and testimonials to the quote form" },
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
    world: {
      bg: "radial-gradient(120% 95% at 76% 38%, #4A1418 0%, #1C0A0C 52%, #0B0607 100%)",
      base: "#0B0607",
      accent: "#E0181F",
      ink: "#FF7A7E",
    },
    site: {
      desktop: { src: "/gallery/phantom/mockup-services-desktop.webp", width: 1920, height: 823 },
      phone: { src: "/gallery/phantom/mockup-services.webp", width: 592, height: 1030 },
      alt: "Phantom Logistics services page on desktop and mobile",
    },
    full: { src: "/gallery/phantom/site-full.webp", width: 1000, height: 3117, alt: "The Phantom Logistics home page, from the truck lineup through trucking services, department contacts, testimonials and the footer" },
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
  "hk-united": {
    cover: {
      lg: "/images/case-studies/hk-united-lg.webp",
      sm: "/images/case-studies/hk-united-sm.webp",
      width: 1920,
      height: 1080,
      alt: "HK United's fleet of blue dump trucks lined up outside the Mississauga yard",
      position: "50% 62%",
    },
    world: {
      bg: "radial-gradient(120% 95% at 76% 34%, #2334AE 0%, #141E6E 50%, #090E36 100%)",
      base: "#090E36",
      accent: "#E5333A",
      ink: "#AEB8FF",
    },
    site: {
      desktop: { src: "/gallery/hk-united/home-desktop.webp", width: 1440, height: 900 },
      phone: { src: "/gallery/hk-united/home-phone.webp", width: 540, height: 1343 },
      alt: "HK United homepage with the bulk haulage headline over a convoy of blue trucks on an Ontario highway",
    },
    full: { src: "/gallery/hk-united/site-full.webp", width: 1000, height: 7183, alt: "The HK United homepage from the highway convoy through its haulage services, fleet, safety practices, testimonials, quote form and FAQs to the footer" },
    needs: ["web"],
    industry: "freight",
    service: "Website Development",
  },
  "payless-towing": {
    cover: {
      lg: "/images/case-studies/payless-towing-lg.webp",
      sm: "/images/case-studies/payless-towing-sm.webp",
      width: 1600,
      height: 900,
      alt: "A Payless Towing heavy wrecker in navy, red and white towing a tractor unit",
      position: "58% 60%",
    },
    world: {
      bg: "radial-gradient(120% 95% at 76% 34%, #22407F 0%, #142656 50%, #0A1433 100%)",
      base: "#0A1433",
      accent: "#FC5000",
      ink: "#FF8A4C",
    },
    site: homePair("payless-towing", "Payless Towing home page — Built for the heavy jobs. Ready for every road. — with a call-for-assistance button and the 24/7 dispatch number"),
    full: { src: "/gallery/payless-towing/site-full.webp", width: 1000, height: 7776, alt: "The whole Payless Towing home page, from the highway hero through services, the dispatch steps, service area and FAQs to the footer" },
    needs: ["web", "print"],
    industry: "towing",
    service: "Website Development",
  },
  "prince-george-towing": {
    cover: {
      lg: "/images/case-studies/prince-george-towing-lg.webp",
      sm: "/images/case-studies/prince-george-towing-sm.webp",
      width: 1600,
      height: 900,
      alt: "A Prince George Towing heavy wrecker in white and maroon livery against a stand of pines",
      position: "50% 58%",
    },
    world: {
      bg: "radial-gradient(120% 95% at 76% 34%, #22406E 0%, #10244A 50%, #07142E 100%)",
      base: "#07142E",
      accent: "#F85A12",
      ink: "#FF9A62",
    },
    site: homePair("prince-george-towing", "Prince George Towing home page — Towing and heavy recovery in Prince George, BC — with the dispatch number 778-281-0200", 950, 997),
    full: { src: "/gallery/prince-george-towing/site-full.webp", width: 1000, height: 4131, alt: "The whole Prince George Towing home page, from the headline through the heavy-towing checklist, the dispatch steps, the highway map and FAQs to the call-dispatch close" },
    needs: ["web", "ads"],
    industry: "towing",
    service: "Performance Marketing",
  },
  "bridge-for-freight": {
    world: {
      bg: "radial-gradient(120% 95% at 76% 38%, #3B3637 0%, #1F1E20 52%, #111112 100%)",
      base: "#111112",
      accent: "#E0323F",
      ink: "#FF7C85",
    },
    site: homePair("bridge-for-freight", "Bridge for Freight home page — Freight coordinated. Delivered with precision. — over a branded trailer"),
    full: { src: "/gallery/bridge-for-freight/site-full.webp", width: 1000, height: 5006, alt: "The whole Bridge for Freight home page, from the hero through the supply-chain services, sectors, process and testimonials to the footer" },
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
  "label-bros": {
    /* Product lineup from https://labelbros.ca/opengraph-image.jpg. */
    cover: {
      lg: "/images/case-studies/label-bros-lg.webp",
      sm: "/images/case-studies/label-bros-sm.webp",
      width: 1200,
      height: 630,
      alt: "LabelBros product labels on olive oil, kombucha, jam, coffee, a candle and a dropper bottle",
    },
    world: {
      bg: "radial-gradient(120% 95% at 76% 34%, #2D4FEA 0%, #1A36C4 48%, #0D1C78 100%)",
      base: "#0D1C78",
      accent: "#FFD21F",
      ink: "#FFE07A",
    },
    site: homePair("label-bros", "LabelBros home page — Print your brand. Make it stick. — under a scatter of sample labels and stickers", 950, 997),
    full: { src: "/gallery/label-bros/site-full.webp", width: 1000, height: 8765, alt: "The whole LabelBros home page, from the sticker hero and label calculator through labels by product and format, materials, bulk pricing, the four ordering steps, stickers by material, reviews and FAQs to the footer" },
    needs: ["web", "seo", "ads", "social", "brand"],
    industry: "print",
    service: "Website Development",
  },
  "dee-gee-graphics": {
    world: {
      bg: "radial-gradient(120% 95% at 76% 38%, #2E2720 0%, #17130F 52%, #0B0A08 100%)",
      base: "#0B0A08",
      accent: "#C9A257",
      ink: "#DDBB84",
    },
    site: homePair("dee-gee-graphics", "Dee Gee Graphics home page on desktop and mobile"),
    full: { src: "/gallery/deegeegraphics/site-full.webp", width: 1000, height: 8069, alt: "The whole Dee Gee Graphics home page, from the wrapped van hero through services, projects, the three-step process and service areas to the footer" },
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

/** The house navy, for a study filed without a world of its own. */
const NAVY: World = {
  bg: "radial-gradient(80% 60% at 50% 0%, #10264A 0%, #091521 70%)",
  base: "#091521",
  accent: "#CEDB58",
  ink: "#8EC3F2",
};

function filing(study: Study): Filing {
  const f = FILING[study.slug];
  if (f) return f;
  /* A study added without a filing still renders: its own lead image,
     filed under websites, with no figures put forward. */
  return {
    cover: study.image ? { lg: study.image, sm: study.image, width: 1600, height: 1000, alt: study.imageAlt ?? "" } : undefined,
    world: NAVY,
    needs: ["web"],
    industry: "freight",
    service: "Website Development",
  };
}

export const coverOf = (study: Study) => filing(study).cover;
export const needsOf = (study: Study) => filing(study).needs;
export const industryOf = (study: Study) => filing(study).industry;
export const figuresNoteOf = (study: Study) => filing(study).figuresNote;
export const worldOf = (study: Study) => filing(study).world;
export const siteOf = (study: Study) => filing(study).site;
export const fullOf = (study: Study) => filing(study).full;

/** The study's own figures, in the order the index puts them forward. */
export function featuredOf(study: Study): Kpi[] {
  if ("brief" in study) return [];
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
export function liveLink(study: Study) {
  return study.meta.find((m) => m.href);
}

/** "Start a project like this": the work order pre-filled for the visitor. */
export function contactHref(study: Study) {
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
