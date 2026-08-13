import type { Metadata } from "next";
import SiteFooter from "@/components/site-footer";
import PmExperience from "@/components/services/performance-marketing/PmExperience";
import { FAQS } from "@/components/services/performance-marketing/data";

export const metadata: Metadata = {
  title: "Performance Marketing Agency | PPC & Paid Media Services | DigiClicks",
  description:
    "Turn advertising spend into measurable business opportunities with DigiClicks. Build, track, optimize, and scale paid campaigns across Google, Meta, LinkedIn, and more.",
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
  alternates: { canonical: "/services/performance-marketing" },
  openGraph: {
    title: "Performance Marketing Agency | PPC & Paid Media Services | DigiClicks",
    description:
      "Paid campaigns planned, managed, and optimized around the outcomes that matter — qualified leads, purchases, revenue, and customer acquisition.",
    url: "/services/performance-marketing",
    type: "website",
    locale: "en_CA",
  },
};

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
  provider: {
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

export default function PerformanceMarketingPage() {
  return (
    <div>
      <script
        type="application/ld+json"
        // Schema is built from local constants only — no user input reaches it.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <main id="main" className="bg-[#070707] text-white">
        <PmExperience />
      </main>
      <SiteFooter />
    </div>
  );
}
