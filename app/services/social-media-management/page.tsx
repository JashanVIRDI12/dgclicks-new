import type { Metadata } from "next";
import SiteFooter from "@/components/site-footer";
import SmmExperience from "@/components/services/social-media-management/SmmExperience";
import { FAQS } from "@/components/services/social-media-management/data";

export const metadata: Metadata = {
  title: "Social Media Marketing Services in Canada | DigiClicks",
  description:
    "DigiClicks provides strategic Social Media Marketing services in Canada, helping businesses build awareness, engage audiences, generate leads, and grow across leading platforms.",
  keywords: [
    "social media marketing",
    "social media management",
    "social media marketing services",
    "social media marketing agency",
    "social media agency",
    "online reputation management",
    "social media advertising",
    "social media strategy",
    "facebook marketing",
    "social media management services",
    "instagram marketing",
    "linkedin marketing",
    "community management",
    "content creation services",
  ],
  alternates: { canonical: "/services/social-media-management" },
  openGraph: {
    title: "Social Media Marketing Services in Canada | DigiClicks",
    description:
      "Strategy, content, publishing, community engagement, and paid social — managed as one system and reported on every month.",
    url: "/services/social-media-management",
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
  serviceType: "Social Media Marketing",
  name: "Social Media Management & Marketing Services",
  description:
    "Social media strategy, content creation, publishing, community management, paid social advertising, online reputation monitoring, and monthly reporting for businesses across Canada.",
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

export default function SocialMediaManagementPage() {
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
        <SmmExperience />
      </main>
      <SiteFooter />
    </div>
  );
}
