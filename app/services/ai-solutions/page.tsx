import type { Metadata } from "next";
import SiteFooter from "@/components/site-footer";
import AiExperience from "@/components/services/ai-solutions/AiExperience";
import { FAQS } from "@/components/services/ai-solutions/data";

export const metadata: Metadata = {
  title: "AI Solutions for Business | Automation & Custom AI | DigiClicks",
  description:
    "Transform the way your business operates with practical AI solutions from DigiClicks. Automate workflows, improve customer experiences, connect business systems, and build custom AI capabilities around your needs.",
  keywords: [
    "ai solutions",
    "ai solutions development",
    "ai development services",
    "ai solutions company",
    "custom ai solutions",
    "custom ai development",
    "generative ai solutions",
    "ai chatbot development",
    "ai consulting services",
  ],
  alternates: { canonical: "/services/ai-solutions" },
  openGraph: {
    title: "AI Solutions for Business | Automation & Custom AI | DigiClicks",
    description:
      "Intelligent systems that automate work, connect processes, support better decisions, and help your people accomplish more.",
    url: "/services/ai-solutions",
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
  serviceType: "Artificial Intelligence Solutions",
  name: "AI Solutions",
  description:
    "AI business automation, chatbot development, workflow automation, content generation, customer support solutions, data analytics, process optimization, integration services, custom AI development, and AI strategy consulting for businesses across Canada.",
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

export default function AiSolutionsPage() {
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
        <AiExperience />
      </main>
      <SiteFooter />
    </div>
  );
}
