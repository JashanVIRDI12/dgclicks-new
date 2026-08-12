"use client";

import Image from "next/image";
import { clientLogos } from "@/lib/data";
import {
  PLATFORMS,
  QUOTES,
  SERVICE_CARDS,
  TRUSTED,
  WHY_INTRO,
  WHY_SOCIAL,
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
   §2 – §5 — trust, the case for social, the service set, and the
   platforms. Section order is the SEO contract; do not reshuffle
   without re-checking the heading plan.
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
          data-smm-title
          className="mx-auto max-w-[20ch] font-display text-[clamp(1.9rem,4.2vw,3.4rem)] font-semibold leading-[1.06] tracking-[-0.04em] text-white"
        >
          {TRUSTED.title}
        </h2>
        <p
          data-smm-fade
          className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-white/55"
        >
          <Rich text={TRUSTED.copy} />
        </p>

        {/* sector rail */}
        <ul data-smm-fade className="mt-9 flex flex-wrap justify-center gap-2">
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

      {/* a word from our happy clients — attribution is role + company only,
          because the brief names no individuals */}
      <div className="wrap mt-14">
        <p
          data-smm-fade
          className="text-center font-mono text-[10px] uppercase tracking-[0.28em] text-white/40"
        >
          A word from our happy clients
        </p>
        <ul className="mt-8 grid gap-4 lg:grid-cols-3">
          {QUOTES.map((q) => (
            <li
              key={q.company}
              data-smm-item
              className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/[0.1] bg-[#0a0a12] p-7 transition-colors duration-500 hover:border-[#9B8CFF]/40"
            >
              <span
                aria-hidden
                className="pointer-events-none absolute -right-3 -top-6 select-none font-display text-[6rem] leading-none text-white/[0.045] transition-colors duration-500 group-hover:text-[#9B8CFF]/15"
              >
                &rdquo;
              </span>
              <blockquote className="relative flex-1 text-sm leading-relaxed text-white/65">
                &ldquo;{q.quote}&rdquo;
              </blockquote>
              <p className="relative mt-6 border-t border-white/[0.09] pt-5 font-mono text-[10px] uppercase tracking-[0.18em] text-white/45">
                <span className="text-[#9B8CFF]">{q.role}</span>
                <span className="mx-2 text-white/20">/</span>
                {q.company}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </RevealSection>
  );
}

/* ═══════════════════ §3 Why social media management matters ═══════════════════ */
export function WhySocial() {
  return (
    <RevealSection
      className="py-24 md:py-32"
      ariaLabel="Why social media management matters"
    >
      <div className="wrap">
        <SectionHead
          num="01"
          label="The case for it"
          title="Convert everyday interactions into business opportunities"
          copy={WHY_INTRO}
        />

        <ul className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-white/[0.09] bg-white/[0.07] sm:grid-cols-2 lg:grid-cols-3">
          {WHY_SOCIAL.map((c) => (
            <li
              key={c.title}
              data-smm-item
              className="group relative bg-[#070707] p-7 transition-colors duration-500 hover:bg-[#0e0c1a] md:p-8"
            >
              <span
                aria-hidden
                className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                style={{
                  background:
                    "radial-gradient(70% 60% at 15% 0%, rgba(155,140,255,0.16), transparent 65%)",
                }}
              />
              <span className="relative text-[#9B8CFF]">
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

/* ═══════════════════ §4 Our social media management services ═══════════════════ */
export function ServiceGrid() {
  return (
    <RevealSection
      id="smm-services"
      className="scroll-mt-24 border-t border-white/[0.08] bg-white/[0.015] py-24 md:py-32"
      ariaLabel="Our social media management services"
    >
      <div className="wrap">
        <SectionHead
          num="02"
          label="What we do"
          title="Complete social media solutions for modern businesses"
          copy="Our <strong>Social Media Management</strong> solutions bring strategy, creativity, publishing, engagement, and analysis together to help your brand maintain a strong and purposeful online presence."
        />

        <ul className="mt-14 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {SERVICE_CARDS.map((s) => (
            <li
              key={s.num}
              data-smm-item
              className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/[0.1] bg-[#09090f] p-7 transition-all duration-500 hover:border-[#9B8CFF]/40 hover:bg-[#0e0c1a]"
            >
              <span
                aria-hidden
                className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-[#9B8CFF]/0 blur-3xl transition-colors duration-500 group-hover:bg-[#9B8CFF]/20"
              />
              <span className="relative font-mono text-[10px] tabular-nums tracking-[0.24em] text-white/30">
                {s.num}
              </span>
              <h3 className="relative mt-4 font-display text-lg font-semibold leading-tight tracking-[-0.025em] text-white">
                {s.title}
              </h3>
              <p className="relative mt-3.5 flex-1 text-sm leading-relaxed text-white/50">
                <Rich text={s.copy} />
              </p>
              <span
                aria-hidden
                className="relative mt-6 h-px w-full origin-left scale-x-0 bg-gradient-to-r from-[#9B8CFF] to-transparent transition-transform duration-500 group-hover:scale-x-100"
              />
            </li>
          ))}
        </ul>

        <div data-smm-fade className="mt-12">
          <MagneticCta href="/contact">Discuss your accounts</MagneticCta>
        </div>
      </div>
    </RevealSection>
  );
}

/* ═══════════════════ §5 Platforms we manage ═══════════════════ */
export function Platforms() {
  return (
    <RevealSection
      className="relative isolate overflow-hidden py-24 md:py-32"
      ariaLabel="Social media platforms we manage"
    >
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden>
        <div className="absolute left-1/2 top-1/4 h-[28rem] w-[46rem] -translate-x-1/2 rounded-full bg-[#9B8CFF]/[0.09] blur-[150px]" />
      </div>

      <div className="wrap">
        <SectionHead
          num="03"
          label="Where we work"
          title="The right strategy for every platform"
          copy="As an experienced <strong>Social Media Agency</strong>, we adapt messaging, creative formats, publishing styles, and audience targeting to suit how people use each platform."
          align="center"
        />

        <ul className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PLATFORMS.map((p) => (
            <li
              key={p.logo}
              data-smm-item
              className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/[0.1] bg-gradient-to-b from-white/[0.045] to-transparent p-7 transition-colors duration-500 hover:border-[#9B8CFF]/45"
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
        </ul>
      </div>
    </RevealSection>
  );
}

