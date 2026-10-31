"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { type CSSProperties, Fragment, useCallback, useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, ScrollSmoother, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";
import {
  BEATS,
  CAPABILITIES,
  CLOSE,
  CREDIT,
  HERO,
  PIN_VH,
  beatCentre,
  beatLocal,
  clamp01,
} from "./ai-data";
import type { DigiDriver } from "./DigiStage";
import s from "./ai.module.css";

const Stage = dynamic(() => import("./DigiStage"), { ssr: false });

/* ————————————————————————————————————————————————————————————————
   AI SOLUTIONS — "Digi, at work".

   The site's robot — the assistant's visor, the loader's eyes — given
   a body, and shown doing the five things the page offers. The page
   opens on Digi asleep; its visor flickers on, its eyes find the
   pointer, and the camera pulls back from its face. Then one pinned
   scroll: a swarm of light around it becomes, in turn, the landscape
   it scans for opportunities, the loop it automates, the pages it
   reads, the content it deals out, and the integrations it connects —
   and at the end it waves you over to the call to action. Click Digi
   and it hops; hover a button and it looks over, heart-eyed.

   The DOM carries all of it — every beat server-rendered in reading
   order, the first an h1 — and the 3D (DigiStage) is fetched once the
   browser is idle on screens that get the stage. One ScrollTrigger
   pins the room and writes its progress into the driver the scene
   reads every frame; the same progress decides which beat shows. A
   beat holds still while it is on screen and only moves as it hands
   over, so no text travels while it is being read.

   Phones, short screens, reduced motion, data saver and no-WebGL keep
   the flow layout (ai.module.css): the same beats in reading order,
   each with a still of Digi rendered from the scene.
   ———————————————————————————————————————————————————————————————— */

const STAGE_QUERY =
  "(min-width: 1024px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)";
const FADE = 0.022;

function canRunWebGL() {
  try {
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (saveData) return false;
    const probe = document.createElement("canvas");
    const gl = probe.getContext("webgl2");
    if (!gl) return false;
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}

function scrollToProgress(st: ScrollTrigger | null, p: number) {
  if (!st) return;
  const y = st.start + (st.end - st.start) * p;
  const smoother = ScrollSmoother.get();
  if (smoother && !prefersReducedMotion()) smoother.scrollTo(y, true);
  else window.scrollTo({ top: y, behavior: "smooth" });
}

function askDigi() {
  window.dispatchEvent(new CustomEvent("dg:ask-digi"));
}

export default function AIExperience() {
  const root = useRef<HTMLElement>(null);
  const trigger = useRef<ScrollTrigger | null>(null);
  const driver = useRef<DigiDriver>({
    progress: 0,
    pointer: { x: 0, y: 0, inside: false },
    boop: 0,
    love: false,
    hover: false,
  });
  const [start, setStart] = useState(false);
  const [live, setLive] = useState(false);
  const [flow, setFlow] = useState(false);
  const [active, setActive] = useState(0);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const mm = gsap.matchMedia();

      mm.add(STAGE_QUERY, () => {
        if (!canRunWebGL()) {
          setFlow(true);
          return () => setFlow(false);
        }

        const stage = el.querySelector<HTMLElement>("[data-stage]")!;
        const beats = gsap.utils.toArray<HTMLElement>("[data-beat]", el);
        const fills = gsap.utils.toArray<HTMLElement>("[data-rail-fill]", el);
        const cue = el.querySelector<HTMLElement>("[data-cue]");
        const rail = el.querySelector<HTMLElement>("[data-rail]");
        // The rail bows out as the close arrives: the footer's rounded top
        // rides up over the foot of the stage once the pin lets go.
        const [, railOutFrom] = BEATS[BEATS.length - 2];
        const [railOutTo] = BEATS[BEATS.length - 1];
        const tag = el.querySelector<HTMLElement>("[data-tag]");
        let current = -1;

        const render = (p: number) => {
          driver.current.progress = p;
          let on = 0;
          beats.forEach((beat, i) => {
            const [a, b] = BEATS[i];
            const fadeIn = i === 0 ? 1 : clamp01((p - (a - FADE)) / FADE);
            const fadeOut = i === beats.length - 1 ? 1 : clamp01((b + FADE - p) / FADE);
            const v = Math.min(fadeIn, fadeOut);
            const dir = p < a ? 1 : -1;
            beat.style.opacity = v.toFixed(3);
            beat.style.transform = v < 1 ? `translate3d(0, ${((1 - v) * 28 * dir).toFixed(2)}px, 0)` : "";
            beat.style.filter = v < 1 ? `blur(${((1 - v) * 8).toFixed(2)}px)` : "";
            beat.dataset.on = v > 0.01 ? "true" : "false";
            if (v > 0.5) on = i;
          });
          fills.forEach((fill, i) => {
            fill.style.transform = `scaleX(${beatLocal(p, i + 1).toFixed(4)})`;
          });
          if (cue) cue.style.opacity = (1 - clamp01(p / 0.03)).toFixed(3);
          if (rail) {
            const v = 1 - clamp01((p - railOutFrom) / (railOutTo - railOutFrom));
            rail.style.opacity = v.toFixed(3);
            rail.style.visibility = v < 0.01 ? "hidden" : "";
          }
          if (on !== current) {
            current = on;
            setActive(on);
          }
        };

        const st = ScrollTrigger.create({
          trigger: stage,
          start: "top top",
          end: () => "+=" + window.innerHeight * PIN_VH,
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => render(self.progress),
          onRefresh: (self) => render(self.progress),
        });
        trigger.current = st;
        render(st.progress);

        // The pointer, as the scene sees it.
        let px = 0;
        let py = 0;
        let raf = 0;
        let hovering = false;
        const loop = () => {
          raf = requestAnimationFrame(loop);
          const over = driver.current.hover && driver.current.pointer.inside;
          if (over !== hovering) {
            hovering = over;
            el.dataset.hover = over ? "true" : "false";
          }
          if (tag && over) {
            const r = stage.getBoundingClientRect();
            tag.style.transform = `translate3d(${(px - r.left + 16).toFixed(1)}px, ${(py - r.top + 14).toFixed(1)}px, 0)`;
          }
        };
        raf = requestAnimationFrame(loop);

        const move = (e: PointerEvent) => {
          px = e.clientX;
          py = e.clientY;
          const r = stage.getBoundingClientRect();
          const inside = e.pointerType !== "touch" && px >= r.left && px <= r.right && py >= r.top && py <= r.bottom;
          const d = driver.current;
          d.pointer.inside = inside;
          d.pointer.x = ((px - r.left) / r.width) * 2 - 1;
          d.pointer.y = -(((py - r.top) / r.height) * 2 - 1);
        };
        const leave = () => {
          driver.current.pointer.inside = false;
        };
        const click = (e: MouseEvent) => {
          if ((e.target as HTMLElement).closest("a, button")) return;
          if (driver.current.hover) driver.current.boop++;
        };
        // Tabbing into a beat that isn't showing scrolls the stage to it.
        const focus = (e: FocusEvent) => {
          const beat = (e.target as HTMLElement).closest<HTMLElement>("[data-beat]");
          if (!beat || beat.dataset.on === "true") return;
          const i = beats.indexOf(beat);
          if (i > -1) scrollToProgress(st, beatCentre(i));
        };
        window.addEventListener("pointermove", move, { passive: true });
        document.documentElement.addEventListener("pointerleave", leave);
        stage.addEventListener("click", click);
        stage.addEventListener("focusin", focus);

        // Fetch the scene once the page has painted and settled.
        const go = () => setStart(true);
        let idle: number | undefined;
        let timer: number | undefined;
        if (typeof window.requestIdleCallback === "function") {
          idle = window.requestIdleCallback(go, { timeout: 900 });
        } else {
          timer = window.setTimeout(go, 250);
        }

        return () => {
          if (idle !== undefined) window.cancelIdleCallback(idle);
          if (timer !== undefined) window.clearTimeout(timer);
          cancelAnimationFrame(raf);
          window.removeEventListener("pointermove", move);
          document.documentElement.removeEventListener("pointerleave", leave);
          stage.removeEventListener("click", click);
          stage.removeEventListener("focusin", focus);
          st.kill();
          trigger.current = null;
          beats.forEach((beat) => {
            beat.style.opacity = "";
            beat.style.transform = "";
            beat.style.filter = "";
            delete beat.dataset.on;
          });
          if (rail) {
            rail.style.opacity = "";
            rail.style.visibility = "";
          }
          delete el.dataset.hover;
          setStart(false);
          setLive(false);
        };
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  const handleReady = useCallback(() => setLive(true), []);
  const love = (on: boolean) => () => {
    driver.current.love = on;
  };
  const loveProps = {
    onPointerEnter: love(true),
    onPointerLeave: love(false),
    onFocus: love(true),
    onBlur: love(false),
  };

  const words = HERO.heading.split(" ");

  return (
    <section
      ref={root}
      aria-labelledby="ai-heading"
      className={s.root}
      data-live={live ? "true" : "false"}
      data-flow={flow ? "true" : undefined}
    >
      <div data-stage className={s.stage}>
        <div className={s.media} aria-hidden>
          {/* eslint-disable-next-line @next/next/no-img-element -- a full-bleed
              still under the canvas: Digi asleep, as the scene's first frame. */}
          <img src="/images/ai/digi-stage.webp" alt="" className={s.poster} fetchPriority="high" decoding="async" />
          <div className={s.canvas}>{start && <Stage driver={driver} onReady={handleReady} />}</div>
          <div className={s.grade} />
        </div>

        <div className={`${s.copy} wrap`}>
          <div className={s.column}>
            {/* Hero */}
            <div data-beat className={s.beat}>
              <h1
                id="ai-heading"
                className="font-display text-[clamp(2.6rem,4.6vw,4.6rem)] font-bold leading-[1] tracking-[-0.035em] !text-white"
              >
                {words.map((word, i) => (
                  <Fragment key={i}>
                    <span className={`${s.rise} inline-block`} style={{ "--i": i } as CSSProperties}>
                      {word}
                    </span>
                    {i < words.length - 1 && " "}
                  </Fragment>
                ))}
              </h1>
              <p
                className={`${s.rise} mt-6 max-w-[30rem] text-[1.0625rem] leading-[1.65] text-fog`}
                style={{ "--i": words.length } as CSSProperties}
              >
                {HERO.line}
              </p>
              <div className={`${s.rise} ${s.actions}`} style={{ "--i": words.length + 1 } as CSSProperties}>
                <Link href="/contact" className="btn-primary h-12 px-7 text-[15px]" {...loveProps}>
                  {HERO.cta}
                </Link>
              </div>
              <figure className={`${s.figure} ${s.heroFigure}`}>
                {/* eslint-disable-next-line @next/next/no-img-element -- a still from the scene */}
                <img
                  src="/images/ai/digi-hero.webp"
                  alt="Digi, a small white robot with big pointed ears and a dark glass visor, floats in a navy room; two glowing eyes on its visor look out at you."
                  loading="lazy"
                  decoding="async"
                />
              </figure>
            </div>

            {/* The five capabilities */}
            {CAPABILITIES.map((cap) => (
              <div key={cap.id} id={`ai-${cap.id}`} data-beat className={s.beat}>
                <span className={s.label}>{cap.label}</span>
                <h2 className="font-display text-[clamp(2.3rem,4vw,4rem)] font-bold leading-[1.02] tracking-[-0.035em] !text-white">
                  {cap.title}
                </h2>
                <p className="mt-5 max-w-[30rem] text-[1.0625rem] leading-[1.65] text-fog">{cap.description}</p>
                <figure className={s.figure}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- a still from the scene */}
                  <img src={`/images/ai/digi-${cap.id}.webp`} alt={cap.still} loading="lazy" decoding="async" />
                </figure>
              </div>
            ))}

            {/* Close */}
            <div data-beat className={s.beat}>
              <h2 className="font-display text-[clamp(2.3rem,4vw,4rem)] font-bold leading-[1.02] tracking-[-0.035em] !text-white">
                {CLOSE.heading}
              </h2>
              <div className={s.actions}>
                <Link
                  href="/contact"
                  className="inline-flex h-12 items-center gap-2 rounded-pill bg-white px-7 text-[15px] font-medium text-ink transition-colors duration-glass hover:bg-mint"
                  {...loveProps}
                >
                  {CLOSE.primary} <span aria-hidden>→</span>
                </Link>
                <Link
                  href="/services"
                  className="inline-flex h-12 items-center gap-2 rounded-pill border border-white/20 px-7 text-[15px] font-medium text-white transition-colors duration-glass hover:border-white/50"
                  {...loveProps}
                >
                  {CLOSE.secondary}
                </Link>
              </div>
              <button type="button" className={s.ask} onClick={askDigi} {...loveProps}>
                {CLOSE.ask} <span aria-hidden>↘</span>
              </button>
              <p className={s.credit}>
                Digi’s body is “
                <a href={CREDIT.url} target="_blank" rel="noopener noreferrer">
                  {CREDIT.title}
                </a>
                ” by {CREDIT.author}, used under{" "}
                <a href={CREDIT.licenseUrl} target="_blank" rel="noopener noreferrer">
                  {CREDIT.license}
                </a>
                ; we gave it a face, a rig and a job.
              </p>
            </div>
          </div>
        </div>

        <nav data-rail className={`${s.rail} wrap`} aria-label="What Digi does">
          <div className={s.railList}>
            {CAPABILITIES.map((cap, i) => (
              <button
                key={cap.id}
                type="button"
                className={s.railItem}
                data-active={active === i + 1 ? "true" : "false"}
                onClick={() => scrollToProgress(trigger.current, beatCentre(i + 1))}
              >
                <span data-rail-fill className={s.railFill} aria-hidden />
                {cap.label}
              </button>
            ))}
          </div>
        </nav>

        <p data-cue className={s.cue} aria-hidden>
          <span className={s.cueLine} />
          Scroll to put Digi to work
        </p>

        <span data-tag className={s.tag} aria-hidden>
          Say hi
        </span>
      </div>
    </section>
  );
}

