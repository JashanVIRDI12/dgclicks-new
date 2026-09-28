import type { Metadata } from "next";
import SiteFooter from "@/components/site-footer";
import AiExperience from "@/components/services/ai-solutions/AiExperience";
import { FAQS } from "@/components/services/ai-solutions/data";
import { ORG_REF, absoluteUrl, jsonLd, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "AI Solutions for Business | Automation & Custom AI | DigiClicks",
  description:
    "Transform the way your business operates with practical AI solutions from DigiClicks. Automate workflows, improve customer experiences, connect business systems, and build custom AI capabilities around your needs.",
  path: "/services/ai-solutions",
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
  ogDescription:
    "Intelligent systems that automate work, connect processes, support better decisions, and help your people accomplish more.",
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
  serviceType: "Artificial Intelligence Solutions",
  name: "AI Solutions",
  description:
    "AI business automation, chatbot development, workflow automation, content generation, customer support solutions, data analytics, process optimization, integration services, custom AI development, and AI strategy consulting for businesses across Canada.",
  areaServed: { "@type": "Country", name: "Canada" },
  url: absoluteUrl("/services/ai-solutions"),
  provider: ORG_REF,
};

export default function AiSolutionsPage() {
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
        <AiExperience />
      </main>
      <SiteFooter />
    </div>
  );
}
