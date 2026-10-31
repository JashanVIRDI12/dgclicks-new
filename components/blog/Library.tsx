"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight } from "lucide-react";
import { Flip } from "gsap/Flip";
import { gsap, ScrollTrigger, prefersReducedMotion, useIsoLayoutEffect } from "@/lib/gsap";
import { askDigi, track } from "@/lib/track";
import { POSTS } from "./posts";
import { LEVERS, leversOf, postLabel, primaryLever, shortAnswer, type LeverId } from "./levers";
import { formatDate, readingTime } from "./types";
import { revealOnScroll, revealTitle } from "./reveal";
import s from "./blog.module.css";

gsap.registerPlugin(Flip);

/* ————————————————————————————————————————————————————————————————
   /blog — the library. A paper sheet over the answer engine: every
   guide as one row of an index, filed by the lever it moves, and — on
   wide screens — a viewer held beside the list that shows whichever
   row is under the pointer: its cover, and its short answer, so a
   reader can take the answer without opening the article and open it
   when they want the rest.

   Rows stay mounted when filtered out (display: none), so a filter
   change can be animated with Flip: survivors glide into their new
   places, newcomers rise, the rest fall away.
   ———————————————————————————————————————————————————————————————— */

export type Filter = "all" | LeverId;

export default function Library({ filter, onFilter }: { filter: Filter; onFilter: (f: Filter) => void }) {
  const ref = useRef<HTMLElement>(null);
  const rowsRef = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<HTMLDivElement>(null);
  const flipState = useRef<Flip.FlipState | null>(null);

  /* Filtered guides lead with the ones chiefly about that lever. */
  const order = useMemo(() => {
    if (filter === "all") return POSTS.map((p) => p.slug);
    const inLever = POSTS.filter((p) => leversOf(p).includes(filter));
    const primary = inLever.filter((p) => primaryLever(p)?.id === filter);
    const rest = inLever.filter((p) => primaryLever(p)?.id !== filter);
    return [...primary, ...rest].map((p) => p.slug);
  }, [filter]);

  const counts = useMemo(() => {
    const c = Object.fromEntries(LEVERS.map((l) => [l.id, 0])) as Record<LeverId, number>;
    for (const p of POSTS) for (const id of leversOf(p)) c[id]++;
    return c;
  }, []);

  const [activeSlug, setActiveSlug] = useState(POSTS[0].slug);
  const [seen, setSeen] = useState<ReadonlySet<string>>(() => new Set([POSTS[0].slug]));
  const shown = order.includes(activeSlug) ? activeSlug : order[0];
  const active = POSTS.find((p) => p.slug === shown) ?? POSTS[0];
  const answer = shortAnswer(active);

  const activate = (slug: string) => {
    setActiveSlug(slug);
    setSeen((prev) => (prev.has(slug) ? prev : new Set(prev).add(slug)));
  };

  const choose = (f: Filter) => {
    if (f === filter) return;
    if (!prefersReducedMotion() && rowsRef.current) {
      flipState.current = Flip.getState(rowsRef.current.querySelectorAll("[data-row]"));
    }
    track("blog_filter", { lever: f });
    onFilter(f);
    const first = f === "all" ? POSTS[0] : POSTS.find((p) => leversOf(p).includes(f));
    if (first) activate(first.slug);
  };

  /* Survivors glide, newcomers rise, leavers fall away. */
  useIsoLayoutEffect(() => {
    const state = flipState.current;
    if (!state) return;
    flipState.current = null;
    Flip.from(state, {
      duration: 0.6,
      ease: "power3.inOut",
      absolute: true,
      onEnter: (els) => gsap.fromTo(els, { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.5, delay: 0.18 }),
      onLeave: (els) => gsap.to(els, { autoAlpha: 0, duration: 0.25 }),
      onComplete: () => ScrollTrigger.refresh(),
    });
  }, [filter]);

  useGSAP(
    (_, contextSafe) => {
      const viewer = viewerRef.current;
      const rows = rowsRef.current;
      if (!viewer || !rows || !ref.current) return;

      if (prefersReducedMotion()) {
        // No smoother on this path: plain sticky holds the viewer.
        viewer.style.position = "sticky";
        viewer.style.top = "112px";
        return;
      }

      const q = gsap.utils.selector(ref);
      if (contextSafe) {
        q<HTMLElement>("[data-lib-title]").forEach((el) => revealTitle(el, contextSafe));
        revealOnScroll(q("[data-lib-rise]"), { y: 20 }, contextSafe, { duration: 0.7 });
        revealOnScroll(q("[data-row]"), { y: 26 }, contextSafe, { duration: 0.7 });
      }

      // The viewer holds beside the list while it scrolls past.
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px)", () => {
        const st = ScrollTrigger.create({
          trigger: viewer,
          start: "top 112px",
          endTrigger: rows,
          end: () => `bottom ${112 + viewer.offsetHeight}px`,
          pin: viewer,
          pinSpacing: false,
          invalidateOnRefresh: true,
        });
        return () => st.kill();
      });

      return () => mm.revert();
    },
    { scope: ref },
  );

  const filters: { id: Filter; label: string; count: number }[] = [
    { id: "all", label: "All", count: POSTS.length },
    ...LEVERS.filter((l) => counts[l.id] > 0).map((l) => ({ id: l.id, label: l.verb, count: counts[l.id] })),
  ];

  return (
    <section ref={ref} id="library" className={s.library} aria-labelledby="library-title">
      <div className="wrap">
        <div className={s.libHead}>
          <div>
            <h2 id="library-title" className={s.libTitle} data-lib-title>
              Every guide, <br />
              <span className={s.tailInk}>filed by what it moves.</span>
            </h2>
          </div>
          <div data-lib-rise>
            <p className={s.libLede}>
              The same six levers our services are built on. Pick one, or point at any guide to read its short
              answer first.
            </p>
          </div>
        </div>

        <div className={s.filters} role="group" aria-label="Filter the guides" data-lib-rise style={{ marginTop: 36 }}>
          {filters.map((f) => (
            <button
              key={f.id}
              type="button"
              className={s.filter}
              aria-pressed={filter === f.id}
              onClick={() => choose(f.id)}
            >
              {f.label}
              <sup>{f.count}</sup>
            </button>
          ))}
        </div>

        <div className={s.shelf}>
          <div ref={rowsRef} className={s.rows}>
            {[...POSTS]
              .sort((a, b) => {
                const ia = order.indexOf(a.slug);
                const ib = order.indexOf(b.slug);
                return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
              })
              .map((p) => {
                const out = !order.includes(p.slug);
                return (
                  <Link
                    key={p.slug}
                    href={`/blog/${p.slug}/`}
                    className={s.row}
                    data-row
                    data-flip-id={p.slug}
                    data-out={out}
                    data-on={p.slug === shown}
                    aria-hidden={out || undefined}
                    tabIndex={out ? -1 : undefined}
                    onPointerEnter={() => activate(p.slug)}
                    onFocus={() => activate(p.slug)}
                    onClick={() => track("blog_open", { post_slug: p.slug, from: "library", lever: filter })}
                  >
                    <span className={s.rowCover}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={p.image} alt="" loading="lazy" decoding="async" />
                    </span>
                    <span className={s.rowLabel}>
                      {postLabel(p)}
                      {p.slug === POSTS[0].slug && <span className={s.isNew}>New</span>}
                    </span>
                    <span className={s.rowTitle}>{p.title}</span>
                    <span className={s.rowMeta}>{readingTime(p).replace(" read", "")}</span>
                    <span className={s.rowExcerpt}>{p.excerpt}</span>
                  </Link>
                );
              })}
          </div>

          {/* ——— the viewer ——— */}
          <div ref={viewerRef} className={s.viewer} aria-live="polite">
            <div className={s.viewerCover}>
              {POSTS.map((p) =>
                seen.has(p.slug) ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={p.slug}
                    src={p.image}
                    alt={p.slug === shown ? p.imageAlt : ""}
                    data-on={p.slug === shown}
                    decoding="async"
                  />
                ) : null,
              )}
            </div>
            <div className={s.viewerBody}>
              <p className={s.viewerMeta}>
                <b>{postLabel(active)}</b>
                <span>{formatDate(active.date)}</span>
                <span>{readingTime(active)}</span>
              </p>
              {answer && (
                <>
                  <p className={s.viewerLabel}>The short answer</p>
                  <p className={s.viewerQ}>{answer.q}</p>
                  <p className={s.viewerA}>{answer.plain}</p>
                </>
              )}
              <div className={s.viewerActions}>
                <Link
                  href={`/blog/${active.slug}/`}
                  className={s.primaryInk}
                  onClick={() => track("blog_open", { post_slug: active.slug, from: "viewer", lever: filter })}
                >
                  Read the guide
                  <ArrowUpRight size={17} aria-hidden />
                </Link>
                <button
                  type="button"
                  className={s.textLink}
                  onClick={() => {
                    track("blog_ask_digi", { position: "library_viewer", post_slug: active.slug });
                    askDigi(`About “${active.title}”: `);
                  }}
                >
                  Ask Digi about it
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
