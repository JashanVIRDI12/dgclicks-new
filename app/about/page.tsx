import type { Metadata } from "next";
import SiteFooter from "@/components/site-footer";
import AboutExperience from "@/components/about/AboutExperience";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "About Us | Digi Clicks",
  description:
    "Digi Clicks is a digital agency in Caledon, Ontario, bringing 10+ years of industry experience to branding, website development, digital marketing, and creative design.",
  path: "/about",
  ogTitle: "Digi Clicks — About Us",
  ogDescription:
    "We don’t just deliver services. We connect the dots.",
});

export default function AboutPage() {
  return (
    <div>
      <main id="main" className="theme-light bg-cloud text-slate">
        <AboutExperience />
      </main>
      <SiteFooter />
    </div>
  );
}
