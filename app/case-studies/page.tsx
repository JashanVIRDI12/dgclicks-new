import type { Metadata } from "next";
import localFont from "next/font/local";
import SiteFooter from "@/components/site-footer";
import CaseStudiesExperience from "@/components/case-studies/CaseStudiesExperience";
import { CASE_STUDIES } from "@/components/case-studies/studies";
import { INTRO_GUARD } from "@/components/case-studies/guard";
import { absoluteUrl, jsonLd, pageMetadata } from "@/lib/seo";

/* Satoshi carries the display type, as on the home, services, AI and
   blog routes; declared per route so only the pages that use it
   preload it. */
const satoshi = localFont({
  src: "../fonts/satoshi-variable.woff2",
  variable: "--font-satoshi",
  display: "swap",
  weight: "300 900",
  fallback: ["system-ui", "-apple-system", "Segoe UI", "sans-serif"],
});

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
  ogTitle: "DigiClicks case studies — results, on the record",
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
    <div className={`${satoshi.variable} [--font-display:var(--font-satoshi)]`}>
      {/* First-paint guard for the intro (components/case-studies/guard.ts). */}
      <script dangerouslySetInnerHTML={{ __html: INTRO_GUARD }} />
      <script
        type="application/ld+json"
        // Schema is built from local constants only — no user input reaches it.
        dangerouslySetInnerHTML={{ __html: jsonLd(listSchema) }}
      />
      <main id="main" className="bg-[#091521]">
        <CaseStudiesExperience />
      </main>
      <SiteFooter />
    </div>
  );
}
