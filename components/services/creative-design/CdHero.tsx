"use client";

import { type PointerEvent, useRef } from "react";
import { useGSAP } from "@gsap/react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { gsap, SplitText, prefersReducedMotion } from "@/lib/gsap";
import { HERO, HERO_BOARD, TRUST_BADGES } from "./data";
import { MagneticCta, Rich } from "./parts";

/* ————————————————————————————————————————————————————————————————
   §1 HERO — headline left, a brand board right: the mark, the colour
   system, a type specimen, and the formats one identity has to survive.
   The board tilts with the pointer and its tiles deal themselves in;
   both hold still under reduced motion.

   The board is a diagram, not a portfolio piece. Every swatch and
   format is generic — it illustrates how a system holds together, and
   claims nothing about a real client's brand.
   ———————————————————————————————————————————————————————————————— */

/* The asset tiles are laid out on a 2×2 grid; `shape` decides how each
   one spans it, so the board reads as a real contact sheet. */
const SPAN: Record<"square" | "wide" | "tall", string> = {
  square: "aspect-square",
  wide: "col-span-2 aspect-[2.4/1]",
  tall: "row-span-2 aspect-[1/2.1]",
};

export default function CdHero() {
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
          "[data-hero-swatch]",
          { scale: 0.4, opacity: 0, duration: 0.5, stagger: 0.06, ease: "back.out(2)" },
          "-=0.6",
        )
        /* the formats deal themselves onto the board */
        .from(
          "[data-hero-asset]",
          { y: 18, opacity: 0, duration: 0.55, stagger: 0.09, ease: "power3.out" },
          "-=0.35",
        );
    },
    { scope: ref },
  );

  return (
    <section
      ref={ref}
      aria-label="Creative design services"
      className="relative isolate overflow-hidden pb-20 pt-32 md:pb-28 md:pt-40"
    >
      {/* atmosphere */}
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden>
        <div className="absolute -left-40 -top-56 h-[40rem] w-[40rem] rounded-full bg-[#F2996F]/[0.16] blur-[150px]" />
        <div className="absolute right-[-10rem] top-6 h-[34rem] w-[34rem] rounded-full bg-[#2A5FD9]/22 blur-[140px]" />
        <div className="absolute bottom-[-14rem] left-1/3 h-[26rem] w-[26rem] rounded-full bg-[#CEDB58]/[0.08] blur-[130px]" />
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
              <span className="h-1.5 w-1.5 rounded-full bg-[#F2996F] shadow-[0_0_10px_rgba(242,153,111,0.9)]" />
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
                  <span aria-hidden className="h-1 w-1 rounded-full bg-[#F2996F]/70" />
                  {b}
                </li>
              ))}
            </ul>
          </div>

          {/* ——— brand board ——— */}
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
                  "radial-gradient(55% 55% at 55% 45%, rgba(242,153,111,0.35), transparent 72%)",
              }}
            />

            <div className="relative rounded-2xl border border-white/[0.13] bg-[#100c0a]/90 p-4 shadow-[0_40px_90px_-30px_rgba(0,0,0,0.9)] backdrop-blur-xl sm:p-5">
              {/* board header — the mark and the type specimen */}
              <div className="flex items-stretch gap-3">
                <div className="grid h-16 w-16 shrink-0 place-items-center rounded-xl border border-[#F2996F]/35 bg-[#F2996F]/[0.09]">
                  <span className="font-display text-xl font-semibold tracking-[-0.05em] text-[#F2996F]">
                    {HERO_BOARD.mark}
                  </span>
                </div>
                <div className="flex flex-1 items-center gap-3 rounded-xl border border-white/[0.1] bg-white/[0.03] px-4">
                  <span className="font-display text-3xl font-semibold leading-none tracking-[-0.05em] text-white">
                    {HERO_BOARD.typeSpecimen.sample}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-mono text-[9px] uppercase tracking-[0.2em] text-white/40">
                      {HERO_BOARD.label}
                    </span>
                    <span className="mt-1 block truncate font-mono text-[9px] tracking-wide text-white/30">
                      {HERO_BOARD.typeSpecimen.label}
                    </span>
                  </span>
                </div>
              </div>

              {/* the colour system */}
              <ul className="mt-4 flex gap-2">
                {HERO_BOARD.swatches.map((s) => (
                  <li
                    key={s.name}
                    data-hero-swatch
                    className="h-9 flex-1 rounded-lg border border-white/10"
                    style={{ backgroundColor: s.hex }}
                  >
                    <span className="sr-only">{s.name}</span>
                  </li>
                ))}
              </ul>

              {/* the formats one identity has to survive */}
              <ul className="mt-4 grid grid-cols-3 gap-2.5">
                {HERO_BOARD.assets.map((a) => (
                  <li
                    key={a.name}
                    data-hero-asset
                    className={`relative flex items-end overflow-hidden rounded-xl border border-white/[0.1] bg-gradient-to-br from-white/[0.07] to-transparent p-2.5 ${SPAN[a.shape]}`}
                  >
                    {/* a placeholder composition, not a real layout */}
                    <span aria-hidden className="absolute inset-2.5 bottom-8 space-y-1.5">
                      <span className="block h-1.5 w-1/2 rounded-full bg-[#F2996F]/50" />
                      <span className="block h-1 w-full rounded-full bg-white/[0.12]" />
                      <span className="block h-1 w-3/4 rounded-full bg-white/[0.12]" />
                    </span>
                    <span className="relative font-mono text-[8px] uppercase tracking-[0.16em] text-white/40">
                      {a.name}
                    </span>
                  </li>
                ))}
              </ul>

              <p className="mt-4 border-t border-white/[0.07] pt-3 font-mono text-[9px] uppercase tracking-[0.16em] text-white/25">
                {HERO_BOARD.note}
              </p>
            </div>

            {/* floating readout — the one instrument on the hero */}
            <div className="absolute -bottom-8 -left-3 rounded-xl border border-white/[0.14] bg-[#100c0a]/90 px-4 py-3 shadow-[0_20px_50px_-24px_rgba(0,0,0,0.9)] backdrop-blur-xl sm:-left-6">
              <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-white/40">
                One system
              </p>
              <p className="mt-1.5 font-display text-lg font-semibold leading-none tracking-[-0.03em] text-white">
                Every touchpoint
              </p>
              <p className="mt-1.5 font-mono text-[9px] uppercase tracking-[0.18em] text-white/30">
                Screen, page, and package
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
