import type { Metadata } from "next";
import SiteFooter from "@/components/site-footer";
import ServicesShowcase from "@/components/services/ServicesShowcase";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Services | Digi Clicks",
  description:
    "Website design & development, SEO, social media management, performance marketing, creative design, and AI-powered solutions — one experienced team, twenty connected disciplines.",
  path: "/services",
  ogTitle: "Digi Clicks services — everything a brand needs to grow",
  ogDescription:
    "An editorial index of twenty connected growth services, delivered by one accountable team.",
});

export default function ServicesPage() {
  return (
    <main id="main" className="bg-[#070707] text-white">
      <ServicesShowcase />
      <SiteFooter />
    </main>
  );
}
