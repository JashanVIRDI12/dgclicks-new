"use client";

import dynamic from "next/dynamic";
import { useCallback, useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { BEATS, PIN_VH, clamp01, type ArtFonts } from "./wrap-art";
import { STORY } from "./about-data";
import s from "./about.module.css";

const Stage = dynamic(() => import("./WrapStage"), { ssr: false });

/* ————————————————————————————————————————————————————————————————
   ABOUT HERO — "the wrap".

   The studio's origin, told by the work it came from: a cargo van in a
   dark wrap bay takes its vinyl, and the print then lifts off and lands
   as the DigiClicks home page. The DOM carries the story — four beats,
   all server-rendered, the first one an h1 — and the 3D (WrapStage) is
   fetched once the browser is idle on screens that get the stage.

   One ScrollTrigger pins the bay and writes its progress into a ref the
   scene reads every frame; the same progress decides which beat shows.
   A beat holds still while it is on screen and only moves as it hands
   over, so no text travels while it is being read.

   Phones, short screens, reduced motion and no-WebGL browsers keep the
   flow layout (about.module.css): the same four beats in reading order
   with a still of the wrapped van.
   ———————————————————————————————————————————————————————————————— */

const STAGE_QUERY =
  "(min-width: 1024px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)";
const FADE = 0.025;

function canRunWebGL() {
  try {
    const probe = document.createElement("canvas");
    const gl = probe.getContext("webgl2") ?? probe.getContext("webgl");
    if (!gl) return false;
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}

/** The page's own faces, read inside the route (next/font renames them). */
function readFonts(scope: HTMLElement): ArtFonts {
  const probe = (cls: string) => {
    const el = document.createElement("span");
    el.className = cls;
    el.style.position = "absolute";
    el.style.visibility = "hidden";
    scope.appendChild(el);
    const f = getComputedStyle(el).fontFamily;
    el.remove();
    return f;
  };
  return { display: probe("font-display"), body: probe("font-sans") };
}

export default function WrapHero() {
  const root = useRef<HTMLElement>(null);
  const progress = useRef(0);
  const [fonts, setFonts] = useState<ArtFonts | null>(null);
  const [live, setLive] = useState(false);
  const [flow, setFlow] = useState(false);

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;
      const mm = gsap.matchMedia();

      mm.add(STAGE_QUERY, () => {
        const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } })
          .connection?.saveData;
        if (saveData || !canRunWebGL()) {
          setFlow(true);
          return;
        }

        const stage = el.querySelector<HTMLElement>("[data-wrap-stage]")!;
        const beats = gsap.utils.toArray<HTMLElement>("[data-beat]", el);
        const fill = el.querySelector<HTMLElement>("[data-rail-fill]");
        const cue = el.querySelector<HTMLElement>("[data-cue]");

        const render = (p: number) => {
          progress.current = p;
          beats.forEach((beat, i) => {
            const [a, b] = BEATS[i];
            const fadeIn = i === 0 ? 1 : clamp01((p - (a - FADE)) / FADE);
            const fadeOut = i === beats.length - 1 ? 1 : clamp01((b + FADE - p) / FADE);
            const v = Math.min(fadeIn, fadeOut);
            const dir = p < a ? 1 : -1;
            beat.style.opacity = v.toFixed(3);
            beat.style.transform = v < 1 ? `translate3d(0, ${((1 - v) * 26 * dir).toFixed(2)}px, 0)` : "";
            beat.style.filter = v < 1 ? `blur(${((1 - v) * 6).toFixed(2)}px)` : "";
          });
          if (fill) fill.style.transform = `scaleX(${p.toFixed(4)})`;
          if (cue) cue.style.opacity = (1 - clamp01(p / 0.035)).toFixed(3);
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
        render(st.progress);

        // Fetch the scene once the page has painted and settled.
        const start = () => setFonts(readFonts(el));
        let idle: number | undefined;
        let timer: number | undefined;
        if (typeof window.requestIdleCallback === "function") {
          idle = window.requestIdleCallback(start, { timeout: 1200 });
        } else {
          timer = window.setTimeout(start, 300);
        }

        return () => {
          if (idle !== undefined) window.cancelIdleCallback(idle);
          if (timer !== undefined) window.clearTimeout(timer);
          st.kill();
          beats.forEach((beat) => {
            beat.style.opacity = "";
            beat.style.transform = "";
            beat.style.filter = "";
          });
          setFonts(null);
          setLive(false);
        };
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  const handleReady = useCallback(() => setLive(true), []);

  return (
    <section
      ref={root}
      aria-labelledby="about-heading"
      className={s.hero}
      data-live={live ? "true" : "false"}
      data-flow={flow ? "true" : undefined}
    >
      <div data-wrap-stage className={s.stage}>
        <div className={s.media} aria-hidden>
          {/* eslint-disable-next-line @next/next/no-img-element -- a full-bleed
              still under the canvas; it only has to cover the bay. */}
          <img
            src="/images/about/wrap-bay.webp"
            alt=""
            className={s.poster}
            fetchPriority="high"
            decoding="async"
          />
          <div className={s.canvas}>
            {fonts && <Stage progress={progress} fonts={fonts} onReady={handleReady} />}
          </div>
          <div className={s.grade} />
        </div>

        <div className={`${s.copy} wrap`}>
          <div className={s.column}>
            {STORY.map((beat, i) => {
              const Heading = i === 0 ? "h1" : "h2";
              return (
                <div key={beat.heading} data-beat className={s.beat}>
                  <Heading
                    id={i === 0 ? "about-heading" : undefined}
                    className="font-display text-[clamp(2.4rem,4.3vw,4.4rem)] font-bold leading-[1.02] tracking-[-0.035em] !text-white"
                  >
                    {beat.heading}
                  </Heading>
                  <p className="mt-5 max-w-[31rem] text-[1.0625rem] leading-[1.65] text-fog">
                    {beat.line}
                  </p>
                  {i === 0 && (
                    <figure className={s.figure}>
                      {/* eslint-disable-next-line @next/next/no-img-element -- see above */}
                      <img
                        src="/images/about/wrap-van.webp"
                        alt="A white cargo van in a dark wrap bay wearing PRIMEX Construction’s livery: black over the back with “All Commercial & Industrial services under one roof” and the web address, an orange-to-yellow swoosh and a black stripe, and the PRIMEX name and phone number on the side panel."
                        loading="lazy"
                        decoding="async"
                      />
                    </figure>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className={`${s.rail} wrap`} aria-hidden>
          <div className="flex items-center gap-5">
            <div className="relative h-px flex-1 bg-white/12">
              <div
                data-rail-fill
                className="absolute inset-0 origin-left scale-x-0 bg-white/70"
              />
            </div>
            <p
              data-cue
              className={`${s.cue} items-center gap-2 text-[13px] font-medium text-fog`}
            >
              Scroll to wrap the van
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
