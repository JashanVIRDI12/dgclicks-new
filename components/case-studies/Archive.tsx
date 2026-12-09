"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight } from "lucide-react";
import { Flip } from "gsap/Flip";
import { gsap, ScrollTrigger, prefersReducedMotion, useIsoLayoutEffect } from "@/lib/gsap";
import { revealOnScroll, revealTitle } from "@/components/blog/reveal";
import { track } from "@/lib/track";
import CoverImage from "./CoverImage";
import { INDUSTRIES, NEEDS, type Industry, type Need } from "./presentation";
import type { Card, Counts } from "./shown";
import { followLabel, later, lean } from "./motion";
import s from "./work.module.css";

gsap.registerPlugin(Flip);

/* ————————————————————————————————————————————————————————————————
   /case-studies — the archive. A paper sheet over the reel: the same
   studies filed by what was built and by the industry it was built
   for, so a visitor can find the work nearest their own.

   Cards stay mounted when filtered out (display: none), so a change of
   filter is one Flip: survivors glide to their new places, newcomers
   rise, the rest fall away. Filters are mirrored to ?need= and
   ?industry=, so a filtered archive can be linked to. Over a card the
   photograph leans toward the pointer and the frame tilts to meet it.
   ———————————————————————————————————————————————————————————————— */

type Choice<T> = T | "all";

const NEED_IDS = new Set<string>(NEEDS.map((n) => n.id));
const INDUSTRY_IDS = new Set<string>(INDUSTRIES.map((i) => i.id));

export default function Archive({ cards, counts: C }: { cards: Card[]; counts: Counts }) {
  const ref = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLOListElement>(null);
  const flipState = useRef<Flip.FlipState | null>(null);
  const [need, setNeed] = useState<Choice<Need>>("all");
  const [industry, setIndustry] = useState<Choice<Industry>>("all");

  const shown = useMemo(
    () =>
      cards
        .filter((c) => (need === "all" || c.needs.includes(need)) && (industry === "all" || c.industry === industry))
        .map((c) => c.slug),
    [cards, need, industry],
  );

  // A linked archive opens filtered.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const n = q.get("need");
    const i = q.get("industry");
    if (n && NEED_IDS.has(n)) setNeed(n as Need);
    if (i && INDUSTRY_IDS.has(i)) setIndustry(i as Industry);
  }, []);

  const apply = (next: { need: Choice<Need>; industry: Choice<Industry> }) => {
    if (next.need === need && next.industry === industry) return;
    if (!prefersReducedMotion() && gridRef.current) {
      flipState.current = Flip.getState(gridRef.current.querySelectorAll("[data-card]"));
    }
    setNeed(next.need);
    setIndustry(next.industry);
    track("case_filter", { need: next.need, industry: next.industry });
    try {
      const url = new URL(window.location.href);
      for (const [k, v] of Object.entries(next)) {
        if (v === "all") url.searchParams.delete(k);
        else url.searchParams.set(k, v);
      }
      window.history.replaceState(window.history.state, "", url);
    } catch {
      /* the filter still works without the URL */
    }
  };

  /* Survivors glide, newcomers rise, leavers fall away. */
  useIsoLayoutEffect(() => {
    const state = flipState.current;
    if (!state) return;
    flipState.current = null;
    Flip.from(state, {
      duration: 0.7,
      ease: "power3.inOut",
      absolute: true,
      nested: true,
      onEnter: (els) => gsap.fromTo(els, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.55, delay: 0.2, ease: "power3.out" }),
      onLeave: (els) => gsap.to(els, { autoAlpha: 0, scale: 0.96, duration: 0.3, ease: "power2.in" }),
      onComplete: () => ScrollTrigger.refresh(),
    });
  }, [need, industry]);

  useGSAP(
    (_, contextSafe) => {
      const root = ref.current;
      if (!root || !contextSafe || prefersReducedMotion()) return;
      const q = gsap.utils.selector(root);
      later(
        2,
        contextSafe(() => {
          revealTitle(q<HTMLElement>("[data-arch-title]")[0], contextSafe);
          revealOnScroll(q("[data-arch-rise]"), { y: 20 }, contextSafe, { duration: 0.7 });
          revealOnScroll(q("[data-card]"), { y: 48 }, contextSafe, { duration: 0.9, start: "top 94%" });
        }),
      );

      /* Listened for on the whole card: its stretched link lies over the
         photograph. The lean is measured against the photograph alone. */
      const offs = q<HTMLElement>("[data-card]").flatMap((card) => {
        const image = card.querySelector<HTMLElement>("[data-card-img]");
        if (!image) return [];
        return [lean(card, image, {
          shift: 18,
          tilt: 3.5,
          tiltEl: card.querySelector<HTMLElement>("[data-card-tilt]")!,
          box: card.querySelector<HTMLElement>("[data-card-media]")!,
        })];
      });
      offs.push(followLabel(root, q<HTMLElement>("[data-pill]")[0], "[data-card]"));
      return () => offs.forEach((off) => off());
    },
    { scope: ref },
  );

  const choose = (kind: "need" | "industry", value: string) =>
    apply({ need, industry, [kind]: value } as { need: Choice<Need>; industry: Choice<Industry> });
  const clear = () => apply({ need: "all", industry: "all" });

  let col = 0;

  return (
    <section ref={ref} id="archive" className={s.archive} aria-labelledby="archive-title">
      <div className="wrap">
        <div className={s.archHead}>
          <h2 id="archive-title" className={s.archTitle} data-arch-title>
            Find the work <br />
            <span className={s.tailInk}>nearest yours.</span>
          </h2>
          <p className={s.archLede} data-arch-rise>
            Filter by what you need built, or by the industry you work in. Every study covers the brief, the build and
            the results.
          </p>
        </div>

        <div className={s.filterSet} data-arch-rise>
          <div className={s.filterRow} role="group" aria-label="What you need">
            <span className={s.filterLabel} aria-hidden>
              What you need
            </span>
            <button type="button" className={s.filter} aria-pressed={need === "all"} onClick={() => choose("need", "all")}>
              Anything
            </button>
            {NEEDS.map((n) => (
              <button
                key={n.id}
                type="button"
                className={s.filter}
                aria-pressed={need === n.id}
                onClick={() => choose("need", n.id)}
              >
                {n.label}
                <sup>{C.need[n.id]}</sup>
              </button>
            ))}
          </div>
          <div className={s.filterRow} role="group" aria-label="Your industry">
            <span className={s.filterLabel} aria-hidden>
              Your industry
            </span>
            <button
              type="button"
              className={s.filter}
              aria-pressed={industry === "all"}
              onClick={() => choose("industry", "all")}
            >
              Any
            </button>
            {INDUSTRIES.map((i) => (
              <button
                key={i.id}
                type="button"
                className={s.filter}
                aria-pressed={industry === i.id}
                onClick={() => choose("industry", i.id)}
              >
                {i.label}
                <sup>{C.industry[i.id]}</sup>
              </button>
            ))}
          </div>
        </div>

        <p className={s.status} role="status" aria-live="polite">
          {shown.length === cards.length
            ? `All ${cards.length} case studies`
            : `${shown.length} of ${cards.length} case studies`}
        </p>

        <ol ref={gridRef} className={s.grid}>
          {cards.map((c) => {
            const out = !shown.includes(c.slug);
            const href = `/case-studies/${c.slug}/`;
            const fig = c.figures[0];
            const myCol = out ? -1 : col++ % 2;
            return (
              <li
                key={c.slug}
                className={s.card}
                data-card
                data-label="Read the case study"
                data-flip-id={c.slug}
                data-out={out}
                data-col={myCol}
                aria-hidden={out || undefined}
              >
                {c.cover && <div className={s.cardMedia} data-card-media>
                  <div className={s.cardTilt} data-card-tilt>
                    <div className={s.cardImg} data-card-img>
                      <CoverImage cover={c.cover} alt="" sizes="(min-width: 900px) 45vw, 92vw" />
                    </div>
                    <div className={s.cardOver} />
                    {fig && (
                      <p className={s.cardFig} aria-hidden>
                        <b>{fig.value}</b>
                        <span>{fig.label}</span>
                      </p>
                    )}
                  </div>
                </div>}
                <div className={s.cardBody}>
                  <h3 className={s.cardName}>
                    <Link
                      href={href}
                      prefetch={false}
                      onClick={() => track("case_open", { case_slug: c.slug, from: "archive" })}
                    >
                      {c.client}
                    </Link>
                  </h3>
                  {c.sector && <p className={s.cardSector}>{c.sector}</p>}
                  <span className={s.cardGo} aria-hidden>
                    <ArrowUpRight size={18} />
                  </span>
                  {c.landing && <p className={s.cardHeadline}>{c.headline}</p>}
                  <p className={s.cardLine}>{c.excerpt}</p>
                  {c.landing ? (
                    c.landing.services && <p className={s.cardServices}>{c.landing.services}</p>
                  ) : <ul className={s.cardTags} aria-label="What we built">
                    {c.needs.map((n) => (
                      <li key={n} data-match={need === n}>
                        {NEEDS.find((x) => x.id === n)!.label}
                      </li>
                    ))}
                  </ul>}
                </div>
              </li>
            );
          })}
        </ol>

        {shown.length === 0 && (
          <div className={s.empty}>
            <p>Nothing on file for that pairing yet.</p>
            <p>Tell us what you’re building, and we’ll walk you through the closest work we have.</p>
            <div className={s.emptyActions}>
              <button type="button" onClick={clear}>
                Clear the filters
              </button>
              <Link href="/contact/">Tell us about your project</Link>
            </div>
          </div>
        )}
      </div>

      <div className={`${s.pill} ${s.pillInk}`} data-pill aria-hidden>
        <span data-pill-text>Read the case study</span>
        <ArrowUpRight size={14} strokeWidth={2.2} />
      </div>
    </section>
  );
}
