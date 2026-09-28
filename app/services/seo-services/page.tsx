import type { Metadata } from "next";
import SiteFooter from "@/components/site-footer";
import SeoExperience from "@/components/services/seo-services/SeoExperience";
import { FAQS } from "@/components/services/seo-services/data";
import { ORG_REF, absoluteUrl, jsonLd, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Professional SEO Services in Canada | DigiClicks",
  description:
    "Looking for reliable SEO Services in Canada? DigiClicks helps businesses increase organic traffic, improve Google rankings, and generate qualified leads through data-driven SEO strategies.",
  path: "/services/seo-services",
  keywords: [
    "seo services",
    "seo agency",
    "seo company",
    "local seo services",
    "search engine optimization services",
    "professional seo services",
    "content marketing services",
    "link building services",
    "technical seo services",
    "seo consulting services",
    "organic seo services",
  ],
  ogDescription:
    "SEO services that improve search visibility, attract qualified traffic, and generate sustainable growth through strategic optimization and data-driven execution.",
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
  serviceType: "Search Engine Optimization",
  name: "SEO Services",
  description:
    "Technical SEO, on-page and off-page optimization, local and eCommerce SEO, keyword research, content optimization, link building, AI search optimization, and SEO consulting for businesses across Canada.",
  areaServed: { "@type": "Country", name: "Canada" },
  url: absoluteUrl("/services/seo-services"),
  provider: ORG_REF,
};

export default function SeoServicesPage() {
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
        <SeoExperience />
      </main>
      <SiteFooter />
    </div>
  );
}
