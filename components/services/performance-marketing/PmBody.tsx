"use client";

import Image from "next/image";
import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { clientLogos } from "@/lib/data";
import {
  PLATFORMS,
  PROCESS,
  SERVICE_CARDS,
  TRUSTED,
  WHY_INTRO,
  WHY_PM,
} from "./data";
import {
  MagneticCta,
  PlatformLogo,
  RevealSection,
  Rich,
  SectionHead,
  ValueIcon,
} from "./parts";

/* ————————————————————————————————————————————————————————————————
   §2 – §6 — trust, the case for paid, the service set, the platforms,
   and the process. Section order is the SEO contract; do not reshuffle
   without re-checking the heading plan.
   ———————————————————————————————————————————————————————————————— */

/* ═════════════════ §2 Trusted to turn ad spend into opportunity ═════════════════ */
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
          data-pm-title
          className="mx-auto max-w-[20ch] font-display text-[clamp(1.9rem,4.2vw,3.4rem)] font-semibold leading-[1.06] tracking-[-0.04em] text-white"
        >
          {TRUSTED.title}
        </h2>
        <p
          data-pm-fade
          className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-white/55"
        >
          <Rich text={TRUSTED.copy} />
        </p>

        {/* sector rail */}
        <ul data-pm-fade className="mt-9 flex flex-wrap justify-center gap-2">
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

/* ═══════════════════ §3 Why performance marketing ═══════════════════ */
export function WhyPerformance() {
  return (
    <RevealSection className="py-24 md:py-32" ariaLabel="Why performance marketing">
      <div className="wrap">
        <SectionHead
          num="01"
          label="The case for it"
          title="Make Every Marketing Dollar Work Harder"
          copy={WHY_INTRO}
        />

        <ul className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-white/[0.09] bg-white/[0.07] sm:grid-cols-2 lg:grid-cols-3">
          {WHY_PM.map((c) => (
            <li
              key={c.title}
              data-pm-item
              className="group relative bg-[#070707] p-7 transition-colors duration-500 hover:bg-[#0d1008] md:p-8"
            >
              <span
                aria-hidden
                className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                style={{
                  background:
                    "radial-gradient(70% 60% at 15% 0%, rgba(206,219,88,0.13), transparent 65%)",
                }}
              />
              <span className="relative text-[#CEDB58]">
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

/* ═══════════════════ §4 Our performance marketing services ═══════════════════ */
export function ServiceGrid() {
  return (
    <RevealSection
      id="pm-services"
      className="scroll-mt-24 border-t border-white/[0.08] bg-white/[0.015] py-24 md:py-32"
      ariaLabel="Our performance marketing services"
    >
      <div className="wrap">
        <SectionHead
          num="02"
          label="What we do"
          title="Paid Acquisition From First Click to Final Conversion"
          copy="Our <strong>Performance Marketing Services</strong> cover the complete paid customer-acquisition journey, from research and campaign architecture to landing pages, tracking, optimization, and scaling."
        />

        <ul className="mt-14 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {SERVICE_CARDS.map((s) => (
            <li
              key={s.num}
              data-pm-item
              className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/[0.1] bg-[#090b06] p-7 transition-all duration-500 hover:border-[#CEDB58]/40 hover:bg-[#0d1008]"
            >
              <span
                aria-hidden
                className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-[#CEDB58]/0 blur-3xl transition-colors duration-500 group-hover:bg-[#CEDB58]/20"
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
                className="relative mt-6 h-px w-full origin-left scale-x-0 bg-gradient-to-r from-[#CEDB58] to-transparent transition-transform duration-500 group-hover:scale-x-100"
              />
            </li>
          ))}
        </ul>

        <div data-pm-fade className="mt-12">
          <MagneticCta href="/contact">Discuss your campaign</MagneticCta>
        </div>
      </div>
    </RevealSection>
  );
}

/* ═══════════════════ §5 Advertising platforms we manage ═══════════════════ */
export function Platforms() {
  return (
    <RevealSection
      className="relative isolate overflow-hidden py-24 md:py-32"
      ariaLabel="Advertising platforms we manage"
    >
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden>
        <div className="absolute left-1/2 top-1/4 h-[28rem] w-[46rem] -translate-x-1/2 rounded-full bg-[#CEDB58]/[0.07] blur-[150px]" />
      </div>

      <div className="wrap">
        <SectionHead
          num="03"
          label="Where we run"
          title="Meet Your Customers Where Intent Happens"
          copy="A good <strong>Performance Marketing Agency</strong> should not force every business onto the same advertising platform. Channel selection should depend on your audience, offer, buying journey, and objective."
          align="center"
        />

        <ul className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PLATFORMS.map((p) => (
            <li
              key={p.logo}
              data-pm-item
              className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/[0.1] bg-gradient-to-b from-white/[0.045] to-transparent p-7 transition-colors duration-500 hover:border-[#CEDB58]/45"
            >
              <span className="relative transition-transform duration-300 group-hover:-translate-y-0.5">
                <PlatformLogo name={p.logo} />
              </span>
              <h3 className="relative mt-5 font-display text-lg font-semibold leading-snug tracking-[-0.02em] text-white">
                {p.name}
              </h3>
              <p className="relative mt-3 flex-1 text-sm leading-relaxed text-white/50">
                <Rich text={p.copy} />
              </p>
            </li>
          ))}

          {/* the grid runs four wide and the brief names seven platforms —
              the spare cell carries the section's argument rather than air */}
          <li
            data-pm-item
            className="flex flex-col justify-center rounded-2xl border border-dashed border-white/[0.13] p-7"
          >
            <p className="font-display text-lg font-semibold leading-snug tracking-[-0.02em] text-white">
              Not sure which channel fits?
            </p>
            <p className="mt-3 text-sm leading-relaxed text-white/50">
              We select platforms against the customer journey, not platform
              preference. Tell us the offer and we will tell you where it belongs.
            </p>
            <div className="mt-6">
              <MagneticCta href="/contact" variant="ghost">
                Ask us
              </MagneticCta>
            </div>
          </li>
        </ul>
      </div>
    </RevealSection>
  );
}

/* ═══════════════════ §6 Our performance marketing process ═══════════════════ */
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
      ariaLabel="Our performance marketing process"
    >
      <div className="wrap">
        <div className="grid gap-14 lg:grid-cols-[0.85fr_1.15fr] lg:items-start lg:gap-16">
          {/* the head stays alongside the timeline on desktop */}
          <div className="lg:sticky lg:top-28">
            <SectionHead
              num="04"
              label="How it runs"
              title="Research. Launch. Learn. Scale."
              copy="Effective paid campaigns are built through continuous learning, not a one-time setup."
            />
            <div data-pm-fade className="mt-9">
              <MagneticCta href="#pm-quote" variant="ghost">
                Start with a strategy call
              </MagneticCta>
            </div>
          </div>

          <div ref={ref} className="relative">
            <span
              data-process-spine
              aria-hidden
              className="absolute left-[0.72rem] top-2 h-[calc(100%-1rem)] w-px bg-gradient-to-b from-[#CEDB58] via-[#CEDB58]/40 to-transparent"
            />

            <ol className="space-y-9">
              {PROCESS.map((step) => (
                <li key={step.num} data-pm-item className="relative pl-11">
                  <span
                    aria-hidden
                    className="absolute left-0 top-0.5 grid h-[1.45rem] w-[1.45rem] place-items-center rounded-full border border-[#CEDB58]/50 bg-[#070707]"
                  >
                    <span className="h-[0.45rem] w-[0.45rem] rounded-full bg-[#CEDB58]" />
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
