"use client";

import Image from "next/image";
import { useRef, type CSSProperties } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";
import { revealOnScroll, revealTitle } from "@/components/blog/reveal";
import type { Capture, GalleryShot } from "./types";
import { lighter } from "./presentation";
import type { GalleryData } from "./shown";
import { STAGE_QUERY, later } from "./motion";
import f from "./file.module.css";

/* ————————————————————————————————————————————————————————————————
   A study — the work itself, on one pinned navy rail.

   The gallery runs sideways as the page scrolls: each page of the site
   as a desktop browser with its phone version standing at the lower
   right, then the printed and social pieces on plates at their own
   proportions, and the "also produced" index last. Each piece settles
   from 1.12× as it comes in from the right and drifts a little against
   the travel, so the rail reads as depth rather than a strip. A hairline
   and a readout track it.

   Phones, tablets, short screens and reduced motion get the same rail
   to swipe. Every image is the brief's own capture at its true size.
   ———————————————————————————————————————————————————————————————— */

type Panel =
  | { kind: "combo"; key: string; group: string; caption: string; desktop: Capture; phone: Capture }
  | { kind: "plate"; key: string; group: string; shot: GalleryShot }
  | { kind: "list"; key: string; group: string; items: readonly string[] };

function panelsOf(gallery: GalleryData["gallery"]): Panel[] {
  const out: Panel[] = [];
  for (const g of gallery) {
    g.combos?.forEach((c) => out.push({ kind: "combo", key: c.desktop.src, group: g.group, caption: c.caption, desktop: c.desktop, phone: c.phone }));
    g.shots?.forEach((shot) => out.push({ kind: "plate", key: shot.src, group: g.group, shot }));
    if (g.items?.length) out.push({ kind: "list", key: `list-${g.group}`, group: g.group, items: g.items });
  }
  return out;
}

/** Wide creative (a 4:1 banner) is set lower, so it doesn't run for a screen. */
const plateHeight = (s: GalleryShot) => (s.width / s.height > 2.2 ? "calc(var(--panel) * 0.42)" : "var(--panel)");

export default function GalleryRail({ data, labelledBy }: { data: GalleryData; labelledBy?: string }) {
  const ref = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const readRef = useRef<HTMLSpanElement>(null);
  const panels = panelsOf(data.gallery);
  const pieces = panels.filter((p) => p.kind !== "list").length;
  const { domain } = data;

  useGSAP(
    (_, contextSafe) => {
      const root = ref.current;
      const track = trackRef.current;
      if (!root || !track || !contextSafe) return;
      const q = gsap.utils.selector(root);

      // Fetch the rail's pictures before it arrives, not as they slide in.
      later(
        3,
        contextSafe(() =>
          ScrollTrigger.create({
            trigger: root,
            start: "top bottom+=1400",
            once: true,
            onEnter: () => root.querySelectorAll("img").forEach((img) => (img.loading = "eager")),
          }),
        ),
      );
      if (prefersReducedMotion()) return;

      const mm = gsap.matchMedia();
      later(
        3,
        contextSafe(() => {
          if (!labelledBy) revealTitle(q<HTMLElement>("[data-gallery-title]")[0], contextSafe);
          mm.add(`not all and ${STAGE_QUERY.replace(" and (prefers-reduced-motion: no-preference)", "")}`, () => {
            revealOnScroll(q("[data-panel]"), { x: 40 }, contextSafe, { duration: 0.8 });
          });
        }),
      );

      mm.add(STAGE_QUERY, () => {
        const stage = q<HTMLElement>("[data-gallery-stage]")[0];
        const fill = q<HTMLElement>("[data-gallery-fill]")[0];
        const items = q<HTMLElement>("[data-panel]");
        const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);
        const travel = gsap.to(track, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: stage,
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: true,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              gsap.set(fill, { scaleX: self.progress });
              if (readRef.current) {
                const n = Math.min(items.length, Math.max(1, Math.round(self.progress * (items.length - 1)) + 1));
                readRef.current.textContent = `${String(n).padStart(2, "0")} / ${String(items.length).padStart(2, "0")}`;
              }
            },
          },
        });
        items.forEach((panel) => {
          const inner = panel.querySelector<HTMLElement>("[data-inner]");
          if (!inner) return;
          gsap.fromTo(
            inner,
            { scale: 1.12 },
            {
              scale: 1,
              ease: "power2.out",
              scrollTrigger: { trigger: panel, containerAnimation: travel, start: "left right", end: "left 55%", scrub: true },
            },
          );
          gsap.fromTo(
            inner,
            { xPercent: 4 },
            {
              xPercent: -4,
              ease: "none",
              scrollTrigger: { trigger: panel, containerAnimation: travel, start: "left right", end: "right left", scrub: true },
            },
          );
        });
      });

      return () => mm.revert();
    },
    { scope: ref },
  );

  if (!panels.length) return null;

  return (
    <section ref={ref} className={f.gallery} aria-labelledby={labelledBy ?? "gallery-title"}>
      <div className={f.galleryStage} data-gallery-stage>
        {!labelledBy && <div className="wrap">
          <div className={f.galleryHead}>
            <h2 id="gallery-title" className={f.galleryTitle} data-gallery-title>
              What we <span className={f.tail}>made.</span>
            </h2>
            <p className={f.galleryCount}>
              {pieces} pieces from the {data.client} work
            </p>
          </div>
        </div>}

        <div ref={trackRef} className={f.track}>
          {panels.map((p) => {
            if (p.kind === "list") {
              return (
                <div key={p.key} className={`${f.panel} ${f.produced}`} data-panel>
                  <h3>{p.group}</h3>
                  <ul>
                    {p.items.map((x) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ul>
                </div>
              );
            }
            if (p.kind === "combo") {
              return (
                <figure key={p.key} className={f.panel} data-panel>
                  <div className={f.panelMedia} style={{ "--ph": "var(--panel)" } as CSSProperties}>
                    <div className={f.inner} data-inner>
                      <div className={f.combo}>
                        <div className={f.browser}>
                          <div className={f.browserBar} aria-hidden>
                            <i />
                            <i />
                            <i />
                            {!labelledBy && domain && <span>{domain}</span>}
                          </div>
                          <div className={f.browserShot}>
                            <Image
                              src={p.desktop.src}
                              alt={p.desktop.alt}
                              width={p.desktop.width}
                              height={p.desktop.height}
                              sizes="(min-width: 1024px) 60vw, 80vw"
                            />
                          </div>
                        </div>
                        <div className={f.phone}>
                          <Image
                            src={p.phone.src}
                            alt={p.phone.alt}
                            width={p.phone.width}
                            height={p.phone.height}
                            sizes="(min-width: 1024px) 14vw, 24vw"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                  {!labelledBy && <figcaption className={f.caption}>
                    <b>{p.group}</b>
                    {p.caption}
                  </figcaption>}
                </figure>
              );
            }
            const src = lighter(p.shot.src);
            const scaled = src !== p.shot.src ? 1100 / p.shot.width : 1;
            return (
              <figure key={p.key} className={f.panel} data-panel>
                <div className={f.panelMedia} style={{ "--ph": plateHeight(p.shot) } as CSSProperties}>
                  <div className={f.inner} data-inner>
                    <div className={f.plate}>
                      <Image
                        src={src}
                        alt={p.shot.alt}
                        width={Math.round(p.shot.width * scaled)}
                        height={Math.round(p.shot.height * scaled)}
                        sizes="(min-width: 1024px) 34vw, 60vw"
                      />
                    </div>
                  </div>
                </div>
                {!labelledBy && <figcaption className={f.caption}>
                  <b>{p.group}</b>
                  {p.shot.caption}
                </figcaption>}
              </figure>
            );
          })}
        </div>

        <div className={f.galleryBar} aria-hidden>
          {!labelledBy && <span ref={readRef}>
            01 / {String(panels.length).padStart(2, "0")}
          </span>}
          <span className={f.galleryTrack}>
            <span className={f.galleryFill} data-gallery-fill />
          </span>
        </div>
      </div>
    </section>
  );
}
