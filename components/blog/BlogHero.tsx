"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, SplitText, prefersReducedMotion } from "@/lib/gsap";
import { POSTS } from "./posts";
import { MagneticCta } from "./parts";

/* ————————————————————————————————————————————————————————————————
   /blog — the masthead. Deliberately quieter than the case studies
   cover: on an index whose job is to hand the reader an article, the
   lead card below is the thing that should pull the eye.

   The topic rail is derived from the registry, so a post published in
   a new category adds its own filter chip label without an edit here.
   ———————————————————————————————————————————————————————————————— */

const TOPICS = Array.from(new Set(POSTS.flatMap((p) => p.tags)));

export default function BlogHero() {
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
        "[data-blog-fade]",
        { y: 24, opacity: 0, duration: 0.75, stagger: 0.07, ease: "power3.out" },
        "-=0.7",
      );
    },
    { scope: ref },
  );

  return (
    <section
      ref={ref}
      aria-label="Blog"
      className="relative isolate overflow-hidden pb-14 pt-32 md:pb-16 md:pt-40"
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
          data-blog-fade
          className="inline-flex items-center gap-2.5 rounded-full border border-white/[0.14] bg-white/[0.05] px-4 py-2 font-mono text-[10px] uppercase tracking-[0.28em] text-white/60 backdrop-blur-xl"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#CEDB58] shadow-[0_0_10px_rgba(206,219,88,0.9)]" />
          Insights
        </p>

        <h1
          ref={headlineRef}
          className="mt-7 max-w-[16ch] font-display text-[clamp(2.4rem,5.6vw,4.6rem)] font-semibold leading-[1.05] tracking-[-0.045em] text-white"
        >
          Notes on the work of getting found.
        </h1>

        <p
          data-blog-fade
          className="mt-6 max-w-2xl text-base leading-relaxed text-white/60 md:text-lg"
        >
          Practical writing on search, content, social, paid media, websites and
          AI — how the pieces fit together, what to measure, and where the
          effort actually pays off.
        </p>

        <div data-blog-fade className="mt-9 flex flex-wrap items-center gap-4">
          <MagneticCta href="/contact">Talk to our team</MagneticCta>
          <MagneticCta href="/services" variant="ghost">
            Explore our services
          </MagneticCta>
        </div>

        {TOPICS.length > 0 && (
          <ul
            data-blog-fade
            className="mt-12 flex flex-wrap gap-2 border-t border-white/10 pt-8"
          >
            {TOPICS.map((t) => (
              <li
                key={t}
                className="rounded-full border border-white/12 px-3.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-white/50"
              >
                {t}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
