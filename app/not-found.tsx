import type { Metadata } from "next";
import Link from "next/link";
import SiteFooter from "@/components/site-footer";

/* Exported as 404.html. The host's .htaccess serves it through
   ErrorDocument, so a missing URL answers with a real 404 status. */
export const metadata: Metadata = {
  title: "Page not found | DigiClicks",
  // Next adds <meta name="robots" content="noindex"> to not-found itself.
  description: "The page you were looking for doesn’t exist or has moved.",
};

export default function NotFound() {
  return (
    <div>
      <main
        id="main"
        className="grid min-h-svh place-items-center bg-[#070707] px-5 pb-24 pt-40 text-white"
      >
        <div className="max-w-xl text-center">
          <p className="font-mono text-sm uppercase tracking-[0.2em] text-mint">
            Error 404
          </p>
          <h1 className="mt-5 font-display text-4xl font-semibold tracking-tight md:text-6xl">
            This page doesn’t exist.
          </h1>
          <p className="mx-auto mt-5 max-w-md text-body text-fog">
            The link may be old, or the address mistyped. Everything we do is
            one click from the pages below.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <Link href="/" className="btn-primary">
              Back to home
            </Link>
            <Link href="/services" className="btn-secondary">
              Our services
            </Link>
            <Link href="/contact" className="btn-secondary">
              Contact us
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
