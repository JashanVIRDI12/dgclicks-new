"use client";

import dynamic from "next/dynamic";
import { Suspense, useCallback, useEffect, useState } from "react";
import ScrambleText from "@/components/ui/scramble-text";
import { robotSignal } from "@/lib/robot-signal";

const RobotStage = dynamic(
  () => import("@/components/ui/robot-hero").then((m) => m.RobotStage),
  { ssr: false },
);

/* ————————————————————————————————————————————————————————————————
   HERO STAGE — the lower half of the home hero: the DIGICLICKS
   backdrop, and the robot standing in front of it.

   The robot arrives in two steps. A still render of it
   (public/images/hero-robot.webp) is in the HTML, so it is on screen
   with the first paint. three.js is fetched once the browser is idle;
   when its first frame is drawn — in exactly the poster's pose — the
   canvas takes over in a single frame and the robot wakes (a blink,
   then it turns toward the cursor). Reduced-motion and data-saver
   visitors keep the still, and never download the 3D bundle.

   On a first visit the site loader covers the page while the robot
   loads. Then the 3D starts at once rather than at idle, its progress
   feeds the loader through `robotSignal`, and the robot holds the
   poster's pose until the loader opens — so it wakes on cue.

   The stage is a size container, so the poster and the wordmark are
   placed in cqh/cqw — the same units the canvas frames the robot by.
   ———————————————————————————————————————————————————————————————— */

export default function HeroStage() {
  const [load3d, setLoad3d] = useState(false);
  const [live, setLive] = useState(false);
  const [source, setSource] = useState<HTMLElement | null>(null);
  const [revealed, setRevealed] = useState(true);

  useEffect(() => {
    const loaderUp = document.documentElement.classList.contains("is-loading");
    if (loaderUp) {
      setRevealed(robotSignal.revealed);
      return robotSignal.subscribe(() => setRevealed(robotSignal.revealed));
    }
  }, []);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } })
      .connection?.saveData;
    if (reduced || saveData) return;

    // Keep the still hero on devices where a WebGL renderer cannot start.
    // Mark the stage ready so the first-visit loader can open normally.
    let gl: WebGLRenderingContext | WebGL2RenderingContext | null = null;
    try {
      const probe = document.createElement("canvas");
      gl = probe.getContext("webgl2") ?? probe.getContext("webgl");
    } catch {
      // Some browsers throw instead of returning null when WebGL is blocked.
    }
    if (!gl) {
      robotSignal.set("ready");
      return;
    }
    gl.getExtension("WEBGL_lose_context")?.loseContext();

    setSource(document.getElementById("hero"));
    const start = () => {
      setLoad3d(true);
      robotSignal.set("loading");
    };
    // Someone is watching the loader: fetch now, not when idle.
    if (document.documentElement.classList.contains("is-loading")) {
      start();
      return;
    }
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(start, { timeout: 1500 });
      return () => window.cancelIdleCallback(id);
    }
    const id = window.setTimeout(start, 400);
    return () => window.clearTimeout(id);
  }, []);

  const handleMounted = useCallback(() => robotSignal.set("mounted"), []);
  const handleReady = useCallback(() => {
    setLive(true);
    robotSignal.set("ready");
  }, []);

  return (
    <div
      className="group relative isolate min-h-0 flex-1 [container-type:size]"
      data-live={live ? "true" : "false"}
    >
      <div
        aria-hidden
        className="hero-wordmark pointer-events-none absolute inset-x-0 flex justify-center"
      >
        <ScrambleText
          text="DIGICLICKS"
          ariaHidden
          chars="ABCDEFGHIJKLMNOPQRSTUVWXYZ01<>/*+"
          duration={1.9}
          revealDelay={0.5}
          className="select-none whitespace-nowrap font-display font-extrabold leading-none"
        />
      </div>

      {/* eslint-disable-next-line @next/next/no-img-element -- a fixed-size
          still, placed in container units; next/image adds nothing here. */}
      <img
        src="/images/hero-robot.webp"
        alt=""
        width={POSTER.width}
        height={POSTER.height}
        fetchPriority="high"
        decoding="async"
        className="hero-poster pointer-events-none absolute left-1/2 w-auto max-w-none -translate-x-1/2 select-none group-data-[live=true]:invisible"
      />

      {load3d && (
        <div
          aria-hidden
          className="absolute inset-0 opacity-0 group-data-[live=true]:opacity-100"
        >
          <Suspense fallback={null}>
            <RobotStage
              eventSource={source}
              onMounted={handleMounted}
              onReady={handleReady}
              awake={live && revealed}
              // Its first frame is drawn; hold it while the loader is up.
              paused={live && !revealed}
            />
          </Suspense>
        </div>
      )}
    </div>
  );
}

/* Intrinsic size of the poster file: a 2× render of the canvas at a
   1440×509 stage, rest pose, cropped to the robot and its shadow. Its
   on-screen box (height, bottom) is in globals.css under .hero-poster. */
const POSTER = { width: 974, height: 872 };
