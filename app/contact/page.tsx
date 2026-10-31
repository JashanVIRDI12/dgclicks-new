import type { Metadata } from "next";
import SiteFooter from "@/components/site-footer";
import ContactExperience from "@/components/contact/ContactExperience";
import { ORG_REF, WEBSITE_ID, absoluteUrl, jsonLd, pageMetadata } from "@/lib/seo";

const DESCRIPTION =
  "Contact Digi Clicks in Caledon, ON: websites, SEO, performance marketing, social media, creative design and AI. A human replies within one business day.";

export const metadata: Metadata = pageMetadata({
  title: "Contact Digi Clicks | Digital Agency in Caledon, Ontario",
  description: DESCRIPTION,
  path: "/contact",
  ogTitle: "Contact Digi Clicks",
  ogDescription: "Tell us about your business and goals — a human reply within one business day.",
});

/* The contact page as what it is — a ContactPage about the studio (the
   ProfessionalService node in the layout's graph, which carries the
   address, phone, email and contact point) — plus its breadcrumb. */
const url = absoluteUrl("/contact");
const contactSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ContactPage",
      "@id": `${url}#webpage`,
      url,
      name: "Contact Digi Clicks",
      description: DESCRIPTION,
      inLanguage: "en-CA",
      isPartOf: { "@id": WEBSITE_ID },
      about: ORG_REF,
      mainEntity: ORG_REF,
      breadcrumb: { "@id": `${url}#breadcrumb` },
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${url}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
        { "@type": "ListItem", position: 2, name: "Contact", item: url },
      ],
    },
  ],
};

export default function ContactPage() {
  return (
    <div>
      <script
        type="application/ld+json"
        // Built from local constants only — no user input reaches it.
        dangerouslySetInnerHTML={{ __html: jsonLd(contactSchema) }}
      />
      <main id="main" className="bg-[#070D16]">
        <ContactExperience />
      </main>
      <SiteFooter />
    </div>
  );
}
