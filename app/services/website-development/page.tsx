import type { Metadata } from "next";
import SiteFooter from "@/components/site-footer";
import WebDevExperience from "@/components/services/website-development/WebDevExperience";
import { FAQS } from "@/components/services/website-development/data";

export const metadata: Metadata = {
  title: "Website Design & Development Company in Canada | DigiClicks",
  description:
    "DigiClicks is a trusted Website Design Company and Website Design and Development Company in Canada, creating modern, responsive websites tailored to your business goals.",
  keywords: [
    "website design company",
    "website design and development company",
    "web development company",
    "website design services",
    "small business website design",
    "custom website design",
    "website development company",
    "ecommerce website development",
    "website development services",
    "responsive website design",
    "custom web development",
    "business website development",
    "web app development company",
    "custom web app development service",
  ],
  alternates: { canonical: "/services/website-development" },
  openGraph: {
    title: "Website Design & Development Company in Canada | DigiClicks",
    description:
      "Custom website design and development that combines exceptional design, seamless functionality, and measurable business results.",
    url: "/services/website-development",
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
  serviceType: "Website Design & Development",
  name: "Website Design & Development Services",
  description:
    "Custom website design, responsive web development, WordPress and eCommerce builds, website redesign, speed optimization, and ongoing maintenance for businesses across Canada.",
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

export default function WebsiteDevelopmentPage() {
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
        <WebDevExperience />
      </main>
      <SiteFooter />
    </div>
  );
}
