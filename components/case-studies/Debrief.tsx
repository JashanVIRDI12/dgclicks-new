"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";
import { revealOnScroll, revealTitle } from "@/components/blog/reveal";
import RobotFace from "@/components/assistant/RobotFace";
import type { NarratorDriver } from "./DigiNarrator";
import type { DebriefData } from "./shown";
import { STAGE_QUERY, later, scrollToY } from "./motion";
import f from "./file.module.css";

const Narrator = dynamic(() => import("./DigiNarrator"), { ssr: false });

/* ————————————————————————————————————————————————————————————————
   A study — Digi's debrief: what the client was up against, and what
   we did about it, told point by point by the site's robot.

   Wide screens: one pinned stage. Digi stands on the left (3D, from
   DigiNarrator); the transcript runs on the right, one point at a time.
   As the page scrolls, the challenge is read in word by word while
   Digi reads along (text running behind its eyes), then the answer is
   told in its own bubble while Digi smiles and presents it. Each point
   hands over to the next with a hop. Dots along the foot jump to any
   point.

   Everywhere else — phones, short screens, reduced motion — the same
   transcript as a conversation in reading order, Digi above it (3D
   where WebGL is there and motion is welcome, its visor otherwise).

   Every word in a bubble is the study's own challenge and solution;
   the labels are the study's own column headings.
   ———————————————————————————————————————————————————————————————— */

const pad = (n: number) => String(n).padStart(2, "0");

function Words({ text }: { text: string }) {
  const words = text.split(" ");
  return (
    <>
      {words.map((w, i) => (
        <span key={i} data-w>
          {w}
          {i < words.length - 1 ? " " : ""}
        </span>
      ))}
    </>
  );
}

function canRender3D() {
  try {
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (saveData || prefersReducedMotion()) return false;
    return Boolean(document.createElement("canvas").getContext("webgl2"));
  } catch {
    return false;
  }
}

export default function Debrief({ data, accent }: { data: DebriefData; accent: string }) {
  const ref = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const driver = useRef<NarratorDriver>({ step: 0, phase: 0, pointer: { x: 0, y: 0, inside: false }, boop: 0 });
  const jumps = useRef<number[]>([]);
  const [staged, setStaged] = useState(false);
  const [use3D, setUse3D] = useState(false);
  const [near, setNear] = useState(false);
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState(0);
  const { pairs, client } = data;
  const n = pairs.length;

  // Who gets the pinned stage, and who gets Digi in 3D.
  useEffect(() => {
    const mq = window.matchMedia(STAGE_QUERY);
    const sync = () => setStaged(mq.matches);
    sync();
    setUse3D(canRender3D());
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // Fetch Digi once the section is near.
  useEffect(() => {
    const el = ref.current;
    if (!el || !use3D) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "120% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [use3D]);

  // Digi looks at the pointer while it is over it; a click makes it hop.
  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const move = (e: PointerEvent) => {
      const r = box.getBoundingClientRect();
      driver.current.pointer = {
        x: ((e.clientX - r.left) / r.width) * 2 - 1,
        y: -(((e.clientY - r.top) / r.height) * 2 - 1),
        inside: true,
      };
    };
    const leave = () => {
      driver.current.pointer = { ...driver.current.pointer, inside: false };
    };
    box.addEventListener("pointermove", move);
    box.addEventListener("pointerleave", leave);
    return () => {
      box.removeEventListener("pointermove", move);
      box.removeEventListener("pointerleave", leave);
    };
  }, []);

  useGSAP(
    (_, contextSafe) => {
      const root = ref.current;
      const stage = stageRef.current;
      if (!root || !stage || !contextSafe || !n) return;
      const q = gsap.utils.selector(root);
      const entries = q<HTMLElement>("[data-entry]");

      later(
        4,
        contextSafe(() => {
          if (!prefersReducedMotion()) revealTitle(q<HTMLElement>("[data-debrief-title]")[0], contextSafe);

          if (!staged) {
            // In reading order: each point rises in; Digi follows whichever is being read.
            if (!prefersReducedMotion()) revealOnScroll(q("[data-bubble]"), { y: 22 }, contextSafe, { duration: 0.7 });
            q<HTMLElement>("[data-bubble]").forEach((b) => {
              const i = Number(b.dataset.i);
              const phase = b.dataset.bubble === "solution" ? 1 : 0;
              ScrollTrigger.create({
                trigger: b,
                start: "top 70%",
                end: "bottom 30%",
                onToggle: (self) => {
                  if (!self.isActive) return;
                  driver.current.step = i;
                  driver.current.phase = phase;
                  setActive(i);
                },
              });
            });
            return;
          }

          /* The stage. One timeline, scrubbed by the pin: per point, the
             entry arrives, the challenge is read in, the answer's bubble
             arrives and is told, a beat to rest, and the entry leaves. */
          const tl = gsap.timeline({ defaults: { ease: "none" } });
          const marks: { at: number; told: number }[] = [];
          entries.forEach((el, i) => {
            const cw = el.querySelectorAll('[data-bubble="challenge"] [data-w]');
            const sw = el.querySelectorAll('[data-bubble="solution"] [data-w]');
            const sol = el.querySelector('[data-bubble="solution"]');
            gsap.set(cw, { opacity: 0.16 });
            gsap.set(sw, { opacity: 0.16 });
            gsap.set(sol, { autoAlpha: 0, y: 26 });
            if (i > 0) gsap.set(el, { autoAlpha: 0, y: 48 });
            const at = tl.duration();
            if (i > 0) tl.to(el, { autoAlpha: 1, y: 0, duration: 0.4, ease: "power2.out" });
            tl.to(cw, { opacity: 1, duration: 0.12, stagger: 1.5 / Math.max(cw.length, 1) });
            tl.to(sol, { autoAlpha: 1, y: 0, duration: 0.35, ease: "power2.out" }, "+=0.15");
            const told = tl.duration() - 0.2;
            tl.to(sw, { opacity: 1, duration: 0.12, stagger: 1.5 / Math.max(sw.length, 1) });
            tl.to({}, { duration: 0.7 });
            if (i < n - 1) tl.to(el, { autoAlpha: 0, y: -48, duration: 0.4, ease: "power2.in" });
            marks.push({ at, told });
          });

          const fill = q<HTMLElement>("[data-debrief-fill]")[0];
          const st = ScrollTrigger.create({
            trigger: stage,
            start: "top top",
            end: () => `+=${window.innerHeight * (0.95 * n + 0.4)}`,
            pin: true,
            scrub: 0.6,
            animation: tl,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const time = self.progress * tl.duration();
              let i = 0;
              for (let k = 0; k < marks.length; k++) if (time >= marks[k].at) i = k;
              driver.current.step = i;
              driver.current.phase = time >= marks[i].told ? 1 : 0;
              setActive((a) => (a === i ? a : i));
              if (fill) gsap.set(fill, { scaleX: self.progress });
            },
            onRefresh: (self) => {
              const D = tl.duration();
              jumps.current = marks.map((m) => self.start + ((m.at + (m.at ? 0.45 : 0)) / D) * (self.end - self.start));
            },
          });
          return () => st.kill();
        }),
      );
    },
    { scope: ref, dependencies: [staged], revertOnUpdate: true },
  );

  if (!n) return null;

  const go = (i: number) => {
    const y = jumps.current[i];
    if (y != null) scrollToY(y + 2);
  };

  return (
    <section ref={ref} className={f.debrief} aria-labelledby="debrief-title" data-staged={staged}>
      <div className={f.debriefStage} ref={stageRef}>
        <div className="wrap">
          <div className={f.debriefHead}>
            <p className={f.kicker}>
              <span aria-hidden />
              Digi&rsquo;s debrief
            </p>
            <h2 id="debrief-title" className={f.debriefTitle} data-debrief-title>
              What {client} needed. <span className={f.tail}>What we did.</span>
            </h2>
          </div>

          <div className={f.debriefGrid}>
            <div className={f.digiCol}>
              <div
                ref={boxRef}
                className={f.digiBox}
                data-ready={ready}
                onClick={() => {
                  driver.current.boop++;
                }}
              >
                {use3D && near && <Narrator driver={driver} accent={accent} onReady={() => setReady(true)} />}
                <div className={f.digiPoster} aria-hidden>
                  <RobotFace size={132} />
                </div>
              </div>
              <span className={f.plinth} aria-hidden />
              <p className={f.digiName}>
                <b>Digi</b> walks you through the {client} job
              </p>
            </div>

            <ol className={f.transcript} aria-label={`The ${client} job, point by point`}>
              {pairs.map((p, i) => (
                <li key={p.title} className={f.entry} data-entry data-active={i === active}>
                  <p className={f.entryStep}>
                    Point {pad(i + 1)} <span>/ {pad(n)}</span>
                  </p>
                  <h3 className={f.entryTitle}>{p.title}</h3>
                  <div className={f.bubble} data-bubble="challenge" data-i={i}>
                    <span className={f.bubbleLabel}>{data.challengeLabel}</span>
                    <p>
                      <Words text={p.challenge} />
                    </p>
                  </div>
                  <div className={f.bubble} data-bubble="solution" data-i={i}>
                    <span className={f.bubbleLabel}>
                      <RobotFace size={22} />
                      {data.solutionLabel}
                    </span>
                    <p>
                      <Words text={p.solution} />
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          {staged && (
            <div className={f.debriefFoot}>
              <ol className={f.debriefDots} aria-label="Jump to a point">
                {pairs.map((p, i) => (
                  <li key={p.title}>
                    <button type="button" aria-current={i === active} onClick={() => go(i)}>
                      <span>{pad(i + 1)}</span>
                      <em>{p.title}</em>
                    </button>
                  </li>
                ))}
              </ol>
              <span className={f.debriefTrack} aria-hidden>
                <span className={f.debriefFill} data-debrief-fill />
              </span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
