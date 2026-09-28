import type { Metadata } from "next";
import SiteFooter from "@/components/site-footer";
import SmmExperience from "@/components/services/social-media-management/SmmExperience";
import { FAQS } from "@/components/services/social-media-management/data";
import { ORG_REF, absoluteUrl, jsonLd, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Social Media Marketing Services in Canada | DigiClicks",
  description:
    "DigiClicks provides strategic Social Media Marketing services in Canada, helping businesses build awareness, engage audiences, generate leads, and grow across leading platforms.",
  path: "/services/social-media-management",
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
  ogDescription:
    "Strategy, content, publishing, community engagement, and paid social — managed as one system and reported on every month.",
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
  serviceType: "Social Media Marketing",
  name: "Social Media Management & Marketing Services",
  description:
    "Social media strategy, content creation, publishing, community management, paid social advertising, online reputation monitoring, and monthly reporting for businesses across Canada.",
  areaServed: { "@type": "Country", name: "Canada" },
  url: absoluteUrl("/services/social-media-management"),
  provider: ORG_REF,
};

export default function SocialMediaManagementPage() {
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
        <SmmExperience />
      </main>
      <SiteFooter />
    </div>
  );
}
