"use client";

import Image from "next/image";
import type { CaseStudy } from "./types";

/* ————————————————————————————————————————————————————————————————
   §2 — the client plate: "what they haul".

   This column sits beside three blocks of copy whose height is not
   knowable in advance, and it may not reuse the hero photograph. A
   fixed card loses on both counts — it ends short, and a static
   business card of logo-plus-tags is nothing to look at.

   So the middle of the plate is a reel: two columns of the client's
   own service portfolio, counter-running behind a fade at each end.
   A marquee has no intrinsic height, so `flex-1` lets it absorb
   whatever the copy sets — the column matches by construction rather
   than by a tuned ratio. It also puts real content on screen that the
   page never visualises anywhere else: what the client actually
   sells, lifted from the enumeration their own brief makes in §2.

   Motion is CSS-only, pauses on hover, and stops dead under reduced
   motion, where the reel simply becomes a static list.
   ———————————————————————————————————————————————————————————————— */

export default function ClientPlate({ study }: { study: CaseStudy }) {
  const live = study.meta.find((m) => m.href);
  const services = study.clientServices ?? [];

  /* Split across two columns so they can run against each other. The
     longer half leads, so an odd count never leaves a short column. */
  const half = Math.ceil(services.length / 2);
  const columns = [services.slice(0, half), services.slice(half)];

  return (
    <aside data-cs-fade className="lg:h-full">
      <div className="relative flex h-full flex-col overflow-hidden rounded-2xl border border-white/[0.1] bg-[#080b10]">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 -top-24 h-56 w-56 rounded-full bg-[#4D9FFF]/[0.18] blur-[90px]"
        />

        {/* ——— identity ——— */}
        <header className="relative px-7 pb-6 pt-7 md:px-8 md:pt-8">
          {study.logo && (
            <span
              className={`inline-grid h-14 place-items-center rounded-xl px-5 ${
                study.logoDark ? "bg-white/90" : "bg-white/[0.06]"
              }`}
            >
              <Image
                src={study.logo}
                alt=""
                width={150}
                height={48}
                className={`h-auto max-h-8 w-auto object-contain ${
                  study.logoDark ? "" : "opacity-85"
                }`}
              />
            </span>
          )}
          <p className="mt-7 font-mono text-[10px] uppercase tracking-[0.22em] text-white/40">
            {study.sector}
          </p>
          <h3 className="mt-2.5 font-display text-2xl font-semibold tracking-[-0.03em] text-white">
            {study.client}
          </h3>
        </header>

        {/* ——— the reel ——— */}
        {services.length > 0 && (
          <>
            <p className="relative border-t border-white/[0.08] px-7 py-4 font-mono text-[9px] uppercase tracking-[0.24em] text-white/35 md:px-8">
              What they move
            </p>
            <div className="marquee-reel relative min-h-[15rem] flex-1 overflow-hidden border-y border-white/[0.08]">
              <div className="grid h-full grid-cols-2 gap-2.5 p-2.5">
                {columns.map((col, ci) => (
                  <div key={ci} className="relative overflow-hidden">
                    <ul
                      className={`marquee-col ${ci === 1 ? "marquee-col-reverse" : ""}`}
                      /* Slightly different speeds so the two columns
                         never lock into a repeating pattern. */
                      style={{
                        ["--marquee-duration" as string]:
                          ci === 0 ? "34s" : "41s",
                      }}
                    >
                      {/* The list twice over: the second pass is what the
                          loop scrolls into, so it is hidden from AT. */}
                      {[...col, ...col].map((s, i) => (
                        <li
                          key={`${s}-${i}`}
                          aria-hidden={i >= col.length}
                          className="mb-2.5 rounded-xl border border-white/[0.09] bg-[#070707] px-3.5 py-3 text-[12px] leading-snug text-white/60"
                        >
                          {s}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              {/* Fades at both ends so chips enter and leave rather than
                  being clipped against a hard edge. */}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-[#080b10] to-transparent"
              />
              <div
                aria-hidden
                className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#080b10] to-transparent"
              />
            </div>
          </>
        )}

        {/* ——— live site ——— */}
        {live && (
          <footer className="relative px-7 py-6 md:px-8">
            <a
              href={live.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-2.5 text-sm font-medium text-[#4D9FFF] transition-colors duration-300 hover:text-[#CEDB58]"
            >
              {live.value}
              <span
                aria-hidden
                className="transition-transform duration-300 group-hover:translate-x-0.5"
              >
                ↗
              </span>
            </a>
          </footer>
        )}
      </div>
    </aside>
  );
}
