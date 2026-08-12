"use client";

import Image from "next/image";
import Link from "next/link";
import { type PointerEvent, useRef } from "react";
import { useGSAP } from "@gsap/react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { gsap, SplitText, prefersReducedMotion } from "@/lib/gsap";
import type { CaseStudy } from "./types";
import { MagneticCta } from "./parts";

/* ————————————————————————————————————————————————————————————————
   §1 HERO — the case file cover: client wordmark and title on the
   left, the project photograph tilting under the pointer on the
   right, and the docket rail (industry / duration / services / live
   link) ruled across the bottom.
   ———————————————————————————————————————————————————————————————— */

export default function CaseStudyHero({ study }: { study: CaseStudy }) {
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
          "[data-hero-plate]",
          { y: 48, opacity: 0, duration: 1, ease: "power3.out" },
          "-=0.85",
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
      {/* atmosphere */}
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden>
        <div className="absolute -left-40 -top-56 h-[40rem] w-[40rem] rounded-full bg-[#2A5FD9]/28 blur-[150px]" />
        <div className="absolute right-[-12rem] top-0 h-[34rem] w-[34rem] rounded-full bg-[#4D9FFF]/16 blur-[140px]" />
        <div className="absolute bottom-[-16rem] left-1/3 h-[26rem] w-[26rem] rounded-full bg-[#CEDB58]/[0.06] blur-[130px]" />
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
        {/* breadcrumb back to the index */}
        <Link
          data-hero-fade
          href="/case-studies"
          className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.24em] text-white/45 transition-colors duration-300 hover:text-white"
        >
          <span aria-hidden>←</span> All case studies
        </Link>

        {/* `items-stretch` on the wide layout is what lets the plate take
            its height from the copy beside it instead of from a fixed
            aspect box — the overview runs three paragraphs, so a 4:3
            plate always finished well short of it. */}
        <div className="mt-8 grid items-center gap-14 lg:grid-cols-[1.05fr_0.95fr] lg:items-stretch lg:gap-12">
          {/* ——— copy ——— */}
          <div>
            <p
              data-hero-fade
              className="inline-flex items-center gap-2.5 rounded-full border border-white/[0.14] bg-white/[0.05] px-4 py-2 font-mono text-[10px] uppercase tracking-[0.28em] text-white/60 backdrop-blur-xl"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#CEDB58] shadow-[0_0_10px_rgba(206,219,88,0.9)]" />
              {study.client}
            </p>

            <h1
              ref={headlineRef}
              className="mt-7 max-w-[18ch] font-display text-[clamp(2.2rem,5vw,4.2rem)] font-semibold leading-[1.05] tracking-[-0.045em] text-white"
            >
              {study.title}
            </h1>

            {/* The overview is one statement across several paragraphs —
                every one is set at the same size. */}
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
              <MagneticCta href="#case-results" variant="ghost">
                See the results
              </MagneticCta>
            </div>
          </div>

          {/* ——— project plate ——— */}
          <motion.div
            data-hero-plate
            onPointerMove={onMove}
            onPointerLeave={reset}
            style={{ rotateX: rx, rotateY: ry, transformPerspective: 1200 }}
            className="relative mx-auto w-full max-w-[34rem] lg:h-full lg:max-w-none"
          >
            <div
              aria-hidden
              className="pointer-events-none absolute -inset-10 -z-10 rounded-[3rem] opacity-60 blur-3xl"
              style={{
                background:
                  "radial-gradient(55% 55% at 55% 45%, rgba(77,159,255,0.4), transparent 72%)",
              }}
            />

            <div className="relative h-full overflow-hidden rounded-2xl border border-white/15 shadow-[0_40px_90px_-30px_rgba(0,0,0,0.9)]">
              {/* Fixed aspect while stacked on narrow screens; once the
                  columns sit side by side the photograph fills whatever
                  height the copy sets. A floor keeps it from collapsing
                  on a study with a short overview. */}
              <div className="relative aspect-[4/3] w-full lg:aspect-auto lg:h-full lg:min-h-[26rem]">
                <Image
                  src={study.image}
                  alt={study.imageAlt}
                  fill
                  priority
                  sizes="(max-width: 1023px) 92vw, 46vw"
                  className="object-cover"
                />
                <div
                  aria-hidden
                  className="absolute inset-0 bg-[linear-gradient(200deg,transparent_45%,rgba(7,7,7,0.75)_100%)]"
                />
              </div>

              {/* sector strip */}
              <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-4 border-t border-white/10 bg-[#070707]/70 px-5 py-4 backdrop-blur-xl">
                <span className="font-mono text-[9px] uppercase tracking-[0.22em] text-white/55">
                  {study.sector}
                </span>
                {study.logo && (
                  <span
                    className={`grid h-9 shrink-0 place-items-center rounded-md px-3 ${
                      study.logoDark ? "bg-white/90" : "bg-white/[0.06]"
                    }`}
                  >
                    <Image
                      src={study.logo}
                      alt=""
                      width={110}
                      height={32}
                      className={`h-auto max-h-5 w-auto object-contain ${
                        study.logoDark ? "" : "opacity-80"
                      }`}
                    />
                  </span>
                )}
              </div>
            </div>
          </motion.div>
        </div>

        {/* ——— docket rail ———
            Column count divides the field count exactly, so the hairline
            grid never ends on an empty lit cell. */}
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
                    className="inline-flex items-center gap-1.5 text-[#4D9FFF] transition-colors duration-300 hover:text-[#CEDB58]"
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
