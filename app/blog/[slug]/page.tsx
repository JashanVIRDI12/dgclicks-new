import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SiteFooter from "@/components/site-footer";
import PostExperience from "@/components/blog/PostExperience";
import { POSTS, getPost, getRelated } from "@/components/blog/posts";
import { readingTime, richText, stripInline, wordCount } from "@/components/blog/types";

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

  const url = `/blog/${post.slug}`;
  const share = post.shareImage ?? post.image;

  return {
    title: post.seo.title,
    description: post.seo.description,
    keywords: [...post.seo.keywords],
    alternates: { canonical: url },
    openGraph: {
      title: post.seo.title,
      description: post.seo.description,
      url,
      type: "article",
      locale: "en_CA",
      publishedTime: post.date,
      ...(post.updated ? { modifiedTime: post.updated } : {}),
      images: [{ url: share, alt: post.imageAlt }],
    },
  };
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
    image: `https://digiclicks.ca${post.shareImage ?? post.image}`,
    datePublished: post.date,
    dateModified: post.updated ?? post.date,
    wordCount: wordCount(post),
    timeRequired: readingTime(post),
    keywords: post.seo.keywords.join(", "),
    articleSection: post.category,
    inLanguage: "en-CA",
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `https://digiclicks.ca/blog/${post.slug}`,
    },
    author: { "@type": "Organization", name: post.author.name },
    publisher: {
      "@type": "ProfessionalService",
      name: "DigiClicks",
      telephone: "+1-647-549-7017",
      email: "info@digiclicks.ca",
      address: {
        "@type": "PostalAddress",
        streetAddress: "12545 Coleraine Drive, Unit 9",
        addressLocality: "Caledon",
        addressRegion: "ON",
        postalCode: "L7E 3B5",
        addressCountry: "CA",
      },
    },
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
        item: "https://digiclicks.ca/blog",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: post.title,
        item: `https://digiclicks.ca/blog/${post.slug}`,
      },
    ],
  };

  return (
    <div>
      <script
        type="application/ld+json"
        // Schema is built from local constants only — no user input reaches it.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      {faqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      )}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <main id="main" className="bg-[#070707] text-white">
        <PostExperience post={post} related={related} />
      </main>
      <SiteFooter />
    </div>
  );
}
