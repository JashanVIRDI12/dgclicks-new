"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  FAQS,
  INDUSTRIES,
  MID_CTA,
  PACKAGES,
  PORTFOLIO,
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
   Mid-page CTA and §6 – §11 — the tooling, the markets, the
   differentiators, the portfolio, the tiers, and the answers.
   ———————————————————————————————————————————————————————————————— */

/* ═══════════════════ Mid-page CTA ═══════════════════ */
export function MidCta() {
  return (
    <RevealSection className="relative isolate overflow-hidden border-y border-white/[0.08] py-20 md:py-24">
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden>
        <div className="absolute left-1/4 top-1/2 h-[26rem] w-[26rem] -translate-y-1/2 rounded-full bg-[#D96A4A]/25 blur-[130px]" />
        <div className="absolute right-1/4 top-0 h-[20rem] w-[20rem] rounded-full bg-[#CEDB58]/[0.08] blur-[120px]" />
      </div>
      <div className="wrap flex flex-col items-start gap-8 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2
            data-cd-title
            className="max-w-[20ch] font-display text-[clamp(1.7rem,3.4vw,2.7rem)] font-semibold leading-[1.08] tracking-[-0.035em] text-white"
          >
            {MID_CTA.title}
          </h2>
          <p data-cd-fade className="mt-4 max-w-xl text-base leading-relaxed text-white/55">
            <Rich text={MID_CTA.copy} />
          </p>
        </div>
        <div data-cd-fade className="flex flex-wrap gap-4">
          <MagneticCta href={MID_CTA.primary.href}>{MID_CTA.primary.label}</MagneticCta>
          <MagneticCta href={MID_CTA.secondary.href} variant="ghost">
            {MID_CTA.secondary.label}
          </MagneticCta>
        </div>
      </div>
    </RevealSection>
  );
}

/* ═══════════════════ §6 Design tools we use ═══════════════════ */
export function Tools() {
  return (
    <RevealSection className="py-24 md:py-32" ariaLabel="Design tools we use">
      <div className="wrap">
        <SectionHead
          num="04"
          label="The instrument panel"
          title="The Tools Behind the Craft"
          copy="Different creative requirements call for different tools. Our team works across industry-standard design, prototyping, image, layout, and production platforms."
        />

        <ul className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {TOOLS.map((t) => (
            <li
              key={t.logo}
              data-cd-item
              className="group flex gap-5 rounded-2xl border border-white/[0.1] bg-gradient-to-b from-white/[0.045] to-transparent p-6 transition-colors duration-500 hover:border-[#F2996F]/45"
            >
              <span className="shrink-0 transition-transform duration-300 group-hover:-translate-y-0.5">
                <ToolLogo name={t.logo} />
              </span>
              <span className="min-w-0">
                <h3 className="font-display text-base font-semibold leading-snug tracking-[-0.02em] text-white">
                  {t.name}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-white/50">
                  <Rich text={t.copy} />
                </p>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </RevealSection>
  );
}

/* ═══════════════════ §7 Industries we serve ═══════════════════ */
export function Industries() {
  return (
    <RevealSection
      className="border-y border-white/[0.08] bg-white/[0.015] py-24 md:py-32"
      ariaLabel="Industries we serve"
    >
      <div className="wrap">
        <SectionHead
          num="05"
          label="Where we work"
          title="Different Audiences Need Different Visual Languages"
          copy="Design that works in retail may be completely wrong for finance or manufacturing. We adapt the creative direction to the audience, category, competitive environment, and way each business communicates."
          align="center"
        />

        {/* No rules or tiles — the icons carry the rhythm and the labels sit
            plainly beneath them. */}
        <ul className="mt-14 grid grid-cols-2 gap-x-6 gap-y-11 sm:grid-cols-3 lg:grid-cols-5">
          {INDUSTRIES.map((industry) => (
            <li
              key={industry.name}
              data-cd-item
              className="group flex flex-col items-center text-center"
            >
              <span className="text-[#F2996F]/80 transition-colors duration-300 group-hover:text-[#F2996F]">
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

/* ═══════════════════ §8 Why choose DigiClicks ═══════════════════
   Same shape as the Website Development page: a portrait image column
   carrying the "one accountable team" claim, and the reasons as an
   accordion beside it rather than a wall of equal-weight cards. */
export function WhyUs() {
  const [openReason, setOpenReason] = useState(0);

  return (
    <RevealSection className="py-24 md:py-32" ariaLabel="Why choose DigiClicks">
      <div className="wrap">
        <SectionHead
          num="06"
          label="Why Choose DigiClicks?"
          title="A Hub of Creativity"
          copy="As a <strong>Creative Design Agency</strong>, we care about aesthetics, but we care just as much about what the design needs to communicate and where it needs to work."
        />

        <div className="mt-14 grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14">
          {/* image column */}
          <div data-cd-fade className="relative">
            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl border border-white/10">
              <Image
                src="/images/generated/home-design-4k.webp"
                alt="A Digi Clicks designer reviewing a brand style sheet, colour swatches, and packaging mockups"
                fill
                sizes="(max-width: 1023px) 92vw, 38vw"
                className="object-cover object-[35%_center]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#070707] via-[#070707]/25 to-transparent" />
              <div className="absolute inset-x-5 bottom-5 rounded-xl border border-white/15 bg-[#070707]/70 p-4 backdrop-blur-xl">
                <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-white/45">
                  One accountable team
                </p>
                <p className="mt-1.5 text-sm leading-snug text-white/75">
                  Branding, digital, UI/UX, and production handled by specialists
                  who still answer to the same creative direction.
                </p>
              </div>
            </div>
          </div>

          {/* accordion column */}
          <ul className="divide-y divide-white/[0.09] border-y border-white/[0.09]">
            {WHY_US.map((r, i) => {
              const isOpen = openReason === i;
              return (
                <li key={r.title} data-cd-item>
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
                            ? "rotate-45 border-[#F2996F]/60 text-[#F2996F]"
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

/* ═══════════════════ §9 Portfolio & success stories ═══════════════════
   No project counts or satisfaction figures are shown: the brief
   supplies none, and an invented statistic on a live marketing page is
   a claim, not a placeholder. The section names what the case studies
   actually contain and sends readers to the real work. */
export function Portfolio() {
  return (
    <RevealSection
      className="relative isolate overflow-hidden border-y border-white/[0.08] bg-white/[0.015] py-24 md:py-32"
      ariaLabel="Portfolio and success stories"
    >
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden>
        <div className="absolute right-0 top-1/3 h-[24rem] w-[34rem] rounded-full bg-[#F2996F]/[0.08] blur-[140px]" />
      </div>

      <div className="wrap">
        <div className="grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16">
          <div>
            <SectionHead
              num="07"
              label="Portfolio & success stories"
              title={PORTFOLIO.title}
              copy={PORTFOLIO.copy}
            />
            <p
              data-cd-fade
              className="mt-4 max-w-2xl text-base leading-relaxed text-white/55 md:text-lg"
            >
              <Rich text={PORTFOLIO.sub} />
            </p>
            <div data-cd-fade className="mt-9">
              <MagneticCta href={PORTFOLIO.cta.href}>{PORTFOLIO.cta.label}</MagneticCta>
            </div>
          </div>

          {/* what the work covers */}
          <ul
            data-cd-fade
            className="grid gap-px overflow-hidden rounded-2xl border border-white/[0.09] bg-white/[0.07] sm:grid-cols-2"
          >
            {PORTFOLIO.facets.map((f, i) => (
              <li
                key={f}
                className="group flex items-center gap-3.5 bg-[#070707] px-6 py-6 transition-colors duration-400 hover:bg-[#140e0b]"
              >
                <span className="font-mono text-[10px] tabular-nums text-white/25 transition-colors duration-300 group-hover:text-[#F2996F]">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="text-sm font-medium leading-snug text-white/75 transition-colors duration-300 group-hover:text-white">
                  {f}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </RevealSection>
  );
}

/* ═══════════════════ §10 Creative design packages ═══════════════════
   Quoted, not priced — the brief supplies no price list, and
   deliverable count, complexity, and revision depth all move the
   number. */
export function Packages() {
  return (
    <RevealSection className="py-24 md:py-32" ariaLabel="Creative design packages">
      <div className="wrap">
        <SectionHead
          num="08"
          label="Scope tiers"
          title="Choose the Level of Creative Support You Need"
          copy="Every engagement is scoped against the deliverables, complexity, and revision depth the work actually needs — so pick the tier that matches the job and we'll quote it honestly."
          align="center"
        />

        <ul className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PACKAGES.map((p) => (
            <li
              key={p.name}
              data-cd-item
              className={`relative flex flex-col rounded-2xl border p-7 ${
                p.featured
                  ? "border-[#F2996F]/45 bg-[#140e0b] shadow-[0_0_60px_-30px_rgba(242,153,111,0.9)]"
                  : "border-white/[0.1] bg-[#0c0806]"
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
                Ideal for
              </p>
              <ul className="mt-3.5 space-y-3">
                {p.idealFor.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm leading-snug text-white/60"
                  >
                    <Tick
                      className={`mt-0.5 ${p.featured ? "text-[#F2996F]" : "text-[#CEDB58]"}`}
                    />
                    {item}
                  </li>
                ))}
              </ul>

              <Link
                href="/contact"
                className={`mt-8 inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-medium transition-colors duration-300 ${
                  p.featured
                    ? "bg-gradient-to-r from-[#F2996F] to-[#D96A4A] font-semibold text-white ring-1 ring-inset ring-white/25 hover:brightness-110"
                    : "border border-white/15 text-white hover:border-[#F2996F]/60 hover:bg-white/[0.04]"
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

/* ═══════════════════ §11 FAQ ═══════════════════ */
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
            <SectionHead num="09" label="Answers" title="Frequently asked questions" />
            <p data-cd-fade className="mt-6 max-w-sm text-sm leading-relaxed text-white/50">
              Still weighing scope, timelines, or what the deliverables should
              actually be? Ask us directly - we&apos;ll answer plainly.
            </p>
            <div data-cd-fade className="mt-7">
              <MagneticCta href="/contact" variant="ghost">
                Ask a question
              </MagneticCta>
            </div>
          </div>

          <ul className="divide-y divide-white/[0.09] border-y border-white/[0.09]">
            {FAQS.map((f, i) => {
              const isOpen = open === i;
              return (
                <li key={f.q} data-cd-item>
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
                            ? "rotate-45 border-[#F2996F]/60 text-[#F2996F]"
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
