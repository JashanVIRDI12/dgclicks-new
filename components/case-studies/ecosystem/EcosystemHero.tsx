"use client";

import Image from "next/image";
import Link from "next/link";
import { type PointerEvent, useRef } from "react";
import { useGSAP } from "@gsap/react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { gsap, SplitText, prefersReducedMotion } from "@/lib/gsap";
import type { CaseStudy } from "../types";
import { MagneticCta } from "../parts";
import { GOLD, AZURE } from "./tone";

/* ————————————————————————————————————————————————————————————————
   §1 HERO — the ecosystem cover.

   The other studies put one photograph of the client's world on the
   right. This company does not have one world, and a single photo of
   either half would quietly argue the opposite of the page. So the
   plate is a pair: the printed lookbook cover leaning behind on the
   gold side, the live website in front on the azure side, overlapping
   at the middle. Both are real artefacts of the same brand — which is
   the entire claim the page goes on to make.

   The pair tilts as one object under the pointer, so it reads as a
   single plate rather than two cards that happen to overlap.
   ———————————————————————————————————————————————————————————————— */

/** The two artefacts on the plate — the page's thesis as one image. */
const PRINT_PLATE = {
  src: "/gallery/deegeegraphics/lookbook-01-cover.webp",
  alt: "The Dee Gee Graphics premium print and signage lookbook, gold foil monogram on black",
  width: 2550,
  height: 3300,
};

const DIGITAL_PLATE = {
  src: "/gallery/deegeegraphics/site-home-desktop.webp",
  alt: "The deegeegraphics.com home page, built and run by DigiClicks",
  width: 2936,
  height: 1586,
};

export default function EcosystemHero({ study }: { study: CaseStudy }) {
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
          stagger: 0.04,
        });
      }

      tl.from(
        "[data-hero-fade]",
        { y: 24, opacity: 0, duration: 0.75, stagger: 0.07, ease: "power3.out" },
        "-=0.7",
      )
        .from(
          "[data-hero-print]",
          { y: 40, x: -20, opacity: 0, duration: 1, ease: "power3.out" },
          "-=0.85",
        )
        .from(
          "[data-hero-digital]",
          { y: 40, x: 20, opacity: 0, duration: 1, ease: "power3.out" },
          "-=0.8",
        )
        .from(
          "[data-hero-meta]",
          { y: 18, opacity: 0, duration: 0.6, stagger: 0.06, ease: "power3.out" },
          "-=0.5",
        );
    },
    { scope: ref },
  );

  const liveLink = study.meta.find((m) => m.href);

  return (
    <section
      ref={ref}
      aria-label={`${study.client} case study`}
      className="relative isolate overflow-hidden pb-16 pt-32 md:pb-20 md:pt-40"
    >
      {/* Atmosphere, split down the middle like everything else on the
          page: gold weather on the left, azure on the right. */}
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden>
        <div className="absolute -left-40 -top-56 h-[40rem] w-[40rem] rounded-full bg-[#D6A94F]/[0.16] blur-[150px]" />
        <div className="absolute right-[-12rem] top-0 h-[34rem] w-[34rem] rounded-full bg-[#2A5FD9]/25 blur-[140px]" />
        <div className="absolute bottom-[-16rem] left-1/2 h-[26rem] w-[26rem] -translate-x-1/2 rounded-full bg-[#CEDB58]/[0.06] blur-[130px]" />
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
        <Link
          data-hero-fade
          href="/case-studies"
          className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.24em] text-white/45 transition-colors duration-300 hover:text-white"
        >
          <span aria-hidden>←</span> All case studies
        </Link>

        <div className="mt-8 grid items-center gap-14 lg:grid-cols-[1.02fr_0.98fr] lg:gap-12">
          {/* ——— copy ——— */}
          <div>
            {/* The badge does the one job the standard hero's cannot:
                say up front that this is not a client. */}
            <p
              data-hero-fade
              className="inline-flex flex-wrap items-center gap-2.5 rounded-full border border-white/[0.14] bg-white/[0.05] px-4 py-2 font-mono text-[10px] uppercase tracking-[0.28em] text-white/60 backdrop-blur-xl"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#CEDB58] shadow-[0_0_10px_rgba(206,219,88,0.9)]" />
              {study.client}
              <span className="text-white/25">/</span>
              <span className="text-[#CEDB58]/85">Our own parent company</span>
            </p>

            <h1
              ref={headlineRef}
              className="mt-7 max-w-[16ch] font-display text-[clamp(2.2rem,5vw,4.2rem)] font-semibold leading-[1.05] tracking-[-0.045em] text-white"
            >
              {study.title}
            </h1>

            {study.overview.map((p, i) => (
              <p
                key={i}
                data-hero-fade
                className={`max-w-xl text-base leading-relaxed text-white/60 md:text-lg ${
                  i === 0 ? "mt-6" : "mt-4"
                }`}
              >
                {p}
              </p>
            ))}

            <div data-hero-fade className="mt-9 flex flex-wrap items-center gap-4">
              {liveLink && (
                <MagneticCta href={liveLink.href!} external>
                  Visit the live site
                </MagneticCta>
              )}
              {/* Label follows the destination: this goes to the
                  contact route, not down the page. */}
              <MagneticCta href="/contact" variant="ghost">
                Start a project
              </MagneticCta>
            </div>
          </div>

          {/* ——— the duality plate ———
              A fixed 4:3 stage with both artefacts placed absolutely:
              the printed cover is portrait and the site capture is
              wide, so no flow layout puts them at a size where either
              is readable. Percentages keep the composition identical
              at every width. */}
          <motion.div
            onPointerMove={onMove}
            onPointerLeave={reset}
            style={{ rotateX: rx, rotateY: ry, transformPerspective: 1200 }}
            className="relative mx-auto aspect-[4/3] w-full max-w-[34rem] lg:max-w-none"
          >
            {/* the seam the two artefacts meet on */}
            <span
              aria-hidden
              className="pointer-events-none absolute inset-y-[8%] left-1/2 w-px"
              style={{
                background: `linear-gradient(to bottom, transparent, ${GOLD}55 30%, ${AZURE}55 70%, transparent)`,
              }}
            />

            {/* printed — the lookbook cover, leaning back on the left */}
            <div
              data-hero-print
              className="absolute left-0 top-0 w-[46%] [transform:rotate(-3.5deg)]"
            >
              <div
                aria-hidden
                className="pointer-events-none absolute -inset-8 -z-10 rounded-[2.5rem] bg-[#D6A94F]/[0.18] blur-3xl"
              />
              <div className="overflow-hidden rounded-xl border border-[#D6A94F]/30 shadow-[0_40px_80px_-30px_rgba(0,0,0,0.95)]">
                <Image
                  src={PRINT_PLATE.src}
                  alt={PRINT_PLATE.alt}
                  width={PRINT_PLATE.width}
                  height={PRINT_PLATE.height}
                  priority
                  sizes="(max-width: 1023px) 42vw, 21vw"
                  className="h-auto w-full"
                />
              </div>
              <PlateTag className="border-[#D6A94F]/35 text-[#EBD4A0]">
                Printed
              </PlateTag>
            </div>

            {/* digital — the live site, sitting in front on the right */}
            <div
              data-hero-digital
              className="absolute bottom-[4%] right-0 w-[68%] [transform:rotate(2deg)]"
            >
              <div
                aria-hidden
                className="pointer-events-none absolute -inset-10 -z-10 rounded-[2.5rem] bg-[#4D9FFF]/[0.22] blur-3xl"
              />
              <div className="rounded-t-xl border border-[#4D9FFF]/25 bg-[#0d1117] p-1.5 shadow-[0_44px_90px_-32px_rgba(0,0,0,0.95)] sm:rounded-t-2xl sm:p-2">
                <div className="flex items-center gap-1.5 px-1 pb-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-white/20" />
                  <span className="h-1.5 w-1.5 rounded-full bg-white/20" />
                  <span className="h-1.5 w-1.5 rounded-full bg-white/20" />
                  <span className="ml-2 flex-1 truncate rounded bg-white/[0.06] px-2 py-0.5 font-mono text-[7px] tracking-wider text-white/35 sm:text-[9px]">
                    https://deegeegraphics.com
                  </span>
                </div>
                <div
                  className="relative w-full overflow-hidden rounded sm:rounded-lg"
                  style={{
                    aspectRatio: `${DIGITAL_PLATE.width} / ${DIGITAL_PLATE.height}`,
                  }}
                >
                  <Image
                    src={DIGITAL_PLATE.src}
                    alt={DIGITAL_PLATE.alt}
                    fill
                    priority
                    sizes="(max-width: 1023px) 62vw, 31vw"
                    className="object-cover object-top"
                  />
                </div>
              </div>
              <div className="mx-auto h-2 w-[108%] -translate-x-[3.7%] rounded-b-xl border-x border-b border-white/12 bg-gradient-to-b from-[#1a222c] to-[#0b0f14] sm:h-2.5 sm:rounded-b-2xl" />
              <PlateTag className="border-[#4D9FFF]/35 text-[#B9D9FF]">
                Digital
              </PlateTag>
            </div>
          </motion.div>
        </div>

        {/* ——— docket rail ——— */}
        <dl
          className={`mt-16 grid gap-px overflow-hidden rounded-2xl border border-white/[0.09] bg-white/[0.07] sm:grid-cols-2 ${
            study.meta.length % 4 === 0 ? "lg:grid-cols-4" : "lg:grid-cols-3"
          }`}
        >
          {study.meta.map((m) => (
            <div key={m.label} data-hero-meta className="bg-[#070707] p-6">
              <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/40">
                {m.label}
              </dt>
              <dd className="mt-2.5 text-sm leading-snug text-white/80">
                {m.href ? (
                  <a
                    href={m.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[#D6A94F] transition-colors duration-300 hover:text-[#CEDB58]"
                  >
                    {m.value}
                    <span aria-hidden>↗</span>
                  </a>
                ) : (
                  m.value
                )}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

/** The small label pinned under each artefact. */
function PlateTag({
  children,
  className,
}: {
  children: string;
  className: string;
}) {
  return (
    <span
      className={`mt-3 inline-block rounded-full border bg-[#070707]/80 px-3 py-1 font-mono text-[9px] uppercase tracking-[0.24em] backdrop-blur-md ${className}`}
    >
      {children}
    </span>
  );
}
