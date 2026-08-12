import type { Metadata } from "next";
import SiteFooter from "@/components/site-footer";
import CaseStudiesExperience from "@/components/case-studies/CaseStudiesExperience";
import { CASE_STUDIES } from "@/components/case-studies/studies";

export const metadata: Metadata = {
  title: "Case Studies | DigiClicks",
  description:
    "Website design, SEO, paid advertising, social media and brand production work for Canadian transportation, freight and logistics businesses — documented end to end.",
  keywords: [
    "digital marketing case studies",
    "website design case study",
    "logistics website case study",
    "seo case study canada",
    "transportation marketing case study",
  ],
  alternates: { canonical: "/case-studies" },
  openGraph: {
    title: "Case Studies | DigiClicks",
    description:
      "See what happens when strategy gets put to work — the thinking, execution, and outcomes behind selected DigiClicks projects.",
    url: "/case-studies",
    type: "website",
    locale: "en_CA",
  },
};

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
    url: `https://digiclicks.ca/case-studies/${s.slug}`,
  })),
};

export default function CaseStudiesPage() {
  return (
    <div>
      <script
        type="application/ld+json"
        // Schema is built from local constants only — no user input reaches it.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(listSchema) }}
      />
      <main id="main" className="bg-[#070707] text-white">
        <CaseStudiesExperience />
      </main>
      <SiteFooter />
    </div>
  );
}
