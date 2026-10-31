import type { CaseStudy, Kpi, MetaField } from "./types";
import { CASE_STUDIES } from "./studies";
import {
  INDUSTRIES,
  NEEDS,
  contactHref,
  coverOf,
  featuredOf,
  figuresNoteOf,
  industryOf,
  liveLink,
  needsOf,
  parseFigure,
  type Cover,
  type Figure,
  type Industry,
  type Need,
} from "./presentation";

/* ————————————————————————————————————————————————————————————————
   What each section is handed — derived on the server.

   The route pages are server components; the sections are client
   components (they animate). Whatever a client component receives is
   serialised into the page, so each one is handed only the fields it
   shows, and the registry itself never reaches the browser. Read only
   by the two Experience components.
   ———————————————————————————————————————————————————————————————— */

/* ——— The index ——— */

export type Card = {
  slug: string;
  client: string;
  sector: string;
  /** The study's own closing title. */
  headline: string;
  excerpt: string;
  cover: Cover;
  needs: readonly Need[];
  industry: Industry;
  figures: Kpi[];
  figuresNote?: string;
};

export function cards(): Card[] {
  return CASE_STUDIES.map((s) => ({
    slug: s.slug,
    client: s.client,
    sector: s.sector,
    headline: s.closing.title,
    excerpt: s.excerpt,
    cover: coverOf(s),
    needs: needsOf(s),
    industry: industryOf(s),
    figures: featuredOf(s),
    ...(figuresNoteOf(s) ? { figuresNote: figuresNoteOf(s) } : {}),
  }));
}

export type TallyEntry = { slug: string; client: string; note?: string; kpi: Kpi; figure: Figure };

/** Every figure the index puts forward, with whose it is. */
export function tally(): TallyEntry[] {
  return CASE_STUDIES.flatMap((s) =>
    featuredOf(s).map((kpi) => ({
      slug: s.slug,
      client: s.client,
      ...(figuresNoteOf(s) ? { note: figuresNoteOf(s) } : {}),
      kpi,
      figure: parseFigure(kpi.value),
    })),
  );
}

export type Counts = { need: Record<Need, number>; industry: Record<Industry, number> };

export function counts(): Counts {
  const need = Object.fromEntries(NEEDS.map((n) => [n.id, 0])) as Record<Need, number>;
  const industry = Object.fromEntries(INDUSTRIES.map((i) => [i.id, 0])) as Record<Industry, number>;
  for (const s of CASE_STUDIES) {
    for (const n of needsOf(s)) need[n]++;
    industry[industryOf(s)]++;
  }
  return { need, industry };
}

/* ——— A study ——— */

export type Fact = { label: string; value: string; href?: string };

export type HeroData = {
  client: string;
  sector: string;
  title: string;
  lede: string;
  cover: Cover;
  facts: Fact[];
};

/** The project strip: the client, the study's own spec rail, the year once supplied. */
function factsOf(study: CaseStudy): Fact[] {
  const facts: Fact[] = [{ label: "Client", value: study.client }];
  for (const m of study.meta) {
    if (m.href) continue;
    facts.push({ label: m.label, value: m.value });
    if (m.label === "Industry" && study.year) facts.push({ label: "Year", value: study.year });
  }
  if (study.year && !study.meta.some((m) => m.label === "Industry")) facts.push({ label: "Year", value: study.year });
  const live = liveLink(study);
  if (live) facts.push({ label: "Live site", value: live.value, href: live.href });
  return facts;
}

export function heroOf(study: CaseStudy): HeroData {
  return {
    client: study.client,
    sector: study.sector,
    title: study.title,
    lede: study.overview[0],
    cover: coverOf(study),
    facts: factsOf(study),
  };
}

export type StoryData = Pick<
  CaseStudy,
  "client" | "sector" | "about" | "challenges" | "solution" | "features" | "stack" | "results" | "clientServices"
> & {
  ecosystem?: Omit<NonNullable<CaseStudy["ecosystem"]>, "plate">;
};

export function storyOf(study: CaseStudy): StoryData {
  const { client, sector, about, challenges, solution, features, stack, results, clientServices, ecosystem } = study;
  const story: StoryData = { client, sector, about, challenges, solution, features, stack, results };
  if (clientServices) story.clientServices = clientServices;
  if (ecosystem) {
    const { plate: _plate, ...rest } = ecosystem;
    story.ecosystem = rest;
  }
  return story;
}

export type GalleryData = Pick<CaseStudy, "client" | "gallery"> & { domain?: string };

export function galleryOf(study: CaseStudy): GalleryData {
  const domain = liveLink(study)?.value;
  return { client: study.client, gallery: study.gallery, ...(domain ? { domain } : {}) };
}

export type CloseData = Pick<CaseStudy, "slug" | "client" | "closing" | "testimonial"> & {
  live?: MetaField;
  contact: string;
};

export function closeOf(study: CaseStudy): CloseData {
  const live = liveLink(study);
  return {
    slug: study.slug,
    client: study.client,
    closing: study.closing,
    ...(study.testimonial ? { testimonial: study.testimonial } : {}),
    ...(live ? { live } : {}),
    contact: contactHref(study),
  };
}

export type NextData = { slug: string; client: string; headline: string; cover: Cover };

export function nextOf(study: CaseStudy): NextData {
  return { slug: study.slug, client: study.client, headline: study.closing.title, cover: coverOf(study) };
}
