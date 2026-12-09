"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight, MoveVertical } from "lucide-react";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";
import { revealOnScroll, revealTitle } from "@/components/blog/reveal";
import type { BuildData } from "./shown";
import { STAGE_QUERY, later } from "./motion";
import f from "./file.module.css";

/* ————————————————————————————————————————————————————————————————
   A study — the build, end to end. The live home page in one long
   capture, inside a browser, beside what the brief says we built.

   Wide screens: the stage pins and the page scrolls the site — top to
   footer — inside the browser, a thumb tracking it down the side, while
   the features light one by one beside it, in step. Everywhere else the
   browser is a window to scroll with a thumb or finger, the features
   listed beneath. A study with no capture shows its features alone.
   ———————————————————————————————————————————————————————————————— */

const pad = (n: number) => String(n).padStart(2, "0");

export default function Build({ data }: { data: BuildData }) {
  const ref = useRef<HTMLElement>(null);
  const [lit, setLit] = useState(0);
  const { full, features, domain, href } = data;
  const n = features.length;

  useGSAP(
    (_, contextSafe) => {
      const root = ref.current;
      if (!root || !contextSafe) return;
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();

      later(
        5,
        contextSafe(() => {
          if (prefersReducedMotion()) return;
          revealTitle(q<HTMLElement>("[data-build-title]")[0], contextSafe);
          mm.add(`not all and ${STAGE_QUERY.replace(" and (prefers-reduced-motion: no-preference)", "")}`, () => {
            revealOnScroll(q("[data-feature]"), { y: 18 }, contextSafe, { duration: 0.65 });
          });
          if (!full) revealOnScroll(q("[data-feature]"), { y: 18 }, contextSafe, { duration: 0.65 });
        }),
      );

      if (!full) return () => mm.revert();

      mm.add(STAGE_QUERY, () => {
        const stage = q<HTMLElement>("[data-build-stage]")[0];
        const view = q<HTMLElement>("[data-build-view]")[0];
        const page = q<HTMLElement>("[data-build-page]")[0];
        const thumb = q<HTMLElement>("[data-build-thumb]")[0];
        if (!stage || !view || !page) return;
        const travel = () => Math.max(0, page.offsetHeight - view.clientHeight);
        const tween = gsap.to(page, {
          y: () => -travel(),
          ease: "none",
          scrollTrigger: {
            trigger: stage,
            start: "top top",
            end: () => `+=${Math.min(4200, Math.max(1600, travel() * 0.9))}`,
            pin: true,
            scrub: 0.5,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              if (thumb) gsap.set(thumb, { yPercent: self.progress * (100 / 0.18 - 100) });
              if (n) {
                const i = Math.min(n - 1, Math.floor(self.progress * n * 0.999));
                setLit((v) => (v === i ? v : i));
              }
            },
          },
        });
        return () => {
          tween.scrollTrigger?.kill();
          tween.kill();
        };
      });

      return () => mm.revert();
    },
    { scope: ref },
  );

  if (!full && !n) return null;

  return (
    <section ref={ref} className={f.build} aria-labelledby="build-title" data-has-full={Boolean(full)}>
      <div className={f.buildStage} data-build-stage>
        <div className="wrap">
          <div className={f.buildGrid}>
            <div className={f.buildCopy}>
              <p className={f.kickerInk}>
                <span aria-hidden />
                The build
              </p>
              <h2 id="build-title" className={f.buildTitle} data-build-title>
                {full ? (
                  <>
                    The whole site, <span className={f.tailInk}>top to bottom.</span>
                  </>
                ) : (
                  <>
                    What we <span className={f.tailInk}>built.</span>
                  </>
                )}
              </h2>
              {data.lead && <p className={f.buildLead}>{data.lead}</p>}

              {n > 0 && (
                <ol className={f.buildList}>
                  {features.map((x, i) => (
                    <li key={x.title} className={f.buildItem} data-feature data-lit={full ? i === lit : undefined}>
                      <span className={f.buildNum} aria-hidden>
                        {pad(i + 1)}
                      </span>
                      <div>
                        <h3>{x.title}</h3>
                        <p>{x.copy}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              )}

              {full && href && (
                <a className={f.buildLink} href={href} target="_blank" rel="noopener noreferrer">
                  {data.preview ? "Visit project preview" : `Visit ${domain}`}
                  <ArrowUpRight size={16} aria-hidden />
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              )}
            </div>

            {full && (
              <div className={f.buildDevice}>
                <div className={f.buildBrowser}>
                  <div className={f.buildBar} aria-hidden>
                    <i />
                    <i />
                    <i />
                    {domain && <span>{domain}</span>}
                  </div>
                  <div className={f.buildView} data-build-view tabIndex={0} aria-label={`The ${data.client} home page, scrollable`}>
                    <div className={f.buildPage} data-build-page>
                      <Image src={full.src} alt={full.alt} width={full.width} height={full.height} sizes="(min-width: 1024px) 40vw, 92vw" />
                    </div>
                  </div>
                  <span className={f.buildScroll} aria-hidden>
                    <span className={f.buildThumb} data-build-thumb />
                  </span>
                </div>
                <p className={f.buildHint} aria-hidden>
                  <MoveVertical size={14} />
                  Scroll inside the window
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
