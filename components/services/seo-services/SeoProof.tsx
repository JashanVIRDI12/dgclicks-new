"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  FAQS,
  INDUSTRIES,
  MID_CTA,
  RELATED,
  RESULTS,
  TOOLS,
  WHY_US,
} from "./data";
import {
  IndustryIcon,
  MagneticCta,
  RevealSection,
  Rich,
  SectionHead,
  Tick,
  ToolLogo,
} from "./parts";

/* ————————————————————————————————————————————————————————————————
   Mid-page CTA and §7 – §13 — the differentiators, markets, tooling,
   results, answers, and the onward rail.
   ———————————————————————————————————————————————————————————————— */

/* ═══════════════════ Mid-page CTA ═══════════════════ */
export function MidCta() {
  return (
    <RevealSection className="relative isolate overflow-hidden border-b border-white/[0.08] py-20 md:py-24">
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden>
        <div className="absolute left-1/4 top-1/2 h-[26rem] w-[26rem] -translate-y-1/2 rounded-full bg-[#2A5FD9]/25 blur-[130px]" />
        <div className="absolute right-1/4 top-0 h-[20rem] w-[20rem] rounded-full bg-[#CEDB58]/[0.08] blur-[120px]" />
      </div>
      <div className="wrap flex flex-col items-start gap-8 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2
            data-seo-title
            className="max-w-[20ch] font-display text-[clamp(1.7rem,3.4vw,2.7rem)] font-semibold leading-[1.08] tracking-[-0.035em] text-white"
          >
            {MID_CTA.title}
          </h2>
          <p data-seo-fade className="mt-4 max-w-xl text-base leading-relaxed text-white/55">
            <Rich text={MID_CTA.copy} />
          </p>
        </div>
        <div data-seo-fade className="flex flex-wrap gap-4">
          <MagneticCta href={MID_CTA.primary.href}>{MID_CTA.primary.label}</MagneticCta>
          <MagneticCta href={MID_CTA.secondary.href} variant="ghost">
            {MID_CTA.secondary.label}
          </MagneticCta>
        </div>
      </div>
    </RevealSection>
  );
}

/* ═══════════════════ §7 Why choose DigiClicks ═══════════════════
   Same shape as the Website Development page: a portrait image column
   carrying the "one accountable team" claim, and the reasons as an
   accordion beside it rather than a wall of equal-weight cards. */
export function WhyUs() {
  const [open, setOpen] = useState(0);

  return (
    <RevealSection className="py-24 md:py-32" ariaLabel="Why choose DigiClicks">
      <div className="wrap">
        <SectionHead
          num="05"
          label="Why Choose DigiClicks?"
          title="SEO built around your market, goals and customers"
          copy="As an experienced <strong>SEO Agency</strong>, we avoid generic packages and focus on strategies shaped by your business model, competitive landscape, audience, and growth priorities."
        />

        <div className="mt-14 grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14">
          {/* image column */}
          <div data-seo-fade className="relative">
            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl border border-white/10">
              <Image
                src="/images/generated/home-seo-4k.webp"
                alt="A Digi Clicks specialist reviewing organic search performance dashboards"
                fill
                sizes="(max-width: 1023px) 92vw, 38vw"
                className="object-cover object-[62%_center]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#070707] via-[#070707]/25 to-transparent" />
              <div className="absolute inset-x-5 bottom-5 rounded-xl border border-white/15 bg-[#070707]/70 p-4 backdrop-blur-xl">
                <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-white/45">
                  One accountable team
                </p>
                <p className="mt-1.5 text-sm leading-snug text-white/75">
                  Audits, technical fixes, content, and reporting handled by the
                  same specialists — with one point of contact throughout.
                </p>
              </div>
            </div>
          </div>

          {/* accordion column */}
          <ul className="divide-y divide-white/[0.09] border-y border-white/[0.09]">
            {WHY_US.map((r, i) => {
              const isOpen = open === i;
              return (
                <li key={r.title} data-seo-item>
                  <h3>
                    <button
                      type="button"
                      onClick={() => setOpen(isOpen ? -1 : i)}
                      aria-expanded={isOpen}
                      className="group flex w-full items-center gap-4 py-5 text-left"
                    >
                      <Tick
                        className={`transition-colors duration-300 ${
                          isOpen ? "text-[#CEDB58]" : "text-white/30"
                        }`}
                      />
                      <span
                        className={`flex-1 font-display text-base font-medium tracking-[-0.015em] transition-colors duration-300 md:text-lg ${
                          isOpen ? "text-white" : "text-white/70 group-hover:text-white"
                        }`}
                      >
                        {r.title}
                      </span>
                      <span
                        aria-hidden
                        className={`grid h-7 w-7 shrink-0 place-items-center rounded-full border text-xs transition-all duration-300 ${
                          isOpen
                            ? "rotate-45 border-[#6FB8F2]/60 text-[#6FB8F2]"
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
                      <p className="pb-6 pl-8 pr-10 text-sm leading-relaxed text-white/50">
                        <Rich text={r.copy} />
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

/* ═══════════════════ §8 Industries we serve ═══════════════════ */
export function Industries() {
  return (
    <RevealSection
      className="border-y border-white/[0.08] bg-white/[0.015] py-24 md:py-32"
      ariaLabel="Industries we serve"
    >
      <div className="wrap">
        <SectionHead
          num="06"
          label="Where we work"
          title="SEO strategies adapted to different markets"
          copy="Search behaviour, competition, and customer expectations vary across industries. As a results-focused <strong>SEO Company</strong>, we tailor each strategy to the market realities of the business we serve."
          align="center"
        />

        {/* No rules or tiles — the icons carry the rhythm and the labels sit
            plainly beneath them. */}
        <ul className="mt-14 grid grid-cols-2 gap-x-6 gap-y-11 sm:grid-cols-3 lg:grid-cols-6">
          {INDUSTRIES.map((industry) => (
            <li
              key={industry.name}
              data-seo-item
              className="group flex flex-col items-center text-center"
            >
              <span className="text-[#6FB8F2]/80 transition-colors duration-300 group-hover:text-[#6FB8F2]">
                <IndustryIcon name={industry.icon} />
              </span>
              <span className="mt-4 text-sm leading-snug tracking-[-0.01em] text-white/65 transition-colors duration-300 group-hover:text-white">
                {industry.name}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </RevealSection>
  );
}

/* ═══════════════════ §9 SEO tools we use ═══════════════════ */
export function Tools() {
  return (
    <RevealSection className="py-24 md:py-32" ariaLabel="SEO tools we use">
      <div className="wrap">
        <SectionHead
          num="07"
          label="The instrument panel"
          title="Industry-leading tools. Human-led strategy."
          copy="Our specialists use professional platforms to collect reliable data, identify opportunities, diagnose issues, and measure performance. Tools support the work, but strategic decisions remain guided by experience and business context."
        />

        {/* logo wall, no rules — the marks carry it, the labels just name them */}
        <ul className="mt-14 grid grid-cols-3 gap-x-6 gap-y-10 sm:grid-cols-4 lg:grid-cols-6">
          {TOOLS.map((t) => (
            <li
              key={t.logo}
              data-seo-item
              className="group flex flex-col items-center text-center"
            >
              <span className="transition-transform duration-300 group-hover:-translate-y-0.5">
                <ToolLogo name={t.logo} />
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

/* ═══════════════════ §10 Delivering real results ═══════════════════
   No figures are shown here: the brief supplies none, and an invented
   percentage on a live marketing page is a claim, not a placeholder.
   What the section does publish is the scoreboard the work is judged
   against. */
export function Results() {
  return (
    <RevealSection
      className="relative isolate overflow-hidden border-y border-white/[0.08] bg-white/[0.015] py-24 md:py-32"
      ariaLabel="Delivering real results"
    >
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden>
        <div className="absolute right-0 top-1/3 h-[24rem] w-[34rem] rounded-full bg-[#6FB8F2]/[0.08] blur-[140px]" />
      </div>

      <div className="wrap">
        <div className="grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16">
          <div>
            <SectionHead
              num="08"
              label="Delivering real results"
              title={RESULTS.title}
              copy={RESULTS.copy}
            />
            <div data-seo-fade className="mt-9">
              <MagneticCta href={RESULTS.cta.href}>{RESULTS.cta.label}</MagneticCta>
            </div>
          </div>

          {/* the scoreboard */}
          <ul
            data-seo-fade
            className="grid gap-px overflow-hidden rounded-2xl border border-white/[0.09] bg-white/[0.07] sm:grid-cols-2"
          >
            {RESULTS.metrics.map((m, i) => (
              <li
                key={m}
                className="group flex items-center gap-3.5 bg-[#070707] px-6 py-6 transition-colors duration-400 hover:bg-[#0b1119]"
              >
                <span className="font-mono text-[10px] tabular-nums text-white/25 transition-colors duration-300 group-hover:text-[#CEDB58]">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="text-sm font-medium leading-snug text-white/75 transition-colors duration-300 group-hover:text-white">
                  {m}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </RevealSection>
  );
}

/* ═══════════════════ §11 FAQ ═══════════════════ */
export function Faq() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <RevealSection className="py-24 md:py-32" ariaLabel="Frequently asked questions">
      <div className="wrap">
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div>
            <SectionHead num="09" label="Answers" title="Frequently asked questions" />
            <p data-seo-fade className="mt-6 max-w-sm text-sm leading-relaxed text-white/50">
              Still weighing timelines, scope, or what a realistic outcome looks
              like for your market? Ask us directly - we&apos;ll answer plainly.
            </p>
            <div data-seo-fade className="mt-7">
              <MagneticCta href="/contact" variant="ghost">
                Ask a question
              </MagneticCta>
            </div>
          </div>

          <ul className="divide-y divide-white/[0.09] border-y border-white/[0.09]">
            {FAQS.map((f, i) => {
              const isOpen = open === i;
              return (
                <li key={f.q} data-seo-item>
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
                            ? "rotate-45 border-[#6FB8F2]/60 text-[#6FB8F2]"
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

/* ═══════════════════ §13 Related services ═══════════════════ */
export function RelatedServices() {
  return (
    <RevealSection
      className="border-t border-white/[0.08] bg-white/[0.015] py-24 md:py-32"
      ariaLabel="Related services"
    >
      <div className="wrap">
        <SectionHead
          num="10"
          label="Also available"
          title="Strengthen every part of your digital growth strategy"
          copy="SEO performs best when the channels feeding it — and the site receiving the traffic — are pulling in the same direction."
        />

        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {RELATED.map((r) => (
            <li key={r.title} data-seo-item>
              <Link
                href={r.href}
                className="group flex h-full flex-col rounded-2xl border border-white/[0.1] bg-[#080b10] p-6 transition-all duration-400 hover:border-[#6FB8F2]/40 hover:bg-[#0b1119]"
              >
                <h3 className="font-display text-base font-semibold leading-snug tracking-[-0.02em] text-white">
                  {r.title}
                </h3>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-white/50">
                  <Rich text={r.copy} />
                </p>
                <span
                  aria-hidden
                  className="mt-5 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-white/35 transition-colors duration-300 group-hover:text-[#6FB8F2]"
                >
                  Explore
                  <span className="transition-transform duration-300 group-hover:translate-x-1">
                    →
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </RevealSection>
  );
}
