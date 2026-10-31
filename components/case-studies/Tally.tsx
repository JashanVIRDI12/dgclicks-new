"use client";

import Link from "next/link";
import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight } from "lucide-react";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";
import { revealOnScroll, revealTitle } from "@/components/blog/reveal";
import { GROWTH_AUDIT, offerHref } from "@/components/blog/levers";
import type { TallyEntry } from "./shown";
import { countUp, later } from "./motion";
import s from "./work.module.css";

/* ————————————————————————————————————————————————————————————————
   /case-studies — the tally. A navy sheet over the archive with every
   figure the index puts forward, each filed under the client it
   belongs to. As a figure arrives it counts up from zero to the brief's
   own wording, and a lime rule — lime marks a win — runs across the
   top of its entry in the same breath.

   Only Active Coach supplied client figures, and Dee Gee Graphics its
   own scale; the sixth entry is left open for the reader's business.
   Figures that are not numbers would never count; reduced motion shows
   them at rest.
   ———————————————————————————————————————————————————————————————— */

export default function Tally({ entries }: { entries: TallyEntry[] }) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    (_, contextSafe) => {
      const root = ref.current;
      if (!root || !contextSafe || prefersReducedMotion()) return;
      const q = gsap.utils.selector(root);
      later(
        3,
        contextSafe(() => {
          revealTitle(q<HTMLElement>("[data-tally-title]")[0], contextSafe);
          revealOnScroll(q("[data-tally-rise]"), { y: 20 }, contextSafe, { duration: 0.7 });

          q<HTMLElement>("[data-entry]").forEach((entry, i) => {
            // Already on screen at setup: leave it as the brief states it.
            if (entry.getBoundingClientRect().top < window.innerHeight * 0.92) return;
            const rule = entry.querySelector<HTMLElement>("[data-entry-rule]");
            const value = entry.querySelector<HTMLElement>("[data-count]");
            const rest = entry.querySelectorAll("[data-entry-rise]");
            const figure = entries[i]?.figure;
            if (rule) gsap.set(rule, { scaleX: 0 });
            gsap.set(rest, { autoAlpha: 0, y: 16 });
            if (value && figure?.value != null) value.textContent = "0";
            ScrollTrigger.create({
              trigger: entry,
              start: "top 84%",
              once: true,
              onEnter: contextSafe(() => {
                const delay = (i % 3) * 0.12;
                if (rule) gsap.to(rule, { scaleX: 1, duration: 1.6, delay, ease: "power3.inOut" });
                if (value && figure) countUp(value, figure, { delay });
                gsap.to(rest, {
                  autoAlpha: 1,
                  y: 0,
                  duration: 0.7,
                  delay: delay + 0.2,
                  stagger: 0.06,
                  ease: "power3.out",
                  clearProps: "transform,opacity,visibility",
                });
              }),
            });
          });
        }),
      );
    },
    { scope: ref },
  );

  return (
    <section ref={ref} className={s.tally} aria-labelledby="tally-title">
      <div className="wrap">
        <div className={s.tallyHead}>
          <h2 id="tally-title" className={s.tallyTitle} data-tally-title>
            What it <br />
            <span className={s.tail}>moved.</span>
          </h2>
          <p className={s.tallyNote} data-tally-rise>
            <strong>Every figure here comes from a client-approved brief.</strong> Where a client gave us none, we
            print none.
          </p>
        </div>

        <ul className={s.ledger}>
          {entries.map(({ slug, client, note, kpi, figure }) => {
            return (
              <li key={`${slug}-${kpi.label}`} className={s.entry} data-entry>
                <span className={s.entryRule} data-entry-rule aria-hidden />
                <p className={s.entryValue}>
                  <span className="sr-only">{kpi.value}</span>
                  <span aria-hidden data-count>
                    {figure.raw}
                  </span>
                </p>
                <p className={s.entryLabel} data-entry-rise>
                  {kpi.label.charAt(0).toUpperCase() + kpi.label.slice(1)}
                </p>
                <Link href={`/case-studies/${slug}/`} className={s.entryWho} data-entry-rise prefetch={false}>
                  {client}
                  {note ? ` — ${note.toLowerCase()}` : ""}
                  <ArrowUpRight size={14} aria-hidden />
                </Link>
              </li>
            );
          })}
          <li className={`${s.entry} ${s.entryNext}`} data-entry>
            <span className={s.entryRule} data-entry-rule aria-hidden />
            <p className={s.entryNextTitle}>Yours, next.</p>
            <p className={s.entryNextLine} data-entry-rise>
              {GROWTH_AUDIT.line}
            </p>
            <Link href={offerHref(GROWTH_AUDIT)} className={s.textLink} data-entry-rise>
              {GROWTH_AUDIT.action}
              <ArrowUpRight size={17} aria-hidden />
            </Link>
          </li>
        </ul>
      </div>
    </section>
  );
}
