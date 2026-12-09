import type { Metadata } from "next";
import localFont from "next/font/local";
import { notFound } from "next/navigation";
import SiteFooter from "@/components/site-footer";
import CaseStudyExperience from "@/components/case-studies/CaseStudyExperience";
import {
  CASE_STUDIES,
  getCaseStudy,
  getNeighbours,
} from "@/components/case-studies/studies";
import { INTRO_GUARD } from "@/components/case-studies/guard";
import { coverOf } from "@/components/case-studies/presentation";
import { ORG_REF, absoluteUrl, jsonLd, pageMetadata } from "@/lib/seo";

/* Satoshi carries the display type, as on the index; declared per route
   so only the pages that use it preload it. */
const satoshi = localFont({
  src: "../../fonts/satoshi-variable.woff2",
  variable: "--font-satoshi",
  display: "swap",
  weight: "300 900",
  fallback: ["system-ui", "-apple-system", "Segoe UI", "sans-serif"],
});

type Params = { params: { slug: string } };

/* Every study is known at build time, so the whole set is static. */
export function generateStaticParams() {
  return CASE_STUDIES.map((s) => ({ slug: s.slug }));
}

/* `export const dynamicParams = false` used to sit here. Do not put it
   back: with `output: "export"` it makes `next dev` throw a 500 on every
   study page — misleadingly reported as a missing generateStaticParams().
   Next 14 derives the route's fallback mode from dynamicParams, and only
   the value it computes for `true` satisfies the check the export path
   asserts (see next/dist/build/utils.js buildAppStaticPaths, and the
   `fallbackMode !== "static"` throw in base-server.js).

   Nothing is lost by dropping it. A static export only writes HTML for
   the params generateStaticParams returns, so a slug that is not in
   CASE_STUDIES has no file on the host and 404s anyway — which is the
   behaviour the registry comment in components/case-studies/studies
   relies on. The notFound() guard below covers it in dev. */

export function generateMetadata({ params }: Params): Metadata {
  const study = getCaseStudy(params.slug);
  if (!study) return {};

  /* A study whose lead image is artwork can nominate something with a
     full bleed for link previews; everything else shares its lead
     photograph. */
  return pageMetadata({
    title: study.seo.title,
    description: study.seo.description,
    path: `/case-studies/${study.slug}`,
    image: study.shareImage ?? study.image,
    imageAlt: study.imageAlt,
    type: "article",
  });
}

export default function CaseStudyPage({ params }: Params) {
  const study = getCaseStudy(params.slug);
  if (!study) notFound();

  const { next } = getNeighbours(study.slug);
  const image = study.shareImage ?? coverOf(study)?.lg;

  /* Article + breadcrumb schema, generated from the same source the
     page renders — the markup and the structured data cannot drift. */
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: study.title,
    description: study.seo.description,
    about: study.client,
    articleSection: "Case study",
    ...(image ? { image: absoluteUrl(image) } : {}),
    author: { "@type": "Organization", name: "DigiClicks" },
    publisher: ORG_REF,
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Case studies",
        item: absoluteUrl("/case-studies"),
      },
      {
        "@type": "ListItem",
        position: 2,
        name: study.client,
        item: absoluteUrl(`/case-studies/${study.slug}`),
      },
    ],
  };

  return (
    <div className={`${satoshi.variable} [--font-display:var(--font-satoshi)]`}>
      {/* First-paint guard for the intro (components/case-studies/guard.ts). */}
      <script dangerouslySetInnerHTML={{ __html: INTRO_GUARD }} />
      <script
        type="application/ld+json"
        // Schema is built from local constants only — no user input reaches it.
        dangerouslySetInnerHTML={{ __html: jsonLd(articleSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbSchema) }}
      />
      <main id="main" className="bg-[#091521]">
        <CaseStudyExperience study={study} next={next} />
      </main>
      <SiteFooter />
    </div>
  );
}
