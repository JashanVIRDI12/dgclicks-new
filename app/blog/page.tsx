import type { Metadata } from "next";
import localFont from "next/font/local";
import SiteFooter from "@/components/site-footer";
import BlogExperience from "@/components/blog/BlogExperience";
import { POSTS } from "@/components/blog/posts";
import { ORG_REF, absoluteUrl, jsonLd, pageMetadata } from "@/lib/seo";

/* Satoshi carries the display type, as on the home, services and AI
   routes; declared per route so only the pages that use it preload it. */
const satoshi = localFont({
  src: "../fonts/satoshi-variable.woff2",
  variable: "--font-satoshi",
  display: "swap",
  weight: "300 900",
  fallback: ["system-ui", "-apple-system", "Segoe UI", "sans-serif"],
});

/* First-paint guard for the intro (components/blog/reveal.ts): set before
   the content paints, so server-rendered copy is not seen before it
   animates in. Lifted by the intro, or after 6s as a failsafe. */
const INTRO_GUARD = `(function(){try{if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;var d=document.documentElement;d.classList.add("dg-intro");setTimeout(function(){d.classList.remove("dg-intro")},6000)}catch(e){}})();`;


export const metadata: Metadata = pageMetadata({
  title: "Blog | DigiClicks",
  description:
    "Practical writing on digital marketing strategy, SEO, content, social media, performance marketing, websites and AI — from the DigiClicks team in Caledon, Ontario.",
  path: "/blog",
  keywords: [
    "digital marketing blog",
    "digital marketing strategy",
    "seo blog canada",
    "performance marketing insights",
    "ai digital marketing",
  ],
  ogDescription:
    "How search, content, social, paid media, websites and AI fit together — and what to measure once they do.",
});

/* Blog + ItemList schema built from the same registry the page renders,
   so the listing and the structured data can never disagree. */
const blogSchema = {
  "@context": "https://schema.org",
  "@type": "Blog",
  name: "DigiClicks blog",
  url: absoluteUrl("/blog"),
  publisher: ORG_REF,
  blogPost: POSTS.map((p) => ({
    "@type": "BlogPosting",
    headline: p.title,
    description: p.seo.description,
    datePublished: p.date,
    ...(p.updated ? { dateModified: p.updated } : {}),
    image: absoluteUrl(p.shareImage ?? p.image),
    url: absoluteUrl(`/blog/${p.slug}`),
    author: { "@type": "Organization", name: p.author.name },
  })),
};

export default function BlogPage() {
  return (
    <div className={`${satoshi.variable} [--font-display:var(--font-satoshi)]`}>
      <script dangerouslySetInnerHTML={{ __html: INTRO_GUARD }} />
      <script
        type="application/ld+json"
        // Schema is built from local constants only — no user input reaches it.
        dangerouslySetInnerHTML={{ __html: jsonLd(blogSchema) }}
      />
      <main id="main">
        <BlogExperience />
      </main>
      <SiteFooter />
    </div>
  );
}
