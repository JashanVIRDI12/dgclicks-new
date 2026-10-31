import type { Metadata } from "next";
import SiteFooter from "@/components/site-footer";
import ThankYouExperience, { type ReadCard } from "@/components/thank-you/ThankYouExperience";
import { CASE_STUDIES } from "@/components/case-studies/studies";
import { FEATURED } from "@/components/blog/posts";
import { pageMetadata } from "@/lib/seo";

/* The confirmation every enquiry form lands on (lib/lead.ts). It is a
   real URL for conversion tracking, and it is noindex: a thank-you page
   in search results would only send strangers to it and inflate the
   numbers. It stays crawlable (no robots.txt block) so the noindex is
   seen, and app/sitemap.ts leaves it out. */
export const metadata: Metadata = {
  ...pageMetadata({
    title: "Thank you | Digi Clicks",
    description:
      "Your enquiry reached the Digi Clicks team in Caledon, Ontario. A human reply within one business day.",
    path: "/thank-you",
  }),
  robots: { index: false, follow: true, googleBot: { index: false, follow: true } },
};

export default function ThankYouPage() {
  const study = CASE_STUDIES[0];
  // The article's cover is artwork with type on it: its own shape, uncropped.
  const aspect = FEATURED.imageAspect ?? "16 / 9";
  const reads: ReadCard[] = [
    {
      href: `/case-studies/${study.slug}/`,
      kicker: `Case study · ${study.client}`,
      title: study.title,
      excerpt: study.excerpt,
      image: study.image,
      imageAlt: study.imageAlt,
      cta: "Read the case study",
      aspect,
    },
    {
      href: `/blog/${FEATURED.slug}/`,
      kicker: `From the blog · ${FEATURED.category}`,
      title: FEATURED.title,
      excerpt: FEATURED.excerpt,
      image: FEATURED.image,
      imageAlt: FEATURED.imageAlt,
      cta: "Read the article",
      aspect,
    },
  ];

  return (
    <div>
      <main id="main" className="bg-[#070D16]">
        <ThankYouExperience reads={reads} />
      </main>
      <SiteFooter />
    </div>
  );
}
