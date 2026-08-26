import type { Metadata } from "next";
import SiteFooter from "@/components/site-footer";
import BlogExperience from "@/components/blog/BlogExperience";
import { POSTS } from "@/components/blog/posts";

export const metadata: Metadata = {
  title: "Blog | DigiClicks",
  description:
    "Practical writing on digital marketing strategy, SEO, content, social media, performance marketing, websites and AI — from the DigiClicks team in Caledon, Ontario.",
  keywords: [
    "digital marketing blog",
    "digital marketing strategy",
    "seo blog canada",
    "performance marketing insights",
    "ai digital marketing",
  ],
  alternates: { canonical: "/blog" },
  openGraph: {
    title: "Blog | DigiClicks",
    description:
      "How search, content, social, paid media, websites and AI fit together — and what to measure once they do.",
    url: "/blog",
    type: "website",
    locale: "en_CA",
  },
};

/* Blog + ItemList schema built from the same registry the page renders,
   so the listing and the structured data can never disagree. */
const blogSchema = {
  "@context": "https://schema.org",
  "@type": "Blog",
  name: "DigiClicks blog",
  url: "https://digiclicks.ca/blog",
  publisher: { "@type": "Organization", name: "DigiClicks" },
  blogPost: POSTS.map((p) => ({
    "@type": "BlogPosting",
    headline: p.title,
    description: p.seo.description,
    datePublished: p.date,
    ...(p.updated ? { dateModified: p.updated } : {}),
    image: `https://digiclicks.ca${p.shareImage ?? p.image}`,
    url: `https://digiclicks.ca/blog/${p.slug}`,
    author: { "@type": "Organization", name: p.author.name },
  })),
};

export default function BlogPage() {
  return (
    <div>
      <script
        type="application/ld+json"
        // Schema is built from local constants only — no user input reaches it.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(blogSchema) }}
      />
      <main id="main" className="bg-[#070707] text-white">
        <BlogExperience />
      </main>
      <SiteFooter />
    </div>
  );
}
