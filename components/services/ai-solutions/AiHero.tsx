"use client";

import { type PointerEvent, useRef } from "react";
import { useGSAP } from "@gsap/react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { gsap, SplitText, prefersReducedMotion } from "@/lib/gsap";
import { HERO, HERO_FLOW, TRUST_BADGES, type FlowNode } from "./data";
import { MagneticCta, Rich } from "./parts";

/* ————————————————————————————————————————————————————————————————
   §1 HERO — headline left, a workflow right: a trigger arriving, a
   model reading it, a tool being called, a human checkpoint, and the
   outcome. The panel tilts with the pointer and the chain wires itself
   together; both hold still under reduced motion.

   The workflow is a diagram, not a screenshot. Every step is generic,
   the panel labels itself as illustrative, and nothing claims to be a
   real client system.
   ———————————————————————————————————————————————————————————————— */

/* Each node kind gets its own badge so the chain reads at a glance —
   the human checkpoint is deliberately the one that is not teal. */
const KIND: Record<FlowNode["kind"], { tag: string; tone: string }> = {
  trigger: { tag: "IN", tone: "border-white/20 text-white/50" },
  model: { tag: "AI", tone: "border-[#5AD8C9]/45 text-[#5AD8C9]" },
  tool: { tag: "API", tone: "border-[#5AD8C9]/45 text-[#5AD8C9]" },
  human: { tag: "YOU", tone: "border-[#CEDB58]/50 text-[#CEDB58]" },
  output: { tag: "OUT", tone: "border-[#5AD8C9]/45 text-[#5AD8C9]" },
};

export default function AiHero() {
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
        /* the chain wires itself together, top to bottom */
        .from(
          "[data-hero-node]",
          { x: -14, opacity: 0, duration: 0.5, stagger: 0.12, ease: "power2.out" },
          "-=0.55",
        )
        .from(
          "[data-hero-wire]",
          { scaleY: 0, transformOrigin: "top center", duration: 0.3, stagger: 0.12, ease: "none" },
          "-=0.95",
        );
    },
    { scope: ref },
  );

  return (
    <section
      ref={ref}
      aria-label="AI solutions"
      className="relative isolate overflow-hidden pb-20 pt-32 md:pb-28 md:pt-40"
    >
      {/* atmosphere */}
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden>
        <div className="absolute -left-40 -top-56 h-[40rem] w-[40rem] rounded-full bg-[#5AD8C9]/[0.14] blur-[150px]" />
        <div className="absolute right-[-10rem] top-6 h-[34rem] w-[34rem] rounded-full bg-[#2A5FD9]/22 blur-[140px]" />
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
              <span className="h-1.5 w-1.5 rounded-full bg-[#5AD8C9] shadow-[0_0_10px_rgba(90,216,201,0.9)]" />
              {HERO.eyebrow}
            </p>

            <h1
              ref={headlineRef}
              className="mt-7 max-w-[16ch] font-display text-[clamp(2.4rem,5.6vw,4.6rem)] font-semibold leading-[1.05] tracking-[-0.045em] text-white"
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

            {/* the brief's four pillars, set as a dotted list */}
            <ul
              data-hero-fade
              className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-white/10 pt-6"
            >
              {TRUST_BADGES.map((b) => (
                <li
                  key={b}
                  className="flex items-center gap-2.5 font-mono text-[10px] uppercase tracking-[0.18em] text-white/45"
                >
                  <span aria-hidden className="h-1 w-1 rounded-full bg-[#5AD8C9]/70" />
                  {b}
                </li>
              ))}
            </ul>
          </div>

          {/* ——— workflow panel ——— */}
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
                  "radial-gradient(55% 55% at 55% 45%, rgba(90,216,201,0.3), transparent 72%)",
              }}
            />

            <div className="relative rounded-2xl border border-white/[0.13] bg-[#070f0e]/90 p-4 shadow-[0_40px_90px_-30px_rgba(0,0,0,0.9)] backdrop-blur-xl sm:p-5">
              {/* panel header */}
              <div className="flex items-center gap-3 rounded-full border border-white/[0.12] bg-white/[0.05] px-4 py-2.5">
                <span
                  aria-hidden
                  className="h-1.5 w-1.5 shrink-0 animate-pulse rounded-full bg-[#5AD8C9] motion-reduce:animate-none"
                />
                <span className="truncate font-mono text-[11px] tracking-wide text-white/55">
                  {HERO_FLOW.title}
                </span>
                <span className="ml-auto shrink-0 rounded-full border border-[#5AD8C9]/35 px-2 py-0.5 font-mono text-[8px] uppercase tracking-[0.16em] text-[#5AD8C9]">
                  Running
                </span>
              </div>

              {/* the chain */}
              <ol className="mt-4">
                {HERO_FLOW.nodes.map((n, i) => (
                  <li key={n.label}>
                    <div
                      data-hero-node
                      className={`flex items-center gap-3 rounded-xl border px-4 py-3 ${
                        n.kind === "human"
                          ? "border-[#CEDB58]/30 bg-[#CEDB58]/[0.05]"
                          : "border-white/[0.09] bg-white/[0.025]"
                      }`}
                    >
                      <span
                        className={`grid h-6 w-9 shrink-0 place-items-center rounded-md border font-mono text-[8px] tracking-[0.12em] ${KIND[n.kind].tone}`}
                      >
                        {KIND[n.kind].tag}
                      </span>
                      <span className="min-w-0 flex-1 truncate text-sm leading-snug text-white/70">
                        {n.label}
                      </span>
                    </div>
                    {i < HERO_FLOW.nodes.length - 1 && (
                      <span
                        data-hero-wire
                        aria-hidden
                        className="ml-[1.4rem] block h-4 w-px bg-gradient-to-b from-[#5AD8C9]/60 to-[#5AD8C9]/15"
                      />
                    )}
                  </li>
                ))}
              </ol>

              <p className="mt-5 border-t border-white/[0.07] pt-3 font-mono text-[9px] uppercase tracking-[0.16em] text-white/25">
                {HERO_FLOW.note}
              </p>
            </div>

            {/* floating readout — the one instrument on the hero */}
            <div className="absolute -bottom-8 -left-3 rounded-xl border border-white/[0.14] bg-[#070f0e]/90 px-4 py-3 shadow-[0_20px_50px_-24px_rgba(0,0,0,0.9)] backdrop-blur-xl sm:-left-6">
              <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-white/40">
                Human oversight
              </p>
              <p className="mt-1.5 font-display text-lg font-semibold leading-none tracking-[-0.03em] text-white">
                By design
              </p>
              <p className="mt-1.5 font-mono text-[9px] uppercase tracking-[0.18em] text-white/30">
                Not everything should be automated
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
