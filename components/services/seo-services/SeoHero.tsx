"use client";

import { type PointerEvent, useRef } from "react";
import { useGSAP } from "@gsap/react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { gsap, SplitText, prefersReducedMotion } from "@/lib/gsap";
import { HERO, HERO_SERP, TRUST_BADGES } from "./data";
import { MagneticCta, Rich, Tick } from "./parts";

/* ————————————————————————————————————————————————————————————————
   §1 HERO — headline left, a search results page right: the query
   field, an AI Overview block, and three organic results with yours
   held at the top. The panel tilts with the pointer and the trend
   line draws itself; both hold still under reduced motion.

   The SERP is a diagram, not a screenshot — every domain in it is a
   placeholder, and nothing claims a real ranking or a real number.
   ———————————————————————————————————————————————————————————————— */

/* Organic-visibility trend, drawn as a shape rather than a statistic:
   the line has no axis values because we are not claiming any. */
const TREND = "M2 40 L18 36 L34 38 L50 29 L66 30 L82 20 L98 12 L114 5";

export default function SeoHero() {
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
        .from(
          "[data-hero-row]",
          { x: -16, opacity: 0, duration: 0.5, stagger: 0.1, ease: "power2.out" },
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
      aria-label="SEO services"
      className="relative isolate overflow-hidden pb-20 pt-32 md:pb-28 md:pt-40"
    >
      {/* atmosphere */}
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden>
        <div className="absolute -left-40 -top-56 h-[40rem] w-[40rem] rounded-full bg-[#2A5FD9]/28 blur-[150px]" />
        <div className="absolute right-[-10rem] top-6 h-[34rem] w-[34rem] rounded-full bg-[#6FB8F2]/18 blur-[140px]" />
        <div className="absolute bottom-[-14rem] left-1/3 h-[26rem] w-[26rem] rounded-full bg-[#CEDB58]/[0.07] blur-[130px]" />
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

            <ul
              data-hero-fade
              className="mt-10 flex flex-wrap gap-x-6 gap-y-3 border-t border-white/10 pt-6"
            >
              {TRUST_BADGES.map((b) => (
                <li
                  key={b}
                  className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-white/45"
                >
                  <Tick className="text-[#CEDB58]" />
                  {b}
                </li>
              ))}
            </ul>
          </div>

          {/* ——— SERP panel ——— */}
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
                  "radial-gradient(55% 55% at 55% 45%, rgba(111,184,242,0.42), transparent 72%)",
              }}
            />

            <div className="relative rounded-2xl border border-white/[0.13] bg-[#0b0f14]/90 p-4 shadow-[0_40px_90px_-30px_rgba(0,0,0,0.9)] backdrop-blur-xl sm:p-5">
              {/* query field */}
              <div className="flex items-center gap-3 rounded-full border border-white/[0.12] bg-white/[0.05] px-4 py-2.5">
                <svg
                  viewBox="0 0 16 16"
                  aria-hidden
                  className="h-3.5 w-3.5 shrink-0 text-white/40"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                >
                  <circle cx="7" cy="7" r="4.6" />
                  <path d="m10.4 10.4 3 3" />
                </svg>
                <span className="truncate font-mono text-[11px] tracking-wide text-white/55">
                  {HERO_SERP.query}
                </span>
                <span
                  aria-hidden
                  className="ml-auto h-3.5 w-px animate-pulse bg-[#6FB8F2] motion-reduce:animate-none"
                />
              </div>

              {/* AI overview block */}
              <div className="mt-4 rounded-xl border border-[#6FB8F2]/25 bg-[#6FB8F2]/[0.06] p-4">
                <p className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.22em] text-[#6FB8F2]">
                  <span className="grid h-4 w-4 place-items-center rounded-full border border-[#6FB8F2]/50 text-[8px]">
                    ✦
                  </span>
                  {HERO_SERP.aiOverview}
                </p>
                <div aria-hidden className="mt-3 space-y-2">
                  <span className="block h-1.5 w-full rounded-full bg-white/[0.11]" />
                  <span className="block h-1.5 w-[86%] rounded-full bg-white/[0.11]" />
                  <span className="block h-1.5 w-[62%] rounded-full bg-white/[0.11]" />
                </div>
              </div>

              {/* organic results */}
              <ul className="mt-4 space-y-2">
                {HERO_SERP.results.map((r, i) => (
                  <li
                    key={r.url}
                    data-hero-row
                    className={`flex items-center gap-3 rounded-xl border px-4 py-3 ${
                      r.mine
                        ? "border-[#CEDB58]/40 bg-[#CEDB58]/[0.07]"
                        : "border-white/[0.08] bg-white/[0.02]"
                    }`}
                  >
                    <span
                      className={`font-mono text-[10px] tabular-nums ${
                        r.mine ? "text-[#CEDB58]" : "text-white/25"
                      }`}
                    >
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span
                        className={`block truncate text-sm font-medium ${
                          r.mine ? "text-white" : "text-white/45"
                        }`}
                      >
                        {r.label}
                      </span>
                      <span className="mt-0.5 block truncate font-mono text-[9px] tracking-wide text-white/30">
                        {r.url}
                      </span>
                    </span>
                    {r.mine && (
                      <span className="shrink-0 rounded-full bg-[#CEDB58] px-2.5 py-1 font-mono text-[8px] uppercase tracking-[0.16em] text-[#070707]">
                        You
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>

            {/* floating readout — the one instrument on the hero */}
            <div className="absolute -bottom-8 -left-3 rounded-xl border border-white/[0.14] bg-[#0b0f14]/90 px-4 py-3 shadow-[0_20px_50px_-24px_rgba(0,0,0,0.9)] backdrop-blur-xl sm:-left-6">
              <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-white/40">
                Organic visibility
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
                  stroke="#6FB8F2"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeDasharray="200"
                />
                <circle cx="114" cy="5" r="2.6" fill="#CEDB58" />
              </svg>
              <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-white/30">
                Compounding over time
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
