"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight } from "lucide-react";
import { gsap, prefersReducedMotion, scrollToSection } from "@/lib/gsap";
import { askDigi, track } from "@/lib/track";
import AnswerEngine from "./AnswerEngine";
import { revealOnScroll, revealTitle } from "./reveal";
import Library, { type Filter } from "./Library";
import { POSTS } from "./posts";
import { GROWTH_AUDIT, LEVERS, leversOf, offerHref, type LeverId } from "./levers";
import s from "./blog.module.css";

/* ————————————————————————————————————————————————————————————————
   /blog — "the answer engine". The hero (a search over every question
   the articles answer), the library (a paper sheet filed by lever),
   and the close on azure.

   The chosen lever lives here so the hero's rail and the library's
   filters stay one control, and it is mirrored into `?lever=` so a
   filtered library can be linked to (articles link back to theirs).
   ———————————————————————————————————————————————————————————————— */

const IDS = new Set<string>(LEVERS.map((l) => l.id));

function Close() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    (_, contextSafe) => {
      if (prefersReducedMotion() || !ref.current || !contextSafe) return;
      const q = gsap.utils.selector(ref);
      revealTitle(q<HTMLElement>("[data-close-title]")[0], contextSafe, "top 86%");
      revealOnScroll(q("[data-close-rise]"), { y: 20 }, contextSafe, { start: "top 94%", duration: 0.7 });
    },
    { scope: ref },
  );

  return (
    <section ref={ref} className={s.close} aria-labelledby="blog-close-title">
      <div className="wrap">
        <h2 id="blog-close-title" className={s.closeTitle} data-close-title>
          Ask the people <br />
          <span className={s.tailInk}>who wrote it.</span>
        </h2>
        <div className={s.closeBottom}>
          <p data-close-rise>{GROWTH_AUDIT.line}</p>
          <div className={s.closeActions} data-close-rise>
            <Link
              href={offerHref(GROWTH_AUDIT)}
              className={s.primaryInk}
              onClick={() => track("blog_cta_click", { cta_position: "index_close", offer: GROWTH_AUDIT.title })}
            >
              {GROWTH_AUDIT.action}
              <ArrowUpRight size={18} aria-hidden />
            </Link>
            <button
              type="button"
              className={s.ghostInk}
              onClick={() => {
                track("blog_ask_digi", { position: "index_close" });
                askDigi();
              }}
            >
              <span className={s.visor} aria-hidden />
              Ask Digi
            </button>
          </div>
        </div>
        <p className={s.closeNote} data-close-rise>
          Written in Caledon, Ontario, by the team that does the work.
        </p>
      </div>
    </section>
  );
}

export default function BlogExperience() {
  const [filter, setFilter] = useState<Filter>("all");

  const counts = useMemo(() => {
    const c = Object.fromEntries(LEVERS.map((l) => [l.id, 0])) as Record<LeverId, number>;
    for (const p of POSTS) for (const id of leversOf(p)) c[id]++;
    return c;
  }, []);

  // A linked library opens filtered: /blog/?lever=convert
  useEffect(() => {
    try {
      const l = new URLSearchParams(window.location.search).get("lever");
      if (l && IDS.has(l)) setFilter(l as LeverId);
    } catch {
      /* ignore */
    }
  }, []);

  const apply = (f: Filter) => {
    setFilter(f);
    try {
      const url = new URL(window.location.href);
      if (f === "all") url.searchParams.delete("lever");
      else url.searchParams.set("lever", f);
      window.history.replaceState(window.history.state, "", url);
    } catch {
      /* ignore */
    }
  };

  return (
    <div className={s.root}>
      <AnswerEngine
        counts={counts}
        onLever={(id) => {
          track("blog_filter", { lever: id, from: "hero_rail" });
          apply(id);
          scrollToSection("#library", 0);
        }}
      />
      <Library filter={filter} onFilter={apply} />
      <Close />
    </div>
  );
}
