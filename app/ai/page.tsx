import type { Metadata } from "next";
import SiteFooter from "@/components/site-footer";
import AISolutions from "@/components/ai-solutions";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "AI-Powered Solutions | Digi Clicks",
  description:
    "Helping businesses work smarter with AI. AI strategy & consultation, custom AI workflows, business knowledge AI, AI content & marketing, and future-ready integrations.",
  path: "/ai",
  ogDescription:
    "Automate processes, improve customer experiences, and support smarter decision-making with AI built around your business.",
});

export default function AIPage() {
  return (
    <main id="main" className="bg-[#070707] text-white">
      <AISolutions />
      <SiteFooter />
    </main>
  );
}
