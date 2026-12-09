"use client";

import Link from "next/link";
import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { gsap, SplitText, prefersReducedMotion } from "@/lib/gsap";
import { whenFonts } from "@/components/blog/reveal";
import { track } from "@/lib/track";
import CoverImage from "./CoverImage";
import type { NextData } from "./shown";
import { INTRO_QUERY, followLabel, later } from "./motion";
import f from "./file.module.css";

/* ————————————————————————————————————————————————————————————————
   A study — the next one. A navy sheet over the close: the next
   client's name rises out of its baseline letter by letter with the
   scroll, and its photograph grows up from the foot of the page to
   full bleed while settling from 1.25×, so the next study is already
   arriving as this one ends. The footer then rises over the photograph.
   The whole block is the link; a label follows the pointer over it.
   ———————————————————————————————————————————————————————————————— */

export default function NextCase({ next }: { next: NextData }) {
  const ref = useRef<HTMLElement>(null);
  const href = `/case-studies/${next.slug}/`;

  useGSAP(
    (_, contextSafe) => {
      const root = ref.current;
      if (!root || !contextSafe || prefersReducedMotion()) return;
      const q = gsap.utils.selector(root);
      const frame = q<HTMLElement>("[data-next-frame]")[0];

      if (frame) later(
        5,
        contextSafe(() => {
          const st = { trigger: frame, start: "top bottom", end: "bottom bottom", scrub: true };
          gsap.fromTo(frame, { scale: 0.8 }, { scale: 1, ease: "none", scrollTrigger: st });
          gsap.fromTo(q("[data-next-photo]"), { scale: 1.25 }, { scale: 1.02, ease: "none", scrollTrigger: st });
        }),
      );

      const mm = gsap.matchMedia();
      // The intro's own contextSafe, not the outer one: when the fonts are
      // already in, whenFonts calls back synchronously — inside this
      // matchMedia context — and the outer wrapper would nest each context
      // in the other (GSAP then recurses forever on revert).
      mm.add(INTRO_QUERY, (_ctx, safe) => {
        const name = q<HTMLElement>("[data-next-name]")[0];
        if (!name || name.getBoundingClientRect().top < window.innerHeight) return;
        let split: SplitText | undefined;
        let dead = false;
        gsap.set(name, { autoAlpha: 0 });
        whenFonts(
          safe!(() => {
            if (dead) return;
            split = new SplitText(name, { type: "chars,lines", mask: "lines", linesClass: "next-line" });
            gsap.set(name, { autoAlpha: 1 });
            gsap.fromTo(
              split.chars,
              { yPercent: 108 },
              {
                yPercent: 0,
                ease: "none",
                stagger: 0.05,
                scrollTrigger: { trigger: name, start: "top 96%", end: "top 55%", scrub: true },
              },
            );
          }) as () => void,
        );
        const off = followLabel(root, q<HTMLElement>("[data-pill]")[0], "[data-next-link]");
        return () => {
          dead = true;
          split?.revert();
          off();
        };
      });

      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <section ref={ref} className={f.next} aria-labelledby="next-title">
      <div className="wrap">
        <div className={f.nextTop}>
          <p className={f.nextKicker}>Next case study</p>
          <Link href="/case-studies/" className={f.nextAll}>
            <ArrowLeft size={15} aria-hidden />
            All case studies
          </Link>
        </div>
      </div>
      <Link
        href={href}
        className={f.nextLink}
        data-next-link
        data-label="Open the case study"
        onClick={() => track("case_open", { case_slug: next.slug, from: "next_case" })}
      >
        <div className="wrap">
          <h2 id="next-title" className={f.nextName} data-next-name>
            {next.client}
          </h2>
          <p className={f.nextHeadline}>{next.headline}</p>
        </div>
        {next.cover && <div className={f.nextFrame} data-next-frame>
          <div className={f.nextPhoto} data-next-photo>
            <CoverImage cover={next.cover} alt="" sizes="100vw" />
          </div>
        </div>}
      </Link>
      <div className={f.pill} data-pill aria-hidden>
        <span data-pill-text>Open the case study</span>
        <ArrowUpRight size={14} strokeWidth={2.2} />
      </div>
    </section>
  );
}
