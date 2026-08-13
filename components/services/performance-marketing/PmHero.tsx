"use client";

import { type PointerEvent, useRef } from "react";
import { useGSAP } from "@gsap/react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { gsap, SplitText, prefersReducedMotion } from "@/lib/gsap";
import { HERO, HERO_FUNNEL, TRUST_BADGES } from "./data";
import { MagneticCta, Rich } from "./parts";

/* ————————————————————————————————————————————————————————————————
   §1 HERO — headline left, a campaign readout right: the objective,
   the channels carrying it, and the funnel narrowing from impressions
   to customers. The panel tilts with the pointer and the stage bars
   grow into place; both hold still under reduced motion.

   The readout is a diagram, not a screenshot. No stage carries a
   value, and the panel labels itself as illustrative — the brief
   supplies no client figures and none are invented here.
   ———————————————————————————————————————————————————————————————— */

/* Cost per acquisition, drawn as a shape rather than a statistic:
   the line has no axis values because we are not claiming any. */
const TREND = "M2 5 L18 11 L34 9 L50 19 L66 17 L82 27 L98 34 L114 39";

export default function PmHero() {
  const ref = useRef<HTMLElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const reduce = useReducedMotion();

  const rx = useSpring(useMotionValue(0), { stiffness: 160, damping: 20 });
  const ry = useSpring(useMotionValue(0), { stiffness: 160, damping: 20 });

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType === "touch") return;
    const b = e.currentTarget.getBoundingClientRect();
    ry.set(((e.clientX - b.left) / b.width - 0.5) * 9);
    rx.set(((e.clientY - b.top) / b.height - 0.5) * -7);
  };
  const reset = () => {
    rx.set(0);
    ry.set(0);
  };

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const tl = gsap.timeline({ delay: 0.12 });

      if (headlineRef.current) {
        const split = new SplitText(headlineRef.current, {
          type: "words,lines",
          linesClass: "block overflow-hidden",
        });
        tl.from(split.words, {
          yPercent: 110,
          opacity: 0,
          duration: 1,
          ease: "power4.out",
          stagger: 0.045,
        });
      }

      tl.from(
        "[data-hero-fade]",
        { y: 24, opacity: 0, duration: 0.75, stagger: 0.07, ease: "power3.out" },
        "-=0.7",
      )
        .from(
          "[data-hero-panel]",
          { y: 48, opacity: 0, duration: 1, ease: "power3.out" },
          "-=0.85",
        )
        /* each stage grows from its left edge, so the funnel builds downward */
        .from(
          "[data-hero-bar]",
          {
            scaleX: 0,
            transformOrigin: "left center",
            duration: 0.7,
            stagger: 0.11,
            ease: "power3.out",
          },
          "-=0.55",
        )
        .fromTo(
          "[data-hero-trend]",
          { strokeDashoffset: 200 },
          { strokeDashoffset: 0, duration: 1.4, ease: "power2.inOut" },
          "-=0.4",
        );
    },
    { scope: ref },
  );

  return (
    <section
      ref={ref}
      aria-label="Performance marketing"
      className="relative isolate overflow-hidden pb-20 pt-32 md:pb-28 md:pt-40"
    >
      {/* atmosphere */}
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden>
        <div className="absolute -left-40 -top-56 h-[40rem] w-[40rem] rounded-full bg-[#CEDB58]/[0.13] blur-[150px]" />
        <div className="absolute right-[-10rem] top-6 h-[34rem] w-[34rem] rounded-full bg-[#2A5FD9]/25 blur-[140px]" />
        <div className="absolute bottom-[-14rem] left-1/3 h-[26rem] w-[26rem] rounded-full bg-[#6FB8F2]/[0.1] blur-[130px]" />
        <div
          className="absolute inset-0 opacity-[0.05]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.6) 1px, transparent 1px)",
            backgroundSize: "72px 72px",
            maskImage:
              "radial-gradient(ellipse 70% 60% at 50% 0%, black, transparent 75%)",
          }}
        />
      </div>

      <div className="wrap">
        <div className="grid items-center gap-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10">
          {/* ——— copy ——— */}
          <div>
            <p
              data-hero-fade
              className="inline-flex items-center gap-2.5 rounded-full border border-white/[0.14] bg-white/[0.05] px-4 py-2 font-mono text-[10px] uppercase tracking-[0.28em] text-white/60 backdrop-blur-xl"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#CEDB58] shadow-[0_0_10px_rgba(206,219,88,0.9)]" />
              {HERO.eyebrow}
            </p>

            <h1
              ref={headlineRef}
              className="mt-7 max-w-[15ch] font-display text-[clamp(2.4rem,5.6vw,4.6rem)] font-semibold leading-[1.05] tracking-[-0.045em] text-white"
            >
              {HERO.headline}
            </h1>

            <p
              data-hero-fade
              className="mt-6 max-w-xl text-base leading-relaxed text-white/60 md:text-lg"
            >
              <Rich text={HERO.sub} />
            </p>

            <div data-hero-fade className="mt-9 flex flex-wrap items-center gap-4">
              <MagneticCta href={HERO.primary.href}>{HERO.primary.label}</MagneticCta>
              <MagneticCta href={HERO.secondary.href} variant="ghost">
                {HERO.secondary.label}
              </MagneticCta>
            </div>

            {/* the brief's discipline rail, set as a dotted list */}
            <ul
              data-hero-fade
              className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-white/10 pt-6"
            >
              {TRUST_BADGES.map((b) => (
                <li
                  key={b}
                  className="flex items-center gap-2.5 font-mono text-[10px] uppercase tracking-[0.18em] text-white/45"
                >
                  <span
                    aria-hidden
                    className="h-1 w-1 rounded-full bg-[#CEDB58]/70"
                  />
                  {b}
                </li>
              ))}
            </ul>
          </div>

          {/* ——— campaign readout panel ——— */}
          <motion.div
            data-hero-panel
            onPointerMove={onMove}
            onPointerLeave={reset}
            style={{ rotateX: rx, rotateY: ry, transformPerspective: 1200 }}
            className="relative mx-auto w-full max-w-[34rem] lg:max-w-none"
          >
            <div
              aria-hidden
              className="pointer-events-none absolute -inset-10 -z-10 rounded-[3rem] opacity-60 blur-3xl"
              style={{
                background:
                  "radial-gradient(55% 55% at 55% 45%, rgba(206,219,88,0.3), transparent 72%)",
              }}
            />

            <div className="relative rounded-2xl border border-white/[0.13] bg-[#0b0f0a]/90 p-4 shadow-[0_40px_90px_-30px_rgba(0,0,0,0.9)] backdrop-blur-xl sm:p-5">
              {/* objective row */}
              <div className="flex items-center gap-3 rounded-full border border-white/[0.12] bg-white/[0.05] px-4 py-2.5">
                <span
                  aria-hidden
                  className="h-1.5 w-1.5 shrink-0 animate-pulse rounded-full bg-[#CEDB58] motion-reduce:animate-none"
                />
                <span className="truncate font-mono text-[11px] tracking-wide text-white/55">
                  {HERO_FUNNEL.objective}
                </span>
                <span className="ml-auto shrink-0 rounded-full border border-[#CEDB58]/35 px-2 py-0.5 font-mono text-[8px] uppercase tracking-[0.16em] text-[#CEDB58]">
                  Live
                </span>
              </div>

              {/* channels carrying the objective */}
              <ul className="mt-4 flex flex-wrap gap-2">
                {HERO_FUNNEL.channels.map((c) => (
                  <li
                    key={c}
                    className="rounded-lg border border-white/[0.1] bg-white/[0.03] px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.16em] text-white/45"
                  >
                    {c}
                  </li>
                ))}
              </ul>

              {/* the funnel, narrowing */}
              <ul className="mt-5 space-y-3">
                {HERO_FUNNEL.stages.map((s) => (
                  <li key={s.name}>
                    <div className="flex items-baseline justify-between">
                      <span
                        className={`font-mono text-[10px] uppercase tracking-[0.18em] ${
                          s.win ? "text-[#CEDB58]" : "text-white/40"
                        }`}
                      >
                        {s.name}
                      </span>
                      {s.win && (
                        <span className="rounded-full bg-[#CEDB58] px-2 py-0.5 font-mono text-[8px] uppercase tracking-[0.16em] text-[#0d1105]">
                          Conversion
                        </span>
                      )}
                    </div>
                    <span
                      aria-hidden
                      className="mt-2 block h-2.5 overflow-hidden rounded-full bg-white/[0.05]"
                    >
                      <span
                        data-hero-bar
                        className={`block h-full rounded-full ${
                          s.win
                            ? "bg-gradient-to-r from-[#CEDB58] to-[#A9BC2E]"
                            : "bg-gradient-to-r from-white/25 to-white/[0.08]"
                        }`}
                        style={{ width: s.width }}
                      />
                    </span>
                  </li>
                ))}
              </ul>

              <p className="mt-5 border-t border-white/[0.07] pt-3 font-mono text-[9px] uppercase tracking-[0.16em] text-white/25">
                {HERO_FUNNEL.note}
              </p>
            </div>

            {/* floating readout — the one instrument on the hero */}
            <div className="absolute -bottom-8 -left-3 rounded-xl border border-white/[0.14] bg-[#0b0f0a]/90 px-4 py-3 shadow-[0_20px_50px_-24px_rgba(0,0,0,0.9)] backdrop-blur-xl sm:-left-6">
              <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-white/40">
                Cost per acquisition
              </p>
              <svg
                viewBox="0 0 116 44"
                aria-hidden
                className="mt-2 h-9 w-28 overflow-visible"
                fill="none"
              >
                <path
                  d={TREND}
                  stroke="rgba(255,255,255,0.1)"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  data-hero-trend
                  d={TREND}
                  stroke="#CEDB58"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeDasharray="200"
                />
                <circle cx="114" cy="39" r="2.6" fill="#6FB8F2" />
              </svg>
              <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-white/30">
                Worked down with data
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
