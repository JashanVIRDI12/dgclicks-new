"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, SplitText, prefersReducedMotion } from "@/lib/gsap";
import ContactForm, {
  CONTACT_ADDRESS,
  CONTACT_EMAIL,
  CONTACT_PHONE,
} from "./ContactForm";

/* ════════════════════════════════════════════════════════════════
   CONTACT — "the first work order", glass edition. Frosted panels
   float over an aurora field; a seamless studio-photo marquee rolls
   between the headline and the intake sheet. No invented backend:
   a valid brief hands off to a prefilled email.
   ════════════════════════════════════════════════════════════════ */

const SERVICES = [
  "Website Design & Development",
  "Brand Strategy & Identity",
  "Social Media Management",
  "Performance Marketing",
  "Creative Design Solutions",
  "AI-Powered Solutions",
  "Not sure yet",
] as const;

const BUDGETS = ["< $2k / mo", "$2–5k / mo", "$5–10k / mo", "$10k+ / mo"] as const;

const PHOTOS = [
  { src: "/images/studio-digi-clicks-brand.webp", caption: "Digi Clicks studio" },
  { src: "/images/office-team.webp", caption: "The bench" },
  { src: "/images/work-design.webp", caption: "Design reviews" },
  { src: "/images/office-collab.webp", caption: "Working sessions" },
  { src: "/images/work-code.webp", caption: "Builds shipping" },
  { src: "/images/office-workshop.webp", caption: "Strategy walls" },
  { src: "/images/dashboard.webp", caption: "Live numbers" },
  { src: "/images/office-remote.webp", caption: "Remote bench" },
] as const;

export default function ContactExperience() {
  const ref = useRef<HTMLElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      if (headlineRef.current) {
        const split = new SplitText(headlineRef.current, {
          type: "lines,words",
          linesClass: "block overflow-hidden",
        });
        gsap
          .timeline({ delay: 0.15 })
          .from(split.words, { yPercent: 120, duration: 1, ease: "power4.out", stagger: 0.05 })
          .from("[data-c-fade]", { y: 24, opacity: 0, duration: 0.7, stagger: 0.08, ease: "power3.out" }, "-=0.7");
      }
      gsap.from("[data-c-marquee]", {
        autoAlpha: 0,
        y: 32,
        duration: 0.9,
        ease: "power3.out",
        scrollTrigger: { trigger: "[data-c-marquee]", start: "top 90%" },
      });
      gsap.from("[data-c-panel]", {
        y: 40,
        autoAlpha: 0,
        duration: 0.9,
        ease: "power3.out",
        scrollTrigger: { trigger: "[data-c-grid]", start: "top 82%" },
      });
    },
    { scope: ref },
  );

  return (
    <section
      ref={ref}
      className="relative isolate overflow-hidden bg-[#070707] pb-28 pt-32 text-white md:pt-40"
    >
      {/* aurora field — colour for the glass to refract */}
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div className="absolute -left-40 -top-48 h-[38rem] w-[38rem] rounded-full bg-[#2A5FD9]/35 blur-[140px]" />
        <div className="absolute -right-32 top-24 h-[30rem] w-[30rem] rounded-full bg-[#4D9FFF]/20 blur-[130px]" />
        <div className="absolute left-1/3 top-[42rem] h-[26rem] w-[26rem] rounded-full bg-[#CEDB58]/[0.09] blur-[120px]" />
        <div className="absolute -bottom-56 right-1/4 h-[34rem] w-[34rem] rounded-full bg-[#2E6BA8]/25 blur-[150px]" />
        {/* fine grain so the blur doesn't band */}
        <div
          className="absolute inset-0 opacity-[0.35] mix-blend-overlay"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='120' height='120' filter='url(%23n)' opacity='0.25'/%3E%3C/svg%3E\")",
          }}
        />
      </div>

      <div className="wrap relative z-10">
        {/* header */}
        <div className="max-w-3xl">
          <p
            data-c-fade
            className="inline-flex items-center gap-2.5 rounded-full border border-white/[0.14] bg-white/[0.06] px-4 py-2 font-mono text-[10px] uppercase tracking-[0.28em] text-white/60 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#CEDB58] shadow-[0_0_10px_rgba(206,219,88,0.9)]" />
            Get in touch
          </p>
          <h1
            ref={headlineRef}
            className="mt-7 max-w-[14ch] font-display text-[clamp(2.6rem,7vw,5.5rem)] font-semibold leading-[1.05] tracking-[-0.045em]"
          >
            Have something in mind? Let’s talk.
          </h1>
          <p data-c-fade className="mt-6 max-w-md text-lg leading-snug text-white/60">
            Bring us the challenge, opportunity, or idea. We’ll ask the right questions, explore what makes sense, and help turn the conversation into a clear next step. 
          </p>
        </div>
      </div>

      {/* studio photo marquee — full-bleed, pauses on hover */}
      <div data-c-marquee className="relative z-10 mt-14 md:mt-16">
        <PhotoMarquee />
      </div>

      <div className="wrap relative z-10">
        {/* grid */}
        <div className="mt-14 md:mt-16">
          <ContactForm services={SERVICES} budgets={BUDGETS} />
        </div>

        <p data-c-fade className="mt-10 max-w-xl text-xs leading-relaxed text-white/35">
          Prefer to talk it through? Reach us directly at{" "}
          <Link href={`mailto:${CONTACT_EMAIL}`} className="text-white/60 underline-offset-4 hover:underline">
            {CONTACT_EMAIL}
          </Link>{" "}
          or call {CONTACT_PHONE}. {CONTACT_ADDRESS}.
        </p>
      </div>
    </section>
  );
}

/* ————————————————————————— photo marquee ————————————————————————— */
function PhotoMarquee() {
  return (
    <div
      className="marquee-group group relative overflow-hidden py-2"
      style={{
        maskImage:
          "linear-gradient(to right, transparent, black 8%, black 92%, transparent)",
        WebkitMaskImage:
          "linear-gradient(to right, transparent, black 8%, black 92%, transparent)",
      }}
    >
      <div
        className="marquee-track flex w-max gap-4 pr-4"
        style={{ "--marquee-duration": "52s" } as React.CSSProperties}
      >
        {[false, true].map((clone) => (
          <div
            key={clone ? "clone" : "original"}
            aria-hidden={clone || undefined}
            className="flex shrink-0 gap-4"
          >
            {PHOTOS.map((p) => (
              <figure
                key={p.src}
                className="group/card relative h-48 w-72 shrink-0 overflow-hidden rounded-2xl border border-white/[0.14] shadow-[inset_0_1px_0_rgba(255,255,255,0.15),0_16px_40px_-16px_rgba(0,0,0,0.8)] sm:h-56 sm:w-80"
              >
                <Image
                  src={p.src}
                  alt={clone ? "" : `Digi Clicks studio — ${p.caption}`}
                  fill
                  sizes="(max-width: 640px) 288px, 320px"
                  className="object-cover transition-transform duration-700 ease-out group-hover/card:scale-[1.06]"
                />
                {/* glass caption bar */}
                <figcaption className="absolute inset-x-2.5 bottom-2.5 flex items-center justify-between rounded-xl border border-white/20 bg-white/10 px-3.5 py-2 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.25)]">
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/85">
                    {p.caption}
                  </span>
                  <span className="h-1.5 w-1.5 rounded-full bg-[#CEDB58] shadow-[0_0_8px_rgba(206,219,88,0.9)]" />
                </figcaption>
                {/* subtle vignette for caption legibility */}
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent"
                />
              </figure>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
