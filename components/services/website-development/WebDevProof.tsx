"use client";

import Image from "next/image";
import Link from "next/link";
import { type KeyboardEvent, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  FAQS,
  PACKAGES,
  PORTFOLIO,
  QUOTES,
  TECHNOLOGIES,
} from "./data";
import {
  Arrow,
  MagneticCta,
  RevealSection,
  Rich,
  SectionHead,
  TechLogo,
  Tick,
} from "./parts";

/* ————————————————————————————————————————————————————————————————
   §9 – §15 — proof, stack, packages, FAQ, and the conversion rail.
   ———————————————————————————————————————————————————————————————— */

/* ═══════════════════ §9 Portfolio ═══════════════════ */
export function Portfolio() {
  return (
    <RevealSection
      id="website-portfolio"
      className="scroll-mt-24 py-24 md:py-32"
      ariaLabel="Our portfolio"
    >
      <div className="wrap">
        <SectionHead
          num="07"
          label="Selected work"
          title="Our portfolio"
          copy="Websites built for Canadian businesses that had to answer a real commercial question."
        />

        <ul className="mt-14 grid gap-4 sm:grid-cols-2">
          {PORTFOLIO.map((p, i) => (
            <li
              key={p.client}
              data-wd-item
              className={`group relative overflow-hidden rounded-2xl border border-white/[0.1] ${
                i % 3 === 0 ? "sm:row-span-1" : ""
              }`}
            >
              {/* the whole card is the link into the case study */}
              <Link
                href={`/case-studies/${p.slug}`}
                aria-label={`Read the ${p.client} case study`}
                className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4D9FFF]"
              >
                <div className="relative aspect-[16/11] w-full overflow-hidden">
                  <Image
                    src={p.image}
                    alt={`${p.client} — ${p.sector} website project`}
                    fill
                    sizes="(max-width: 639px) 92vw, 46vw"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#070707] via-[#070707]/40 to-transparent" />
                </div>
                <div className="absolute inset-x-0 bottom-0 p-6">
                  <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#CEDB58]">
                    {p.sector}
                  </p>
                  <h3 className="mt-2 font-display text-xl font-semibold tracking-[-0.025em] text-white">
                    {p.client}
                  </h3>
                  <p className="mt-2 max-w-md text-sm leading-snug text-white/55">
                    <Rich text={p.note} />
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>

        {/* the ask comes after the proof, not beside the heading */}
        <div data-wd-fade className="mt-12 flex justify-center">
          <MagneticCta href="/case-studies" variant="ghost">
            View more projects
          </MagneticCta>
        </div>
      </div>
    </RevealSection>
  );
}

/* ═══════════════════ §10 Testimonials ═══════════════════ */
export function Testimonials() {
  return (
    <RevealSection
      className="border-y border-white/[0.08] bg-white/[0.015] py-24 md:py-32"
      ariaLabel="Client testimonials"
    >
      <div className="wrap">
        <SectionHead
          num="08"
          label="In their words"
          title="Client testimonials"
          align="center"
        />

        <TestimonialSlider />
      </div>
    </RevealSection>
  );
}

/* Photo on the left, the review on the right, one at a time. Arrows, dots and
   left/right keys all drive the same index. */
function TestimonialSlider() {
  const [index, setIndex] = useState(0);
  const q = QUOTES[index];

  const go = (delta: number) =>
    setIndex((i) => (i + delta + QUOTES.length) % QUOTES.length);

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      go(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      go(-1);
    }
  };

  return (
    <div
      data-wd-fade
      role="group"
      aria-roledescription="carousel"
      aria-label="Client testimonials"
      onKeyDown={onKeyDown}
      className="mt-14"
    >
      <div className="grid gap-4 lg:grid-cols-[0.8fr_1.2fr]">
        {/* client photo — on desktop it fills whatever height the review needs,
            so the two cards stay level without a tall aspect driving the row */}
        <figure className="relative overflow-hidden rounded-2xl border border-white/[0.1]">
          <div className="relative aspect-[4/3] w-full sm:aspect-[16/9] lg:aspect-auto lg:h-full">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={q.company}
                initial={{ opacity: 0, scale: 1.04 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.45, ease: [0.22, 0.61, 0.36, 1] }}
                className="absolute inset-0"
              >
                <Image
                  src={q.photo}
                  alt=""
                  fill
                  sizes="(max-width: 1023px) 92vw, 32vw"
                  className="object-cover"
                />
              </motion.div>
            </AnimatePresence>
            <div className="absolute inset-0 bg-gradient-to-t from-[#050709] via-[#050709]/25 to-transparent" />

            <p className="absolute left-5 top-5 rounded-full border border-white/15 bg-[#070707]/60 px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.22em] text-white/70 backdrop-blur-xl">
              Client feedback
            </p>

            <figcaption className="absolute inset-x-5 bottom-5">
              <span className="flex items-center gap-1" aria-label="Rated 5 out of 5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} />
                ))}
              </span>
              <span className="mt-3 block font-display text-xl font-semibold tracking-[-0.025em] text-white">
                {q.company}
              </span>
              <span className="mt-1 block font-mono text-[10px] uppercase tracking-[0.18em] text-white/45">
                {q.role}
              </span>
            </figcaption>
          </div>
        </figure>

        {/* review — min-height keeps the row steady as quotes change length */}
        <div className="relative overflow-hidden rounded-2xl border border-white/[0.1] bg-[#080b10] p-7 md:p-9 lg:min-h-[23rem]">
          <span
            aria-hidden
            className="absolute right-7 top-3 font-display text-[4.5rem] leading-none text-white/[0.06]"
          >
            &rdquo;
          </span>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={q.company}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.35, ease: [0.22, 0.61, 0.36, 1] }}
              className="relative flex h-full flex-col"
            >
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#CEDB58]">
                Website &amp; digital presence
              </p>

              <blockquote className="mt-5 flex-1 text-[15px] leading-relaxed text-white/70">
                &ldquo;<Rich text={q.quote} />&rdquo;
              </blockquote>

              <div className="mt-6 flex items-center gap-3 border-t border-white/[0.09] pt-5">
                <span className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-full border border-white/12 bg-white/[0.9]">
                  {q.logo ? (
                    <Image
                      src={q.logo}
                      alt=""
                      width={40}
                      height={40}
                      className="h-auto max-h-7 w-auto object-contain"
                    />
                  ) : (
                    <span className="font-display text-sm font-semibold text-[#0b2a52]">
                      {q.company.slice(0, 2).toUpperCase()}
                    </span>
                  )}
                </span>
                <span className="flex-1">
                  <span className="block text-sm font-medium text-white">{q.role}</span>
                  <span className="block font-mono text-[10px] uppercase tracking-[0.18em] text-white/40">
                    {q.company}
                  </span>
                </span>
                <span className="font-mono text-[11px] tabular-nums text-white/35">
                  {index + 1} / {QUOTES.length}
                </span>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* controls */}
      <div className="mt-8 flex items-center justify-center gap-5">
        <SliderButton label="Previous testimonial" onClick={() => go(-1)} />
        <div className="flex items-center gap-2">
          {QUOTES.map((item, i) => (
            <button
              key={item.company}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Show testimonial ${i + 1} of ${QUOTES.length}`}
              aria-current={i === index}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                i === index ? "w-7 bg-[#4D9FFF]" : "w-1.5 bg-white/20 hover:bg-white/40"
              }`}
            />
          ))}
        </div>
        <SliderButton label="Next testimonial" next onClick={() => go(1)} />
      </div>
    </div>
  );
}

function SliderButton({
  label,
  next = false,
  onClick,
}: {
  label: string;
  next?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="grid h-10 w-10 place-items-center rounded-full border border-white/[0.14] text-white/60 transition-colors duration-300 hover:border-white/30 hover:text-white"
    >
      <Arrow className={next ? "" : "rotate-180"} />
    </button>
  );
}

function Star() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden className="h-3.5 w-3.5 fill-[#CEDB58]">
      <path d="M10 1.6l2.47 5.01 5.53.8-4 3.9.94 5.5L10 14.22l-4.94 2.6.94-5.5-4-3.9 5.53-.8L10 1.6z" />
    </svg>
  );
}

/* ═══════════════════ §11 Technologies ═══════════════════ */
export function Technologies() {
  return (
    <RevealSection className="py-24 md:py-32" ariaLabel="Technologies we use">
      <div className="wrap">
        <SectionHead
          num="09"
          label="The stack"
          title="Technologies we use"
          copy="Chosen per project, never by habit - the stack follows what your team has to run after we hand it over."
        />

        {/* logo wall, no rules — the marks carry it, the labels just name them */}
        <ul className="mt-14 grid grid-cols-3 gap-x-6 gap-y-10 sm:grid-cols-4 lg:grid-cols-6">
          {TECHNOLOGIES.map((t) => (
            <li
              key={t.logo}
              data-wd-item
              className="group flex flex-col items-center text-center"
            >
              <span className="transition-transform duration-300 group-hover:-translate-y-0.5">
                <TechLogo name={t.logo} />
              </span>
              <span className="mt-4 text-sm leading-snug tracking-[-0.01em] text-white/60 transition-colors duration-300 group-hover:text-white">
                {t.name}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </RevealSection>
  );
}

/* ═══════════════════ Mid-page CTA ═══════════════════ */
export function MidCta() {
  return (
    <RevealSection className="relative isolate overflow-hidden border-y border-white/[0.08] py-20 md:py-24">
      {/* The glow is masked to nothing before it reaches the section edges —
          without this, overflow-hidden slices it into a hard blue-to-black
          line where this band meets the sections above and below. */}
      <div
        className="pointer-events-none absolute inset-0 -z-10"
        aria-hidden
        style={{
          maskImage:
            "linear-gradient(to bottom, transparent 0%, black 32%, black 68%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(to bottom, transparent 0%, black 32%, black 68%, transparent 100%)",
        }}
      >
        <div className="absolute left-1/4 top-1/2 h-[26rem] w-[26rem] -translate-y-1/2 rounded-full bg-[#2A5FD9]/25 blur-[130px]" />
        <div className="absolute right-1/4 top-1/2 h-[20rem] w-[20rem] -translate-y-1/2 rounded-full bg-[#CEDB58]/[0.08] blur-[120px]" />
      </div>
      <div className="wrap flex flex-col items-start gap-8 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2
            data-wd-title
            className="max-w-[20ch] font-display text-[clamp(1.7rem,3.4vw,2.7rem)] font-semibold leading-[1.08] tracking-[-0.035em] text-white"
          >
            Ready to build your new website?
          </h2>
          <p data-wd-fade className="mt-4 max-w-xl text-base leading-relaxed text-white/55">
            Let&apos;s create a website that looks professional, ranks on Google, and
            converts visitors into customers.
          </p>
        </div>
        <div data-wd-fade className="flex flex-wrap gap-4">
          <MagneticCta href="/contact">Get a free consultation</MagneticCta>
          <MagneticCta href="/contact" variant="ghost">
            Request a quote
          </MagneticCta>
        </div>
      </div>
    </RevealSection>
  );
}

/* ═══════════════════ §12 Packages ═══════════════════ */
export function Packages() {
  return (
    <RevealSection className="py-24 md:py-32" ariaLabel="Website packages">
      <div className="wrap">
        <SectionHead
          num="10"
          label="Scope tiers"
          title="Website packages"
          copy="Every scope is quoted against pages, functionality, and integrations — so pick the tier that matches the job and we'll price it honestly."
          align="center"
        />

        <ul className="mt-14 grid gap-4 lg:grid-cols-3">
          {PACKAGES.map((p) => (
            <li
              key={p.name}
              data-wd-item
              className={`relative flex flex-col rounded-2xl border p-7 md:p-8 ${
                p.featured
                  ? "border-[#4D9FFF]/45 bg-[#0b1119] shadow-[0_0_60px_-30px_rgba(77,159,255,0.9)]"
                  : "border-white/[0.1] bg-[#080b10]"
              }`}
            >
              {p.featured && (
                <span className="absolute -top-3 left-7 rounded-full bg-[#CEDB58] px-3 py-1 font-mono text-[9px] uppercase tracking-[0.18em] text-[#070707]">
                  Most chosen
                </span>
              )}
              <h3 className="font-display text-2xl font-semibold tracking-[-0.03em] text-white">
                {p.name}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-white/50">
                <Rich text={p.fit} />
              </p>

              <div className="mt-6 flex items-baseline gap-2 border-y border-white/[0.09] py-4">
                <span className="font-display text-xl font-semibold text-white">
                  Custom quote
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/35">
                  scoped, not guessed
                </span>
              </div>

              <ul className="mt-6 flex-1 space-y-3.5">
                {p.includes.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm leading-snug text-white/60"
                  >
                    <Tick
                      className={`mt-0.5 ${p.featured ? "text-[#4D9FFF]" : "text-[#CEDB58]"}`}
                    />
                    {item}
                  </li>
                ))}
              </ul>

              <Link
                href="/contact"
                className={`mt-8 inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-medium transition-colors duration-300 ${
                  p.featured
                    ? "bg-gradient-to-r from-[#4D9FFF] to-[#2A5FD9] text-white ring-1 ring-inset ring-white/25 hover:brightness-110"
                    : "border border-white/15 text-white hover:border-[#4D9FFF]/60 hover:bg-white/[0.04]"
                }`}
              >
                Get this quoted
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </RevealSection>
  );
}

/* ═══════════════════ §13 FAQ ═══════════════════ */
export function Faq() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <RevealSection
      className="border-t border-white/[0.08] bg-white/[0.015] py-24 md:py-32"
      ariaLabel="Frequently asked questions"
    >
      <div className="wrap">
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div>
            <SectionHead
              num="11"
              label="Answers"
              title="Frequently asked questions"
            />
            <p data-wd-fade className="mt-6 max-w-sm text-sm leading-relaxed text-white/50">
              Still unsure about scope, timeline, or what you&apos;ll be able to
              manage yourself? Ask us directly — we&apos;ll answer plainly.
            </p>
            <div data-wd-fade className="mt-7">
              <MagneticCta href="/contact" variant="ghost">
                Ask a question
              </MagneticCta>
            </div>
          </div>

          <ul className="divide-y divide-white/[0.09] border-y border-white/[0.09]">
            {FAQS.map((f, i) => {
              const isOpen = open === i;
              return (
                <li key={f.q} data-wd-item>
                  <h3>
                    <button
                      type="button"
                      onClick={() => setOpen(isOpen ? null : i)}
                      aria-expanded={isOpen}
                      className="group flex w-full items-start gap-5 py-5 text-left"
                    >
                      <span className="mt-1 font-mono text-[10px] tabular-nums tracking-widest text-white/30">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span
                        className={`flex-1 font-display text-base font-medium leading-snug tracking-[-0.015em] transition-colors duration-300 md:text-lg ${
                          isOpen ? "text-white" : "text-white/75 group-hover:text-white"
                        }`}
                      >
                        {f.q}
                      </span>
                      <span
                        aria-hidden
                        className={`mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border text-xs transition-all duration-300 ${
                          isOpen
                            ? "rotate-45 border-[#4D9FFF]/60 text-[#4D9FFF]"
                            : "border-white/15 text-white/40"
                        }`}
                      >
                        +
                      </span>
                    </button>
                  </h3>
                  <div
                    className="grid transition-[grid-template-rows] duration-500 ease-out"
                    style={{ gridTemplateRows: isOpen ? "1fr" : "0fr" }}
                  >
                    <div className="overflow-hidden">
                      <p className="pb-6 pl-10 pr-10 text-sm leading-relaxed text-white/50">
                        <Rich text={f.a} />
                      </p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </RevealSection>
  );
}

