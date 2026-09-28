import { Fragment, type CSSProperties } from "react";
import Link from "next/link";
import HeroStage from "@/components/hero-stage";

/* ————————————————————————————————————————————————————————————————
   HOME HERO — a product stage.

   The message sits centred at the top; the robot stands centre stage
   below it, in front of the DIGICLICKS backdrop; the two corner notes
   rest on the robot's ground line. Everything here is server-rendered,
   so the headline and actions are in the HTML and paint immediately —
   only the 3D robot waits for the browser (see HeroStage).

   The entrance is CSS, not GSAP: it starts with the first paint, so the
   headline is never shown, hidden by a script, then shown again.
   ———————————————————————————————————————————————————————————————— */

const HEADLINE = "We build digital experiences driving businesses forward";

export default function HomeHero() {
  const words = HEADLINE.split(" ");

  return (
    <section
      id="hero"
      aria-labelledby="hero-heading"
      className="hero-backdrop relative flex h-svh min-h-[40rem] flex-col overflow-hidden"
    >
      <div className="relative z-20 mx-auto flex w-full max-w-[1400px] flex-col items-center px-5 pt-[clamp(7.25rem,17svh,10rem)] text-center sm:px-8">
        <h1
          id="hero-heading"
          className="font-display text-[clamp(2.5rem,5.6vw,5.25rem)] font-medium leading-[0.98] tracking-[-0.035em] text-[#0B1830]"
        >
          {words.map((word, i) => (
            <Fragment key={i}>
              <span className="hero-word" style={{ "--i": i } as CSSProperties}>
                {word}
              </span>
              {i < words.length - 1 && " "}
            </Fragment>
          ))}
        </h1>

        <div className="hero-rise mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link href="/contact" className="btn-primary h-12 px-7 text-[15px]">
            Book a call
          </Link>
          <Link
            href="/#showcase"
            className="inline-flex h-12 cursor-pointer items-center justify-center rounded-pill border border-[rgba(15,27,45,0.14)] bg-white/70 px-7 text-[15px] font-medium text-[#0F1B2D] transition-colors duration-glass hover:border-[rgba(15,27,45,0.24)] hover:bg-white"
          >
            Explore our work
          </Link>
        </div>
      </div>

      <HeroStage />

      <div className="hero-rise pointer-events-none absolute inset-x-0 bottom-0 z-20 mx-auto hidden w-full max-w-[1400px] items-end justify-between px-8 pb-[4svh] sm:flex">
        <p className="max-w-[15rem] text-caption text-[#51617A]">
          <span className="font-medium text-[#0F1B2D]">10+</span> years
          building digital experiences that grow businesses
        </p>
        <span className="flex flex-col items-center gap-3 text-[10px] uppercase tracking-[0.22em] text-[#51617A]">
          <span
            aria-hidden
            className="block h-10 w-px bg-gradient-to-b from-transparent to-[#2A5FD9]"
          />
          Scroll
        </span>
      </div>
    </section>
  );
}
