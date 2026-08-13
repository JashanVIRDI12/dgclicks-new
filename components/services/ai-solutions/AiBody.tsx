"use client";

import Image from "next/image";
import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { clientLogos } from "@/lib/data";
import {
  PROCESS,
  SERVICE_CARDS,
  TECHNOLOGIES,
  TRUSTED,
  WHY_AI,
  WHY_INTRO,
} from "./data";
import { MagneticCta, RevealSection, Rich, SectionHead, ValueIcon } from "./parts";

/* ————————————————————————————————————————————————————————————————
   §2 – §6 — trust, the case for AI, the solution set, the technologies,
   and the implementation process. Section order is the SEO contract; do
   not reshuffle without re-checking the heading plan.
   ———————————————————————————————————————————————————————————————— */

/* ═══════════════════════ §2 Trusted by businesses ═══════════════════════ */
export function TrustedBy() {
  const logos = [...clientLogos, ...clientLogos];

  return (
    <RevealSection
      className="border-y border-white/[0.08] bg-white/[0.015] py-16 md:py-20"
      ariaLabel={TRUSTED.label}
    >
      <div className="wrap text-center">
        {/* no § number on this band, but it still reads as a section title —
            so it holds the same type ramp as SectionHead */}
        <h2
          data-ai-title
          className="mx-auto max-w-[20ch] font-display text-[clamp(1.9rem,4.2vw,3.4rem)] font-semibold leading-[1.06] tracking-[-0.04em] text-white"
        >
          {TRUSTED.title}
        </h2>
        <p
          data-ai-fade
          className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-white/55"
        >
          <Rich text={TRUSTED.copy} />
        </p>

        {/* the four pillars */}
        <ul data-ai-fade className="mt-9 flex flex-wrap justify-center gap-2">
          {TRUSTED.sectors.map((s) => (
            <li
              key={s}
              className="rounded-full border border-white/12 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-white/50"
            >
              {s}
            </li>
          ))}
        </ul>
      </div>

      {/* logo marquee */}
      <div
        className="marquee-group relative mt-12 overflow-hidden"
        style={{ ["--marquee-duration" as string]: "42s" }}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-[#070707] to-transparent"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-[#070707] to-transparent"
        />
        <div className="marquee-track flex w-max items-center gap-4">
          {logos.map((logo, i) => (
            /* `dark` marks light artwork — it reads straight off the dark tile.
               Everything else is dark artwork and needs a white plate to stay
               legible on this background. */
            <div
              key={`${logo.name}-${i}`}
              className={`relative grid h-20 w-44 shrink-0 place-items-center rounded-xl border border-white/[0.09] px-6 ${
                logo.dark ? "bg-white/[0.03]" : "bg-white/[0.92]"
              }`}
            >
              <Image
                src={logo.src}
                alt={i < clientLogos.length ? logo.name : ""}
                aria-hidden={i >= clientLogos.length}
                width={140}
                height={48}
                className={`h-auto max-h-10 w-auto object-contain ${
                  logo.dark ? "opacity-80" : ""
                }`}
              />
            </div>
          ))}
        </div>
      </div>
    </RevealSection>
  );
}

/* ═══════════════════ §3 Why AI-powered solutions ═══════════════════ */
export function WhyAi() {
  return (
    <RevealSection className="py-24 md:py-32" ariaLabel="Why AI-powered solutions">
      <div className="wrap">
        <SectionHead
          num="01"
          label="The case for it"
          title="Make AI Useful, Not Just Impressive"
          copy={WHY_INTRO}
        />

        <ul className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-white/[0.09] bg-white/[0.07] sm:grid-cols-2 lg:grid-cols-3">
          {WHY_AI.map((c) => (
            <li
              key={c.title}
              data-ai-item
              className="group relative bg-[#070707] p-7 transition-colors duration-500 hover:bg-[#08120f] md:p-8"
            >
              <span
                aria-hidden
                className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                style={{
                  background:
                    "radial-gradient(70% 60% at 15% 0%, rgba(90,216,201,0.13), transparent 65%)",
                }}
              />
              <span className="relative text-[#5AD8C9]">
                <ValueIcon name={c.icon} />
              </span>
              <h3 className="relative mt-6 font-display text-lg font-semibold tracking-[-0.02em] text-white">
                {c.title}
              </h3>
              <p className="relative mt-3 text-sm leading-relaxed text-white/50">
                <Rich text={c.copy} />
              </p>
            </li>
          ))}
        </ul>
      </div>
    </RevealSection>
  );
}

/* ═══════════════════ §4 Our AI-powered solutions ═══════════════════ */
export function ServiceGrid() {
  return (
    <RevealSection
      id="ai-services"
      className="scroll-mt-24 border-t border-white/[0.08] bg-white/[0.015] py-24 md:py-32"
      ariaLabel="Our AI-powered solutions"
    >
      <div className="wrap">
        <SectionHead
          num="02"
          label="What we build"
          title="Practical AI for Real Business Operations"
          copy="Our <strong>AI Solutions Development</strong> approach starts with the business problem, not the technology. We identify where AI can genuinely create value, then design the system, integrations, and workflows required to put it into practice."
        />

        <ul className="mt-14 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {SERVICE_CARDS.map((s) => (
            <li
              key={s.num}
              data-ai-item
              className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/[0.1] bg-[#060c0b] p-7 transition-all duration-500 hover:border-[#5AD8C9]/40 hover:bg-[#08120f]"
            >
              <span
                aria-hidden
                className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-[#5AD8C9]/0 blur-3xl transition-colors duration-500 group-hover:bg-[#5AD8C9]/20"
              />
              <span className="relative font-mono text-[10px] tabular-nums tracking-[0.24em] text-white/30">
                {s.num}
              </span>
              <h3 className="relative mt-4 font-display text-xl font-semibold leading-tight tracking-[-0.025em] text-white">
                {s.title}
              </h3>
              <p className="relative mt-3.5 flex-1 text-sm leading-relaxed text-white/50">
                <Rich text={s.copy} />
              </p>
              <span
                aria-hidden
                className="relative mt-6 h-px w-full origin-left scale-x-0 bg-gradient-to-r from-[#5AD8C9] to-transparent transition-transform duration-500 group-hover:scale-x-100"
              />
            </li>
          ))}
        </ul>

        <div data-ai-fade className="mt-12">
          <MagneticCta href="/contact">Discuss your use case</MagneticCta>
        </div>
      </div>
    </RevealSection>
  );
}

/* ═══════════════════ §5 AI technologies we work with ═══════════════════ */
export function Technologies() {
  return (
    <RevealSection
      className="relative isolate overflow-hidden py-24 md:py-32"
      ariaLabel="AI technologies we work with"
    >
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden>
        <div className="absolute left-1/2 top-1/4 h-[28rem] w-[46rem] -translate-x-1/2 rounded-full bg-[#5AD8C9]/[0.08] blur-[150px]" />
      </div>

      <div className="wrap">
        <SectionHead
          num="03"
          label="Under the hood"
          title="The Technology Depends on the Problem"
          copy="We are not tied to one model or platform. As an <strong>AI Solutions Company</strong>, we select technologies based on the use case, integration requirements, data environment, scalability, and level of control your business requires."
          align="center"
        />

        <ul className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {TECHNOLOGIES.map((t) => (
            <li
              key={t.abbr}
              data-ai-item
              className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/[0.1] bg-gradient-to-b from-white/[0.045] to-transparent p-6 transition-colors duration-500 hover:border-[#5AD8C9]/45"
            >
              {/* the abbreviation, used as the card's watermark */}
              <span
                aria-hidden
                className="pointer-events-none absolute -right-2 -top-3 font-display text-[3.4rem] font-semibold leading-none tracking-[-0.05em] text-white/[0.045] transition-colors duration-500 group-hover:text-[#5AD8C9]/15"
              >
                {t.abbr}
              </span>
              <span className="relative inline-flex w-fit rounded-full border border-[#5AD8C9]/35 bg-[#5AD8C9]/[0.08] px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.18em] text-[#5AD8C9]">
                {t.abbr}
              </span>
              <h3 className="relative mt-5 font-display text-base font-semibold leading-snug tracking-[-0.02em] text-white">
                {t.title}
              </h3>
              <p className="relative mt-3 flex-1 text-sm leading-relaxed text-white/50">
                <Rich text={t.copy} />
              </p>
            </li>
          ))}
        </ul>
      </div>
    </RevealSection>
  );
}

/* ═══════════════════ §6 Our AI implementation process ═══════════════════ */
export function Process() {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion() || !ref.current) return;
      // The spine draws downward as the timeline scrolls past.
      gsap.fromTo(
        "[data-process-spine]",
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          transformOrigin: "top center",
          scrollTrigger: {
            trigger: ref.current,
            start: "top 72%",
            end: "bottom 80%",
            scrub: 0.6,
          },
        },
      );
    },
    { scope: ref },
  );

  return (
    <RevealSection
      className="border-y border-white/[0.08] bg-white/[0.015] py-24 md:py-32"
      ariaLabel="Our AI implementation process"
    >
      <div className="wrap">
        <div className="grid gap-14 lg:grid-cols-[0.85fr_1.15fr] lg:items-start lg:gap-16">
          {/* the head stays alongside the timeline on desktop */}
          <div className="lg:sticky lg:top-28">
            <SectionHead
              num="04"
              label="How it runs"
              title="From Opportunity to Working System"
              copy="Successful AI implementation requires more than choosing a model. Our process covers the business case, technology, integration, testing, adoption, and ongoing improvement."
            />
            <div data-ai-fade className="mt-9">
              <MagneticCta href="/contact" variant="ghost">
                Start with discovery
              </MagneticCta>
            </div>
          </div>

          <div ref={ref} className="relative">
            <span
              data-process-spine
              aria-hidden
              className="absolute left-[0.72rem] top-2 h-[calc(100%-1rem)] w-px bg-gradient-to-b from-[#5AD8C9] via-[#5AD8C9]/40 to-transparent"
            />

            <ol className="space-y-9">
              {PROCESS.map((step) => (
                <li key={step.num} data-ai-item className="relative pl-11">
                  <span
                    aria-hidden
                    className="absolute left-0 top-0.5 grid h-[1.45rem] w-[1.45rem] place-items-center rounded-full border border-[#5AD8C9]/50 bg-[#070707]"
                  >
                    <span className="h-[0.45rem] w-[0.45rem] rounded-full bg-[#5AD8C9]" />
                  </span>
                  <p className="font-mono text-[10px] tabular-nums tracking-[0.24em] text-white/35">
                    {step.num}
                  </p>
                  <h3 className="mt-1.5 font-display text-lg font-semibold tracking-[-0.02em] text-white">
                    {step.title}
                  </h3>
                  <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-white/50">
                    <Rich text={step.copy} />
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </RevealSection>
  );
}
