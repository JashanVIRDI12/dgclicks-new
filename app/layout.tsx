import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Navbar } from "@/components/ui/mini-navbar";
import SmoothWrapper from "@/components/smooth-wrapper";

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

export const metadata: Metadata = {
  title: "Digi Clicks — Building Digital Experiences That Move Businesses Forward",
  description:
    "Digi Clicks is a digital agency in Caledon, Ontario. Website design & development, brand strategy, social media management, performance marketing, creative design, and AI-powered solutions.",
  keywords: [
    "digital marketing agency",
    "website design",
    "web development",
    "brand strategy",
    "social media management",
    "performance marketing",
    "SEO",
    "AI solutions",
    "Caledon Ontario",
    "Canada",
  ],
  openGraph: {
    title: "Digi Clicks — Design. Strategy. Growth.",
    description:
      "Website design & development, brand strategy, social media management, performance marketing, creative design, and AI-powered solutions — Caledon, Ontario.",
    type: "website",
    locale: "en_CA",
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
    >
      <body className="font-sans text-body antialiased">
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <Navbar />
        <SmoothWrapper>{children}</SmoothWrapper>
      </body>
    </html>
  );
}
