"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  FAQS,
  INCLUDED,
  INDUSTRIES,
  MID_CTA,
  PACKAGES,
  RESULTS,
  WHY_US,
} from "./data";
import {
  IndustryIcon,
  MagneticCta,
  RevealSection,
  Rich,
  SectionHead,
  Tick,
} from "./parts";

/* ————————————————————————————————————————————————————————————————
   Mid-page CTA and §7 – §14 — the deliverables, the markets, the
   differentiators, the scoreboard, the tiers, the answers, and the
   onward rail.
   ———————————————————————————————————————————————————————————————— */

/* ═══════════════════ Mid-page CTA ═══════════════════ */
export function MidCta() {
  return (
    <RevealSection className="relative isolate overflow-hidden border-b border-white/[0.08] py-20 md:py-24">
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden>
        <div className="absolute left-1/4 top-1/2 h-[26rem] w-[26rem] -translate-y-1/2 rounded-full bg-[#2A5FD9]/22 blur-[130px]" />
        <div className="absolute right-1/4 top-0 h-[20rem] w-[20rem] rounded-full bg-[#CEDB58]/[0.1] blur-[120px]" />
      </div>
      <div className="wrap flex flex-col items-start gap-8 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2
            data-pm-title
            className="max-w-[20ch] font-display text-[clamp(1.7rem,3.4vw,2.7rem)] font-semibold leading-[1.08] tracking-[-0.035em] text-white"
          >
            {MID_CTA.title}
          </h2>
          <p data-pm-fade className="mt-4 max-w-xl text-base leading-relaxed text-white/55">
            <Rich text={MID_CTA.copy} />
          </p>
        </div>
        <div data-pm-fade className="flex flex-wrap gap-4">
          <MagneticCta href={MID_CTA.primary.href}>{MID_CTA.primary.label}</MagneticCta>
          <MagneticCta href={MID_CTA.secondary.href} variant="ghost">
            {MID_CTA.secondary.label}
          </MagneticCta>
        </div>
      </div>
    </RevealSection>
  );
}

/* ═══════════════════ §7 What's included in every campaign ═══════════════════ */
export function Included() {
  return (
    <RevealSection
      className="py-24 md:py-32"
      ariaLabel="What is included in every campaign"
    >
      <div className="wrap">
        <SectionHead
          num="05"
          label="The deliverables"
          title="The Details Behind Better Campaign Decisions"
          copy="Our <strong>Paid Media Services</strong> include the strategic and operational work required to keep campaigns organized, measurable, and actively managed."
        />

        <ul className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-white/[0.09] bg-white/[0.07] sm:grid-cols-2 lg:grid-cols-5">
          {INCLUDED.map((item) => (
            <li
              key={item.num}
              data-pm-item
              className="group relative bg-[#070707] p-7 transition-colors duration-500 hover:bg-[#0d1008]"
            >
              <span
                aria-hidden
                className="pointer-events-none absolute inset-x-0 top-0 h-px origin-left scale-x-0 bg-gradient-to-r from-[#CEDB58] to-transparent transition-transform duration-500 group-hover:scale-x-100"
              />
              <span className="font-mono text-[10px] tabular-nums tracking-[0.24em] text-white/30">
                {item.num}
              </span>
              <h3 className="mt-4 font-display text-base font-semibold leading-snug tracking-[-0.02em] text-white">
                {item.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-white/50">
                <Rich text={item.copy} />
              </p>
            </li>
          ))}
        </ul>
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
          title="Different Markets. Different Paths to Conversion."
          copy="A $50 online purchase and a $50,000 B2B contract cannot be marketed the same way. We adapt targeting, channels, messaging, conversion journeys, and measurement to how customers actually buy within each industry."
          align="center"
        />

        {/* No rules or tiles — the icons carry the rhythm and the labels sit
            plainly beneath them. */}
        <ul className="mt-14 grid grid-cols-2 gap-x-6 gap-y-11 sm:grid-cols-3 lg:grid-cols-5">
          {INDUSTRIES.map((industry) => (
            <li
              key={industry.name}
              data-pm-item
              className="group flex flex-col items-center text-center"
            >
              <span className="text-[#CEDB58]/80 transition-colors duration-300 group-hover:text-[#CEDB58]">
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

/* ═══════════════════ §9 Why choose DigiClicks ═══════════════════
   Same shape as the Website Development page: a portrait image column
   carrying the "one accountable team" claim, and the reasons as an
   accordion beside it rather than a wall of equal-weight cards. */
export function WhyUs() {
  const [openReason, setOpenReason] = useState(0);

  return (
    <RevealSection className="py-24 md:py-32" ariaLabel="Why choose DigiClicks">
      <div className="wrap">
        <SectionHead
          num="07"
          label="Why Choose DigiClicks?"
          title="Because Spending More is Not the Strategy"
          copy="As your <strong>Performance Marketing Agency</strong>, our role is not simply to keep campaigns running. It is to understand what the numbers mean, identify where budget is being wasted, and make informed decisions about what deserves more investment."
        />

        <div className="mt-14 grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14">
          {/* image column */}
          <div data-pm-fade className="relative">
            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl border border-white/10">
              <Image
                src="/images/generated/home-ads-4k.webp"
                alt="A Digi Clicks specialist reviewing paid campaign performance dashboards"
                fill
                sizes="(max-width: 1023px) 92vw, 38vw"
                className="object-cover object-[40%_center]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#070707] via-[#070707]/25 to-transparent" />
              <div className="absolute inset-x-5 bottom-5 rounded-xl border border-white/15 bg-[#070707]/70 p-4 backdrop-blur-xl">
                <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-white/45">
                  One accountable team
                </p>
                <p className="mt-1.5 text-sm leading-snug text-white/75">
                  Media, creative, landing pages, and measurement handled by the
                  same people — not split across disconnected functions.
                </p>
              </div>
            </div>
          </div>

          {/* accordion column */}
          <ul className="divide-y divide-white/[0.09] border-y border-white/[0.09]">
            {WHY_US.map((r, i) => {
              const isOpen = openReason === i;
              return (
                <li key={r.title} data-pm-item>
                  <h3>
                    <button
                      type="button"
                      onClick={() => setOpenReason(isOpen ? -1 : i)}
                      aria-expanded={isOpen}
                      className="group flex w-full items-center gap-4 py-5 text-left"
                    >
                      <Tick
                        className={`transition-colors duration-300 ${
                          isOpen ? "text-[#6FB8F2]" : "text-white/30"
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
                            ? "rotate-45 border-[#CEDB58]/60 text-[#CEDB58]"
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

/* ═══════════════════ §10 Results & success stories ═══════════════════
   No figures are shown here: the brief supplies none, and an invented
   ROAS on a live marketing page is a claim, not a placeholder. What the
   section does publish is the scoreboard the work is judged against. */
export function Results() {
  return (
    <RevealSection
      className="relative isolate overflow-hidden border-y border-white/[0.08] bg-white/[0.015] py-24 md:py-32"
      ariaLabel="Results and success stories"
    >
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden>
        <div className="absolute right-0 top-1/3 h-[24rem] w-[34rem] rounded-full bg-[#CEDB58]/[0.07] blur-[140px]" />
      </div>

      <div className="wrap">
        <div className="grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16">
          <div>
            <SectionHead
              num="08"
              label="Results & success stories"
              title={RESULTS.title}
              copy={RESULTS.copy}
            />
            <div data-pm-fade className="mt-9">
              <MagneticCta href={RESULTS.cta.href}>{RESULTS.cta.label}</MagneticCta>
            </div>
          </div>

          {/* the scoreboard */}
          <ul
            data-pm-fade
            className="grid gap-px overflow-hidden rounded-2xl border border-white/[0.09] bg-white/[0.07] sm:grid-cols-2"
          >
            {RESULTS.metrics.map((m, i) => (
              <li
                key={m}
                className="group flex items-center gap-3.5 bg-[#070707] px-6 py-6 transition-colors duration-400 hover:bg-[#0d1008]"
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

/* ═══════════════════ §11 Performance marketing packages ═══════════════════
   Quoted, not priced — the brief supplies no price list, and media
   budget, channel count, and complexity all move the number. */
export function Packages() {
  return (
    <RevealSection
      className="py-24 md:py-32"
      ariaLabel="Performance marketing packages"
    >
      <div className="wrap">
        <SectionHead
          num="09"
          label="Scope tiers"
          title="Performance Marketing Packages"
          copy="Every plan is scoped against channels, campaign complexity, and the depth of optimization the account needs — so pick the tier that matches the job and we'll quote it against the actual work."
          align="center"
        />

        <ul className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PACKAGES.map((p) => (
            <li
              key={p.name}
              data-pm-item
              className={`relative flex flex-col rounded-2xl border p-7 ${
                p.featured
                  ? "border-[#CEDB58]/45 bg-[#0d1008] shadow-[0_0_60px_-30px_rgba(206,219,88,0.9)]"
                  : "border-white/[0.1] bg-[#090b06]"
              }`}
            >
              {p.featured && (
                <span className="absolute -top-3 left-7 rounded-full bg-[#CEDB58] px-3 py-1 font-mono text-[9px] uppercase tracking-[0.18em] text-[#0d1105]">
                  Most chosen
                </span>
              )}
              <h3 className="font-display text-2xl font-semibold tracking-[-0.03em] text-white">
                {p.name}
              </h3>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-white/50">
                <Rich text={p.fit} />
              </p>

              <div className="mt-6 flex flex-col gap-1 border-y border-white/[0.09] py-4">
                <span className="font-display text-lg font-semibold text-white">
                  Custom quote
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/35">
                  scoped, not guessed
                </span>
              </div>

              <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.2em] text-white/35">
                Best for
              </p>
              <ul className="mt-3.5 space-y-3">
                {p.bestFor.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm leading-snug text-white/60"
                  >
                    <Tick
                      className={`mt-0.5 ${p.featured ? "text-[#CEDB58]" : "text-[#6FB8F2]"}`}
                    />
                    {item}
                  </li>
                ))}
              </ul>

              <Link
                href="/contact"
                className={`mt-8 inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-medium transition-colors duration-300 ${
                  p.featured
                    ? "bg-gradient-to-r from-[#DCE96B] to-[#A9BC2E] font-semibold text-[#0d1105] ring-1 ring-inset ring-white/25 hover:brightness-110"
                    : "border border-white/15 text-white hover:border-[#CEDB58]/60 hover:bg-white/[0.04]"
                }`}
              >
                Request package details
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </RevealSection>
  );
}

/* ═══════════════════ §12 FAQ ═══════════════════ */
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
            <SectionHead num="10" label="Answers" title="Frequently asked questions" />
            <p data-pm-fade className="mt-6 max-w-sm text-sm leading-relaxed text-white/50">
              Still weighing budget, channels, or what a realistic outcome looks
              like for your market? Ask us directly - we&apos;ll answer plainly.
            </p>
            <div data-pm-fade className="mt-7">
              <MagneticCta href="/contact" variant="ghost">
                Ask a question
              </MagneticCta>
            </div>
          </div>

          <ul className="divide-y divide-white/[0.09] border-y border-white/[0.09]">
            {FAQS.map((f, i) => {
              const isOpen = open === i;
              return (
                <li key={f.q} data-pm-item>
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
                            ? "rotate-45 border-[#CEDB58]/60 text-[#CEDB58]"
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
