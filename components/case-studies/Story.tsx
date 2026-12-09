"use client";

import { useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import { Check } from "lucide-react";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";
import { revealOnScroll, revealTitle } from "@/components/blog/reveal";
import type { Kpi } from "./types";
import { parseFigure } from "./presentation";
import type { StoryData } from "./shown";
import { countUp, holdReadingChrome, later, scrollToY } from "./motion";
import f from "./file.module.css";

/* ————————————————————————————————————————————————————————————————
   A study — the story, on a paper sheet, in four chapters.

     01 The challenge — who the client is, and what stood in the way
     02 The approach  — how we went at it
     03 The solution  — what we built and what it runs on
     04 The results   — the figures the brief supplied, counting up,
                        or its outcomes where it supplied none

   The client's offer is on the spec sheet above; each challenge and
   its answer is Digi's debrief below; the features run beside the
   site in the build. Chapter introductions take their first sentence
   from the study's own copy, with the rest of the paragraph beneath it.

   From 1180px a chapter rail is held beside the story, lighting the
   chapter in view. The Dee Gee Graphics study documents a company, not
   a project, so its approach is the six-stage method and its solution
   the two units it runs.
   ———————————————————————————————————————————————————————————————— */

const CHAPTERS = [
  { id: "challenge", label: "The challenge" },
  { id: "approach", label: "The approach" },
  { id: "solution", label: "The solution" },
  { id: "results", label: "The results" },
] as const;

/** The first sentence, and the rest of the paragraph after it. */
function lead(text: string | undefined): [string, string] {
  if (!text) return ["", ""];
  const m = text.match(/^([\s\S]+?[.!?])\s+([A-Z][\s\S]*)$/);
  return m ? [m[1], m[2]] : [text, ""];
}

function Paras({ items }: { items: readonly string[] }) {
  const list = items.filter(Boolean);
  if (!list.length) return null;
  return (
    <div className={f.body} data-rise>
      {list.map((p) => (
        <p key={p.slice(0, 40)}>{p}</p>
      ))}
    </div>
  );
}

function Head({ n, id }: { n: number; id: (typeof CHAPTERS)[number]["id"] }) {
  return (
    <h2 id={`${id}-title`} className={f.chapterHead}>
      <span>{String(n).padStart(2, "0")}</span>
      {CHAPTERS[n - 1].label}
    </h2>
  );
}

function Statement({ text }: { text: string }) {
  if (!text) return null;
  return (
    <p className={f.statement} data-statement>
      {text}
    </p>
  );
}

function Detail({ title, items }: { title: string; items?: readonly string[] }) {
  if (!items?.length) return null;
  return (
    <div className={f.detail} data-rise>
      <h3 className={f.colHead}>{title}</h3>
      <div className={f.body}>
        {items.map((p) => (
          <p key={p.slice(0, 40)}>{p}</p>
        ))}
      </div>
    </div>
  );
}

function Figure({ kpi }: { kpi: Kpi }) {
  const figure = parseFigure(kpi.value);
  return (
    <div className={f.kpi} data-kpi data-value={kpi.value}>
      <p className={f.kpiValue}>
        <span className="sr-only">{kpi.value}</span>
        <span aria-hidden data-count>
          {figure.raw}
        </span>
      </p>
      <span className={f.kpiRule} data-kpi-rule aria-hidden />
      {kpi.label && <p className={f.kpiLabel}>{kpi.label}</p>}
    </div>
  );
}

export default function Story({ study }: { study: StoryData }) {
  const ref = useRef<HTMLElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const eco = study.ecosystem;

  useGSAP(
    (_, contextSafe) => {
      const root = ref.current;
      if (!root || !contextSafe) return;
      const q = gsap.utils.selector(root);
      const grid = q<HTMLElement>("[data-story-grid]")[0];
      const rail = railRef.current;
      const mm = gsap.matchMedia();

      const releaseChrome = holdReadingChrome(root, f.storyReading);

      // Below the fold: set up in a frame of its own, after hydration.
      later(
        2,
        contextSafe(() => {
          // Which chapter is being read — lit on the rail, with or without motion.
          q<HTMLElement>("[data-chapter]").forEach((ch, i) =>
            ScrollTrigger.create({
              trigger: ch,
              start: "top 55%",
              end: "bottom 55%",
              onToggle: (self) => self.isActive && setActive(i),
            }),
          );

          if (prefersReducedMotion()) {
            // No smoother on this path: plain sticky holds the rail.
            if (rail) Object.assign(rail.style, { position: "sticky", top: "112px" });
            return;
          }

          q<HTMLElement>("[data-statement]").forEach((el) => revealTitle(el, contextSafe, "top 86%"));
          revealOnScroll(q("[data-rise]"), { y: 22 }, contextSafe, { duration: 0.75 });
          revealOnScroll(q("[data-item]"), { y: 20 }, contextSafe, { duration: 0.65 });

          // Rules that draw in as their list arrives.
          const draw = (sel: string) => {
            const rules = q<HTMLElement>(sel).filter((el) => el.getBoundingClientRect().top > window.innerHeight * 0.92);
            if (!rules.length) return;
            gsap.set(rules, { scaleX: 0 });
            ScrollTrigger.batch(rules, {
              start: "top 90%",
              once: true,
              onEnter: contextSafe((batch: Element[]) =>
                gsap.to(batch, { scaleX: 1, duration: 1.1, stagger: 0.08, ease: "power3.inOut" }),
              ),
            });
          };
          draw("[data-point-rule]");
          draw("[data-outcome-rule]");

          // Figures count up once, each with its lime rule.
          q<HTMLElement>("[data-kpi]").forEach((el, i) => {
            if (el.getBoundingClientRect().top < window.innerHeight * 0.92) return;
            const figure = parseFigure(el.dataset.value ?? "");
            const value = el.querySelector<HTMLElement>("[data-count]");
            const rule = el.querySelector<HTMLElement>("[data-kpi-rule]");
            if (value && figure.value != null) value.textContent = "0";
            if (rule) gsap.set(rule, { scaleX: 0 });
            ScrollTrigger.create({
              trigger: el,
              start: "top 88%",
              once: true,
              onEnter: contextSafe(() => {
                const delay = (i % 3) * 0.1;
                if (value) countUp(value, figure, { delay });
                if (rule) gsap.to(rule, { scaleX: 1, duration: 1.2, delay: delay + 0.3, ease: "power3.out" });
              }),
            });
          });

          // The rail is held beside the story, its track filling as it is read.
          mm.add("(min-width: 1180px)", () => {
            if (!rail || !grid) return;
            const pin = ScrollTrigger.create({
              trigger: rail,
              start: "top 112px",
              endTrigger: grid,
              end: () => `bottom ${112 + rail.offsetHeight}px`,
              pin: rail,
              pinSpacing: false,
              invalidateOnRefresh: true,
            });
            const fill = gsap.fromTo(
              rail.querySelector("[data-rail-fill]"),
              { scaleY: 0 },
              { scaleY: 1, ease: "none", scrollTrigger: { trigger: grid, start: "top 112px", end: "bottom 60%", scrub: true } },
            );
            return () => {
              pin.kill();
              fill.scrollTrigger?.kill();
            };
          });
        }),
      );

      return () => {
        mm.revert();
        releaseChrome();
      };
    },
    { scope: ref },
  );

  const go = (id: string) => {
    const el = document.getElementById(id);
    if (el) scrollToY(el.getBoundingClientRect().top + window.scrollY - 104);
  };

  /* ——— 01 ——— */
  const challengeLead = study.challenges.lead ?? [];
  const [c1, c1rest] = lead(challengeLead[0]);
  const { intro, businessOverview, projectSummary } = study.about;
  const clientDetails = (
    <>
      <Detail title="Who they are" items={intro} />
      <Detail title="The business" items={businessOverview} />
    </>
  );

  /* ——— 02 ——— */
  const [c2, c2rest] = lead(study.solution.overview[0]);

  /* ——— 03 ——— */
  const impl = study.solution.implementation ?? [];
  const [c3, c3rest] = eco ? lead(eco.combined.copy[0]) : lead(impl[0]);

  /* ——— 04 ——— */
  const { kpis, kpiNote, impact, performance } = study.results;
  const groups = kpis?.some((k) => k.group)
    ? Array.from(new Set(kpis.map((k) => k.group ?? ""))).map((g) => ({ g, items: kpis.filter((k) => (k.group ?? "") === g) }))
    : [];

  return (
    <section ref={ref} className={f.story} aria-label={`The ${study.client} story`}>
      <div className="wrap">
        <div className={f.storyGrid} data-story-grid>
          <div ref={railRef} className={f.rail}>
            <nav aria-label="Chapters" className={f.railList}>
              <span className={f.railTrack} aria-hidden>
                <span className={f.railFill} data-rail-fill />
              </span>
              <ol>
                {CHAPTERS.map((c, i) => (
                  <li key={c.id}>
                    <a
                      href={`#${c.id}`}
                      className={f.railLink}
                      aria-current={i === active}
                      onClick={(e) => {
                        e.preventDefault();
                        go(c.id);
                      }}
                    >
                      <span>{String(i + 1).padStart(2, "0")}</span>
                      {c.label}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
            <p className={f.railMeta}>
              <b>{study.client}</b>
              {study.sector}
            </p>
          </div>

          <div>
            {/* 01 — The challenge */}
            <section id="challenge" className={f.chapter} data-chapter aria-labelledby="challenge-title">
              <Head n={1} id="challenge" />
              <Statement text={c1} />
              <Paras items={[c1rest, ...challengeLead.slice(1)]} />
              <div className={f.cols}>
                {projectSummary?.length ? <div className={f.context}>{clientDetails}</div> : clientDetails}
                <Detail title="The brief" items={projectSummary} />
              </div>
            </section>

            {/* 02 — The approach */}
            <section id="approach" className={f.chapter} data-chapter aria-labelledby="approach-title">
              <Head n={2} id="approach" />
              <Statement text={c2} />
              <Paras items={[c2rest, ...study.solution.overview.slice(1), ...study.solution.approach.copy]} />
              {study.solution.approach.points && (
                <ul className={f.points}>
                  {study.solution.approach.points.map((p) => (
                    <li key={p} className={f.point} data-item>
                      <span className={f.pointRule} data-point-rule aria-hidden />
                      <Check size={16} strokeWidth={2.4} aria-hidden />
                      {p}
                    </li>
                  ))}
                </ul>
              )}
              {study.solution.approach.after && <Paras items={study.solution.approach.after} />}
              {eco && (
                <ol className={f.stages}>
                  {study.features.map((x) => (
                    <li key={x.title} className={f.stage} data-item>
                      <span className={f.pointRule} data-point-rule aria-hidden />
                      <h3>{x.title}</h3>
                      <p>{x.copy}</p>
                    </li>
                  ))}
                </ol>
              )}
            </section>

            {/* 03 — The solution */}
            <section id="solution" className={f.chapter} data-chapter aria-labelledby="solution-title">
              <Head n={3} id="solution" />
              <Statement text={c3} />
              <Paras items={eco ? [c3rest, ...eco.combined.copy.slice(1)] : [c3rest, ...impl.slice(1)]} />

              {eco && (
                <>
                  <div className={f.units}>
                    {eco.units.map((u) => (
                      <article key={u.name} className={f.unit} data-side={u.side} data-item>
                        <p className={f.unitKicker}>{u.kicker}</p>
                        <h3>{u.name}</h3>
                        <p>{u.role}</p>
                        <ul aria-label={`What ${u.name} delivers`}>
                          {u.surfaces.map((x) => (
                            <li key={x}>{x}</li>
                          ))}
                        </ul>
                      </article>
                    ))}
                  </div>
                  <h3 className={f.ledgerTitle}>{eco.combined.title}</h3>
                  <ol className={f.chain} data-rise>
                    {eco.combined.touchpoints.map((x) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ol>
                </>
              )}

              {study.stack.length > 0 && (
                <div className={f.features}>
                  <h3 className={f.colHead}>{eco ? "The capability matrix" : "What it runs on"}</h3>
                  <div className={f.stack}>
                    {study.stack.map((g) => {
                      const names = [
                        ...(g.capabilities ?? []).map((x) => x.name),
                        ...(g.services ?? []).map((x) => x.name),
                        ...(g.tools ?? []).map((x) => x.name),
                        ...(g.items ?? []),
                      ];
                      return (
                        <div key={g.group} className={f.stackRow} data-item>
                          <div>
                            <h4>{g.group}</h4>
                            {g.groupNote && <p>{g.groupNote}</p>}
                          </div>
                          <ul>
                            {names.map((x) => (
                              <li key={x}>{x}</li>
                            ))}
                          </ul>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </section>

            {/* 04 — The results */}
            <section id="results" className={f.chapter} data-chapter aria-labelledby="results-title">
              <Head n={4} id="results" />
              {kpiNote && <Statement text={kpiNote} />}

              {eco ? (
                <div className={f.scale}>
                  {eco.scale.map((x) => (
                    <div key={x.label} className={f.scaleEntry} data-item>
                      <Figure kpi={{ value: x.value, label: "" }} />
                      <h3>{x.label.charAt(0).toUpperCase() + x.label.slice(1)}</h3>
                      <p>{x.copy}</p>
                    </div>
                  ))}
                </div>
              ) : groups.length > 0 ? (
                <div className={f.kpiGroups}>
                  {groups.map(({ g, items }) => (
                    <div key={g} className={f.kpiGroup} data-rise>
                      {g && <h3>{g}</h3>}
                      <div className={f.kpis}>
                        {items.map((k) => (
                          <Figure key={k.label} kpi={k} />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : kpis?.length ? (
                <div className={f.kpis}>
                  {kpis.map((k) => (
                    <Figure key={k.label} kpi={k} />
                  ))}
                </div>
              ) : null}

              {impact && impact.length > 0 && (
                <ul className={f.outcomes}>
                  {impact.map((x) => (
                    <li key={x.title} className={f.outcome} data-item>
                      <span className={f.outcomeRule} data-outcome-rule aria-hidden />
                      <h3>{x.title}</h3>
                      <p>{x.copy}</p>
                    </li>
                  ))}
                </ul>
              )}

              {performance && performance.length > 0 && (
                <div className={`${f.body} ${f.performance}`} data-rise>
                  {performance.map((p) => (
                    <p key={p.slice(0, 40)}>{p}</p>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      </div>
    </section>
  );
}

