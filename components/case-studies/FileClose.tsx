"use client";

import Link from "next/link";
import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight } from "lucide-react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { revealOnScroll, revealTitle } from "@/components/blog/reveal";
import { track } from "@/lib/track";
import type { CloseData } from "./shown";
import { later } from "./motion";
import f from "./file.module.css";

/* ————————————————————————————————————————————————————————————————
   A study — the close, on azure: the study's own closing statement,
   then the two ways on — start something like it (the work order
   arrives pre-filled with this study) or see the live site.

   The client's words appear here only when the brief supplies an
   approved quote (`testimonial`); none is ever written for them.
   ———————————————————————————————————————————————————————————————— */

export default function FileClose({ data }: { data: CloseData }) {
  const ref = useRef<HTMLElement>(null);
  const { live, testimonial: quote } = data;

  useGSAP(
    (_, contextSafe) => {
      if (!ref.current || !contextSafe || prefersReducedMotion()) return;
      const q = gsap.utils.selector(ref);
      later(
        4,
        contextSafe(() => {
          revealTitle(q<HTMLElement>("[data-close-title]")[0], contextSafe, "top 86%");
          revealOnScroll(q("[data-close-rise]"), { y: 20 }, contextSafe, { duration: 0.7 });
        }),
      );
    },
    { scope: ref },
  );

  return (
    <section ref={ref} className={f.close} aria-labelledby="close-title">
      <div className="wrap">
        <h2 id="close-title" className={f.closeTitle} data-close-title>
          {data.closing.title}
        </h2>

        {quote && (
          <figure className={f.quote} data-close-rise>
            <blockquote>
              <p>“{quote.quote}”</p>
            </blockquote>
            <figcaption>
              <b>{quote.name}</b>, {quote.company ?? data.client}
            </figcaption>
          </figure>
        )}

        <div className={f.closeGrid}>
          <div className={f.closeCopy} data-close-rise>
            {data.closing.copy.map((p) => (
              <p key={p.slice(0, 40)}>{p}</p>
            ))}
          </div>
          <div className={f.closeActions} data-close-rise>
            <Link
              href={data.contact}
              className={f.primaryInk}
              onClick={() => track("case_cta_click", { case_slug: data.slug, cta_position: "study_close" })}
            >
              Start a project like this
              <ArrowUpRight size={18} aria-hidden />
            </Link>
            {live?.href && (
              <a
                href={live.href}
                target="_blank"
                rel="noopener noreferrer"
                className={f.ghostInk}
                onClick={() => track("case_live_site", { case_slug: data.slug })}
              >
                {live.preview ? "Visit project preview" : `Visit ${live.value}`}
                <ArrowUpRight size={18} aria-hidden />
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
