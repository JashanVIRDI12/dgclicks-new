"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowRight } from "lucide-react";
import { useGSAP } from "@gsap/react";
import GlyphPortal, {
  type GlyphPortalHandle,
  type GlyphPortalStyle,
} from "@/components/ui/glyph-portal";
import { PROCESS } from "@/components/about/about-data";
import { useMediaQuery } from "@/hooks/use-media-query";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";
import styles from "./how-we-scale.module.css";

/* ————————————————————————————————————————————————————————————————
   OUR APPROACH — "how?".

   1 · The portal. The screening ends on "One direction: growth.";
       this answers the question it leaves. "HOW?" is set as a poster,
       its letters windows onto the team. Scrolling flies the camera
       into the W — its diagonal sweeps the screen like a wipe — until
       the team fills the frame and the answer surfaces over it. The
       page scrolls through ScrollSmoother, so the portal
       (components/ui/glyph-portal.tsx) runs on its external driver
       while ScrollTrigger holds the stage.
   2 · The method. The six steps the studio works through, as one strip
       of photographs: three for strategy, three for execution. A step
       opens like a shutter when it is pointed at, focused or tapped —
       its photograph holds still while the window widens.
   3 · The close. The proof that follows arrives as a light sheet laid
       over this navy — a crisp edge, not a fade.

   Reduced motion: the portal rests on its opening frame with the
   approach below it in reading flow; the strip opens without easing.
   ———————————————————————————————————————————————————————————————— */

const WORD = "HOW?";
/** The letter the camera flies into: the W's diagonals make the wipe. */
const FOCUS = "W";
/** Scroll through the portal, in viewport heights. */
const PORTAL_VH = 2.6;
/** Width shares of an open step against a closed one. */
const OPEN_SHARE = 3.4;

const INTRO =
  "We start by understanding your business, audience, market, and ambitions. Then we bring strategy, creativity, technology, and performance together to build solutions that make sense for where your business is going.";

const ACTS = ["Strategy first.", "Execution second."] as const;

/** The About page's six steps, each with a photograph from the studio. */
const SHOTS = [
  { src: "/images/generated/about-workshop.webp", focus: "50% 50%" },
  { src: "/images/generated/approach-research-v2.webp", focus: "50% 50%" },
  { src: "/images/generated/about-collaboration.webp", focus: "50% 50%" },
  { src: "/images/generated/about-remote.webp", focus: "50% 50%" },
  { src: "/images/generated/about-studio-team.webp", focus: "50% 50%" },
  { src: "/images/generated/approach-growth-v2.webp", focus: "61% 50%" },
];
const STEPS = PROCESS.map((step, i) => ({
  zoom: 1,
  origin: "50% 50%",
  ...step,
  ...SHOTS[i],
  act: i < 3 ? 0 : 1,
}));

const PORTAL_STYLE: GlyphPortalStyle = {
  "--gp-paper": "#F4F6FA",
  "--gp-ink": "#0F1B2D",
  "--gp-field": "#0A1528",
  "--gp-foreground": "#F3F6FB",
};

const smoothstep = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** The portal measures its type once, so it waits for the display face
    at the weight it draws with. The next/font fallback face is left out
    of the stack: it only ever loads on demand, and the portal treats an
    unloaded face as a stalled one. */
function usePortalFace() {
  const [face, setFace] = useState<string | null>(null);
  useEffect(() => {
    const fallback = '"Arial Black", Arial, sans-serif';
    const host = document.querySelector("main") ?? document.documentElement;
    const first = getComputedStyle(host).getPropertyValue("--font-display").split(",")[0]?.trim();
    if (!first) {
      setFace(fallback);
      return;
    }
    let live = true;
    const done = () => {
      if (live) setFace(`${first}, ${fallback}`);
    };
    const timer = window.setTimeout(done, 2500);
    document.fonts.load(`900 100px ${first}`, WORD).then(done, done);
    return () => {
      live = false;
      window.clearTimeout(timer);
    };
  }, []);
  return face;
}

/* ——————————————————————————————————————————————————— the portal ———— */

/** Inside the letters: the team, graded toward the navy the method sits on. */
function Field() {
  return (
    <div className="absolute inset-0" style={{ transform: "scale(var(--gp-field-scale, 1))" }}>
      <Image
        src="/images/generated/approach-team-v2.webp"
        alt=""
        fill
        sizes="100vw"
        className="object-cover"
        style={{ objectPosition: "58% 50%" }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(8,17,34,0.18) 0%, rgba(8,17,34,0.08) 38%, rgba(8,17,34,0.24) 66%, #0A1528 100%)",
        }}
      />
      {/* Deepens as the camera arrives, for the words that surface. */}
      <div className="absolute inset-0 bg-[#081122]/55" style={{ opacity: "var(--field-dim, 0)" }} />
    </div>
  );
}

const CAPTION =
  "font-display text-[clamp(1.15rem,1.7vw,1.6rem)] font-medium leading-tight tracking-[-0.015em] text-[#51617A]";

/** The opening frame: the word, captioned. */
function Front() {
  return (
    <p
      className={`absolute inset-x-6 text-center ${CAPTION}`}
      style={{ top: "calc(var(--gp-word-bottom, 62%) + clamp(18px, 3.4vh, 36px))" }}
    >
      Our approach
    </p>
  );
}

/** What surfaces once the camera is through the letter. */
function Intro() {
  return (
    <div className="mx-auto w-full max-w-[1320px]">
      <h2
        id="approach-heading"
        className="font-display text-[clamp(2.2rem,6.2vw,6rem)] font-medium leading-[0.96] tracking-[-0.035em]"
        style={{ color: "#F3F6FB" }}
      >
        Strategy first.
        <br />
        Execution second.
      </h2>
      <p className="mt-7 max-w-[36rem] text-[17px] leading-[1.65] text-[#C3D2E3]">{INTRO}</p>
    </div>
  );
}

/** Server render and first paint, until the face is ready to measure. */
function Poster() {
  return (
    <div className="relative flex h-svh min-h-[560px] flex-col items-center justify-center bg-[#F4F6FA] px-6 text-center">
      <p className="font-display text-[clamp(5rem,22vw,20rem)] font-black leading-none tracking-[-0.02em] text-[#0F1B2D]">
        {WORD}
      </p>
      <p className={`mt-[clamp(18px,3.4vh,36px)] ${CAPTION}`}>Our approach</p>
      <div className="sr-only">
        <h2 id="approach-heading">Strategy first. Execution second.</h2>
        <p>{INTRO}</p>
      </div>
    </div>
  );
}

/* ———————————————————————————————————————————————————— the method ———— */

/** Wide screens: the strip of shutters. */
function MethodStrip() {
  const ref = useRef<HTMLDivElement>(null);
  const intent = useRef<number>();
  const [open, setOpen] = useState(0);
  const vars = {
    "--cols": STEPS.map((_, i) => (i === open ? `${OPEN_SHARE}fr` : "1fr")).join(" "),
  } as CSSProperties;

  useEffect(() => () => window.clearTimeout(intent.current), []);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      // The shutters rise as the strip arrives, left to right.
      gsap
        .timeline({
          defaults: { ease: "expo.out" },
          scrollTrigger: { trigger: ref.current, start: "top 78%", once: true },
        })
        .from("[data-act]", { y: 16, autoAlpha: 0, duration: 0.9, stagger: 0.1 })
        .fromTo(
          "[data-step]",
          { clipPath: "inset(100% 0% 0% 0% round 10px)" },
          {
            clipPath: "inset(0% 0% 0% 0% round 10px)",
            duration: 1.3,
            stagger: 0.08,
            clearProps: "clipPath",
          },
          0.1,
        )
        .from("[data-step-reveal]", { scale: 1.25, duration: 1.8, stagger: 0.08 }, 0.1);
    },
    { scope: ref },
  );

  return (
    <div ref={ref}>
      <div className={styles.acts} style={vars} aria-hidden>
        {ACTS.map((act, a) => (
          <p key={act} data-act className={styles.act} data-live={String(STEPS[open].act === a)}>
            {act}
          </p>
        ))}
      </div>
      <ol className={styles.strip} style={vars}>
        {STEPS.map((step, i) => {
          const isOpen = i === open;
          const bodyId = `method-step-${i}`;
          return (
            <li key={step.title} data-step data-open={String(isOpen)} className={styles.step}>
              <div className={styles.window}>
                <div data-step-reveal className="absolute inset-0">
                  <div
                    className="absolute inset-0"
                    style={{ transform: `scale(${step.zoom})`, transformOrigin: step.origin }}
                  >
                    <Image
                      src={step.src}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 42vw, 100vw"
                      className={styles.photo}
                      style={{ objectPosition: step.focus }}
                    />
                  </div>
                </div>
              </div>
              <span aria-hidden className={styles.dim} />
              <span aria-hidden className={styles.shade} />
              <p aria-hidden className={styles.head}>
                <span className={styles.num}>{step.num}</span>
                <span className={styles.meta}>{step.meta}</span>
              </p>
              <p aria-hidden className={styles.spine}>
                {step.title}
              </p>
              <div id={bodyId} className={styles.body}>
                <p aria-hidden className={styles.title}>
                  {step.title}
                </p>
                <p className={styles.line}>{step.line}</p>
                <p className={styles.deliverable}>{step.deliverable}</p>
              </div>
              <h3 className="m-0">
                <button
                  type="button"
                  className={styles.toggle}
                  aria-expanded={isOpen}
                  aria-controls={bodyId}
                  onClick={() => setOpen(i)}
                  onFocus={() => setOpen(i)}
                  onPointerEnter={(e) => {
                    if (e.pointerType !== "mouse") return;
                    // A beat of intent, so sweeping across the strip doesn't
                    // flick every step open on the way.
                    window.clearTimeout(intent.current);
                    intent.current = window.setTimeout(() => setOpen(i), 90);
                  }}
                  onPointerLeave={() => window.clearTimeout(intent.current)}
                >
                  <span className="sr-only">{`${step.num} ${step.title}`}</span>
                </button>
              </h3>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/** Narrow screens, and the server render: the six steps as cards. */
function MethodList() {
  const ref = useRef<HTMLOListElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.utils.toArray<HTMLElement>("[data-card]").forEach((card) => {
        const q = gsap.utils.selector(card);
        gsap
          .timeline({
            defaults: { ease: "expo.out" },
            scrollTrigger: { trigger: card, start: "top 82%", once: true },
          })
          .fromTo(
            q("[data-card-frame]"),
            { clipPath: "inset(0% 100% 0% 0% round 10px)" },
            { clipPath: "inset(0% 0% 0% 0% round 10px)", duration: 1.2 },
          )
          .from(q("[data-card-photo]"), { scale: 1.16, xPercent: 4, duration: 1.5 }, 0)
          .from(q("[data-card-text] > *"), { y: 16, autoAlpha: 0, duration: 0.8, stagger: 0.06 }, 0.2);
      });
    },
    { scope: ref },
  );

  return (
    <ol ref={ref} className="mx-auto max-w-2xl space-y-16">
      {STEPS.map((step, i) => (
        <li key={step.title} data-card>
          {(i === 0 || i === 3) && (
            <p className="mb-8 border-b border-white/15 pb-3 font-display text-[1.6rem] font-medium tracking-[-0.02em] text-[#F3F6FB]">
              {ACTS[step.act]}
            </p>
          )}
          <div
            data-card-frame
            className="relative aspect-[16/10] overflow-hidden rounded-[10px] bg-[#0B1627]"
          >
            <div data-card-photo className="absolute inset-0">
              <Image
                src={step.src}
                alt=""
                fill
                sizes="(min-width: 672px) 672px, 100vw"
                className="object-cover"
                style={{
                  objectPosition: step.focus,
                  transform: `scale(${step.zoom})`,
                  transformOrigin: step.origin,
                }}
              />
            </div>
          </div>
          <div data-card-text className="mt-5">
            <p className="flex items-baseline gap-3 text-[12.5px] text-[#A7BCD2]">
              <span className="font-mono tracking-[0.08em] text-[#F3F6FB]">{step.num}</span>
              {step.meta}
            </p>
            <h3
              className="mt-3 font-display text-[clamp(1.75rem,6vw,2.25rem)] font-medium leading-[1.04] tracking-[-0.03em]"
              style={{ color: "#F3F6FB" }}
            >
              {step.title}
            </h3>
            <p className="mt-3 max-w-[38ch] text-[15px] leading-[1.6] text-[#C3D2E3]">{step.line}</p>
            <p className="mt-4 border-t border-white/[0.14] pt-3 text-[13.5px] text-[#F3F6FB]/85">
              {step.deliverable}
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}

function Method() {
  const wide = useMediaQuery("(min-width: 1024px)");
  return (
    <div className="mx-auto w-full max-w-[1400px] px-5 pt-[clamp(72px,12vh,140px)] sm:px-8 lg:px-[4vw]">
      {wide ? <MethodStrip /> : <MethodList />}
    </div>
  );
}

/* ————————————————————————————————————————————————————— the close ———— */

function Close() {
  return (
    <div className="mx-auto w-full max-w-[1400px] px-5 pb-[clamp(72px,12vh,140px)] pt-[clamp(88px,15vh,170px)] sm:px-8 lg:px-[4vw]">
      <div className="flex flex-col gap-10 border-t border-white/[0.12] pt-12 lg:flex-row lg:items-end lg:justify-between">
        <p className="max-w-[26ch] font-display text-[clamp(2rem,4.2vw,3.75rem)] font-medium leading-[1.04] tracking-[-0.03em] text-[#F3F6FB] [text-wrap:balance]">
          Have a goal in mind?
          <br />
          Let’s figure out the smartest way to get there.
        </p>
        <nav aria-label="Start a project" className="flex flex-wrap items-center gap-3 lg:shrink-0 lg:flex-nowrap">
          <Link
            href="/contact"
            className="inline-flex h-12 items-center gap-2.5 rounded-full bg-[#F3F6FB] px-7 text-[15px] font-medium text-[#0A1528] transition-colors duration-300 hover:bg-[#CEDB58]"
          >
            Book a call
            <ArrowRight aria-hidden className="h-4 w-4" strokeWidth={1.75} />
          </Link>
          <Link
            href="/services"
            className="inline-flex h-12 items-center rounded-full border border-white/20 px-7 text-[15px] font-medium text-[#F3F6FB] transition-colors duration-300 hover:border-white/50"
          >
            Explore our services
          </Link>
        </nav>
      </div>
    </div>
  );
}

/* ——————————————————————————————————————————————————————— section ———— */

export default function HowWeScale() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const portalRef = useRef<GlyphPortalHandle>(null);
  const face = usePortalFace();
  const [motion, setMotion] = useState<boolean | null>(null);

  useEffect(() => setMotion(!prefersReducedMotion()), []);

  useGSAP(
    () => {
      if (!face || !motion) return;
      const stage = stageRef.current;
      if (!stage) return;
      const st = ScrollTrigger.create({
        trigger: stage,
        start: "top top",
        end: () => "+=" + window.innerHeight * PORTAL_VH,
        pin: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => portalRef.current?.setProgress(self.progress),
        onRefresh: (self) => portalRef.current?.setProgress(self.progress),
      });
      portalRef.current?.setProgress(st.progress);
    },
    { scope: sectionRef, dependencies: [face, motion], revertOnUpdate: true },
  );

  const ready = face !== null && motion !== null;

  return (
    <section
      ref={sectionRef}
      id="process"
      aria-labelledby="approach-heading"
      className="relative bg-[#0A1528]"
    >
      <div ref={stageRef} className={ready && motion ? "relative h-svh overflow-hidden" : "relative"}>
        {ready ? (
          <GlyphPortal
            ref={portalRef}
            driver={motion ? "external" : "scroll"}
            word={WORD}
            focusChar={FOCUS}
            fontFamily={face}
            fontWeight={900}
            interactive={false}
            scrollLength={PORTAL_VH}
            className="font-sans [&_[data-gp-caption]]:hidden [&_[data-gp-content]]:content-end"
            style={PORTAL_STYLE}
            background={<Field />}
            front={<Front />}
            onProgress={(p) =>
              stageRef.current?.style.setProperty("--field-dim", smoothstep(0.5, 0.88, p).toFixed(3))
            }
          >
            <Intro />
          </GlyphPortal>
        ) : (
          <Poster />
        )}
      </div>
      <Method />
      <Close />
    </section>
  );
}
