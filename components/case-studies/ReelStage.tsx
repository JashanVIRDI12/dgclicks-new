"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight } from "lucide-react";
import { gsap, ScrollTrigger, SplitText, prefersReducedMotion } from "@/lib/gsap";
import { revealOnScroll, whenFonts } from "@/components/blog/reveal";
import { track } from "@/lib/track";
import CoverImage from "./CoverImage";
import type { Card } from "./shown";
import { DIAGONAL, STAGE_QUERY, followLabel, later, scrollToY } from "./motion";
import s from "./work.module.css";

/* ————————————————————————————————————————————————————————————————
   /case-studies — the reel.

   One pinned screen. Every study plays full-bleed, and each cut to the
   next runs along the brand diagonal: the incoming frame is a window —
   a square turned to the diagonal, far bigger than the screen — whose
   leading edge, lit, sweeps from the lower right to the upper left.
   Its contents are turned back by the same angle and pulled back by the
   same distance, so the photograph holds still while the edge passes
   over it; nothing but transforms moves. Behind the edge the outgoing
   frame sinks (0.9×) and dims, and its copy goes before the edge
   reaches it; the incoming photograph settles from 1.18×, its client's
   name rises letter by letter, and the rest follows. A frame rests
   between cuts, and the scroll settles on the nearest one.

   The index on the right lights the study in frame and jumps to any;
   the hero's credits jump here too (window event `dg:reel-to`).

   Phones, tablets, short screens and reduced motion get the same
   frames as a swipe rail.
   ———————————————————————————————————————————————————————————————— */

const HOLD = 0.45;
const RAD = (DIAGONAL * Math.PI) / 180;
const pad = (n: number) => String(n).padStart(2, "0");

export default function ReelStage({ cards }: { cards: Card[] }) {
  const ref = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLOListElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const [active, setActive] = useState(0);
  const activeRef = useRef(0);

  useGSAP(
    (_, contextSafe) => {
      const root = ref.current;
      const stage = stageRef.current;
      if (!root || !stage || !contextSafe || prefersReducedMotion()) return;
      const q = gsap.utils.selector(root);
      const frames = q<HTMLElement>("[data-frame]");
      const N = frames.length;
      const mm = gsap.matchMedia();

      // Phones and tablets: the rail's frames rise in as they arrive.
      mm.add(`not all and ${STAGE_QUERY.replace(" and (prefers-reduced-motion: no-preference)", "")}`, () => {
        later(1, contextSafe(() => revealOnScroll(frames, { x: 36 }, contextSafe, { duration: 0.8 })));
      });

      // Its own contextSafe below, not the outer one (see FileHero's intro).
      mm.add(STAGE_QUERY, (_ctx, safe) => {
        const win = frames.map((f) => f.querySelector<HTMLElement>("[data-window]")!);
        const ctr = frames.map((f) => f.querySelector<HTMLElement>("[data-counter]")!);
        const photo = frames.map((f) => f.querySelector<HTMLElement>("[data-photo]")!);
        const leanEls = frames.map((f) => f.querySelector<HTMLElement>("[data-lean]")!);
        const dim = frames.map((f) => f.querySelector<HTMLElement>("[data-dim]")!);
        const copy = frames.map((f) => f.querySelector<HTMLElement>("[data-copy]")!);
        const rise = frames.map((f) => Array.from(f.querySelectorAll<HTMLElement>("[data-copy-rise]")));
        const fill = q<HTMLElement>("[data-fill]")[0];

        /* Only the frame on screen can be clicked or focused; the rest
           are under it, or not in yet. */
        const syncInert = () => frames.forEach((f, i) => (f.inert = i !== activeRef.current));
        syncInert();

        /* How far the window starts off screen: its leading edge just past
           the screen's far corner, measured along the diagonal. */
        const cos = Math.cos(RAD);
        const sin = Math.sin(RAD);
        const off = () => {
          const w = window.innerWidth;
          const h = window.innerHeight;
          const side = 1.6 * Math.max(w, h);
          return side / 2 + (w / 2) * cos + (h / 2) * sin + 60;
        };
        const proxy = frames.map(() => ({ d: 0 }));
        const setters = frames.map((_, i) => ({
          wx: gsap.quickSetter(win[i], "x", "px"),
          wy: gsap.quickSetter(win[i], "y", "px"),
          cx: gsap.quickSetter(ctr[i], "x", "px"),
        }));
        const apply = (i: number) => {
          const d = proxy[i].d;
          setters[i].wx(d * cos);
          setters[i].wy(d * sin);
          setters[i].cx(-d);
        };
        frames.forEach((_, i) => {
          gsap.set(win[i], { rotation: DIAGONAL, x: 0, y: 0 });
          gsap.set(ctr[i], { rotation: -DIAGONAL, x: 0 });
          if (i > 0) {
            proxy[i].d = off();
            apply(i);
            gsap.set(copy[i], { autoAlpha: 0 });
          }
        });

        const tl = gsap.timeline({ defaults: { ease: "none" } });
        tlRef.current = tl;
        tl.addLabel("f0", 0);
        const at = (i: number) => HOLD + (i - 1) * (1 + HOLD);
        for (let i = 1; i < N; i++) {
          const p = at(i);
          tl.fromTo(
            proxy[i],
            { d: () => off() },
            { d: 0, duration: 1, ease: "power2.inOut", onUpdate: () => apply(i) },
            p,
          );
          tl.fromTo(photo[i], { scale: 1.18 }, { scale: 1, duration: 1.25, ease: "power2.out" }, p);
          // The outgoing frame starts from wherever its own cut left it.
          const after = { immediateRender: false };
          tl.fromTo(photo[i - 1], { scale: 1 }, { scale: 0.9, duration: 1, ease: "power2.in", ...after }, p);
          tl.fromTo(dim[i - 1], { opacity: 0 }, { opacity: 0.6, duration: 1, ...after }, p);
          tl.fromTo(
            copy[i - 1],
            { autoAlpha: 1, y: 0 },
            { autoAlpha: 0, y: -18, duration: 0.32, ease: "power1.in", ...after },
            p + 0.08,
          );
          tl.set(copy[i], { autoAlpha: 1 }, p + 0.48);
          tl.fromTo(
            rise[i],
            { autoAlpha: 0, y: 26 },
            { autoAlpha: 1, y: 0, duration: 0.36, stagger: 0.06, ease: "power2.out" },
            p + 0.62,
          );
          // Fully covered from here: stop painting what is underneath.
          tl.set(frames[i - 1], { visibility: "hidden" }, p + 1);
          tl.addLabel(`f${i}`, p + 1);
        }
        const total = at(N - 1) + 1 + HOLD;
        tl.fromTo(fill, { scaleX: 0 }, { scaleX: 1, duration: total }, 0);
        tl.addLabel("end", total);

        const st = ScrollTrigger.create({
          trigger: stage,
          start: "top top",
          end: () => `+=${total * window.innerHeight * 0.8}`,
          pin: true,
          scrub: true,
          animation: tl,
          invalidateOnRefresh: true,
          snap: {
            // The nearest frame, not the next one: a nudge past a frame
            // settles back on it instead of skipping a study.
            snapTo: "labels",
            duration: { min: 0.25, max: 0.7 },
            delay: 0.08,
            ease: "power1.inOut",
          },
          onUpdate: (self) => {
            const t = self.progress * total;
            let n = 0;
            for (let i = 1; i < N; i++) if (t >= at(i) + 0.5) n = i;
            if (n !== activeRef.current) {
              activeRef.current = n;
              setActive(n);
              syncInert();
            }
          },
        });

        // The first frame settles as the stage comes up to meet it.
        gsap.fromTo(
          leanEls[0],
          { scale: 1.14 },
          { scale: 1, ease: "none", scrollTrigger: { trigger: stage, start: "top bottom", end: "top top", scrub: true } },
        );

        /* Names rise letter by letter, split once the display face is in
           so the letters are the letters it keeps. Added into the
           timeline's existing span, so its length never changes. */
        const splits: SplitText[] = [];
        let dead = false;
        whenFonts(
          safe!(() => {
            if (dead) return;
            frames.forEach((f, i) => {
              const name = f.querySelector<HTMLElement>("[data-name]");
              if (!name) return;
              const split = new SplitText(name, { type: "chars,lines", mask: "lines", linesClass: "reel-line" });
              splits.push(split);
              if (i === 0) {
                gsap.from(split.chars, {
                  yPercent: 110,
                  duration: 1,
                  stagger: 0.025,
                  ease: "power4.out",
                  scrollTrigger: { trigger: stage, start: "top 55%", once: true },
                });
                gsap.from(rise[0], {
                  autoAlpha: 0,
                  y: 24,
                  duration: 0.8,
                  stagger: 0.07,
                  ease: "power3.out",
                  scrollTrigger: { trigger: stage, start: "top 45%", once: true },
                });
              } else {
                tl.fromTo(
                  split.chars,
                  { yPercent: 110 },
                  { yPercent: 0, duration: 0.42, stagger: 0.014, ease: "power3.out" },
                  at(i) + 0.5,
                );
              }
            });
            // Re-render where the scroll already is.
            const now = tl.time();
            tl.time(Math.min(now + 0.001, total)).time(now);
          }) as () => void,
        );

        // The photograph in frame leans toward the pointer.
        const leaners = leanEls.map((el) => ({
          x: gsap.quickTo(el, "x", { duration: 0.9, ease: "power3.out" }),
          y: gsap.quickTo(el, "y", { duration: 0.9, ease: "power3.out" }),
        }));
        const onMove = (e: PointerEvent) => {
          if (e.pointerType !== "mouse") return;
          const nx = e.clientX / window.innerWidth - 0.5;
          const ny = e.clientY / window.innerHeight - 0.5;
          const l = leaners[activeRef.current];
          l.x(nx * -22);
          l.y(ny * -14);
        };
        stage.addEventListener("pointermove", onMove, { passive: true });
        const offPill = followLabel(stage, q<HTMLElement>("[data-pill]")[0], "[data-frame-link]");

        return () => {
          dead = true;
          splits.forEach((sp) => sp.revert());
          stage.removeEventListener("pointermove", onMove);
          offPill();
          st.kill();
          tl.kill();
          tlRef.current = null;
          frames.forEach((f) => (f.inert = false));
          activeRef.current = 0;
          setActive(0);
        };
      });

      return () => mm.revert();
    },
    { scope: ref },
  );

  /* Jumps: the index here, and the hero's credits. */
  const goTo = (i: number) => {
    const st = tlRef.current?.scrollTrigger;
    if (st) {
      scrollToY(st.labelToScroll(`f${i}`));
      return;
    }
    // The rail: bring the section up, then the frame across.
    const root = ref.current;
    const rail = railRef.current;
    if (!root || !rail) return;
    scrollToY(root.getBoundingClientRect().top + window.scrollY - 24);
    const frame = rail.children[i] as HTMLElement | undefined;
    if (frame) rail.scrollTo({ left: frame.offsetLeft - rail.offsetLeft - 20, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  };

  useEffect(() => {
    const onJump = (e: Event) => {
      const slug = (e as CustomEvent<{ slug?: string }>).detail?.slug;
      const i = Math.max(0, cards.findIndex((c) => c.slug === slug));
      goTo(i);
    };
    window.addEventListener("dg:reel-to", onJump);
    return () => window.removeEventListener("dg:reel-to", onJump);
    // goTo reads refs only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <section ref={ref} id="reel" className={s.reel} aria-labelledby="reel-title">
      <div className="wrap">
        <div className={s.reelHead}>
          <h2 id="reel-title" className={s.reelTitle}>
            The work
          </h2>
          <p className={s.reelHint} aria-hidden>
            Swipe for all {cards.length}
          </p>
        </div>
      </div>

      <div ref={stageRef} className={s.stage}>
        <ol ref={railRef} className={s.frames}>
          {cards.map((c) => {
            const href = `/case-studies/${c.slug}/`;
            const figures = c.figures;
            const note = c.figuresNote;
            return (
              <li key={c.slug} id={`reel-${c.slug}`} className={s.frame} data-frame>
                <article aria-labelledby={`reel-name-${c.slug}`}>
                  <div className={s.window} data-window data-has-cover={Boolean(c.cover)}>
                    <div className={s.counter} data-counter>
                      <div className={s.photo} data-photo>
                        <div className={s.lean} data-lean>
                          <CoverImage cover={c.cover} alt="" sizes="(min-width: 1024px) 100vw, 84vw" />
                        </div>
                      </div>
                      <div className={s.grade} />
                      <div className={s.dim} data-dim />
                      {/* Inside the window, so only what the cut has
                          uncovered can be clicked. */}
                      <Link
                        href={href}
                        className={s.frameLink}
                        data-frame-link
                        data-label="Read the case study"
                        tabIndex={-1}
                        aria-hidden
                        prefetch={false}
                        onClick={() => track("case_open", { case_slug: c.slug, from: "reel_frame" })}
                      />
                    </div>
                    <span className={s.edge} />
                  </div>
                  <div className={s.copy} data-copy data-figures={figures.length > 0}>
                    {!c.landing && c.sector && <p className={s.sector} data-copy-rise>
                      {c.sector}
                    </p>}
                    <h3 id={`reel-name-${c.slug}`} className={s.name} data-name>
                      {c.client}
                    </h3>
                    {c.landing && c.sector && <p className={s.sector} data-copy-rise>{c.sector}</p>}
                    <p className={s.headline} data-copy-rise>
                      {c.headline}
                    </p>
                    <p className={s.excerpt} data-copy-rise>
                      {c.excerpt}
                    </p>
                    {c.landing?.services && <p className={s.reelServices} data-copy-rise>{c.landing.services}</p>}
                    {figures.length > 0 && (
                      <div data-copy-rise>
                        <dl className={s.figures}>
                          {figures.map((k) => (
                            <div key={k.label}>
                              <dt>{k.label}</dt>
                              <dd>{k.value}</dd>
                            </div>
                          ))}
                        </dl>
                        {note && <p className={s.figNote}>{note}’s own figures</p>}
                      </div>
                    )}
                    <Link
                      href={href}
                      className={s.textLink}
                      data-copy-rise
                      prefetch={false}
                      onClick={() => track("case_open", { case_slug: c.slug, from: "reel_link" })}
                    >
                      Read the case study<span className="sr-only">: {c.client}</span>
                      <ArrowUpRight size={17} aria-hidden />
                    </Link>
                  </div>
                </article>
              </li>
            );
          })}
        </ol>

        <nav className={s.index} aria-label="Jump to a case study">
          <ol>
            {cards.map((c, i) => (
              <li key={c.slug}>
                <button
                  type="button"
                  className={s.indexBtn}
                  aria-current={i === active}
                  onClick={() => {
                    track("case_jump", { case_slug: c.slug, from: "reel_index" });
                    goTo(i);
                  }}
                >
                  <sup>{pad(i + 1)}</sup>
                  {c.client}
                </button>
              </li>
            ))}
          </ol>
        </nav>

        <div className={s.bar} aria-hidden>
          <span>
            {pad(active + 1)} / {pad(cards.length)}
          </span>
          <span className={s.barTrack}>
            <span className={s.barFill} data-fill />
          </span>
        </div>

        <div className={s.pill} data-pill aria-hidden>
          <span data-pill-text>Read the case study</span>
          <ArrowUpRight size={14} strokeWidth={2.2} />
        </div>
      </div>
    </section>
  );
}
