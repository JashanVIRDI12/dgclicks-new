import type { Metadata } from "next";
import SiteFooter from "@/components/site-footer";
import BlogExperience from "@/components/blog/BlogExperience";
import { POSTS } from "@/components/blog/posts";
import { ORG_REF, absoluteUrl, jsonLd, pageMetadata } from "@/lib/seo";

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
    <div>
      <script
        type="application/ld+json"
        // Schema is built from local constants only — no user input reaches it.
        dangerouslySetInnerHTML={{ __html: jsonLd(blogSchema) }}
      />
      <main id="main" className="bg-[#070707] text-white">
        <BlogExperience />
      </main>
      <SiteFooter />
    </div>
  );
}
