"use client";

import { useId, useRef } from "react";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight } from "lucide-react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { revealOnScroll, revealTitle } from "@/components/blog/reveal";
import type { SpecList } from "./types";
import type { SpecsData } from "./shown";
import { FINE_POINTER, later } from "./motion";
import f from "./file.module.css";

/* ————————————————————————————————————————————————————————————————
   A study — the spec sheet: the project at a glance, as a board of
   tiles in the client's world.

     the client      — the name set large, its sector in the world's
                       ink, the study's own facts, the live site
     what we did     — the services delivered, the one tile filled in
                       the world's ink, so it is what the eye lands on
     what they offer — one tile per list the brief enumerates
                       (divisions, fleet, sectors, a booklet's pages),
                       its size in a large outlined numeral. Short
                       names run on as large type between slashes;
                       longer lines stay as rows.

   Every word is the brief's own; this file only lays it out. Tiles
   rise in as the board arrives; on a fine pointer a soft light follows
   the cursor across the tile under it.
   ———————————————————————————————————————————————————————————————— */

const pad = (n: number) => String(n).padStart(2, "0");
/** A fact that is a count ("100+", "999+") is set as a figure. */
const FIGURE = /^[\d.,]+\+?$/;

/** Short names read best as one run of large type; sentences as rows. */
function shapeOf(l: SpecList): { layout: "flow" | "rows"; size: "xl" | "l" | "m" } {
  const n = l.items.length;
  const avg = l.items.reduce((a, i) => a + i.name.length, 0) / Math.max(n, 1);
  const flow = l.items.every((i) => !i.copy) && avg <= 22;
  const size = n <= 4 && avg <= 14 ? "xl" : n <= 8 ? "l" : "m";
  return { layout: flow ? "flow" : "rows", size };
}

/** Lists of one shape share a row (desktop columns of 12); a list alone
 *  in its shape takes the whole row. */
function plan(lists: readonly SpecList[]) {
  const shapes = lists.map(shapeOf);
  const n = { flow: 0, rows: 0 };
  for (const s of shapes) n[s.layout] += 1;
  const per = (k: number) => (k === 1 ? 12 : k % 2 === 0 ? 6 : 4);
  return shapes.map((s) => ({ ...s, span: per(n[s.layout]) }));
}

export default function Specs({ data }: { data: SpecsData }) {
  const ref = useRef<HTMLElement>(null);
  const { facts, live, tags, lists } = data;
  const shapes = plan(lists);
  // The display face is variable: a text-stroke would trace the overlapping
  // contours inside its glyphs. The outline is drawn from the filled shape.
  const outline = `spec-outline-${useId().replace(/:/g, "")}`;

  useGSAP(
    (_, contextSafe) => {
      const root = ref.current;
      if (!root || !contextSafe) return;
      const q = gsap.utils.selector(root);

      // A soft light under the pointer, on whichever tile it is over.
      let off = () => {};
      if (window.matchMedia(FINE_POINTER).matches) {
        const board = q<HTMLElement>("[data-board]")[0];
        const move = (e: PointerEvent) => {
          const tile = (e.target as Element | null)?.closest?.<HTMLElement>("[data-tile]");
          if (!tile) return;
          const r = tile.getBoundingClientRect();
          tile.style.setProperty("--mx", `${e.clientX - r.left}px`);
          tile.style.setProperty("--my", `${e.clientY - r.top}px`);
        };
        board?.addEventListener("pointermove", move);
        off = () => board?.removeEventListener("pointermove", move);
      }

      if (!prefersReducedMotion()) {
        later(
          1,
          contextSafe(() => {
            revealTitle(q<HTMLElement>("[data-spec-title]")[0], contextSafe);
            revealOnScroll(q("[data-tile]"), { y: 28 }, contextSafe, { duration: 0.8 });
            revealOnScroll(q("[data-delivered] li"), { y: 18 }, contextSafe, { duration: 0.7, start: "top 92%" });
          }),
        );
      }
      return off;
    },
    { scope: ref },
  );

  return (
    <section ref={ref} className={f.specs} aria-labelledby="specs-title">
      <div className="wrap">
        <div className={f.specHead}>
          <h2 id="specs-title" className={f.specTitle} data-spec-title>
            The spec <span className={f.tail}>sheet.</span>
          </h2>
          <p className={f.specFile} aria-label={`Case file ${data.file} of ${data.of}`}>
            <span>Case file</span>
            <b>{data.file}</b>
            <span>/ {data.of}</span>
          </p>
        </div>

        <svg className={f.defs} width="0" height="0" aria-hidden focusable="false">
          <filter id={outline} x="-5%" y="-5%" width="110%" height="110%" colorInterpolationFilters="sRGB">
            <feMorphology in="SourceGraphic" operator="dilate" radius="1" result="grown" />
            <feComposite in="grown" in2="SourceGraphic" operator="out" />
          </filter>
        </svg>

        <div className={f.board} data-board>
          {/* The client */}
          <div className={`${f.tile} ${f.tileClient}`} data-tile>
            <p className={f.eyebrow}>The client</p>
            <h3 className={f.clientName}>{data.client}</h3>
            <p className={f.clientSector}>{data.sector}</p>
            {facts.length > 0 && (
              <dl
                className={f.clientFacts}
                data-many={facts.length > 3 || undefined}
                data-odd={facts.length % 2 === 1 || undefined}
              >
                {facts.map((x) => (
                  <div key={x.label}>
                    <dt>{x.label}</dt>
                    <dd data-figure={(x.label !== "Year" && FIGURE.test(x.value)) || undefined}>{x.value}</dd>
                  </div>
                ))}
              </dl>
            )}
            {live?.href && (
              <a className={f.clientLive} href={live.href} target="_blank" rel="noopener noreferrer">
                <span className={f.liveDot} aria-hidden />
                <span className={f.clientLiveLabel}>{live.label}</span>
                <b>{live.value}</b>
                <span className={f.clientArrow} aria-hidden>
                  <ArrowUpRight size={18} />
                </span>
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            )}
          </div>

          {/* What we delivered */}
          <div className={`${f.tile} ${f.tileDelivered}`} data-tile data-delivered>
            <div className={f.deliveredHead}>
              <p className={f.eyebrow}>What we delivered</p>
              <span className={f.deliveredCount} aria-hidden>
                {pad(tags.length)}
              </span>
            </div>
            <ul className={f.deliveredList}>
              {tags.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>

          {/* What they offer, and the scope of what we covered */}
          {lists.map((l, i) => {
            const { layout, size, span } = shapes[i];
            return (
              <div
                key={l.title}
                className={`${f.tile} ${f.tileList}`}
                data-tile
                data-layout={layout}
                data-size={size}
                data-span={span}
              >
                <div className={f.listHead}>
                  <p className={f.eyebrow}>{l.kind === "sell" ? "What they offer" : "What we covered"}</p>
                  <h3 className={f.listTitle}>
                    {l.title}
                    <span className="sr-only"> ({l.items.length})</span>
                  </h3>
                  <span className={f.listCount} style={{ filter: `url(#${outline})` }} aria-hidden>
                    {pad(l.items.length)}
                  </span>
                </div>
                <ul className={f.listItems}>
                  {l.items.map((it) => (
                    <li key={it.name}>
                      <span className={f.itemName}>{it.name}</span>
                      {it.copy && <span className={f.itemCopy}>{it.copy}</span>}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
