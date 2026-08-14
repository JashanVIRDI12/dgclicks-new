"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import type { GalleryShot } from "../types";

/* ————————————————————————————————————————————————————————————————
   §07 — the printed lookbook.

   Six pages of one 8.5 × 11 catalogue. A grid would file them as six
   unrelated pictures; they are a document, and a document is read in
   order, so they run as one strip you move through left to right with
   the cover leading.

   Scrolling is the native mechanism — a snap-scrolling list, so touch
   and trackpad work without a line of JavaScript and the arrows are
   an affordance on top rather than the only way in. The arrows step by
   the measured width of one page plus the gap, so a step always lands
   a page flush against the left edge whatever the breakpoint.
   ———————————————————————————————————————————————————————————————— */

const GAP_PX = 16; // matches gap-4 on the strip

export default function Lookbook({ pages }: { pages: readonly GalleryShot[] }) {
  const railRef = useRef<HTMLOListElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  /* The arrows disable themselves at each end rather than wrapping —
     a catalogue has a first and a last page and should feel like it. */
  const measure = useCallback(() => {
    const rail = railRef.current;
    if (!rail) return;
    const max = rail.scrollWidth - rail.clientWidth;
    setAtStart(rail.scrollLeft <= 2);
    setAtEnd(rail.scrollLeft >= max - 2);
  }, []);

  useEffect(() => {
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [measure]);

  const step = (dir: 1 | -1) => {
    const rail = railRef.current;
    const page = rail?.firstElementChild as HTMLElement | undefined;
    if (!rail || !page) return;
    rail.scrollBy({ left: dir * (page.offsetWidth + GAP_PX), behavior: "smooth" });
  };

  return (
    <div className="mt-7">
      <ol
        ref={railRef}
        onScroll={measure}
        tabIndex={0}
        aria-label="Lookbook pages"
        /* The native scrollbar is hidden, not the scrolling: touch,
           trackpad and keyboard all still work, and the arrows below
           are the visible affordance. A permanent grey bar under a run
           of gold-on-black pages was the loudest thing in the section. */
        className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {pages.map((p, i) => (
          <li
            key={p.src}
            data-cs-item
            className="w-[64vw] shrink-0 snap-start sm:w-[38vw] lg:w-[17.5rem]"
          >
            <figure className="group relative">
              {/* The gold rule down the binding edge: the one thing
                  that says "these are pages, not pictures". */}
              <span
                aria-hidden
                className="absolute inset-y-3 left-0 w-px bg-gradient-to-b from-transparent via-[#D6A94F]/60 to-transparent"
              />
              <div className="overflow-hidden rounded-lg border border-white/[0.1] bg-[#080b10] transition-colors duration-500 group-hover:border-[#D6A94F]/40">
                <Image
                  src={p.src}
                  alt={p.alt}
                  width={p.width}
                  height={p.height}
                  sizes="(max-width: 639px) 64vw, (max-width: 1023px) 38vw, 18rem"
                  className="h-auto w-full"
                />
              </div>
              <figcaption className="mt-3 flex items-baseline gap-3">
                <span className="font-mono text-[10px] tabular-nums tracking-[0.2em] text-[#D6A94F]/70">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="text-[13px] leading-snug text-white/55">
                  {p.caption}
                </span>
              </figcaption>
            </figure>
          </li>
        ))}
      </ol>

      <div className="mt-2 flex items-center justify-between gap-6">
        <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-white/30">
          {pages.length} pages · 8.5 × 11 · the company catalogue
        </p>
        <div className="flex items-center gap-3">
          <RailButton
            label="Previous page"
            disabled={atStart}
            onClick={() => step(-1)}
          >
            ←
          </RailButton>
          <RailButton label="Next page" disabled={atEnd} onClick={() => step(1)}>
            →
          </RailButton>
        </div>
      </div>
    </div>
  );
}

function RailButton({
  children,
  label,
  disabled,
  onClick,
}: {
  children: string;
  label: string;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="grid h-9 w-9 place-items-center rounded-full border border-white/15 text-white/60 transition-all duration-300 hover:border-transparent hover:bg-[#D6A94F] hover:text-[#070707] disabled:pointer-events-none disabled:opacity-30"
    >
      <span aria-hidden>{children}</span>
    </button>
  );
}
