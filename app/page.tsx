import type { Metadata } from "next";
import localFont from "next/font/local";
import CaseStudiesShowcase from "@/components/case-studies-showcase";
import FeatureShowcase from "@/components/feature-showcase";
import FinalCta from "@/components/final-cta";
import HomeHero from "@/components/home-hero";
import HowWeScale from "@/components/how-we-scale";
import PartnerLogos from "@/components/partner-logos";
import ServicesInMotion from "@/components/services-in-motion";
import SiteFooter from "@/components/site-footer";
import TechStack from "@/components/tech-stack";
import WhoWeServe from "@/components/who-we-serve";
import WhyBrands from "@/components/why-brands";
import { pageMetadata } from "@/lib/seo";

/* Satoshi carries the home page's headlines while the section audit
   runs; the rest of the site keeps Inter until it is signed off.
   Declared here rather than in the root layout, so only this route
   preloads it. Variable file, 300–900, self-hosted from Fontshare
   (ITF Free Font License). */
const satoshi = localFont({
  src: "./fonts/satoshi-variable.woff2",
  variable: "--font-satoshi",
  display: "swap",
  weight: "300 900",
  fallback: ["system-ui", "-apple-system", "Segoe UI", "sans-serif"],
});

export const metadata: Metadata = pageMetadata({
  title: "Digi Clicks — Building Digital Experiences That Move Businesses Forward",
  description:
    "Digi Clicks is a digital agency in Caledon, Ontario. Website design & development, brand strategy, social media management, performance marketing, creative design, and AI-powered solutions.",
  path: "/",
  keywords: [
    "digital marketing agency",
    "website design",
    "web development",
    "brand strategy",
    "social media management",
    "performance marketing",
    "SEO",
    "AI solutions",
    "Caledon Ontario",
    "Canada",
  ],
  ogTitle: "Digi Clicks — Design. Strategy. Growth.",
  ogDescription:
    "Website design & development, brand strategy, social media management, performance marketing, creative design, and AI-powered solutions — Caledon, Ontario.",
});

export default function Home() {
  return (
    <main
      id="main"
      className={`${satoshi.variable} theme-light bg-cloud text-slate [--font-display:var(--font-satoshi)]`}
    >
      <HomeHero />
      <PartnerLogos />
      <ServicesInMotion />
      <HowWeScale />
      <FeatureShowcase />
      <WhoWeServe />
      <CaseStudiesShowcase />
      <WhyBrands />
      <TechStack />
      <FinalCta />
      <SiteFooter />
    </main>
  );
}
