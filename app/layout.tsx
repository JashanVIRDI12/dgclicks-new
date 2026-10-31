import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Navbar } from "@/components/ui/mini-navbar";
import SmoothWrapper from "@/components/smooth-wrapper";
import SiteLoader from "@/components/site-loader";
import Assistant from "@/components/assistant/Assistant";
import {
  DEFAULT_OG_IMAGE,
  SITE_NAME,
  SITE_URL,
  jsonLd,
  siteSchema,
} from "@/lib/seo";

/* Both faces are self-hosted from app/fonts rather than pulled through
   `next/font/google`.

   next/font/google downloads the files from fonts.gstatic.com at build
   time — and again on the first dev compile after the .next/.next-dev
   cache is cleared. When that request fails or is throttled, Next logs
   the failure, silently substitutes a system fallback, and carries on:
   the terminal fills with font errors and the site renders in the wrong
   typeface until a later build happens to fetch cleanly. Committing the
   woff2 files removes the network from the build path entirely, so the
   type is deterministic on every machine, in CI, and offline.

   These are the latin-subset variable files, one per family, covering
   the full 100–900 weight range in ~48KB and ~26KB. */
const inter = localFont({
  src: "./fonts/inter-variable.woff2",
  variable: "--font-inter",
  display: "swap",
  weight: "100 900",
  fallback: ["system-ui", "-apple-system", "Segoe UI", "sans-serif"],
});

const azeretMono = localFont({
  src: "./fonts/azeret-mono-variable.woff2",
  variable: "--font-azeret",
  display: "swap",
  weight: "100 900",
  fallback: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
});

const GTM_ID = "GTM-MHBDF54Z";

/* Site-wide defaults. Each page supplies its own canonical, Open Graph and
   Twitter set through pageMetadata() in lib/seo.ts — nothing canonical is
   set here, so no route can inherit the home page's canonical by accident. */
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Digi Clicks — Building Digital Experiences That Move Businesses Forward",
  description:
    "Digi Clicks is a digital agency in Caledon, Ontario. Website design & development, brand strategy, social media management, performance marketing, creative design, and AI-powered solutions.",
  robots: { index: true, follow: true },
  verification: { google: "1_uZ9SJfKkvbdlsVYldspFV6PUuTv62hOpr60MAlcKk" },
  openGraph: {
    siteName: SITE_NAME,
    type: "website",
    locale: "en_CA",
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    images: [DEFAULT_OG_IMAGE.url],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#EAF0F7",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${azeretMono.variable}`}
      // The loader script below adds a class before hydration.
      suppressHydrationWarning
    >
      <head>
        {/* Google Tag Manager — GA4 and Microsoft Clarity are configured
            inside the container, not in code. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM_ID}');`,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLd(siteSchema) }}
        />
        {/* Site loader: decided before first paint, so the page never
            flashes under it. Home only, full loads only, and never for
            reduced motion or data saver. The timeout is a failsafe in
            case the app never boots. See components/site-loader.tsx. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var d=document.documentElement,p=location.pathname;if(p!=="/"&&p!=="/index.html")return;var c=navigator.connection;if(window.matchMedia("(prefers-reduced-motion: reduce)").matches||(c&&c.saveData))return;d.classList.add("is-loading");window.__dgLoaderFailsafe=setTimeout(function(){d.classList.remove("is-loading","is-revealing")},12000)}catch(e){}})();`,
          }}
        />
        {/* Enquiries (lib/lead.ts). Where this visit began — first page
            and outside referrer — kept for the tab and sent only with an
            enquiry. And a work order that has just been sent arrives on
            /thank-you/ under the sheet that carried it there. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var s=sessionStorage,d=document.documentElement;if(!s.getItem("dg-src")){var r=document.referrer;if(r&&r.indexOf("//"+location.host+"/")>-1)r="";s.setItem("dg-src",JSON.stringify({l:location.pathname+location.search,r:r}))}if(s.getItem("dg-arrival")&&/^\\/thank-you\\/?$/.test(location.pathname)&&!window.matchMedia("(prefers-reduced-motion: reduce)").matches)d.classList.add("dg-arrive")}catch(e){}})();`,
          }}
        />
      </head>
      <body className="font-sans text-body antialiased">
        <noscript>
          <iframe
            src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <SiteLoader />
        <Navbar />
        <SmoothWrapper>{children}</SmoothWrapper>
        {/* Outside the smooth-scroll wrapper, so it stays fixed. */}
        <Assistant />
      </body>
    </html>
  );
}
