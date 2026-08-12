"use client";

import Image from "next/image";
import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, SplitText, prefersReducedMotion } from "@/lib/gsap";
import { CASE_STUDIES } from "./studies";
import { MagneticCta } from "./parts";

/* ————————————————————————————————————————————————————————————————
   CASE STUDIES INDEX — §0 hero. The docket cover for the whole set:
   one headline, the sector rail, and the client wordmarks that own
   the work. The individual studies carry the detail.
   ———————————————————————————————————————————————————————————————— */

const SECTORS = Array.from(new Set(CASE_STUDIES.map((s) => s.sector)));

export default function CaseStudiesHero() {
  const ref = useRef<HTMLElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);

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
          stagger: 0.05,
        });
      }

      tl.from(
        "[data-idx-fade]",
        { y: 24, opacity: 0, duration: 0.75, stagger: 0.07, ease: "power3.out" },
        "-=0.7",
      ).from(
        "[data-idx-logo]",
        { y: 18, opacity: 0, duration: 0.6, stagger: 0.05, ease: "power3.out" },
        "-=0.5",
      );
    },
    { scope: ref },
  );

  return (
    <section
      ref={ref}
      aria-label="Case studies"
      className="relative isolate overflow-hidden pb-16 pt-32 md:pb-20 md:pt-40"
    >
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
        <p
          data-idx-fade
          className="inline-flex items-center gap-2.5 rounded-full border border-white/[0.14] bg-white/[0.05] px-4 py-2 font-mono text-[10px] uppercase tracking-[0.28em] text-white/60 backdrop-blur-xl"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#CEDB58] shadow-[0_0_10px_rgba(206,219,88,0.9)]" />
          Case studies
        </p>

        <h1
          ref={headlineRef}
          className="mt-7 max-w-[18ch] font-display text-[clamp(2.4rem,5.6vw,4.6rem)] font-semibold leading-[1.05] tracking-[-0.045em] text-white"
        >
          See What Happens When Strategy Gets Put to Work.
        </h1>

        <p
          data-idx-fade
          className="mt-6 max-w-3xl text-base leading-relaxed text-white/60 md:text-lg"
        >
          Every business comes to us with a different goal, challenge, or
          opportunity. Our case studies take you behind the finished work to
          show how we understood the problem, shaped the right approach, and
          brought together the capabilities needed to move it forward. Explore
          the thinking, execution, and outcomes behind selected DigiClicks
          projects.
        </p>

        <div data-idx-fade className="mt-9 flex flex-wrap items-center gap-4">
          <MagneticCta href="/contact">Start your project</MagneticCta>
          <MagneticCta href="/services" variant="ghost">
            Explore our services
          </MagneticCta>
        </div>

        {/* sector rail */}
        <ul
          data-idx-fade
          className="mt-12 flex flex-wrap gap-2 border-t border-white/10 pt-8"
        >
          {SECTORS.map((s) => (
            <li
              key={s}
              className="rounded-full border border-white/12 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-white/50"
            >
              {s}
            </li>
          ))}
        </ul>

        {/* client wordmarks */}
        <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {CASE_STUDIES.map((s) =>
            s.logo ? (
              <li
                key={s.slug}
                data-idx-logo
                className={`grid h-20 place-items-center rounded-xl border border-white/[0.09] px-6 ${
                  s.logoDark ? "bg-white/[0.9]" : "bg-white/[0.03]"
                }`}
              >
                <Image
                  src={s.logo}
                  alt={s.client}
                  width={140}
                  height={48}
                  className={`h-auto max-h-9 w-auto object-contain ${
                    s.logoDark ? "" : "opacity-70"
                  }`}
                />
              </li>
            ) : null,
          )}
        </ul>
      </div>
    </section>
  );
}
