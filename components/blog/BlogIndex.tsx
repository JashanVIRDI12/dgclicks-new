"use client";

import { FEATURED, POSTS, REST } from "./posts";
import {
  FeaturedCard,
  MagneticCta,
  PostCard,
  RevealSection,
  SectionHead,
} from "./parts";

/* ————————————————————————————————————————————————————————————————
   THE LISTING — one wide lead card carrying the newest article, and
   everything behind it in a three-column grid.

   Both come out of the registry, which is sorted newest-first, so
   publishing an article promotes it to the lead card and pushes the
   previous lead into the top-left cell of the grid on its own. No
   layout edit is involved in publishing.

   The grid is `sm:2 / lg:3`, which is a single row while there are
   three or fewer trailing posts — the arrangement the brief asks for —
   and wraps into further rows after that rather than shrinking cards.
   ———————————————————————————————————————————————————————————————— */

export function BlogListing() {
  return (
    <RevealSection
      id="all-articles"
      className="scroll-mt-24 border-t border-white/[0.08] bg-white/[0.015] py-20 md:py-28"
      ariaLabel="All articles"
    >
      <div className="wrap">
        {/* ——— the lead ——— */}
        <div data-cs-fade>
          <FeaturedCard post={FEATURED} />
        </div>

        {/* ——— everything behind it ——— */}
        {REST.length > 0 && (
          <div className="mt-20 md:mt-24">
            <SectionHead
              num="01"
              label="From the archive"
              title="More reading"
              copy="Earlier articles, newest first."
            />

            <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {REST.map((p) => (
                <li key={p.slug} data-cs-item className="h-full">
                  <PostCard post={p} />
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* While the blog holds a single article, the grid would be an
            empty promise. This says the same thing honestly and keeps
            the section from collapsing to whitespace. */}
        {REST.length === 0 && (
          <p
            data-cs-fade
            className="mt-12 max-w-xl text-sm leading-relaxed text-white/45"
          >
            More articles are on the way. New writing appears here first — the
            latest piece always takes the wide card above.
          </p>
        )}
      </div>
    </RevealSection>
  );
}

/* ═══════════════════════════ Closing CTA ═══════════════════════════ */

export function ListingCta() {
  return (
    <RevealSection className="relative isolate overflow-hidden py-20 md:py-28">
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden>
        <div className="absolute left-1/4 top-1/2 h-[26rem] w-[26rem] -translate-y-1/2 rounded-full bg-[#2A5FD9]/25 blur-[130px]" />
        <div className="absolute right-1/4 top-0 h-[20rem] w-[20rem] rounded-full bg-[#CEDB58]/[0.08] blur-[120px]" />
      </div>

      <div className="wrap flex flex-col items-start gap-8 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2
            data-cs-title
            className="max-w-[20ch] font-display text-[clamp(1.7rem,3.4vw,2.7rem)] font-semibold leading-[1.08] tracking-[-0.035em] text-white"
          >
            Reading about it is the easy part.
          </h2>
          <p
            data-cs-fade
            className="mt-4 max-w-xl text-base leading-relaxed text-white/55"
          >
            Tell us what the business needs to achieve, and we will show you
            what the strategy would look like and what we would measure it
            against.
          </p>
        </div>
        <div data-cs-fade className="shrink-0">
          <MagneticCta href="/contact">Book a conversation</MagneticCta>
        </div>
      </div>
    </RevealSection>
  );
}

/* Re-exported so the page can assert the registry is non-empty at a
   glance without importing from two modules. */
export { POSTS };
