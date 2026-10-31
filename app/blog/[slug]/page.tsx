import type { Metadata } from "next";
import localFont from "next/font/local";
import { notFound } from "next/navigation";
import SiteFooter from "@/components/site-footer";
import PostExperience from "@/components/blog/PostExperience";
import { POSTS, getPost, getRelated } from "@/components/blog/posts";
import { readingTime, richText, stripInline, wordCount } from "@/components/blog/types";
import { ORG_REF, absoluteUrl, jsonLd, pageMetadata } from "@/lib/seo";

/* Satoshi carries the display type, as on the home, services and AI routes. */
const satoshi = localFont({
  src: "../../fonts/satoshi-variable.woff2",
  variable: "--font-satoshi",
  display: "swap",
  weight: "300 900",
  fallback: ["system-ui", "-apple-system", "Segoe UI", "sans-serif"],
});

/* First-paint guard for the intro (components/blog/reveal.ts): set before
   the content paints, so server-rendered copy is not seen before it
   animates in. Lifted by the intro, or after 6s as a failsafe. */
const INTRO_GUARD = `(function(){try{if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;var d=document.documentElement;d.classList.add("dg-intro");setTimeout(function(){d.classList.remove("dg-intro")},6000)}catch(e){}})();`;


type Params = { params: { slug: string } };

/* Every article is known at build time, so the whole blog is static. */
export function generateStaticParams() {
  return POSTS.map((p) => ({ slug: p.slug }));
}

/* Do not add `export const dynamicParams = false` here — see the note in
   app/case-studies/[slug]/page.tsx. With `output: "export"` it makes
   `next dev` throw a 500 on every article page. A static export only
   writes HTML for the params generateStaticParams returns, so an unknown
   slug has no file on the host and 404s anyway; notFound() covers dev. */

export function generateMetadata({ params }: Params): Metadata {
  const post = getPost(params.slug);
  if (!post) return {};

  return pageMetadata({
    title: post.seo.title,
    description: post.seo.description,
    path: `/blog/${post.slug}`,
    keywords: post.seo.keywords,
    image: post.shareImage ?? post.image,
    imageAlt: post.imageAlt,
    type: "article",
    publishedTime: post.date,
    modifiedTime: post.updated,
  });
}

export default function BlogPostPage({ params }: Params) {
  const post = getPost(params.slug);
  if (!post) notFound();

  const related = getRelated(post.slug, 3);

  /* BlogPosting + FAQPage + breadcrumb schema, generated from the same
     source the page renders — markup and structured data cannot drift. */
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.seo.description,
    image: absoluteUrl(post.shareImage ?? post.image),
    datePublished: post.date,
    dateModified: post.updated ?? post.date,
    wordCount: wordCount(post),
    timeRequired: readingTime(post),
    keywords: post.seo.keywords.join(", "),
    articleSection: post.category,
    inLanguage: "en-CA",
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": absoluteUrl(`/blog/${post.slug}`),
    },
    author: { "@type": "Organization", name: post.author.name },
    publisher: ORG_REF,
  };

  const faqSchema = post.faqs?.length
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: post.faqs.map((f) => ({
          "@type": "Question",
          name: stripInline(f.q),
          // Inline emphasis and links are presentation; structured data takes the prose.
          acceptedAnswer: { "@type": "Answer", text: stripInline(richText(f.a)) },
        })),
      }
    : null;

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Blog",
        item: absoluteUrl("/blog"),
      },
      {
        "@type": "ListItem",
        position: 2,
        name: post.title,
        item: absoluteUrl(`/blog/${post.slug}`),
      },
    ],
  };

  return (
    <div className={`${satoshi.variable} [--font-display:var(--font-satoshi)]`}>
      <script dangerouslySetInnerHTML={{ __html: INTRO_GUARD }} />
      <script
        type="application/ld+json"
        // Schema is built from local constants only — no user input reaches it.
        dangerouslySetInnerHTML={{ __html: jsonLd(articleSchema) }}
      />
      {faqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLd(faqSchema) }}
        />
      )}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbSchema) }}
      />
      <main id="main">
        <PostExperience key={post.slug} post={post} related={related} />
      </main>
      <SiteFooter />
    </div>
  );
}
