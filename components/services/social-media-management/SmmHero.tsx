"use client";

import { type PointerEvent, useRef } from "react";
import { useGSAP } from "@gsap/react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { gsap, SplitText, prefersReducedMotion } from "@/lib/gsap";
import { HERO, HERO_CALENDAR, STATS, TRUST_BADGES } from "./data";
import { MagneticCta, Rich, Tick } from "./parts";

/* ————————————————————————————————————————————————————————————————
   §1 HERO — headline left, a managed month right: the calendar panel
   with three scheduled posts and a floating engagement readout. The
   panel tilts with the pointer and the trend line draws itself; both
   hold still under reduced motion.

   The calendar is a diagram, not a screenshot — the posts are generic
   examples and the trend line carries no axis values, because we are
   not claiming any. The one set of real figures on this page is the
   client-supplied impact band beneath it.
   ———————————————————————————————————————————————————————————————— */

/* Engagement trend, drawn as a shape rather than a statistic. */
const TREND = "M2 40 L18 34 L34 36 L50 27 L66 29 L82 18 L98 13 L114 5";

/* Platform tint used by the calendar rows, keyed to the network. */
const PLATFORM_TINT: Record<string, string> = {
  Instagram: "#D62976",
  LinkedIn: "#0A66C2",
  Facebook: "#1877F2",
};

export default function SmmHero() {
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

      /* the impact band counts up once it is reached */
      gsap.from("[data-hero-stat]", {
        y: 22,
        autoAlpha: 0,
        duration: 0.7,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "opacity,visibility,transform",
        scrollTrigger: { trigger: "[data-hero-stats]", start: "top 88%", once: true },
      });
    },
    { scope: ref },
  );

  return (
    <section
      ref={ref}
      aria-label="Social media management services"
      className="relative isolate overflow-hidden pb-16 pt-32 md:pb-20 md:pt-40"
    >
      {/* atmosphere */}
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden>
        <div className="absolute -left-40 -top-56 h-[40rem] w-[40rem] rounded-full bg-[#5B45D6]/30 blur-[150px]" />
        <div className="absolute right-[-10rem] top-6 h-[34rem] w-[34rem] rounded-full bg-[#9B8CFF]/18 blur-[140px]" />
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
              className="mt-7 max-w-[15ch] font-display text-[clamp(2.3rem,5.4vw,4.4rem)] font-semibold leading-[1.05] tracking-[-0.045em] text-white"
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

          {/* ——— calendar panel ——— */}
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
                  "radial-gradient(55% 55% at 55% 45%, rgba(155,140,255,0.42), transparent 72%)",
              }}
            />

            <div className="relative rounded-2xl border border-white/[0.13] bg-[#0b0b14]/90 p-4 shadow-[0_40px_90px_-30px_rgba(0,0,0,0.9)] backdrop-blur-xl sm:p-5">
              {/* panel head */}
              <div className="flex items-center gap-3">
                <span className="grid h-7 w-7 place-items-center rounded-lg bg-[#9B8CFF]/15 text-[#9B8CFF]">
                  <svg
                    viewBox="0 0 16 16"
                    aria-hidden
                    className="h-3.5 w-3.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                  >
                    <rect x="2" y="3.2" width="12" height="10.6" rx="2" />
                    <path d="M2 6.4h12M5.4 1.8v2.4M10.6 1.8v2.4" />
                  </svg>
                </span>
                <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/55">
                  {HERO_CALENDAR.month}
                </span>
                <span className="ml-auto rounded-full border border-white/[0.12] bg-white/[0.04] px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.18em] text-white/50">
                  Approved
                </span>
              </div>

              {/* the month, as a grid of publishing days */}
              <div aria-hidden className="mt-4 grid grid-cols-7 gap-1.5">
                {Array.from({ length: 28 }).map((_, i) => {
                  /* every third day carries a post — a rhythm, not a real schedule */
                  const posted = i % 3 === 1;
                  const highlight = i === 19;
                  return (
                    <span
                      key={i}
                      className="aspect-square rounded-[4px]"
                      style={{
                        background: highlight
                          ? "#CEDB58"
                          : posted
                            ? "rgba(155,140,255,0.55)"
                            : "rgba(255,255,255,0.06)",
                      }}
                    />
                  );
                })}
              </div>

              {/* the queued posts */}
              <ul className="mt-4 space-y-2">
                {HERO_CALENDAR.posts.map((p) => (
                  <li
                    key={p.day}
                    data-hero-row
                    className={`flex items-center gap-3 rounded-xl border px-4 py-3 ${
                      p.live
                        ? "border-[#CEDB58]/40 bg-[#CEDB58]/[0.07]"
                        : "border-white/[0.08] bg-white/[0.02]"
                    }`}
                  >
                    <span
                      className={`font-mono text-[10px] uppercase tracking-[0.16em] ${
                        p.live ? "text-[#CEDB58]" : "text-white/30"
                      }`}
                    >
                      {p.day}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-1.5">
                        <span
                          className="h-1.5 w-1.5 shrink-0 rounded-full"
                          style={{ background: PLATFORM_TINT[p.platform] }}
                        />
                        <span
                          className={`truncate text-sm font-medium ${
                            p.live ? "text-white" : "text-white/60"
                          }`}
                        >
                          {p.platform}
                        </span>
                      </span>
                      <span className="mt-0.5 block truncate font-mono text-[9px] tracking-wide text-white/30">
                        {p.format}
                      </span>
                    </span>
                    {p.live && (
                      <span className="shrink-0 rounded-full bg-[#CEDB58] px-2.5 py-1 font-mono text-[8px] uppercase tracking-[0.16em] text-[#070707]">
                        Live
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>

            {/* floating readout — the one instrument on the hero */}
            <div className="absolute -bottom-8 -left-3 rounded-xl border border-white/[0.14] bg-[#0b0b14]/90 px-4 py-3 shadow-[0_20px_50px_-24px_rgba(0,0,0,0.9)] backdrop-blur-xl sm:-left-6">
              <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-white/40">
                Engagement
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
                  stroke="#9B8CFF"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeDasharray="200"
                />
                <circle cx="114" cy="5" r="2.6" fill="#CEDB58" />
              </svg>
              <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-white/30">
                Reviewed every month
              </p>
            </div>
          </motion.div>
        </div>

        {/* ——— our impact — the client's own figures ——— */}
        <div
          data-hero-stats
          className="mt-24 border-t border-white/10 pt-10 md:mt-28"
        >
          <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-white/40">
            Our impact
          </p>
          <dl className="mt-7 grid grid-cols-2 gap-x-6 gap-y-9 lg:grid-cols-4">
            {STATS.map((s) => (
              <div key={s.label} data-hero-stat>
                <dt className="sr-only">{s.label}</dt>
                <dd>
                  <span className="block font-display text-[clamp(2rem,4.4vw,3.2rem)] font-semibold leading-none tracking-[-0.04em] text-white">
                    {s.value}
                  </span>
                  <span className="mt-3 block max-w-[18ch] text-sm leading-snug text-white/45">
                    {s.label}
                  </span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
