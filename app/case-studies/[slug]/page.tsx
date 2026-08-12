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

export const dynamicParams = false;

export function generateMetadata({ params }: Params): Metadata {
  const study = getCaseStudy(params.slug);
  if (!study) return {};

  const url = `/case-studies/${study.slug}`;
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
      images: [{ url: study.image, alt: study.imageAlt }],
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
