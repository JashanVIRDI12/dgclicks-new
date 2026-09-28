import type { Metadata } from "next";
import SiteFooter from "@/components/site-footer";
import ContactExperience from "@/components/contact/ContactExperience";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Contact Us | Digi Clicks",
  description:
    "Ready to build something bigger? Get in touch with Digi Clicks for website design, branding, social media, performance marketing, creative design, and AI-powered solutions.",
  path: "/contact",
  ogTitle: "Contact Digi Clicks",
  ogDescription:
    "Tell us about your business and goals — a human reply within one business day.",
});

export default function ContactPage() {
  return (
    <div>
      <main id="main" className="bg-[#070707]">
        <ContactExperience />
      </main>
      <SiteFooter />
    </div>
  );
}
