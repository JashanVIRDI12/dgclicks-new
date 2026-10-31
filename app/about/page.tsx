import type { Metadata } from "next";
import localFont from "next/font/local";
import SiteFooter from "@/components/site-footer";
import AboutExperience from "@/components/about/AboutExperience";
import { pageMetadata } from "@/lib/seo";

/* Satoshi carries the display type here, as on the home page: the
   About page was rebuilt to the same standard, and its wrap artwork
   (components/about/wrap-art.ts) is set in it. Declared per route so
   only the pages that use it preload it. */
const satoshi = localFont({
  src: "../fonts/satoshi-variable.woff2",
  variable: "--font-satoshi",
  display: "swap",
  weight: "300 900",
  fallback: ["system-ui", "-apple-system", "Segoe UI", "sans-serif"],
});

export const metadata: Metadata = pageMetadata({
  title: "About Us | Digi Clicks",
  description:
    "DigiClicks grew out of Dee Gee Graphics, a Caledon, Ontario print, signage and vehicle-wrap shop. We bring the same discipline online: websites, search, social and paid campaigns.",
  path: "/about",
  ogTitle: "Digi Clicks — Before the websites, there were trucks.",
  ogDescription:
    "The studio that grew out of a wrap shop: websites, search, social and paid campaigns from Caledon, Ontario.",
});

export default function AboutPage() {
  return (
    <div>
      <main
        id="main"
        className={`${satoshi.variable} theme-light bg-cloud text-slate [--font-display:var(--font-satoshi)]`}
      >
        <AboutExperience />
      </main>
      <SiteFooter />
    </div>
  );
}
