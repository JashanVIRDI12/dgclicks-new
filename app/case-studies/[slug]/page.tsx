import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SiteFooter from "@/components/site-footer";
import CaseStudyExperience from "@/components/case-studies/CaseStudyExperience";
import {
  CASE_STUDIES,
  getCaseStudy,
  getNeighbours,
} from "@/components/case-studies/studies";
import { ORG_REF, absoluteUrl, jsonLd, pageMetadata } from "@/lib/seo";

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

  /* Article + breadcrumb schema, generated from the same source the
     page renders — the markup and the structured data cannot drift. */
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: study.title,
    description: study.seo.description,
    about: study.client,
    articleSection: "Case study",
    image: absoluteUrl(study.image),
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
    <div>
      <script
        type="application/ld+json"
        // Schema is built from local constants only — no user input reaches it.
        dangerouslySetInnerHTML={{ __html: jsonLd(articleSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbSchema) }}
      />
      <main id="main" className="bg-[#070707] text-white">
        <CaseStudyExperience study={study} next={next} />
      </main>
      <SiteFooter />
    </div>
  );
}
