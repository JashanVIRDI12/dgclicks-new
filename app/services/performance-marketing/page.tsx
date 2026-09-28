import type { Metadata } from "next";
import SiteFooter from "@/components/site-footer";
import PmExperience from "@/components/services/performance-marketing/PmExperience";
import { FAQS } from "@/components/services/performance-marketing/data";
import { ORG_REF, absoluteUrl, jsonLd, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Performance Marketing Agency | PPC & Paid Media Services | DigiClicks",
  description:
    "Turn advertising spend into measurable business opportunities with DigiClicks. Build, track, optimize, and scale paid campaigns across Google, Meta, LinkedIn, and more.",
  path: "/services/performance-marketing",
  keywords: [
    "performance marketing agency",
    "performance marketing services",
    "ppc management services",
    "google ads management",
    "meta ads management",
    "paid media services",
    "conversion rate optimization",
    "lead generation services",
    "paid search marketing",
    "performance marketing strategy",
  ],
  ogDescription:
    "Paid campaigns planned, managed, and optimized around the outcomes that matter — qualified leads, purchases, revenue, and customer acquisition.",
});

/* FAQPage schema, generated from the same source the page renders —
   the answers can never drift from the markup. */
const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

const serviceSchema = {
  "@context": "https://schema.org",
  "@type": "Service",
  serviceType: "Performance Marketing",
  name: "Performance Marketing Services",
  description:
    "Google Ads and Meta Ads management, LinkedIn advertising, Performance Max, Google Shopping, display and video campaigns, conversion rate optimization, landing page optimization, and analytics and tracking for businesses across Canada.",
  areaServed: { "@type": "Country", name: "Canada" },
  url: absoluteUrl("/services/performance-marketing"),
  provider: ORG_REF,
};

export default function PerformanceMarketingPage() {
  return (
    <div>
      <script
        type="application/ld+json"
        // Schema is built from local constants only — no user input reaches it.
        dangerouslySetInnerHTML={{ __html: jsonLd(serviceSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(faqSchema) }}
      />
      <main id="main" className="bg-[#070707] text-white">
        <PmExperience />
      </main>
      <SiteFooter />
    </div>
  );
}
