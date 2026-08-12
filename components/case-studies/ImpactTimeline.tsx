"use client";

import Image from "next/image";
import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import type { Impact } from "./types";
import { CapIcon } from "./capability-icons";

/* ————————————————————————————————————————————————————————————————
   §7 — business impact as a timeline.

   The same instrument the website-development page uses for its
   process: one spine that draws itself on scrub, horizontal across the
   wide layout and vertical when it stacks, with a node per entry. Here
   the node carries the outcome's concept icon rather than a plain dot.

   A photograph sits behind the right of the run. It is held at very
   low opacity and covered by a left-to-right wash so the copy keeps
   its contrast — the image is texture, not a picture to look at. It is
   desktop-only: at mobile widths the copy runs the full column and
   there is nowhere for a backdrop to sit without fighting it.
   ———————————————————————————————————————————————————————————————— */

export default function ImpactTimeline({
  impact,
  backdrop,
}: {
  impact: readonly Impact[];
  backdrop?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion() || !ref.current) return;
      // The spine draws itself as the timeline scrolls past.
      gsap.fromTo(
        "[data-impact-spine]",
        { scaleX: 0, scaleY: 0 },
        {
          scaleX: 1,
          scaleY: 1,
          ease: "none",
          transformOrigin: "left top",
          scrollTrigger: {
            trigger: ref.current,
            start: "top 70%",
            end: "bottom 75%",
            scrub: 0.6,
          },
        },
      );
    },
    { scope: ref },
  );

  /* Six entries divide cleanly into three or six columns; anything else
     falls back to a count that will not leave a ragged last row. */
  const cols =
    impact.length % 6 === 0
      ? "lg:grid-cols-6"
      : impact.length % 4 === 0
        ? "lg:grid-cols-4"
        : "lg:grid-cols-3";

  return (
    <div ref={ref} className="relative mt-14">
      {backdrop && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 right-0 z-0 hidden w-[62%] overflow-hidden rounded-2xl lg:block"
        >
          <Image
            src={backdrop}
            alt=""
            fill
            sizes="62vw"
            className="object-cover opacity-[0.13]"
          />
          {/* Wash from the copy side, so text never sits on open photo. */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#070707] via-[#070707]/70 to-[#070707]/40" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#070707] via-transparent to-[#070707]/60" />
        </div>
      )}

      {/* horizontal spine on desktop, vertical on mobile — anchored to
          the node centre (half of the 2.25rem node) either way */}
      <span
        data-impact-spine
        aria-hidden
        className="absolute left-0 top-[1.125rem] z-10 hidden h-px w-full bg-gradient-to-r from-[#CEDB58] via-[#CEDB58]/40 to-transparent lg:block"
      />
      <span
        data-impact-spine
        aria-hidden
        className="absolute left-[1.125rem] top-0 z-10 h-full w-px bg-gradient-to-b from-[#CEDB58] via-[#CEDB58]/40 to-transparent lg:hidden"
      />

      <ol className={`relative z-10 grid gap-10 lg:gap-5 ${cols}`}>
        {impact.map((r, i) => (
          <li
            key={r.title}
            data-cs-item
            className="relative pl-14 lg:pl-0 lg:pt-14"
          >
            <span
              aria-hidden
              className="absolute left-0 top-0 grid h-9 w-9 place-items-center rounded-full border border-[#CEDB58]/45 bg-[#070707] text-[#CEDB58]"
            >
              {r.icon ? (
                <CapIcon name={r.icon} className="h-[1.05rem] w-[1.05rem]" />
              ) : (
                <span className="h-2 w-2 rounded-full bg-[#CEDB58]" />
              )}
            </span>
            <p className="font-mono text-[10px] tabular-nums tracking-[0.24em] text-white/35">
              {String(i + 1).padStart(2, "0")}
            </p>
            <h4 className="mt-2 font-display text-base font-semibold leading-snug tracking-[-0.02em] text-white lg:text-lg">
              {r.title}
            </h4>
            <p className="mt-2.5 text-sm leading-relaxed text-white/55">
              {r.copy}
            </p>
          </li>
        ))}
      </ol>
    </div>
  );
}
