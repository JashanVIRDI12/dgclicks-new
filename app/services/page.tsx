import type { Metadata } from "next";
import localFont from "next/font/local";
import SiteFooter from "@/components/site-footer";
import ServicesStage from "@/components/services/ServicesStage";
import { pageMetadata } from "@/lib/seo";

const satoshi = localFont({
  src: "../fonts/satoshi-variable.woff2",
  variable: "--font-satoshi",
  display: "swap",
  weight: "300 900",
  fallback: ["system-ui", "-apple-system", "Segoe UI", "sans-serif"],
});

export const metadata: Metadata = pageMetadata({
  title: "Services | Digi Clicks",
  description:
    "Website development, SEO, performance marketing, social media, creative design, and AI solutions. Six connected capabilities, one DigiClicks team in Caledon, Ontario.",
  path: "/services",
  ogTitle: "Digi Clicks services — built to work together",
  ogDescription:
    "Explore six capabilities and how they connect around your business goals — websites, search, campaigns, content, design, and AI.",
});

export default function ServicesPage() {
  return (
    <div className={`${satoshi.variable} [--font-display:var(--font-satoshi)]`}>
      <main id="main"><ServicesStage /></main>
      <SiteFooter />
    </div>
  );
}
