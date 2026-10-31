import type { Metadata } from "next";
import localFont from "next/font/local";
import SiteFooter from "@/components/site-footer";
import AIExperience from "@/components/ai/AIExperience";
import { pageMetadata } from "@/lib/seo";

/* Satoshi carries the display type, as on the home and About pages.
   Declared per route so only the pages that use it preload it. */
const satoshi = localFont({
  src: "../fonts/satoshi-variable.woff2",
  variable: "--font-satoshi",
  display: "swap",
  weight: "300 900",
  fallback: ["system-ui", "-apple-system", "Segoe UI", "sans-serif"],
});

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
    <div>
      <main
        id="main"
        className={`${satoshi.variable} bg-[#03060c] text-white [--font-display:var(--font-satoshi)]`}
      >
        <AIExperience />
      </main>
      <SiteFooter />
    </div>
  );
}
