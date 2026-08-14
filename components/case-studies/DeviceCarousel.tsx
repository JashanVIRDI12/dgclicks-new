"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import type { Capture, DeviceCombo } from "./types";

/* ————————————————————————————————————————————————————————————————
   §8 — the device carousel.

   One page of the site at a time, shown on a laptop with its phone
   leaning off the corner, advancing every four seconds.

   The laptop is drawn at the capture's own aspect ratio rather than at
   a stock device ratio: the desktop files are ~2.03:1, and forcing
   them into a 16:10 laptop would slice a fifth off each side and cut
   into the page itself. A browser window really is whatever shape the
   page was shot at, so honest proportions beat a prettier bezel.

   The phone is the opposite case and is pinned to one size — see the
   note on `Phone` at the bottom of this file.

   Slides are stacked in one grid cell instead of absolutely positioned,
   so the frame sizes itself to the tallest slide and nothing jumps as
   the carousel advances.

   Rotation stops when the section scrolls out of view, when a pointer
   or keyboard focus is inside it, and entirely under reduced motion —
   where the controls still work, so no content is unreachable.
   ———————————————————————————————————————————————————————————————— */

const INTERVAL_MS = 4000;

export default function DeviceCarousel({
  combos,
  siteUrl,
}: {
  combos: readonly DeviceCombo[];
  /** Host shown in the laptop's address bar, per study. */
  siteUrl?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [held, setHeld] = useState(false);
  const [paused, setPaused] = useState(false);
  const [onscreen, setOnscreen] = useState(false);
  const reduce = useReducedMotion();

  const count = combos.length;
  const running = !reduce && !held && !paused && onscreen && count > 1;
  const current = combos[active];

  /* Sleep while offscreen — no timers running for a section nobody
     is looking at. */
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setOnscreen(entry.isIntersecting),
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  /* Keyed on `active`, so any manual move restarts the full dwell
     rather than cutting the next slide short. */
  useEffect(() => {
    if (!running) return;
    const id = setTimeout(
      () => setActive((i) => (i + 1) % count),
      INTERVAL_MS,
    );
    return () => clearTimeout(id);
  }, [active, running, count]);

  const go = (next: number) => setActive((next + count) % count);

  if (!current) return null;

  return (
    <div
      ref={ref}
      className="mt-7"
      role="group"
      aria-roledescription="carousel"
      aria-label="Website screens"
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocusCapture={() => setHeld(true)}
      onBlurCapture={() => setHeld(false)}
    >
      {/* ——— stage ———
          Capped near half the content column: at full width the laptop
          dwarfed everything around it and the phone read as an icon. */}
      <div className="mx-auto grid w-full max-w-[36rem]">
        {combos.map((c, i) => {
          const isCurrent = i === active;
          return (
            <div
              key={c.desktop.src}
              className={`col-start-1 row-start-1 transition-opacity ease-out ${
                reduce ? "duration-0" : "duration-700"
              } ${isCurrent ? "opacity-100" : "pointer-events-none opacity-0"}`}
              aria-hidden={!isCurrent}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${count}: ${c.caption}`}
            >
              <Combo combo={c} eager={i === 0} siteUrl={siteUrl} />
            </div>
          );
        })}
      </div>

      {/* ——— caption ——— */}
      <p
        aria-live="polite"
        className="mt-6 text-center text-sm leading-snug text-white/60"
      >
        {current.caption}
      </p>

      {/* ——— controls ——— */}
      <div className="mt-5 flex items-center justify-center gap-4">
        <button
          type="button"
          onClick={() => go(active - 1)}
          aria-label="Previous screen"
          className="grid h-9 w-9 place-items-center rounded-full border border-white/15 text-white/60 transition-all duration-300 hover:border-transparent hover:bg-[#4D9FFF] hover:text-[#070707]"
        >
          <span aria-hidden>←</span>
        </button>

        {/* Dots double as the dwell readout: the active one fills over
            the four seconds it is up. */}
        <ul className="flex items-center gap-2.5">
          {combos.map((c, i) => (
            <li key={c.desktop.src}>
              <button
                type="button"
                onClick={() => go(i)}
                aria-label={`Show ${c.caption}`}
                aria-current={i === active ? "true" : undefined}
                className={`relative h-1.5 overflow-hidden rounded-full transition-all duration-400 ${
                  i === active ? "w-12 bg-white/20" : "w-4 bg-white/20 hover:bg-white/35"
                }`}
              >
                {i === active &&
                  /* Under reduced motion the bar is simply full; other-
                     wise it fills across the dwell and freezes in place
                     when hovered or paused, rather than snapping. */
                  (reduce ? (
                    <span
                      aria-hidden
                      className="absolute inset-0 rounded-full bg-[#CEDB58]"
                    />
                  ) : (
                    <span
                      key={active}
                      aria-hidden
                      style={{ animationPlayState: running ? "running" : "paused" }}
                      className="carousel-progress absolute inset-0 rounded-full bg-[#CEDB58]"
                    />
                  ))}
              </button>
            </li>
          ))}
        </ul>

        <button
          type="button"
          onClick={() => go(active + 1)}
          aria-label="Next screen"
          className="grid h-9 w-9 place-items-center rounded-full border border-white/15 text-white/60 transition-all duration-300 hover:border-transparent hover:bg-[#4D9FFF] hover:text-[#070707]"
        >
          <span aria-hidden>→</span>
        </button>

        {!reduce && count > 1 && (
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-pressed={paused}
            aria-label={paused ? "Resume rotation" : "Pause rotation"}
            className="ml-1 grid h-9 w-9 place-items-center rounded-full border border-white/15 text-white/60 transition-colors duration-300 hover:border-white/35 hover:text-white"
          >
            {paused ? (
              <svg viewBox="0 0 16 16" className="h-3 w-3 fill-current" aria-hidden>
                <path d="M4 2.5v11l9-5.5-9-5.5Z" />
              </svg>
            ) : (
              <svg viewBox="0 0 16 16" className="h-3 w-3 fill-current" aria-hidden>
                <path d="M4 2.5h3v11H4v-11Zm5 0h3v11H9v-11Z" />
              </svg>
            )}
          </button>
        )}
      </div>
    </div>
  );
}

/* ————————————————— One laptop + phone pairing ————————————————— */
function Combo({
  combo,
  eager,
  siteUrl,
}: {
  combo: DeviceCombo;
  eager: boolean;
  siteUrl?: string;
}) {
  return (
    /* Bottom padding leaves room for the phone, which is absolutely
       placed and so contributes no height of its own. At 22% the phone
       clears the laptop base and its top lands around the middle of the
       lid, which is what makes the pair read as one object. */
    <div className="relative pb-[25%]">
      <Laptop capture={combo.desktop} eager={eager} siteUrl={siteUrl} />
      {/* 28% of the stage against the laptop's 82% — about a third of
          the lid's width. Larger than a real phone-to-laptop ratio, on
          purpose: at true scale it disappears at this size. */}
      <div className="absolute bottom-0 right-0 w-[28%]">
        <Phone capture={combo.phone} eager={eager} />
      </div>
    </div>
  );
}

function Laptop({
  capture,
  eager,
  siteUrl,
}: {
  capture: Capture;
  eager: boolean;
  siteUrl?: string;
}) {
  return (
    <div className="w-[82%]">
      <div className="rounded-t-xl border border-white/15 bg-[#0d1117] p-1.5 shadow-[0_40px_90px_-40px_rgba(0,0,0,0.95)] sm:rounded-t-2xl sm:p-2.5">
        {/* browser chrome — the captures are clean viewport shots */}
        <div className="flex items-center gap-1.5 px-1 pb-1.5 sm:gap-2 sm:pb-2">
          <span className="h-1.5 w-1.5 rounded-full bg-white/20 sm:h-2 sm:w-2" />
          <span className="h-1.5 w-1.5 rounded-full bg-white/20 sm:h-2 sm:w-2" />
          <span className="h-1.5 w-1.5 rounded-full bg-white/20 sm:h-2 sm:w-2" />
          <span className="ml-2 flex-1 truncate rounded bg-white/[0.06] px-2 py-0.5 font-mono text-[7px] tracking-wider text-white/35 sm:py-1 sm:text-[9px]">
            {siteUrl ? `https://${siteUrl}` : "\u00a0"}
          </span>
        </div>
        <div
          className="relative w-full overflow-hidden rounded sm:rounded-lg"
          style={{ aspectRatio: `${capture.width} / ${capture.height}` }}
        >
          <Image
            src={capture.src}
            alt={capture.alt}
            fill
            loading={eager ? "eager" : "lazy"}
            sizes="(max-width: 639px) 76vw, 480px"
            className="object-cover object-top"
          />
        </div>
      </div>
      {/* lid base + notch */}
      <div className="mx-auto h-2.5 w-[112%] -translate-x-[5.35%] rounded-b-xl border-x border-b border-white/12 bg-gradient-to-b from-[#1a222c] to-[#0b0f14] sm:h-3 sm:rounded-b-2xl" />
      <div className="mx-auto h-1 w-[34%] rounded-b-full bg-white/[0.07]" />
    </div>
  );
}

/* The phone is a fixed object, not a frame drawn around whatever the
   capture happened to be.

   The laptop is sized from its capture because a browser window really
   is whatever shape the page was shot at. A phone is not: it is one
   device, and drawing it at each file's own aspect made it a different
   handset on every slide — the captures across the studies run from
   0.50 to 0.57 in aspect, so the same carousel changed the phone's
   height by about 12% as it advanced, and no two studies agreed on it
   either. Pinning the screen to 9/16 makes it one device everywhere,
   which is also the ratio `PhoneRow` in CaseStudyProof already uses.

   The capture is fitted to the frame rather than the frame to the
   capture: object-cover from the top, so a taller shot loses its
   bottom (the part nobody is looking at) and a wider one loses a
   sliver off each side. Nothing is letterboxed and nothing is
   squashed. */
function Phone({ capture, eager }: { capture: Capture; eager: boolean }) {
  return (
    <div className="relative rounded-[0.9rem] border border-white/18 bg-[#0d1117] p-1 shadow-[0_30px_60px_-20px_rgba(0,0,0,0.95)] sm:rounded-[1.2rem] sm:p-1.5">
      <div className="relative aspect-[9/16] w-full overflow-hidden rounded-[0.6rem] sm:rounded-[0.9rem]">
        <Image
          src={capture.src}
          alt={capture.alt}
          fill
          loading={eager ? "eager" : "lazy"}
          sizes="(max-width: 639px) 26vw, 170px"
          className="object-cover object-top"
        />
      </div>
      <span
        aria-hidden
        className="absolute left-1/2 top-[0.35rem] h-0.5 w-6 -translate-x-1/2 rounded-full bg-white/20 sm:top-[0.5rem] sm:h-1 sm:w-8"
      />
    </div>
  );
}
