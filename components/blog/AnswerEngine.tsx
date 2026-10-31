"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import { ArrowRight, ArrowUpRight, Search, X } from "lucide-react";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";
import { askDigi, track } from "@/lib/track";
import { COUNTS, QUESTIONS, marks, search, type Entry } from "./search";
import { LEVERS, postLabel, type LeverId } from "./levers";
import { readingTime } from "./types";
import { releaseIntro, riseLines, whenFonts } from "./reveal";
import s from "./blog.module.css";

/* ————————————————————————————————————————————————————————————————
   /blog — the hero. "What are you trying to fix?" over a wall of every
   question the library already answers.

   The wall is the index made visible: five columns of the articles'
   own FAQ questions drifting at different sizes and speeds, like depth
   planes. Typing narrows it — the questions that match light up (a
   lime point marks each one), the rest fall back, and the drift all
   but stops so the lit ones can be read. Under the field, the best
   answers are listed with their first lines, and a question nobody has
   written up yet goes to Digi or the team instead of a dead end.

   Desktop: once the reader scrolls on, the stage holds and recedes
   while the library slides over it as a paper sheet.
   ———————————————————————————————————————————————————————————————— */

const COLS = 5;
const WALL: Entry[][] = Array.from({ length: COLS }, (_, c) =>
  QUESTIONS.filter((_, i) => i % COLS === c),
);

/* Example questions typed into the empty field — the short ones read best. */
const SAMPLES = QUESTIONS.map((q) => q.text).filter((t) => t.length <= 52);
const TRY = SAMPLES.slice(0, 3);

function Highlight({ text, query }: { text: string; query: string }) {
  return (
    <>
      {marks(text, query).map((m, i) => (m.hit ? <mark key={i}>{m.t}</mark> : <span key={i}>{m.t}</span>))}
    </>
  );
}

function AnswerRow({
  e,
  query,
  active,
  id,
  onOpen,
}: {
  e: Entry;
  query: string;
  active: boolean;
  id: string;
  onOpen: () => void;
}) {
  const body =
    e.kind === "faq" ? e.answer : e.kind === "post" ? e.answer : `A section of “${e.post.title}”.`;
  return (
    <li role="option" id={id} aria-selected={active}>
      <Link href={e.href} className={s.answer} data-active={active} onClick={onOpen}>
        <span className={s.answerQ}>
          <Highlight text={e.text} query={query} />
        </span>
        {body && <span className={s.answerA}>{body}</span>}
        <span className={s.answerFrom}>
          <b>{postLabel(e.post)}</b> · {e.kind === "post" ? "The full guide" : e.post.title} · {readingTime(e.post)}
        </span>
        <span className={s.answerGo} aria-hidden>
          <ArrowRight size={16} />
        </span>
      </Link>
    </li>
  );
}

export default function AnswerEngine({
  counts,
  onLever,
}: {
  counts: Record<LeverId, number>;
  onLever: (id: LeverId) => void;
}) {
  const ref = useRef<HTMLElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const loops = useRef<gsap.core.Tween[]>([]);
  const router = useRouter();
  const listId = useId();

  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);
  const [active, setActive] = useState(0);
  const [ghost, setGhost] = useState("");
  const [animated, setAnimated] = useState(false);

  const live = query.trim().length > 0;
  const results = useMemo(() => search(query, 5), [query]);
  const hits = useMemo(
    () => new Set(live ? search(query, 60).filter((e) => e.kind === "faq").map((e) => e.text) : []),
    [query, live],
  );

  useEffect(() => setActive(0), [query]);
  useEffect(() => setAnimated(!prefersReducedMotion()), []);

  /* ——— The typed example in the empty field ——— */
  useEffect(() => {
    if (!animated || focused || query) {
      setGhost("");
      return;
    }
    let i = Math.floor(Math.random() * SAMPLES.length);
    let n = 0;
    let dir = 1;
    let t = 0;
    const step = () => {
      const text = SAMPLES[i % SAMPLES.length];
      if (dir > 0) {
        n++;
        setGhost(text.slice(0, n));
        if (n >= text.length) {
          dir = -1;
          t = window.setTimeout(step, 2100);
          return;
        }
        t = window.setTimeout(step, 30 + Math.random() * 45);
      } else {
        n = Math.max(0, n - 3);
        setGhost(text.slice(0, n));
        if (n === 0) {
          dir = 1;
          i++;
          t = window.setTimeout(step, 450);
          return;
        }
        t = window.setTimeout(step, 18);
      }
    };
    t = window.setTimeout(step, 1100);
    return () => window.clearTimeout(t);
  }, [animated, focused, query]);

  /* ——— "/" anywhere puts you in the field ——— */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
      e.preventDefault();
      inputRef.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  /* ——— What people search for, once they pause ———
     GA4's recommended `search` event, plus the questions the library
     could not answer: the shortest route to the next article worth
     writing. */
  useEffect(() => {
    const term = query.trim();
    if (term.length < 3) return;
    const t = window.setTimeout(() => {
      track("search", { search_term: term.slice(0, 100), results_count: results.length, search_location: "blog" });
      if (!results.length) track("blog_search_no_results", { search_term: term.slice(0, 100) });
    }, 1400);
    return () => window.clearTimeout(t);
  }, [query, results.length]);

  /* ——— The wall drifts; typing all but stops it ——— */
  useEffect(() => {
    loops.current.forEach((tw) =>
      gsap.to(tw, { timeScale: live ? 0.06 : 1, duration: 0.9, ease: "power2.out", overwrite: true }),
    );
  }, [live]);

  useGSAP(
    (_, contextSafe) => {
      if (prefersReducedMotion() || !ref.current || !contextSafe) {
        releaseIntro();
        return;
      }
      const q = gsap.utils.selector(ref);
      const speeds = [74, 58, 46, 62, 80];

      q<HTMLElement>("[data-track]").forEach((el, i) => {
        const down = i % 2 === 1;
        loops.current.push(
          gsap.fromTo(
            el,
            { yPercent: down ? -50 : 0 },
            { yPercent: down ? 0 : -50, duration: speeds[i % speeds.length], ease: "none", repeat: -1 },
          ),
        );
      });
      // Loops sleep while the stage is off screen.
      const sleeper = ScrollTrigger.create({
        trigger: ref.current,
        start: "top bottom",
        end: "bottom top",
        onToggle: (self) => loops.current.forEach((tw) => (self.isActive ? tw.resume() : tw.pause())),
      });

      /* The intro. Everything it moves was hidden before first paint by
         the route's `dg-intro` guard; set the start state inline, lift the
         guard, and play — all before the browser paints, so the copy is
         never seen twice. The headline waits for its font so the lines it
         is split into are the lines it will settle on. */
      const cols = q("[data-wall-col]");
      const rise = q("[data-rise]");
      const title = titleRef.current;
      gsap.set(cols, { autoAlpha: 0 });
      gsap.set(rise, { autoAlpha: 0, y: 22 });
      if (title) gsap.set(title, { autoAlpha: 0 });
      releaseIntro();

      let dead = false;
      whenFonts(
        contextSafe(() => {
          if (dead) return;
          const tl = gsap.timeline({ delay: 0.08 });
          tl.to(cols, { autoAlpha: 1, duration: 1.8, stagger: 0.14, ease: "power2.out" }, 0);
          if (title) riseLines(tl, title, 0.05);
          tl.to(
            rise,
            {
              autoAlpha: 1,
              y: 0,
              duration: 0.8,
              stagger: 0.08,
              ease: "power3.out",
              clearProps: "transform,opacity,visibility",
            },
            0.45,
          );
        }),
      );

      // The stage holds and recedes while the library sheet slides over it.
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px) and (min-height: 640px)", () => {
        gsap.to(innerRef.current, {
          scale: 0.94,
          autoAlpha: 0.2,
          ease: "none",
          scrollTrigger: {
            trigger: ref.current,
            start: "bottom bottom",
            end: "bottom top",
            scrub: true,
            pin: true,
            pinSpacing: false,
          },
        });
      });

      return () => {
        dead = true;
        mm.revert();
        sleeper.kill();
        loops.current.forEach((tw) => tw.kill());
        loops.current = [];
      };
    },
    { scope: ref },
  );

  const open = (e: Entry, how: string) =>
    track("blog_answer_open", { search_term: query.trim().slice(0, 100), answer: e.text.slice(0, 100), post_slug: e.post.slug, how });

  const submit = () => {
    const e = results[active];
    if (!e) return;
    open(e, "enter");
    router.push(e.href);
  };

  const showGhost = animated && !focused && !query;

  return (
    <section ref={ref} className={s.hero} aria-labelledby="blog-title">
      {/* ——— the wall ——— */}
      <div className={s.wall} data-live={live} aria-hidden>
        {WALL.map((col, c) => (
          <div key={c} className={s.col} data-wall-col data-intro>
            <div className={s.track} data-track>
              {[0, 1].map((copy) =>
                col.map((e) => (
                  <span key={`${copy}-${e.href}`} className={s.q} data-hit={hits.has(e.text)}>
                    {e.text}
                  </span>
                )),
              )}
            </div>
          </div>
        ))}
      </div>
      <div className={s.quiet} aria-hidden />

      <div ref={innerRef} className={`${s.heroInner} wrap`}>
        <p className={s.kicker} data-rise data-intro>
          The DigiClicks library
        </p>
        <h1 id="blog-title" ref={titleRef} className={s.title} data-intro>
          What are you trying <br />
          <span className={s.tail}>to fix?</span>
        </h1>
        <p className={s.lede} data-rise data-intro>
          {COUNTS.posts} field guides and <strong>{COUNTS.questions} straight answers</strong> on websites,
          search, paid media, social and AI. Ask the way you would ask us.
        </p>

        {/* ——— the field ——— */}
        <form
          role="search"
          className={s.search}
          data-rise
          data-intro
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          <div className={s.field}>
            <Search size={20} className={s.fieldIcon} aria-hidden />
            <div className={s.inputWrap} data-ghost={showGhost}>
              <label htmlFor="blog-search" className="sr-only">
                Search the library
              </label>
              <input
                ref={inputRef}
                id="blog-search"
                type="search"
                className={s.input}
                value={query}
                autoComplete="off"
                spellCheck={false}
                placeholder="Ask a question, like “how long does SEO take?”"
                role="combobox"
                aria-expanded={live && results.length > 0}
                aria-controls={listId}
                aria-autocomplete="list"
                aria-activedescendant={live && results[active] ? `${listId}-${active}` : undefined}
                onChange={(e) => setQuery(e.target.value.slice(0, 120))}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown") {
                    e.preventDefault();
                    setActive((a) => Math.min(a + 1, Math.max(0, results.length - 1)));
                  } else if (e.key === "ArrowUp") {
                    e.preventDefault();
                    setActive((a) => Math.max(a - 1, 0));
                  } else if (e.key === "Escape") {
                    setQuery("");
                  }
                }}
              />
              {showGhost && (
                <span className={s.ghostText} aria-hidden>
                  {ghost}
                  <span className={s.caret} />
                </span>
              )}
            </div>
            {query ? (
              <button
                type="button"
                className={s.clear}
                aria-label="Clear the search"
                onClick={() => {
                  setQuery("");
                  inputRef.current?.focus();
                }}
              >
                <X size={18} />
              </button>
            ) : (
              <kbd className={s.kbd} aria-hidden>
                /
              </kbd>
            )}
            <button type="submit" className={s.ask} aria-label="Open the best answer">
              <span className={s.askLabel}>Ask</span>
              <ArrowRight size={18} aria-hidden />
            </button>
          </div>

          {/* ——— answers ——— */}
          <div className={s.answers} data-open={live}>
            <p className="sr-only" aria-live="polite">
              {live ? `${results.length} ${results.length === 1 ? "answer" : "answers"} found` : ""}
            </p>

            {!live && (
              <p className={s.try}>
                <span>Try</span>
                {TRY.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => {
                      setQuery(t);
                      inputRef.current?.focus();
                    }}
                  >
                    {t}
                  </button>
                ))}
              </p>
            )}

            {live && results.length > 0 && (
              <ul id={listId} role="listbox" aria-label="Answers" className={s.list}>
                {results.map((e, i) => (
                  <AnswerRow
                    key={e.href + e.text}
                    e={e}
                    query={query}
                    active={i === active}
                    id={`${listId}-${i}`}
                    onOpen={() => open(e, "click")}
                  />
                ))}
              </ul>
            )}

            {live && results.length === 0 && (
              <div className={s.none}>
                <p>
                  <strong>Nothing in the library answers that yet.</strong> Ask Digi now, or send it to the team.
                  A person will answer it, and it may become the next guide.
                </p>
                <div className={s.noneActions}>
                  <button
                    type="button"
                    className={s.primary}
                    onClick={() => {
                      track("blog_ask_digi", { position: "search_no_results", search_term: query.trim().slice(0, 100) });
                      askDigi(query.trim());
                    }}
                  >
                    <span className={s.visor} aria-hidden />
                    Ask Digi
                  </button>
                  <Link
                    href={`/contact/?${new URLSearchParams({
                      service: "Not sure yet",
                      brief: `A question for the team: ${query.trim()}`,
                    })}`}
                    className={s.ghost}
                    onClick={() => track("blog_cta_click", { cta_position: "search_no_results", offer: "ask_team" })}
                  >
                    Ask the team
                    <ArrowUpRight size={16} aria-hidden />
                  </Link>
                </div>
              </div>
            )}
          </div>
        </form>

        {/* ——— the six levers ——— */}
        <nav className={s.rail} aria-label="Browse by what it moves" data-rise data-intro>
          <ol>
            {LEVERS.map((l) => (
              <li key={l.id}>
                <button type="button" onClick={() => onLever(l.id)}>
                  <span className={s.railVerb}>
                    {l.verb}
                    <sup>{counts[l.id]}</sup>
                  </span>
                  <span className={s.railName}>{l.name}</span>
                </button>
              </li>
            ))}
          </ol>
        </nav>
      </div>
    </section>
  );
}
