import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SiteFooter from "@/components/site-footer";
import CaseStudyExperience from "@/components/case-studies/CaseStudyExperience";
import {
  CASE_STUDIES,
  getCaseStudy,
  getNeighbours,
} from "@/components/case-studies/studies";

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

  const url = `/case-studies/${study.slug}`;
  /* A study whose lead image is artwork can nominate something with a
     full bleed for link previews; everything else shares its lead
     photograph. */
  const share = study.shareImage ?? study.image;
  return {
    title: study.seo.title,
    description: study.seo.description,
    alternates: { canonical: url },
    openGraph: {
      title: study.seo.title,
      description: study.seo.description,
      url,
      type: "article",
      locale: "en_CA",
      images: [{ url: share, alt: study.imageAlt }],
    },
  };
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
    image: study.image,
    author: { "@type": "Organization", name: "DigiClicks" },
    publisher: {
      "@type": "ProfessionalService",
      name: "DigiClicks",
      telephone: "+1-647-549-7017",
      email: "info@digiclicks.ca",
      address: {
        "@type": "PostalAddress",
        streetAddress: "12545 Coleraine Drive, Unit 9",
        addressLocality: "Caledon",
        addressRegion: "ON",
        postalCode: "L7E 3B5",
        addressCountry: "CA",
      },
    },
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Case studies",
        item: "https://digiclicks.ca/case-studies",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: study.client,
        item: `https://digiclicks.ca/case-studies/${study.slug}`,
      },
    ],
  };

  return (
    <div>
      <script
        type="application/ld+json"
        // Schema is built from local constants only — no user input reaches it.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <main id="main" className="bg-[#070707] text-white">
        <CaseStudyExperience study={study} next={next} />
      </main>
      <SiteFooter />
    </div>
  );
}
