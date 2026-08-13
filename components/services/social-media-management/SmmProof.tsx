"use client";

import Image from "next/image";
import { useState } from "react";
import {
  FAQS,
  INCLUDED,
  INDUSTRIES,
  MID_CTA,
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
   Mid-page CTA and §7 – §12 — what every package carries, the markets,
   the tooling, the differentiators, the scoreboard, and the answers.
   ———————————————————————————————————————————————————————————————— */

/* ═══════════════════ Mid-page CTA ═══════════════════ */
export function MidCta() {
  return (
    <RevealSection className="relative isolate overflow-hidden border-b border-white/[0.08] py-20 md:py-24">
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden>
        <div className="absolute left-1/4 top-1/2 h-[26rem] w-[26rem] -translate-y-1/2 rounded-full bg-[#5B45D6]/25 blur-[130px]" />
        <div className="absolute right-1/4 top-0 h-[20rem] w-[20rem] rounded-full bg-[#CEDB58]/[0.08] blur-[120px]" />
      </div>
      <div className="wrap flex flex-col items-start gap-8 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2
            data-smm-title
            className="max-w-[20ch] font-display text-[clamp(1.7rem,3.4vw,2.7rem)] font-semibold leading-[1.08] tracking-[-0.035em] text-white"
          >
            {MID_CTA.title}
          </h2>
          <p data-smm-fade className="mt-4 max-w-xl text-base leading-relaxed text-white/55">
            <Rich text={MID_CTA.copy} />
          </p>
        </div>
        <div data-smm-fade className="flex flex-wrap gap-4">
          <MagneticCta href={MID_CTA.primary.href}>{MID_CTA.primary.label}</MagneticCta>
          <MagneticCta href={MID_CTA.secondary.href} variant="ghost">
            {MID_CTA.secondary.label}
          </MagneticCta>
        </div>
      </div>
    </RevealSection>
  );
}

/* ═══════════════════ §7 What is included in every package ═══════════════════ */
export function Included() {
  return (
    <RevealSection
      className="py-24 md:py-32"
      ariaLabel="What is included in every social media package"
    >
      <div className="wrap">
        <SectionHead
          num="05"
          label="The deliverables"
          title="Everything required to keep your brand active and consistent"
          copy="Every package is adapted to your business, but the core service structure includes the planning, production, publishing, and reporting needed for professional execution."
        />

        <ul className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-white/[0.09] bg-white/[0.07] sm:grid-cols-2 lg:grid-cols-4">
          {INCLUDED.map((item) => (
            <li
              key={item.num}
              data-smm-item
              className="group relative bg-[#070707] p-7 transition-colors duration-500 hover:bg-[#0e0c1a]"
            >
              <span
                aria-hidden
                className="pointer-events-none absolute inset-x-0 top-0 h-px origin-left scale-x-0 bg-gradient-to-r from-[#9B8CFF] to-transparent transition-transform duration-500 group-hover:scale-x-100"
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
          label="Who we serve"
          title="Social strategies adapted to different audiences"
          copy="Every industry has different customer expectations, buying journeys, communication styles, and content opportunities. We tailor each plan accordingly."
          align="center"
        />

        {/* No rules or tiles — the icons carry the rhythm and the labels sit
            plainly beneath them. */}
        <ul className="mt-14 grid grid-cols-2 gap-x-6 gap-y-11 sm:grid-cols-3 lg:grid-cols-6">
          {INDUSTRIES.map((industry) => (
            <li
              key={industry.name}
              data-smm-item
              className="group flex flex-col items-center text-center"
            >
              <span className="text-[#9B8CFF]/80 transition-colors duration-300 group-hover:text-[#9B8CFF]">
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

/* ═══════════════════ §9 Tools we use ═══════════════════ */
export function Tools() {
  return (
    <RevealSection className="py-24 md:py-32" ariaLabel="Tools we use">
      <div className="wrap">
        <SectionHead
          num="07"
          label="The instrument panel"
          title="Professional tools supporting smarter execution"
          copy="We use trusted platforms to manage content, maintain consistency, monitor campaigns, and understand audience behaviour. Tools support the work, but the creative and strategic decisions stay with the team."
        />

        {/* logo wall, no rules — the marks carry it, the labels just name them */}
        <ul className="mt-14 grid grid-cols-3 gap-x-6 gap-y-10 sm:grid-cols-4 lg:grid-cols-6">
          {TOOLS.map((t) => (
            <li
              key={t.logo}
              data-smm-item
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

/* ═══════════════════ §10 Why choose DigiClicks ═══════════════════ */
export function WhyUs() {
  const [openReason, setOpenReason] = useState(0);

  return (
    <RevealSection
      className="border-t border-white/[0.08] bg-white/[0.015] py-24 md:py-32"
      ariaLabel="Why choose DigiClicks"
    >
      <div className="wrap">
        <SectionHead
          num="08"
          label="Why Choose DigiClicks?"
          title="Strategy, creativity and consistent execution under one roof"
          copy="As a results-focused Social Media Marketing Agency, we go beyond posting content. We build organized systems that help businesses communicate professionally, connect with customers, and make better marketing decisions."
        />

        <div className="mt-14 grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14">
          {/* image column */}
          <div data-smm-fade className="relative">
            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl border border-white/10">
              <Image
                src="/images/generated/home-social-4k.webp"
                alt="A Digi Clicks strategist reviewing a client's social content grid"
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
                  Designers, writers, editors, and strategists working together —
                  with one point of contact keeping it all aligned.
                </p>
              </div>
            </div>
          </div>

          {/* accordion column */}
          <ul className="divide-y divide-white/[0.09] border-y border-white/[0.09]">
            {WHY_US.map((r, i) => {
              const isOpen = openReason === i;
              return (
                <li key={r.title} data-smm-item>
                  <h3>
                    <button
                      type="button"
                      onClick={() => setOpenReason(isOpen ? -1 : i)}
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
                            ? "rotate-45 border-[#9B8CFF]/60 text-[#9B8CFF]"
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

/* ═══════════════════ §11 Delivering real results ═══════════════════
   No figures are shown here: the brief supplies none for individual
   campaigns, and an invented percentage on a live marketing page is a
   claim, not a placeholder. What the section does publish is the
   scoreboard the work is judged against, and a route to the real
   case studies. */
export function Results() {
  return (
    <RevealSection
      className="relative isolate overflow-hidden border-y border-white/[0.08] py-24 md:py-32"
      ariaLabel="Delivering real results"
    >
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden>
        <div className="absolute right-0 top-1/3 h-[24rem] w-[34rem] rounded-full bg-[#9B8CFF]/[0.09] blur-[140px]" />
      </div>

      <div className="wrap">
        <div className="grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16">
          <div>
            <SectionHead
              num="09"
              label="Delivering real results"
              title={RESULTS.title}
              copy={RESULTS.copy}
            />
            <div data-smm-fade className="mt-9">
              <MagneticCta href={RESULTS.cta.href}>{RESULTS.cta.label}</MagneticCta>
            </div>
          </div>

          {/* the scoreboard */}
          <ul
            data-smm-fade
            className="grid gap-px overflow-hidden rounded-2xl border border-white/[0.09] bg-white/[0.07] sm:grid-cols-2"
          >
            {RESULTS.metrics.map((m, i) => (
              <li
                key={m}
                className="group flex items-center gap-3.5 bg-[#070707] px-6 py-6 transition-colors duration-500 hover:bg-[#0e0c1a]"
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

/* ═══════════════════ §12 FAQ ═══════════════════ */
export function Faq() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <RevealSection className="py-24 md:py-32" ariaLabel="Frequently asked questions">
      <div className="wrap">
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div>
            <SectionHead num="10" label="Answers" title="Frequently asked questions" />
            <p data-smm-fade className="mt-6 max-w-sm text-sm leading-relaxed text-white/50">
              Still weighing posting frequency, scope, or what a realistic first
              quarter looks like for your business? Ask us directly — we&apos;ll
              answer plainly.
            </p>
            <div data-smm-fade className="mt-7">
              <MagneticCta href="/contact" variant="ghost">
                Ask a question
              </MagneticCta>
            </div>
          </div>

          <ul className="divide-y divide-white/[0.09] border-y border-white/[0.09]">
            {FAQS.map((f, i) => {
              const isOpen = open === i;
              return (
                <li key={f.q} data-smm-item>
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
                            ? "rotate-45 border-[#9B8CFF]/60 text-[#9B8CFF]"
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
