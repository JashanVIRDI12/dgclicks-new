import type { CaseStudy, ChallengePair, Feature, Kpi, MetaField, SpecList, Study } from "./types";
import { CASE_STUDIES } from "./studies";
import {
  INDUSTRIES,
  NEEDS,
  contactHref,
  coverOf,
  featuredOf,
  figuresNoteOf,
  fullOf,
  industryOf,
  liveLink,
  needsOf,
  parseFigure,
  siteOf,
  type Cover,
  type Figure,
  type Industry,
  type Need,
  type Shot,
  type SitePair,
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
  cover?: Cover;
  landing?: { services?: string };
  needs: readonly Need[];
  industry: Industry;
  figures: Kpi[];
  figuresNote?: string;
};

export function cards(): Card[] {
  return CASE_STUDIES.map((s) => ({
    slug: s.slug,
    client: "brief" in s ? s.landing.name : s.client,
    sector: "brief" in s ? s.landing.sector ?? "" : s.sector,
    headline: "brief" in s ? s.headline : s.headline ?? s.closing.title,
    excerpt: s.excerpt,
    cover: coverOf(s),
    ...("brief" in s ? { landing: { services: s.landing.services } } : {}),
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
  /** The phrase of the title set in the client's colour. */
  accent: string;
  lede: string;
  cover?: Cover;
  documentCopy?: boolean;
  site?: SitePair;
  live?: MetaField;
};

export function heroOf(study: Study): HeroData {
  const site = siteOf(study);
  const live = liveLink(study);
  return {
    client: study.client,
    sector: study.sector,
    title: study.title,
    accent: study.titleAccent ?? study.client,
    lede: "brief" in study ? study.subtitle ?? "" : study.overview[0],
    documentCopy: "brief" in study,
    cover: coverOf(study),
    ...(site ? { site } : {}),
    ...(live ? { live } : {}),
  };
}

/* ——— The spec sheet ——— */

export type SpecsData = {
  client: string;
  sector: string;
  /** Where the study sits in the registry, e.g. "03". */
  file: string;
  of: string;
  /** The study's own spec rail, less the services (shown as `tags`) and the live link. */
  facts: Fact[];
  live?: Fact;
  tags: readonly string[];
  lists: readonly SpecList[];
};

export function specsOf(study: CaseStudy): SpecsData {
  const facts: Fact[] = [];
  for (const m of study.meta) {
    if (m.href || /services/i.test(m.label)) continue;
    facts.push({ label: m.label, value: m.value });
  }
  if (study.year) facts.push({ label: "Year", value: study.year });
  const link = liveLink(study);
  const live = link ? { label: link.preview ? "Preview" : "Live site", value: link.value, href: link.href } : undefined;

  const lists: readonly SpecList[] =
    study.specLists ??
    (study.clientServices
      ? [{ title: "Their services", kind: "sell", items: study.clientServices.map((name) => ({ name })) }]
      : []);

  const i = CASE_STUDIES.findIndex((s) => s.slug === study.slug);
  const pad = (n: number) => String(n).padStart(2, "0");
  return {
    client: study.client,
    sector: study.sector,
    file: pad(i + 1),
    of: pad(CASE_STUDIES.length),
    facts,
    ...(live ? { live } : {}),
    tags: study.tags,
    lists,
  };
}

/* ——— Digi's debrief ——— */

export type DebriefData = {
  client: string;
  pairs: readonly ChallengePair[];
  challengeLabel: string;
  solutionLabel: string;
};

export function debriefOf(study: CaseStudy): DebriefData {
  return {
    client: study.client,
    pairs: study.challenges.pairs ?? [],
    challengeLabel: study.challenges.challengeLabel ?? "The challenge",
    solutionLabel: study.challenges.solutionLabel ?? "What we did",
  };
}

/* ——— The build ——— */

export type BuildData = {
  client: string;
  domain?: string;
  href?: string;
  preview?: boolean;
  full?: Shot & { alt: string };
  lead?: string;
  /** Empty for the ecosystem study, whose features are its method. */
  features: readonly Feature[];
};

export function buildOf(study: CaseStudy): BuildData {
  const live = liveLink(study);
  const full = fullOf(study);
  return {
    client: study.client,
    ...(live ? { domain: live.value, href: live.href, preview: live.preview } : {}),
    ...(full ? { full } : {}),
    ...(study.featuresLead ? { lead: study.featuresLead } : {}),
    features: study.ecosystem ? [] : study.features,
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

export function galleryOf(study: Study): GalleryData {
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

export type NextData = { slug: string; client: string; headline: string; cover?: Cover };

export function nextOf(study: Study): NextData {
  const headline = "brief" in study ? study.headline : study.headline ?? study.closing.title;
  return { slug: study.slug, client: study.client, headline, cover: coverOf(study) };
}
