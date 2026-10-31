import type { Metadata } from "next";

/* One source of truth for every absolute URL the site emits — canonicals,
   Open Graph, the sitemap, and JSON-LD all come through here, so the
   preferred host (https, no www) and the trailing-slash format that
   `trailingSlash: true` in next.config.mjs produces cannot drift apart. */
export const SITE_URL = "https://digiclicks.ca";
export const SITE_NAME = "DigiClicks";
export const DEFAULT_OG_IMAGE = {
  url: "/og-image.jpg",
  width: 1200,
  height: 630,
  alt: "The DigiClicks studio in Caledon, Ontario",
};

/** `/blog/post` → `https://digiclicks.ca/blog/post/`. Files keep their extension. */
export function absoluteUrl(path = "/"): string {
  if (/^https?:\/\//.test(path)) return path;
  let p = path.startsWith("/") ? path : `/${path}`;
  const isFile = /\.[a-z0-9]+$/i.test(p);
  if (!isFile && !p.endsWith("/")) p += "/";
  return `${SITE_URL}${p}`;
}

type PageSeo = {
  title: string;
  description: string;
  /** Route path, e.g. "/services/seo-services". */
  path: string;
  keywords?: readonly string[];
  /** Share-card copy, when it should differ from the <title>/description. */
  ogTitle?: string;
  ogDescription?: string;
  image?: string;
  imageAlt?: string;
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
};

/* Next merges metadata shallowly: a page that sets `openGraph` replaces the
   layout's object wholesale, dropping site_name and the default image. So
   each page builds its full canonical / OG / Twitter set here instead. */
export function pageMetadata({
  title,
  description,
  path,
  keywords,
  ogTitle = title,
  ogDescription = description,
  image,
  imageAlt,
  type = "website",
  publishedTime,
  modifiedTime,
}: PageSeo): Metadata {
  const url = absoluteUrl(path);
  const images = image
    ? [{ url: absoluteUrl(image), alt: imageAlt ?? ogTitle }]
    : [{ ...DEFAULT_OG_IMAGE, url: absoluteUrl(DEFAULT_OG_IMAGE.url) }];

  return {
    title,
    description,
    ...(keywords?.length ? { keywords: [...keywords] } : {}),
    alternates: { canonical: url },
    openGraph: {
      title: ogTitle,
      description: ogDescription,
      url,
      siteName: SITE_NAME,
      locale: "en_CA",
      images,
      ...(type === "article"
        ? {
            type: "article",
            ...(publishedTime ? { publishedTime } : {}),
            ...(modifiedTime ? { modifiedTime } : {}),
          }
        : { type: "website" }),
    },
    // No `site` handle — DigiClicks has no official X account.
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description: ogDescription,
      images: images.map((i) => i.url),
    },
  };
}

/* ———————————————————— Structured data ———————————————————— */

export const ORG_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

/** Reference to the site-wide organization node emitted by the root layout. */
export const ORG_REF = { "@id": ORG_ID } as const;

export const siteSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ProfessionalService",
      "@id": ORG_ID,
      name: SITE_NAME,
      alternateName: "Digi Clicks",
      url: absoluteUrl("/"),
      logo: absoluteUrl("/icon.png"),
      image: absoluteUrl(DEFAULT_OG_IMAGE.url),
      description:
        "Digital agency in Caledon, Ontario: website design & development, SEO, social media management, performance marketing, creative design, and AI solutions.",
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
      areaServed: { "@type": "Country", name: "Canada" },
      hasMap: "https://www.google.com/maps/search/?api=1&query=12545%20Coleraine%20Drive%2C%20Unit%209%2C%20Caledon%20ON%20L7E%203B5",
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "sales",
        telephone: "+1-647-549-7017",
        email: "info@digiclicks.ca",
        url: absoluteUrl("/contact"),
        areaServed: "CA",
        availableLanguage: "en",
      },
    },
    {
      "@type": "WebSite",
      "@id": WEBSITE_ID,
      url: absoluteUrl("/"),
      name: SITE_NAME,
      inLanguage: "en-CA",
      publisher: ORG_REF,
    },
  ],
};

/** Serialise JSON-LD for a <script> tag; escapes `<` so content can't close it. */
export function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
