"use client";

import Image from "next/image";
import { type KeyboardEvent, useState } from "react";
import { motion } from "framer-motion";
import { clientLogos } from "@/lib/data";
import {
  FEATURE_GROUPS,
  INDUSTRIES,
  PROCESS,
  SERVICE_CARDS,
  TRUSTED,
  WHY_PROFESSIONAL,
  WHY_US,
} from "./data";
import {
  Arrow,
  IndustryIcon,
  MagneticCta,
  RevealSection,
  Rich,
  SectionHead,
  Tick,
  ValueIcon,
} from "./parts";

/* ————————————————————————————————————————————————————————————————
   §2 – §8 — the body of the build sheet.
   ———————————————————————————————————————————————————————————————— */

/* ═══════════════════════ §2 Trusted by ═══════════════════════ */
export function TrustedBy() {
  const logos = [...clientLogos, ...clientLogos];

  return (
    <RevealSection
      className="border-y border-white/[0.08] bg-white/[0.015] py-16 md:py-20"
      ariaLabel="Trusted by businesses across Canada"
    >
      <div className="wrap text-center">
        {/* no § number on this band, but it still reads as a section title —
            so it holds the same type ramp as SectionHead */}
        <h2
          data-wd-title
          className="mx-auto max-w-[20ch] font-display text-[clamp(1.9rem,4.2vw,3.4rem)] font-semibold leading-[1.06] tracking-[-0.04em] text-white"
        >
          Trusted by businesses across Canada
        </h2>
        <p
          data-wd-fade
          className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-white/55"
        >
          <Rich text={TRUSTED.copy} />
        </p>

        {/* sector rail */}
        <ul data-wd-fade className="mt-9 flex flex-wrap justify-center gap-2">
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

/* ═══════════════════ §3 Why a professional website ═══════════════════ */
export function WhyProfessional() {
  return (
    <RevealSection className="py-24 md:py-32" ariaLabel="Why your business needs a professional website">
      <div className="wrap">
        <SectionHead
          num="01"
          label="The case for it"
          title="Why your business needs a professional website"
          copy={
            <>
              Your website is often the first interaction potential customers have
              with your business. A professionally designed website builds
              credibility, creates lasting impressions, and supports long-term
              growth. As a trusted <strong>Website Design and Development company</strong>, we create
              digital experiences that help businesses stand out, connect with their
              audience, and achieve measurable results through strategic <strong>Business
              Website Development</strong>.
            </>
          }
        />

        <ul className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-white/[0.09] bg-white/[0.07] sm:grid-cols-2 lg:grid-cols-3">
          {WHY_PROFESSIONAL.map((c) => (
            <li
              key={c.title}
              data-wd-item
              className="group relative bg-[#070707] p-7 transition-colors duration-500 hover:bg-[#0b1119] md:p-8"
            >
              <span
                aria-hidden
                className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                style={{
                  background:
                    "radial-gradient(70% 60% at 15% 0%, rgba(77,159,255,0.14), transparent 65%)",
                }}
              />
              <span className="relative text-[#4D9FFF]">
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

/* ═══════════════════ §4 Services ═══════════════════ */
export function ServiceGrid() {
  return (
    <RevealSection
      id="website-services"
      className="scroll-mt-24 border-t border-white/[0.08] bg-white/[0.015] py-24 md:py-32"
      ariaLabel="Our website design and development services"
    >
      <div className="wrap">
        <SectionHead
          num="02"
          label="What we build"
          title="Website solutions designed around your business"
          copy="Our experienced <strong>Website Development Company</strong> combines creativity, technology, and strategy to build websites that engage users, strengthen your brand, and deliver measurable business results."
        />

        <ul className="mt-14 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {SERVICE_CARDS.map((s) => (
            <li
              key={s.num}
              data-wd-item
              className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/[0.1] bg-[#080b10] p-7 transition-all duration-500 hover:border-[#4D9FFF]/40 hover:bg-[#0b1119]"
            >
              <span
                aria-hidden
                className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-[#4D9FFF]/0 blur-3xl transition-colors duration-500 group-hover:bg-[#4D9FFF]/20"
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
                className="relative mt-6 h-px w-full origin-left scale-x-0 bg-gradient-to-r from-[#4D9FFF] to-transparent transition-transform duration-500 group-hover:scale-x-100"
              />
            </li>
          ))}
        </ul>

        <div data-wd-fade className="mt-12">
          <MagneticCta href="/contact">Discuss your project</MagneticCta>
        </div>
      </div>
    </RevealSection>
  );
}

/* ═══════════════════ §5 Industries ═══════════════════ */
export function Industries() {
  return (
    <RevealSection className="py-24 md:py-32" ariaLabel="Industries we serve">
      <div className="wrap">
        <SectionHead
          num="03"
          label="Where we work"
          title="Industries we serve"
          copy="Sector context changes what a website has to prove. We build for the questions your buyers actually arrive with."
          align="center"
        />

        {/* No rules or tiles — the icons carry the rhythm and the labels sit
            plainly beneath them. */}
        <ul className="mt-14 grid grid-cols-2 gap-x-6 gap-y-11 sm:grid-cols-3 lg:grid-cols-6">
          {INDUSTRIES.map((industry) => (
            <li
              key={industry.name}
              data-wd-item
              className="group flex flex-col items-center text-center"
            >
              <span className="text-[#4D9FFF]/80 transition-colors duration-300 group-hover:text-[#4D9FFF]">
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

/* ═══════════════════ §6 Process ═══════════════════ */
/* Step titles on the left drive a single detail panel on the right — a tablist,
   so the whole stage is one arrow-key control rather than seven headings. */
export function Process() {
  const [active, setActive] = useState(0);
  const step = PROCESS[active];

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const delta =
      e.key === "ArrowDown" || e.key === "ArrowRight"
        ? 1
        : e.key === "ArrowUp" || e.key === "ArrowLeft"
          ? -1
          : 0;
    if (!delta) return;
    e.preventDefault();
    const next = (active + delta + PROCESS.length) % PROCESS.length;
    setActive(next);
    document.getElementById(`process-tab-${PROCESS[next].num}`)?.focus();
  };

  return (
    <RevealSection
      className="border-y border-white/[0.08] bg-white/[0.015] py-24 md:py-32"
      ariaLabel="Our website development process"
    >
      <div className="wrap">
        <SectionHead
          num="04"
          label="How it runs"
          title="A proven process designed for website launches"
          copy="Every project follows a structured workflow that keeps your goals at the centre. From planning to post-launch support, our team ensures a smooth, transparent, and efficient experience."
          align="center"
        />

        <div className="mt-14 grid gap-4 lg:grid-cols-[0.9fr_1.1fr] lg:gap-6">
          {/* step list */}
          <div
            role="tablist"
            aria-label="Website development process steps"
            aria-orientation="vertical"
            onKeyDown={onKeyDown}
            className="flex flex-col gap-3"
          >
            {PROCESS.map((s, i) => {
              const selected = i === active;
              return (
                <button
                  key={s.num}
                  id={`process-tab-${s.num}`}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls="process-panel"
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setActive(i)}
                  data-wd-item
                  className={`group flex items-center gap-4 rounded-xl border px-4 py-4 text-left transition-colors duration-300 ${
                    selected
                      ? "border-[#4D9FFF]/60 bg-[#2A5FD9]/90"
                      : "border-white/[0.1] bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.05]"
                  }`}
                >
                  <span
                    className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg font-mono text-[11px] tabular-nums transition-colors duration-300 ${
                      selected
                        ? "bg-white/15 text-white"
                        : "bg-white/[0.06] text-white/45 group-hover:text-white/70"
                    }`}
                  >
                    {s.num}
                  </span>
                  <span
                    className={`flex-1 font-display text-[15px] font-medium tracking-[-0.015em] transition-colors duration-300 ${
                      selected ? "text-white" : "text-white/70 group-hover:text-white"
                    }`}
                  >
                    {s.title}
                  </span>
                  <Arrow
                    className={`shrink-0 transition-all duration-300 ${
                      selected
                        ? "translate-x-0 text-white"
                        : "text-white/30 group-hover:translate-x-0.5 group-hover:text-white/60"
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* detail panel */}
          <div
            id="process-panel"
            role="tabpanel"
            aria-labelledby={`process-tab-${step.num}`}
            className="relative overflow-hidden rounded-2xl border border-white/[0.1] bg-[#080b10] p-8 md:p-11"
          >
            <motion.div
              key={step.num}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: [0.22, 0.61, 0.36, 1] }}
            >
              <p
                aria-hidden
                className="font-display text-[clamp(3rem,7vw,4.6rem)] font-semibold leading-none tracking-[-0.05em] text-white/[0.07]"
              >
                {step.num}
              </p>
              <h3 className="mt-8 font-display text-2xl font-semibold tracking-[-0.03em] text-white md:text-3xl">
                {step.title}
              </h3>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-white/55">
                <Rich text={step.copy} />
              </p>
            </motion.div>
          </div>
        </div>
      </div>
    </RevealSection>
  );
}

/* ═══════════════════ §7 Why choose DigiClicks ═══════════════════ */
export function WhyUs() {
  const [open, setOpen] = useState(0);

  return (
    <RevealSection className="py-24 md:py-32" ariaLabel="Why choose Digi Clicks">
      <div className="wrap">
        <SectionHead
          num="05"
          label="The difference"
          title="Why choose DigiClicks"
          copy="As a strategic website design and development company, we combine research, design, technology, and practical business thinking to create websites that support real growth."
        />

        <div className="mt-14 grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14">
          {/* image column */}
          <div data-wd-fade className="relative">
            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl border border-white/10">
              <Image
                src="/images/generated/about-studio-team.webp"
                alt="The Digi Clicks team reviewing a website build together"
                fill
                sizes="(max-width: 1023px) 92vw, 38vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#070707] via-[#070707]/25 to-transparent" />
              <div className="absolute inset-x-5 bottom-5 rounded-xl border border-white/15 bg-[#070707]/70 p-4 backdrop-blur-xl">
                <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-white/45">
                  One accountable team
                </p>
                <p className="mt-1.5 text-sm leading-snug text-white/75">
                  Strategy, design, build, and support handled by the same people
                  from first call to post-launch.
                </p>
              </div>
            </div>
          </div>

          {/* accordion column */}
          <ul className="divide-y divide-white/[0.09] border-y border-white/[0.09]">
            {WHY_US.map((r, i) => {
              const isOpen = open === i;
              return (
                <li key={r.title} data-wd-item>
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

/* ═══════════════════ §8 Features included ═══════════════════ */
export function FeaturesIncluded() {
  return (
    <RevealSection
      className="border-t border-white/[0.08] bg-white/[0.015] py-24 md:py-32"
      ariaLabel="Website features included"
    >
      <div className="wrap">
        <SectionHead
          num="06"
          label="In every build"
          title="Website features included"
          copy="No surprise line items after kickoff. These come standard on every website we ship."
        />

        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURE_GROUPS.map((g) => (
            <div
              key={g.group}
              data-wd-item
              className="rounded-2xl border border-white/[0.1] bg-[#080b10] p-6"
            >
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#4D9FFF]">
                {g.group}
              </p>
              <ul className="mt-5 space-y-3.5">
                {g.items.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm leading-snug text-white/60">
                    <Tick className="mt-0.5 text-[#CEDB58]" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </RevealSection>
  );
}
