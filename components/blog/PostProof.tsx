"use client";

import type { Post } from "./types";
import { MagneticCta, PostCard, RevealSection, RichText, SectionHead } from "./parts";

/* ————————————————————————————————————————————————————————————————
   ARTICLE — everything after the body: the FAQ block, the closing CTA
   and the "keep reading" rail.
   ———————————————————————————————————————————————————————————————— */

/* ═══════════════════════════════ FAQs ═══════════════════════════════
   Centred on the page — it is the one section that addresses the
   reader directly rather than continuing the article, so it reads as a
   panel rather than another column of body copy.

   Real <details> elements, so the answers are in the DOM for search
   engines and reachable by keyboard without a line of state. */

export function Faqs({ post }: { post: Post }) {
  if (!post.faqs?.length) return null;

  return (
    <RevealSection
      id="faqs"
      className="scroll-mt-24 border-t border-white/[0.08] py-20 md:py-28"
      ariaLabel="Frequently asked questions"
    >
      <div className="wrap">
        <SectionHead
          num={String(post.sections.length + 1).padStart(2, "0")}
          label="Still deciding"
          title="Frequently asked questions"
          align="center"
        />

        {/* The block is centred in the column; the questions inside stay
            left-aligned, because centred rows of running text are what
            makes an accordion hard to scan. */}
        <div className="mx-auto mt-12 max-w-3xl divide-y divide-white/[0.09] border-y border-white/[0.09]">
          {post.faqs.map((f) => (
            <details key={f.q} data-cs-item className="group py-6">
              <summary className="flex cursor-pointer list-none items-start justify-between gap-6 text-left">
                <h3 className="font-display text-[1.05rem] font-medium leading-snug tracking-[-0.015em] text-white/90 transition-colors group-hover:text-white">
                  {f.q}
                </h3>
                <span
                  aria-hidden
                  className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border border-white/15 text-white/60 transition-all duration-300 group-open:rotate-45 group-open:border-transparent group-open:bg-[#4D9FFF] group-open:text-[#070707]"
                >
                  +
                </span>
              </summary>
              <p className="mt-4 max-w-2xl pr-12 text-[15px] leading-relaxed text-white/55">
                <RichText value={f.a} />
              </p>
            </details>
          ))}
        </div>
      </div>
    </RevealSection>
  );
}

/* ═══════════════════════════ Keep reading ═══════════════════════════ */

export function KeepReading({ posts }: { posts: readonly Post[] }) {
  if (!posts.length) return null;

  return (
    <RevealSection
      className="border-t border-white/[0.08] bg-white/[0.015] py-20 md:py-24"
      ariaLabel="More articles"
    >
      <div className="wrap">
        <SectionHead num="—" label="Keep reading" title="More from the blog" />
        <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((p) => (
            <li key={p.slug} data-cs-item className="h-full">
              <PostCard post={p} />
            </li>
          ))}
        </ul>
      </div>
    </RevealSection>
  );
}

/* ═══════════════════════════ Closing CTA ═══════════════════════════ */

const DEFAULT_CTA = {
  title: "Reading about it is the easy part.",
  copy: "Tell us what the business needs to achieve, and we will show you what the strategy would look like and what we would measure it against.",
  label: "Book a conversation",
  href: "/contact",
};

export function Closing({ post }: { post: Post }) {
  const cta = post.cta ?? DEFAULT_CTA;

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
            {cta.title}
          </h2>
          <p
            data-cs-fade
            className="mt-4 max-w-xl text-base leading-relaxed text-white/55"
          >
            {cta.copy}
          </p>
        </div>
        <div data-cs-fade className="shrink-0">
          <MagneticCta href={cta.href}>{cta.label}</MagneticCta>
        </div>
      </div>
    </RevealSection>
  );
}
