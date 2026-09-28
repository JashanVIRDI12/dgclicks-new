import type { Metadata } from "next";
import SiteFooter from "@/components/site-footer";
import CdExperience from "@/components/services/creative-design/CdExperience";
import { FAQS } from "@/components/services/creative-design/data";
import { ORG_REF, absoluteUrl, jsonLd, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Creative Design Services | Branding & Graphic Design | DigiClicks",
  description:
    "Build a stronger visual presence with professional design for branding, digital campaigns, websites, packaging, brochures, and marketing materials from DigiClicks.",
  path: "/services/creative-design-services",
  keywords: [
    "creative design services",
    "creative design solutions",
    "graphic design services",
    "creative design agency",
    "logo design services",
    "ui ux design services",
    "website graphic design",
    "business branding services",
    "packaging design services",
    "visual identity design",
    "brochure design services",
  ],
  ogDescription:
    "Purposeful visual communication that captures attention, expresses your brand clearly, and stays consistent wherever your customers see you.",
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
  serviceType: "Creative Design",
  name: "Creative Design Services",
  description:
    "Brand identity and visual identity design, graphic design, logo and brand marks, website and digital graphics, UI/UX design, marketing and advertising creative, social media design, brochures and corporate collateral, packaging design, and business branding for organizations across Canada.",
  areaServed: { "@type": "Country", name: "Canada" },
  url: absoluteUrl("/services/creative-design-services"),
  provider: ORG_REF,
};

export default function CreativeDesignServicesPage() {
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
        <CdExperience />
      </main>
      <SiteFooter />
    </div>
  );
}
