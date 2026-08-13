"use client";

import Image from "next/image";
import { useState } from "react";
import {
  FAQS,
  INCLUDED,
  INDUSTRIES,
  MID_CTA,
  STORIES,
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
   Mid-page CTA and §7 – §12 — the deliverables, the stack, the
   markets, the differentiators, the work, and the answers.
   ———————————————————————————————————————————————————————————————— */

/* ═══════════════════ Mid-page CTA ═══════════════════ */
export function MidCta() {
  return (
    <RevealSection className="relative isolate overflow-hidden border-b border-white/[0.08] py-20 md:py-24">
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden>
        <div className="absolute left-1/4 top-1/2 h-[26rem] w-[26rem] -translate-y-1/2 rounded-full bg-[#2A5FD9]/22 blur-[130px]" />
        <div className="absolute right-1/4 top-0 h-[20rem] w-[20rem] rounded-full bg-[#5AD8C9]/[0.12] blur-[120px]" />
      </div>
      <div className="wrap flex flex-col items-start gap-8 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2
            data-ai-title
            className="max-w-[22ch] font-display text-[clamp(1.7rem,3.4vw,2.7rem)] font-semibold leading-[1.08] tracking-[-0.035em] text-white"
          >
            {MID_CTA.title}
          </h2>
          <p data-ai-fade className="mt-4 max-w-xl text-base leading-relaxed text-white/55">
            <Rich text={MID_CTA.copy} />
          </p>
        </div>
        <div data-ai-fade className="flex flex-wrap gap-4">
          <MagneticCta href={MID_CTA.primary.href}>{MID_CTA.primary.label}</MagneticCta>
          <MagneticCta href={MID_CTA.secondary.href} variant="ghost">
            {MID_CTA.secondary.label}
          </MagneticCta>
        </div>
      </div>
    </RevealSection>
  );
}

/* ═══════════════════ §7 What's included in every AI solution ═══════════════════
   The layout guide names these nine deliverables without supplying copy
   for any of them, so they are published as a plain checklist rather
   than padded out with invented descriptions. */
export function Included() {
  return (
    <RevealSection
      className="py-24 md:py-32"
      ariaLabel="What is included in every AI solution"
    >
      <div className="wrap">
        <SectionHead
          num="05"
          label="The deliverables"
          title="What's Included in Every AI Solution"
          copy="Whatever the use case, an implementation carries the same spine of work — from the strategy conversation at the start to the support that keeps the system useful after launch."
        />

        <ul className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-white/[0.09] bg-white/[0.07] sm:grid-cols-2 lg:grid-cols-3">
          {INCLUDED.map((item, i) => (
            <li
              key={item}
              data-ai-item
              className="group flex items-center gap-4 bg-[#070707] px-7 py-6 transition-colors duration-500 hover:bg-[#08120f]"
            >
              <span className="font-mono text-[10px] tabular-nums tracking-[0.2em] text-white/25">
                {String(i + 1).padStart(2, "0")}
              </span>
              <Tick className="text-[#CEDB58]" />
              <h3 className="font-display text-base font-semibold leading-snug tracking-[-0.02em] text-white/85 transition-colors duration-300 group-hover:text-white">
                {item}
              </h3>
            </li>
          ))}
        </ul>
      </div>
    </RevealSection>
  );
}

/* ═══════════════════ §8 AI tools & platforms we use ═══════════════════ */
export function Tools() {
  return (
    <RevealSection
      className="border-y border-white/[0.08] bg-white/[0.015] py-24 md:py-32"
      ariaLabel="AI tools and platforms we use"
    >
      <div className="wrap">
        <SectionHead
          num="06"
          label="The stack"
          title="A Flexible AI Technology Stack"
          copy="We work across leading AI models, automation platforms, development frameworks, and integration technologies, selecting the stack according to the project rather than forcing every business into the same ecosystem."
        />

        {/* logo wall, no rules — the marks carry it, the labels just name them */}
        <ul className="mt-14 grid grid-cols-3 gap-x-6 gap-y-10 sm:grid-cols-4 lg:grid-cols-5">
          {TOOLS.map((t) => (
            <li
              key={t.logo}
              data-ai-item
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

/* ═══════════════════ §9 Industries we serve ═══════════════════ */
export function Industries() {
  return (
    <RevealSection className="py-24 md:py-32" ariaLabel="Industries we serve">
      <div className="wrap">
        <SectionHead
          num="07"
          label="Where we work"
          title="AI That Understands the Business Context"
          copy="AI opportunities differ dramatically between industries. We evaluate the workflows, information, customer interactions, and operational requirements specific to each business before recommending where AI belongs."
          align="center"
        />

        {/* No rules or tiles — the icons carry the rhythm and the labels sit
            plainly beneath them. */}
        <ul className="mt-14 grid grid-cols-2 gap-x-6 gap-y-11 sm:grid-cols-3 lg:grid-cols-5">
          {INDUSTRIES.map((industry) => (
            <li
              key={industry.name}
              data-ai-item
              className="group flex flex-col items-center text-center"
            >
              <span className="text-[#5AD8C9]/80 transition-colors duration-300 group-hover:text-[#5AD8C9]">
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

/* ═══════════════════ §10 Why choose DigiClicks ═══════════════════
   Same shape as the Website Development page: a portrait image column
   carrying the "one accountable team" claim, and the reasons as an
   accordion beside it rather than a wall of equal-weight cards. */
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
          title="AI Built Around the Business, Not the Hype"
          copy="We care about what the system has to do and who has to use it. The model is a means to that, not the point of the project."
        />

        <div className="mt-14 grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14">
          {/* image column */}
          <div data-ai-fade className="relative">
            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl border border-white/10">
              <Image
                src="/images/generated/home-ai-4k.webp"
                alt="A Digi Clicks team walking a client through an AI workflow on a laptop"
                fill
                sizes="(max-width: 1023px) 92vw, 38vw"
                className="object-cover object-[45%_center]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#070707] via-[#070707]/25 to-transparent" />
              <div className="absolute inset-x-5 bottom-5 rounded-xl border border-white/15 bg-[#070707]/70 p-4 backdrop-blur-xl">
                <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-white/45">
                  One digital team
                </p>
                <p className="mt-1.5 text-sm leading-snug text-white/75">
                  Development, integration, data, and digital strategy in the
                  same room — so AI lands inside the business, not beside it.
                </p>
              </div>
            </div>
          </div>

          {/* accordion column */}
          <ul className="divide-y divide-white/[0.09] border-y border-white/[0.09]">
            {WHY_US.map((r, i) => {
              const isOpen = openReason === i;
              return (
                <li key={r.title} data-ai-item>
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
                            ? "rotate-45 border-[#5AD8C9]/60 text-[#5AD8C9]"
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

/* ═══════════════════ §11 AI success stories ═══════════════════
   The brief supplies no AI case study and no adoption figures, so this
   section names the kinds of system the work produces and sends readers
   to the real case studies rather than inventing an engagement. */
export function Stories() {
  return (
    <RevealSection
      className="relative isolate overflow-hidden py-24 md:py-32"
      ariaLabel="AI success stories"
    >
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden>
        <div className="absolute right-0 top-1/3 h-[24rem] w-[34rem] rounded-full bg-[#5AD8C9]/[0.07] blur-[140px]" />
      </div>

      <div className="wrap">
        <div className="grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16">
          <div>
            <SectionHead
              num="09"
              label="AI success stories"
              title={STORIES.title}
              copy={STORIES.copy}
            />
            <div data-ai-fade className="mt-9">
              <MagneticCta href={STORIES.cta.href}>{STORIES.cta.label}</MagneticCta>
            </div>
          </div>

          {/* what the work produces */}
          <ul
            data-ai-fade
            className="grid gap-px overflow-hidden rounded-2xl border border-white/[0.09] bg-white/[0.07] sm:grid-cols-2"
          >
            {STORIES.kinds.map((k, i) => (
              <li
                key={k}
                className="group flex items-center gap-3.5 bg-[#070707] px-6 py-6 transition-colors duration-400 hover:bg-[#08120f]"
              >
                <span className="font-mono text-[10px] tabular-nums text-white/25 transition-colors duration-300 group-hover:text-[#5AD8C9]">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="text-sm font-medium leading-snug text-white/75 transition-colors duration-300 group-hover:text-white">
                  {k}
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
    <RevealSection
      className="border-t border-white/[0.08] bg-white/[0.015] py-24 md:py-32"
      ariaLabel="Frequently asked questions"
    >
      <div className="wrap">
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div>
            <SectionHead num="10" label="Answers" title="Frequently asked questions" />
            <p data-ai-fade className="mt-6 max-w-sm text-sm leading-relaxed text-white/50">
              Still weighing whether AI is even the right answer for the problem
              in front of you? Ask us directly - we&apos;ll answer plainly.
            </p>
            <div data-ai-fade className="mt-7">
              <MagneticCta href="/contact" variant="ghost">
                Ask a question
              </MagneticCta>
            </div>
          </div>

          <ul className="divide-y divide-white/[0.09] border-y border-white/[0.09]">
            {FAQS.map((f, i) => {
              const isOpen = open === i;
              return (
                <li key={f.q} data-ai-item>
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
                            ? "rotate-45 border-[#5AD8C9]/60 text-[#5AD8C9]"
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
