"use client";

import { useEffect, useRef, useState } from "react";
import BrandLogo from "@/components/brand-logo";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { createSnake, type Dir, type SnakeGame } from "@/lib/loader-snake";
import { robotSignal, type RobotStageStatus } from "@/lib/robot-signal";

/* ————————————————————————————————————————————————————————————————
   SITE LOADER — the robot wakes up.

   Shown on a first, full load of the home page only: an inline script
   in the root layout adds `html.is-loading` before anything paints
   (skipped for reduced motion and data saver), and this markup is
   always in the HTML, hidden unless that class is set.

   The screen is the robot's own visor: its eyes blink while the blue
   rim — the progress ring — fills with the 3D robot's real stages
   (bundle requested, scene mounted, first frame drawn). When the robot
   is ready the eyes blink once more and an aperture opens from the
   visor onto the page, where the robot wakes on cue.

   Snake is temporarily disabled with SNAKE_ENABLED below. Its engine,
   controls and styles are retained so it can be enabled again later.
   When enabled, the visitor can play Snake (lib/loader-snake.ts):
   an arrow key or a swipe starts it, and the whole screen becomes the
   board, with the visor as the one thing not to hit. The robot's eyes
   follow the apple. Nobody is held up: without a keypress the loader
   opens exactly as before. Once someone is playing, it waits for them —
   "Enter the site" appears when the robot is ready, and the game goes on
   until they take it.
   ———————————————————————————————————————————————————————————————— */

// Set to true to restore the game, its controls and the loader invitation.
const SNAKE_ENABLED = false;

const KEYS: Record<string, Dir> = {
  ArrowUp: 0,
  ArrowRight: 1,
  ArrowDown: 2,
  ArrowLeft: 3,
  w: 0,
  d: 1,
  s: 2,
  a: 3,
  W: 0,
  D: 1,
  S: 2,
  A: 3,
};
const BEST = "dg-snake-best";

/** Never flash, never hold the visitor hostage. */
const MIN_MS = 1400;
const MAX_MS = 6000;

/** How far the ring may creep while each stage is still in progress. */
const CEILING: Record<RobotStageStatus, number> = {
  idle: 0.3,
  loading: 0.58,
  mounted: 0.9,
  ready: 1,
};

const RING_R = 78;
const RING_C = 2 * Math.PI * RING_R;

/** The 3D robot's eyes, flattened: a rounded rectangle split at its sides. */
function eye(cx: number) {
  const top = `M${cx - 25} -5 L${cx - 25} -15 Q${cx - 25} -35 ${cx - 5} -35 L${cx + 5} -35 Q${cx + 25} -35 ${cx + 25} -15 L${cx + 25} -5`;
  const bottom = `M${cx - 25} 5 L${cx - 25} 15 Q${cx - 25} 35 ${cx - 5} 35 L${cx + 5} 35 Q${cx + 25} 35 ${cx + 25} 15 L${cx + 25} 5`;
  return [top, bottom];
}

export default function SiteLoader() {
  const ref = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);
  const [phase, setPhase] = useState<"idle" | "playing" | "over">("idle");
  const [ready, setReady] = useState(false);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const [touch, setTouch] = useState(false);
  // The game's buttons render after setup; they reach it through here.
  const actions = useRef({ enter: () => {}, replay: () => {} });

  useEffect(() => {
    const html = document.documentElement;
    const el = ref.current;
    if (!el || !html.classList.contains("is-loading")) {
      setGone(true);
      return;
    }
    // The app has booted: the layout's "never booted" failsafe is done.
    // (Left running, it would pull the screen away mid-game.)
    window.clearTimeout((window as unknown as { __dgLoaderFailsafe?: number }).__dgLoaderFailsafe);

    const ring = el.querySelector<SVGCircleElement>("[data-progress]");
    const count = el.querySelector<HTMLElement>("[data-count]");
    const eyes = el.querySelector<SVGSVGElement>("[data-eyes]");
    const core = el.querySelector<HTMLElement>("[data-core]");
    const fades = el.querySelectorAll<HTMLElement>("[data-fade]");
    const look = el.querySelector<HTMLElement>("[data-look]");
    const canvas = SNAKE_ENABLED ? el.querySelector<HTMLCanvasElement>("[data-snake]") : null;
    if (!ring || !count || !eyes || !core || !look) return;
    if (SNAKE_ENABLED) {
      setTouch(window.matchMedia("(pointer: coarse)").matches);
      try {
        setBest(Number(localStorage.getItem(BEST)) || 0);
      } catch {
        /* private mode */
      }
    }

    const started = performance.now();
    let shown = 0.06;
    let target = 0.06;
    let leaving = false;
    let engaged = false; // someone is playing: wait for them
    let isReady = false;
    let idleEnter = 0;

    /* ——— The game ——— */
    const game: SnakeGame | null = canvas
      ? createSnake(canvas, {
          obstacle: () => core.getBoundingClientRect(),
          onScore: (n) => {
            setScore(n);
            if (n === 0) return;
            // A player may enter the site before crashing, so save each apple.
            try {
              const previous = Number(localStorage.getItem(BEST)) || 0;
              if (n > previous) {
                localStorage.setItem(BEST, String(n));
                setBest(n);
              }
            } catch {
              /* private mode */
            }
          },
          onOver: () => {
            setPhase("over");
            // Blink at the crash.
            gsap.fromTo(eyes, { scaleY: 1 }, { scaleY: 0.08, duration: 0.08, yoyo: true, repeat: 1, transformOrigin: "50% 50%" });
            // If the site's ready and they walk away, open it for them.
            window.clearTimeout(idleEnter);
            idleEnter = window.setTimeout(() => isReady && !game?.playing() && enter(), 9000);
          },
          onApple: (x, y) => {
            const r = core.getBoundingClientRect();
            const dx = x - (r.left + r.width / 2);
            const dy = y - (r.top + r.height / 2);
            const d = Math.hypot(dx, dy) || 1;
            look.style.transform = `translate(${((dx / d) * 13).toFixed(1)}px, ${((dy / d) * 9).toFixed(1)}px)`;
          },
        })
      : null;

    const steer = (d: Dir) => {
      if (leaving || !game || game.over()) return;
      if (!engaged) {
        engaged = true;
        setPhase("playing");
      }
      game.steer(d);
    };
    const replay = () => {
      if (leaving || !game) return;
      window.clearTimeout(idleEnter);
      game.restart();
      setPhase("playing");
    };
    const enter = () => {
      if (leaving || !isReady) return;
      window.clearTimeout(idleEnter);
      leave();
    };

    const onKey = (e: KeyboardEvent) => {
      if (leaving || !game) return;
      const d = KEYS[e.key];
      if (d !== undefined) {
        e.preventDefault();
        steer(d);
      } else if (e.key === " " || e.key === "Spacebar") {
        e.preventDefault();
        if (game.over()) replay();
      } else if (e.key === "Enter" || e.key === "Escape") {
        if (isReady) {
          e.preventDefault();
          enter();
        }
      }
    };
    // Swipes, for touch.
    let sx = 0;
    let sy = 0;
    const down = (e: PointerEvent) => {
      if (e.pointerType === "mouse") return;
      sx = e.clientX;
      sy = e.clientY;
    };
    const up = (e: PointerEvent) => {
      if (e.pointerType === "mouse" || !game) return;
      if ((e.target as Element | null)?.closest?.("button")) return;
      const dx = e.clientX - sx;
      const dy = e.clientY - sy;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 22) {
        if (game.over()) replay();
        return;
      }
      steer(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : dy > 0 ? 2 : 0);
    };
    if (game) {
      window.addEventListener("keydown", onKey);
      el.addEventListener("pointerdown", down);
      el.addEventListener("pointerup", up);
    }
    actions.current = { enter, replay };
    const unbind = () => {
      window.removeEventListener("keydown", onKey);
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointerup", up);
      window.clearTimeout(idleEnter);
    };

    const draw = () => {
      ring.style.strokeDashoffset = String(RING_C * (1 - shown));
      count.textContent = String(Math.round(shown * 100)).padStart(2, "0");
    };

    const finish = () => {
      game?.destroy();
      html.classList.remove("is-loading", "is-revealing");
      setGone(true);
      ScrollTrigger.refresh();
    };

    const leave = () => {
      leaving = true;
      unbind();
      game?.fadeOut();
      const radius = Math.hypot(window.innerWidth, window.innerHeight) / 2 + 40;
      eyes.style.animation = "none";
      gsap
        .timeline({ onComplete: finish })
        // One last blink: awake.
        .to(eyes, { scaleY: 0.08, duration: 0.09, ease: "power2.in", yoyo: true, repeat: 1, transformOrigin: "50% 50%" })
        .to(fades, { autoAlpha: 0, y: 6, duration: 0.35, ease: "power2.in" }, "+=0.12")
        .to(core, { scale: 1.08, duration: 0.45, ease: "power2.out" }, "<")
        .call(() => html.classList.add("is-revealing"))
        .to(el, { "--hole": `${radius}px`, duration: 1.2, ease: "power3.inOut" }, "-=0.1")
        .call(() => robotSignal.reveal(), undefined, "-=0.75");
    };

    /* Easing per unit of real time, not per frame — and not GSAP's
       lag-smoothed time either, which deliberately under-reports long
       stalls. A device that struggles to render the robot must not also
       get a slower loader. */
    let last = started;
    let frames = 1;
    const ease = (rate: number) => 1 - Math.pow(1 - rate, frames);

    const tick = () => {
      if (leaving) return;
      const now = performance.now();
      frames = Math.min(now - last, 1000) / (1000 / 60);
      last = now;
      const elapsed = now - started;
      const status: RobotStageStatus = elapsed > MAX_MS ? "ready" : robotSignal.status;
      target += (CEILING[status] - target) * ease(status === "ready" ? 0.2 : 0.012);
      shown += (target - shown) * ease(0.1);
      if (status === "ready" && shown > 0.995 && elapsed > MIN_MS) {
        shown = 1;
        draw();
        gsap.ticker.remove(tick);
        isReady = true;
        // Mid-game, the visitor decides when to go in.
        if (engaged) setReady(true);
        else leave();
        return;
      }
      draw();
    };

    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      unbind();
      game?.destroy();
    };
  }, []);

  if (gone) return null;

  const [lt, lb] = eye(-70);
  const [rt, rb] = eye(70);

  return (
    <div ref={ref} className="site-loader" data-phase={SNAKE_ENABLED ? phase : undefined}>
      {SNAKE_ENABLED && <canvas className="site-loader__snake" data-snake data-fade aria-hidden />}

      {/* Score, while playing */}
      {SNAKE_ENABLED && (
        <p className="site-loader__hud" data-fade role="status" aria-live="polite" aria-hidden={phase === "idle"}>
          {phase === "over" ? (
            <>
              <span>Game over</span>
              <span className="site-loader__count">{String(score).padStart(2, "0")}</span>
              <span>{score === 1 ? "apple" : "apples"}</span>
            </>
          ) : (
            <>
              <span>Apples</span>
              <span className="site-loader__count">{String(score).padStart(2, "0")}</span>
            </>
          )}
          {best > 0 && <span className="site-loader__best">Best {String(Math.max(best, score)).padStart(2, "0")}</span>}
        </p>
      )}

      <div className="site-loader__core" data-core aria-hidden>
        <svg className="site-loader__ring" viewBox="0 0 168 168">
          <circle className="site-loader__track" cx="84" cy="84" r={RING_R} />
          <circle
            className="site-loader__progress"
            data-progress
            cx="84"
            cy="84"
            r={RING_R}
            strokeDasharray={RING_C}
            strokeDashoffset={RING_C * 0.94}
          />
        </svg>
        <div className="site-loader__visor">
          <span className="site-loader__look" data-look>
            <svg className="site-loader__eyes" data-eyes viewBox="-110 -45 220 90">
              <path d={lt} />
              <path d={lb} />
              <path d={rt} />
              <path d={rb} />
            </svg>
          </span>
        </div>
      </div>

      <p className="site-loader__meta" data-fade aria-hidden>
        <span>{ready ? "The robot is awake" : "Waking the robot"}</span>
        <span className="site-loader__count">
          <span data-count>06</span>%
        </span>
      </p>

      {/* The invitation, then what to do next */}
      {SNAKE_ENABLED && (
        <div className="site-loader__play" data-fade>
          {phase === "idle" && (
            <p className="site-loader__hint">
              {touch ? (
                "Swipe to play Snake while you wait"
              ) : (
                <>
                  Press <kbd>←</kbd>
                  <kbd>↑</kbd>
                  <kbd>→</kbd>
                  <kbd>↓</kbd> to play Snake while you wait
                </>
              )}
            </p>
          )}
          {phase === "over" && (
            <button type="button" className="site-loader__again" onClick={() => actions.current.replay()}>
              {touch ? "Tap to play again" : <>Play again <kbd>Space</kbd></>}
            </button>
          )}
          {ready && (
            <button type="button" className="site-loader__enter" onClick={() => actions.current.enter()}>
              Enter the site {!touch && <kbd>↵</kbd>}
            </button>
          )}
        </div>
      )}

      <div className="site-loader__brand" data-fade aria-hidden>
        <BrandLogo className="h-7 brightness-0 invert" />
      </div>
    </div>
  );
}
