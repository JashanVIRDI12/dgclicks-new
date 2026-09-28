import type { Metadata } from "next";
import SiteFooter from "@/components/site-footer";
import CaseStudiesExperience from "@/components/case-studies/CaseStudiesExperience";
import { CASE_STUDIES } from "@/components/case-studies/studies";
import { absoluteUrl, jsonLd, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Case Studies | DigiClicks",
  description:
    "Website design, SEO, paid advertising, social media and brand production work for Canadian transportation, freight and logistics businesses — documented end to end.",
  path: "/case-studies",
  keywords: [
    "digital marketing case studies",
    "website design case study",
    "logistics website case study",
    "seo case study canada",
    "transportation marketing case study",
  ],
  ogDescription:
    "See what happens when strategy gets put to work — the thinking, execution, and outcomes behind selected DigiClicks projects.",
});

/* ItemList schema built from the same registry the page renders, so the
   listing and the structured data can never disagree. */
const listSchema = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "DigiClicks case studies",
  itemListElement: CASE_STUDIES.map((s, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: `${s.client} — ${s.title}`,
    url: absoluteUrl(`/case-studies/${s.slug}`),
  })),
};

export default function CaseStudiesPage() {
  return (
    <div>
      <script
        type="application/ld+json"
        // Schema is built from local constants only — no user input reaches it.
        dangerouslySetInnerHTML={{ __html: jsonLd(listSchema) }}
      />
      <main id="main" className="bg-[#070707] text-white">
        <CaseStudiesExperience />
      </main>
      <SiteFooter />
    </div>
  );
}
