"use client";

import Image from "next/image";
import { type PointerEvent, useRef } from "react";
import { useGSAP } from "@gsap/react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { gsap, SplitText, prefersReducedMotion } from "@/lib/gsap";
import { HERO, HERO_SHOTS, TRUST_BADGES } from "./data";
import { MagneticCta, Rich, Tick } from "./parts";

/* ————————————————————————————————————————————————————————————————
   §1 HERO — headline left, a live device stack right: laptop lid
   carrying a real build screenshot, a strip of recent builds below it,
   a phone leaning off its corner, and the trust badges pinned to the
   rail beneath — together they run the full height of the headline
   column. The stack tilts with the pointer and holds still under
   reduced motion.
   ———————————————————————————————————————————————————————————————— */

export default function WebDevHero() {
  const ref = useRef<HTMLElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const reduce = useReducedMotion();

  const rx = useSpring(useMotionValue(0), { stiffness: 160, damping: 20 });
  const ry = useSpring(useMotionValue(0), { stiffness: 160, damping: 20 });

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType === "touch") return;
    const b = e.currentTarget.getBoundingClientRect();
    ry.set(((e.clientX - b.left) / b.width - 0.5) * 10);
    rx.set(((e.clientY - b.top) / b.height - 0.5) * -8);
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
      ).from(
        "[data-hero-stack]",
        { y: 48, opacity: 0, duration: 1, ease: "power3.out" },
        "-=0.85",
      );
    },
    { scope: ref },
  );

  return (
    <section
      ref={ref}
      aria-label="Website design and development"
      className="relative isolate overflow-hidden pb-20 pt-32 md:pb-28 md:pt-40"
    >
      {/* atmosphere */}
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden>
        <div className="absolute -left-40 -top-56 h-[40rem] w-[40rem] rounded-full bg-[#2A5FD9]/30 blur-[150px]" />
        <div className="absolute right-[-10rem] top-10 h-[32rem] w-[32rem] rounded-full bg-[#4D9FFF]/18 blur-[140px]" />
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
          </div>

          {/* ——— device stack ——— */}
          <motion.div
            data-hero-stack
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
                  "radial-gradient(55% 55% at 55% 45%, rgba(77,159,255,0.42), transparent 72%)",
              }}
            />

            {/* laptop — the phone and the readout hang off it, so they stay
                pinned to the lid no matter how tall the rail below gets */}
            <div className="relative">
              <div className="relative rounded-t-2xl border border-white/15 bg-[#0d1117] p-2.5 shadow-[0_40px_90px_-30px_rgba(0,0,0,0.9)]">
                {/* browser chrome */}
                <div className="flex items-center gap-2 px-1 pb-2">
                  <span className="h-2 w-2 rounded-full bg-white/20" />
                  <span className="h-2 w-2 rounded-full bg-white/20" />
                  <span className="h-2 w-2 rounded-full bg-white/20" />
                  <span className="ml-3 flex-1 truncate rounded-md bg-white/[0.06] px-2.5 py-1 font-mono text-[9px] tracking-wider text-white/35">
                    https://yourbusiness.ca
                  </span>
                </div>
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-lg">
                  <Image
                    src="/images/generated/home-web-4k.webp"
                    alt="Desktop preview of a custom business website built by Digi Clicks"
                    fill
                    priority
                    sizes="(max-width: 1023px) 92vw, 46vw"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#070707]/45 via-transparent to-transparent" />
                </div>
              </div>
              {/* lid base */}
              <div className="mx-auto h-3 w-[112%] max-w-none -translate-x-[5.35%] rounded-b-2xl border-x border-b border-white/12 bg-gradient-to-b from-[#1a222c] to-[#0b0f14]" />
              <div className="mx-auto h-1 w-[38%] rounded-b-full bg-white/[0.07]" />

              {/* phone — mobile responsive preview */}
              <div className="absolute -bottom-14 -right-2 w-[24%] min-w-[6rem] max-w-[8.5rem] sm:-right-5">
                <div className="relative rounded-[1.4rem] border border-white/18 bg-[#0d1117] p-1.5 shadow-[0_30px_60px_-20px_rgba(0,0,0,0.95)]">
                  <div className="relative aspect-[9/19] w-full overflow-hidden rounded-[1.05rem]">
                    <Image
                      src="/images/generated/home-design-4k.webp"
                      alt="Mobile responsive preview of the same website"
                      fill
                      sizes="160px"
                      className="object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#070707]/50 via-transparent to-transparent" />
                  </div>
                  <span className="absolute left-1/2 top-2 h-1 w-8 -translate-x-1/2 rounded-full bg-white/20" />
                </div>
              </div>

              {/* floating readout — the one instrument on the hero */}
              <div className="absolute -left-3 bottom-8 rounded-xl border border-white/[0.14] bg-[#0b0f14]/85 px-4 py-3 backdrop-blur-xl shadow-[0_20px_50px_-24px_rgba(0,0,0,0.9)] sm:-left-6">
                <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-white/40">
                  Median load time
                </p>
                <p className="mt-1 font-display text-2xl font-semibold tabular-nums leading-none text-white">
                  0.8<span className="text-[#4D9FFF]">s</span>
                </p>
              </div>
            </div>

            {/* recent builds — right lane stays clear so the phone can hang
                over it without covering a thumbnail */}
            <ul className="mt-9 grid grid-cols-3 gap-2.5 pr-[26%]">
              {HERO_SHOTS.map((shot) => (
                <li
                  key={shot.src}
                  className="overflow-hidden rounded-lg border border-white/10 bg-white/[0.03]"
                >
                  <div className="relative aspect-[16/10] w-full">
                    <Image
                      src={shot.src}
                      alt={shot.alt}
                      fill
                      sizes="(max-width: 1023px) 22vw, 11vw"
                      className="object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#070707]/55 via-transparent to-transparent" />
                  </div>
                  <p className="truncate px-2 py-1.5 font-mono text-[9px] uppercase tracking-[0.18em] text-white/40">
                    {shot.label}
                  </p>
                </li>
              ))}
            </ul>

            {/* trust badges — pinned to the rail beneath the stack */}
            <ul className="mt-6 grid grid-cols-2 gap-x-5 gap-y-3 border-t border-white/10 pt-5">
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
          </motion.div>
        </div>
      </div>
    </section>
  );
}
