"use client";

import { useEffect, useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import type { IconType } from "react-icons";
import { FaLinkedin } from "react-icons/fa6";
import {
  SiFacebook,
  SiFigma,
  SiGoogleads,
  SiGoogleanalytics,
  SiGooglesearchconsole,
  SiGoogletagmanager,
  SiInstagram,
  SiNextdotjs,
  SiReact,
  SiShopify,
  SiSketch,
  SiTiktok,
  SiYoutube,
} from "react-icons/si";
import { gsap, ScrollTrigger } from "@/lib/gsap";

/* ————————————————————————————————————————————————————————————————
   TECHNOLOGY STACK — "the loop".

   Fourteen platforms, filed under the five jobs they do, and the jobs
   run in a loop: design it, build it, get it found, reach people,
   measure it — and round again. So the stack is set as a dial: a thin
   ring with fine ticks, the fourteen marks around it in five groups,
   most of it running off the right edge of the screen. The stage
   pins and the dial turns with the scroll, clockwise, so its near
   side travels up with the page, bringing one group at a time to a
   lime marker. That group lights in full colour and its job reads
   beside it; a lime arc spans exactly the group in view. After the
   fifth, the dial carries on round to where it began: "Fourteen
   platforms. One measurement loop."

   One continuous value drives the dial, the lit marks, the arc and
   the words, and each moving part is its own compositor layer moved by
   transform or opacity, so the turn never repaints the page. Narrow
   screens, short screens and reduced motion get the jobs as lists.
   ———————————————————————————————————————————————————————————————— */

type Tool = { name: string; role: string; icon: IconType; brand: string };
type Job = { id: string; title: string; tools: Tool[] };

const JOBS: Job[] = [
  {
    id: "design",
    title: "Design it.",
    tools: [
      { name: "Figma", role: "Design system", icon: SiFigma, brand: "#F24E1E" },
      { name: "Sketch", role: "Graphic design", icon: SiSketch, brand: "#F7B500" },
    ],
  },
  {
    id: "build",
    title: "Build it.",
    tools: [
      { name: "Next.js", role: "Web builds", icon: SiNextdotjs, brand: "#FFFFFF" },
      { name: "React", role: "Interfaces", icon: SiReact, brand: "#61DAFB" },
      { name: "Shopify", role: "Commerce", icon: SiShopify, brand: "#95BF47" },
    ],
  },
  {
    id: "found",
    title: "Get found.",
    tools: [
      { name: "Search Console", role: "SEO health", icon: SiGooglesearchconsole, brand: "#458CF5" },
      { name: "Google Ads", role: "Paid search", icon: SiGoogleads, brand: "#4285F4" },
    ],
  },
  {
    id: "reach",
    title: "Reach people.",
    tools: [
      { name: "Facebook", role: "Paid social", icon: SiFacebook, brand: "#0866FF" },
      { name: "Instagram", role: "Social reach", icon: SiInstagram, brand: "#E4405F" },
      { name: "LinkedIn", role: "B2B social", icon: FaLinkedin, brand: "#0A66C2" },
      { name: "TikTok", role: "Short video", icon: SiTiktok, brand: "#FFFFFF" },
      { name: "YouTube", role: "Video ads", icon: SiYoutube, brand: "#FF0000" },
    ],
  },
  {
    id: "measure",
    title: "Measure it.",
    tools: [
      { name: "GA4", role: "Measurement", icon: SiGoogleanalytics, brand: "#E37400" },
      { name: "GTM", role: "Tracking", icon: SiGoogletagmanager, brand: "#246FDB" },
    ],
  },
];

const TOOL_COUNT = JOBS.reduce((n, j) => n + j.tools.length, 0);

/* Angles on the dial, in degrees, clockwise from three o'clock.
   Marks within a job sit STEP apart; jobs are separated by GAP, which
   takes up whatever is left of the full turn so the loop closes. */
const STEP = 22;
const GAP = (360 - STEP * (TOOL_COUNT - JOBS.length)) / JOBS.length;
const MARKS = (() => {
  const out: { job: number; tool: Tool; angle: number }[] = [];
  let a = 0;
  JOBS.forEach((job, j) => {
    job.tools.forEach((tool, t) => {
      out.push({ job: j, tool, angle: a });
      a -= t < job.tools.length - 1 ? STEP : GAP;
    });
  });
  return out;
})();
/** Each job's centre, and its span, on the dial. */
const CENTRES = JOBS.map((_, j) => {
  const as = MARKS.filter((m) => m.job === j).map((m) => m.angle);
  return (Math.max(...as) + Math.min(...as)) / 2;
});
const SPANS = JOBS.map((job) => STEP * (job.tools.length - 1));
/** The dial turn that brings job j to the marker at nine o'clock. */
const TURN = CENTRES.map((c) => 180 - c);

/* The stage's clock (pinned): 0–4 one step per job, 4–5 on round to
   the start, then a short rest. The dial itself is drawn in before the
   pin, as the stage scrolls up into view. */
const LOOP = JOBS.length - 1;
const SPAN = LOOP + 1.35;
const STEP_VH = 0.72;
const HOLD = 0.1;
const TICKS = 72;

const FOG = "#A7BCD2";
const LIME = "#CEDB58";
const pad = (n: number) => String(n).padStart(2, "0");
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (v: number) => v * v * (3 - 2 * v);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const rad = (d: number) => (d * Math.PI) / 180;

function settle(q: number) {
  const k = Math.floor(q);
  const f = q - k;
  if (f <= HOLD) return k;
  if (f >= 1 - HOLD) return k + 1;
  const t = (f - HOLD) / (1 - 2 * HOLD);
  return k + 0.5 - Math.cos(Math.PI * t) / 2;
}

function Intro() {
  return (
    <div
      data-ts-intro
      className="mx-auto grid max-w-[1400px] gap-8 px-5 sm:px-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:items-end lg:px-[4vw]"
    >
      <h2
        id="ts-heading"
        className="font-display text-[clamp(2.3rem,4.4vw,4.6rem)] font-medium leading-[1] tracking-[-0.035em] !text-white"
      >
        The right tools
        <br />
        for the right job.
      </h2>
      <p className="max-w-[27rem] text-[16px] leading-[1.65] lg:justify-self-end lg:pb-2" style={{ color: FOG }}>
        We work across proven platforms, frameworks, and technologies, choosing the stack that best
        fits your business, your goals, and what we’re building.
      </p>
    </div>
  );
}

function ToolRow({ tool }: { tool: Tool }) {
  return (
    <li className="grid grid-cols-[28px_minmax(0,1fr)_auto] items-center gap-4 border-b border-white/[0.1] py-3.5">
      <tool.icon aria-hidden className="h-[18px] w-[18px]" style={{ color: tool.brand }} />
      <span className="font-display text-[clamp(1.15rem,1.45vw,1.4rem)] font-medium tracking-[-0.01em] text-white">
        {tool.name}
      </span>
      <span className="text-[14px]" style={{ color: FOG }}>
        {tool.role}
      </span>
    </li>
  );
}

/* ——————————————————————————————————————————— the dial (wide screens) ———— */

function Dial() {
  const stageRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const stage = stageRef.current;
      if (!stage) return;
      const $ = <T extends Element = HTMLElement>(s: string) => stage.querySelector<T>(s)!;
      const ringSvg = $<SVGSVGElement>("[data-ring-svg]");
      const ring = $<SVGCircleElement>("[data-ring]");
      const pointer = $<SVGLineElement>("[data-pointer]");
      const tickBox = $("[data-ticks]");
      const tickSvg = tickBox.querySelector("svg")!;
      const tickPath = tickBox.querySelector("path")!;
      const arcBox = $("[data-arc]");
      const arcSvg = arcBox.querySelector("svg")!;
      const arcPath = arcBox.querySelector("path")!;
      const marks = Array.from(stage.querySelectorAll<HTMLElement>("[data-mark]")).map((el) => ({
        el,
        lit: el.querySelector<HTMLElement>("[data-mark-lit]")!,
      }));
      const panels = Array.from(stage.querySelectorAll<HTMLElement>("[data-panel]")).map((el) => ({
        el,
        title: el.querySelector<HTMLElement>("[data-p-title]"),
        list: el.querySelector<HTMLElement>("[data-p-list]"),
      }));

      /* Everything that moves each frame is its own compositor layer and
         moves by transform or opacity only: the ticks turn as one layer,
         the marks translate, the arc and the lit states fade. Geometry
         (SVG paths) is written on measure, and the arc's path only while
         it is invisible, so scrolling never repaints the page. */
      let W = 1;
      let H = 1;
      let cx = 0;
      let cy = 0;
      let R = 1;
      let m = 60;
      let circ = 1;
      let box = 1;
      const measure = () => {
        W = stage.offsetWidth;
        H = stage.offsetHeight;
        R = Math.min(H * 0.41, W * 0.3, 410);
        cx = W * 0.8;
        cy = H * 0.54;
        m = marks[0]?.el.offsetWidth || 60;
        circ = 2 * Math.PI * R;
        ringSvg.setAttribute("viewBox", `0 0 ${W} ${H}`);
        ring.setAttribute("cx", String(cx));
        ring.setAttribute("cy", String(cy));
        ring.setAttribute("r", String(R));
        ring.style.strokeDasharray = `${circ}`;
        // Drawn from the marker, so the visible side of the dial comes first.
        ring.setAttribute("transform", `rotate(180 ${cx} ${cy})`);
        pointer.setAttribute("x1", String(cx - R - 34));
        pointer.setAttribute("x2", String(cx - R - 12));
        pointer.setAttribute("y1", String(cy));
        pointer.setAttribute("y2", String(cy));

        // The ticks and the arc live in a square around the dial's centre.
        box = 2 * (R + 26);
        for (const el of [tickBox, arcBox]) {
          el.style.left = `${cx - box / 2}px`;
          el.style.top = `${cy - box / 2}px`;
          el.style.width = `${box}px`;
          el.style.height = `${box}px`;
        }
        for (const svg of [tickSvg, arcSvg]) svg.setAttribute("viewBox", `0 0 ${box} ${box}`);
        const c = box / 2;
        let d = "";
        for (let i = 0; i < TICKS; i++) {
          const a = rad((i * 360) / TICKS);
          const r1 = R + 10;
          const r2 = R + (i % 6 === 0 ? 20 : 15);
          d += `M${(c + r1 * Math.cos(a)).toFixed(1)} ${(c + r1 * Math.sin(a)).toFixed(1)}L${(c + r2 * Math.cos(a)).toFixed(1)} ${(c + r2 * Math.sin(a)).toFixed(1)}`;
        }
        tickPath.setAttribute("d", d);
        arcJob = -1;
      };

      /** The lime arc for job j: its span, centred on the marker. */
      let arcJob = -1;
      const drawArc = (j: number) => {
        if (j === arcJob) return;
        arcJob = j;
        const half = (SPANS[j] + 16) / 2;
        const c = box / 2;
        const a0 = rad(180 - half);
        const a1 = rad(180 + half);
        arcPath.setAttribute(
          "d",
          `M${(c + R * Math.cos(a0)).toFixed(2)} ${(c + R * Math.sin(a0)).toFixed(2)}A${R} ${R} 0 0 1 ${(c + R * Math.cos(a1)).toFixed(2)} ${(c + R * Math.sin(a1)).toFixed(2)}`,
        );
      };

      let progress = 0;
      let arriving = 0;
      let lastActive = -2;
      const render = () => {
        const q = progress * SPAN;
        const arrive = smooth(arriving);
        const ready = smooth(clamp01((arriving - 0.7) / 0.3));

        // One continuous value, r, drives everything: 0–4 across the jobs,
        // easing between them with a short hold on each.
        const r = settle(Math.min(Math.max(q, 0), JOBS.length - 1));
        const k = Math.min(Math.floor(r), JOBS.length - 2);
        const f = r - k;
        const round = smooth(clamp01((q - LOOP - 0.1) / 0.85));
        let phi = lerp(TURN[k], TURN[k + 1], f);
        phi = lerp(phi, TURN[0] + 360, round);
        phi -= (1 - arrive) * 70;

        ring.style.strokeDashoffset = `${(circ * (1 - arrive)).toFixed(1)}`;
        pointer.style.opacity = arrive.toFixed(3);
        tickBox.style.opacity = arrive.toFixed(3);
        tickBox.style.transform = `rotate(${phi.toFixed(3)}deg)`;

        // Marks light as they come into the marker's window and fade as
        // they leave it; the window widens and narrows with the job.
        const win = lerp(SPANS[k], SPANS[k + 1], f) / 2 + 9;
        marks.forEach((mk, i) => {
          const a = MARKS[i].angle + phi;
          const x = cx + R * Math.cos(rad(a)) - m / 2;
          const y = cy + R * Math.sin(rad(a)) - m / 2;
          mk.el.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0)`;
          mk.el.style.opacity = smooth(clamp01(arriving * 1.7 - i * 0.045)).toFixed(3);
          const off = Math.abs(((((a - 180) % 360) + 540) % 360) - 180);
          const lit = Math.max(1 - smooth(clamp01((off - win) / 16)), round) * ready;
          mk.lit.style.opacity = lit.toFixed(3);
        });

        // The arc is there only while a job sits at the marker.
        const near = Math.round(r);
        drawArc(near);
        const locked = 1 - smooth(clamp01(Math.min(f, 1 - f) / 0.2));
        arcBox.style.opacity = (locked * (1 - round) * ready).toFixed(3);

        // The words glide with the dial: up and out as it turns on, up
        // and in with the next. The list trails the title a touch.
        panels.forEach((p, j) => {
          if (j < JOBS.length) {
            const d = r - j;
            const o = (1 - smooth(clamp01(Math.abs(d) / 0.42))) * (1 - round) * ready;
            p.el.style.opacity = o.toFixed(3);
            p.el.style.visibility = o > 0.001 ? "" : "hidden";
            if (p.title) p.title.style.transform = `translate3d(0,${(-d * 34).toFixed(2)}px,0)`;
            if (p.list) p.list.style.transform = `translate3d(0,${(-d * 58).toFixed(2)}px,0)`;
          } else {
            p.el.style.opacity = round.toFixed(3);
            p.el.style.visibility = round > 0.001 ? "" : "hidden";
            p.el.style.transform = `translate3d(0,${((1 - round) * 30).toFixed(2)}px,0)`;
          }
        });

        const active = arriving < 0.75 ? -1 : q >= LOOP + 0.45 ? JOBS.length : near;
        if (active !== lastActive) {
          lastActive = active;
          stage.dataset.state = active === JOBS.length ? "loop" : active < 0 ? "off" : "job";
          panels.forEach((p, i) => (p.el.dataset.active = String(i === active)));
        }
      };

      measure();
      // The dial draws itself in as the stage rises into view...
      const arrival = ScrollTrigger.create({
        trigger: stage,
        start: "top 88%",
        end: "top top",
        onUpdate: (self) => {
          arriving = self.progress;
          render();
        },
      });
      // ...then holds while the scroll turns it.
      const st = ScrollTrigger.create({
        trigger: stage,
        start: "top top",
        end: () => "+=" + window.innerHeight * STEP_VH * SPAN,
        pin: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          progress = self.progress;
          render();
        },
        onRefresh: (self) => {
          measure();
          lastActive = -2;
          progress = self.progress;
          render();
        },
      });
      arriving = arrival.progress;
      progress = st.progress;
      render();
    },
    { scope: stageRef },
  );

  return (
    <div
      ref={stageRef}
      data-state="off"
      className="relative h-svh min-h-[620px] overflow-hidden"
    >
      {/* The ring and the marker: drawn once, still while the dial turns */}
      <svg
        data-ring-svg
        aria-hidden
        className="pointer-events-none absolute inset-0 h-full w-full [will-change:transform]"
      >
        <circle data-ring fill="none" stroke="rgba(232,236,242,0.14)" strokeWidth="1" />
        <line data-pointer stroke={LIME} strokeWidth="2" strokeLinecap="round" style={{ opacity: 0 }} />
      </svg>

      {/* The ticks, turning as one layer */}
      <div data-ticks aria-hidden className="pointer-events-none absolute opacity-0 [will-change:transform,opacity]">
        <svg className="h-full w-full overflow-visible">
          <path fill="none" stroke="rgba(232,236,242,0.16)" strokeWidth="1" />
        </svg>
      </div>

      {/* The arc that locks onto the job at the marker */}
      <div data-arc aria-hidden className="pointer-events-none absolute opacity-0 [will-change:opacity]">
        <svg className="h-full w-full overflow-visible">
          <path fill="none" stroke={LIME} strokeWidth="2" strokeLinecap="round" />
        </svg>
      </div>

      {/* The fourteen marks on the dial */}
      <div aria-hidden>
        {MARKS.map(({ tool }) => (
          <div
            key={tool.name}
            data-mark
            className="absolute left-0 top-0 h-[clamp(50px,4.4vw,62px)] w-[clamp(50px,4.4vw,62px)] opacity-0 [will-change:transform,opacity]"
            title={tool.name}
          >
            <div className="absolute inset-0 grid place-items-center rounded-full bg-[#0B1522] text-[#44556B] ring-1 ring-white/[0.08]">
              <tool.icon className="h-[44%] w-[44%]" />
            </div>
            {/* In the light: the same mark in its own colour, faded over */}
            <div
              data-mark-lit
              className="absolute inset-0 grid place-items-center rounded-full bg-[#111F33] opacity-0 ring-1 ring-white/[0.3] [will-change:opacity]"
              style={{ color: tool.brand }}
            >
              <tool.icon className="h-[44%] w-[44%]" />
            </div>
          </div>
        ))}
      </div>

      {/* The jobs, read beside the marker */}
      <ol className="absolute left-[4vw] top-[54%] grid w-[min(40vw,560px)] -translate-y-1/2">
        {JOBS.map((job, j) => (
          <li
            key={job.id}
            data-panel
            data-active="false"
            className="col-start-1 row-start-1 self-center opacity-0 [will-change:opacity]"
            aria-labelledby={`ts-job-${job.id}`}
          >
            <div data-p-title className="[will-change:transform]">
              <p className="font-mono text-[12.5px] tracking-[0.14em] text-white">
                {pad(j + 1)} <span style={{ color: FOG }}>/ {pad(JOBS.length)}</span>
              </p>
              <h3
                id={`ts-job-${job.id}`}
                className="mt-3 font-display text-[clamp(2.4rem,4.2vw,4.3rem)] font-medium leading-[1] tracking-[-0.035em] !text-white"
              >
                {job.title}
              </h3>
            </div>
            <ul data-p-list className="mt-7 border-t border-white/[0.1] [will-change:transform]">
              {job.tools.map((tool) => (
                <ToolRow key={tool.name} tool={tool} />
              ))}
            </ul>
          </li>
        ))}
        {/* Once the dial has come full circle */}
        <li
          data-panel
          data-active="false"
          aria-hidden
          className="col-start-1 row-start-1 self-center opacity-0 [will-change:transform,opacity]"
        >
          <p className="font-display text-[clamp(2.1rem,3.4vw,3.5rem)] font-medium leading-[1.04] tracking-[-0.035em] text-white">
            Fourteen platforms.
            <br />
            <span style={{ color: FOG }}>One measurement loop</span>
            <span style={{ color: LIME }}>.</span>
          </p>
        </li>
      </ol>
    </div>
  );
}

/* ——————————————————————————— the list (narrow, short, reduced motion) ———— */

function JobList({ motion }: { motion: boolean }) {
  const ref = useRef<HTMLOListElement>(null);

  useGSAP(
    () => {
      if (!motion) return;
      gsap.utils.toArray<HTMLElement>("[data-job]").forEach((job) => {
        const q = gsap.utils.selector(job);
        gsap
          .timeline({
            defaults: { ease: "expo.out" },
            scrollTrigger: { trigger: job, start: "top 80%", once: true },
          })
          .from(q("[data-job-title]"), { y: 22, opacity: 0, duration: 0.9 })
          .from(q("li"), { y: 14, opacity: 0, duration: 0.7, stagger: 0.05 }, 0.12);
      });
    },
    { scope: ref, dependencies: [motion] },
  );

  return (
    <ol
      ref={ref}
      className="mx-auto mt-[clamp(56px,9vh,96px)] grid max-w-[1400px] gap-x-12 gap-y-14 px-5 sm:px-8 md:grid-cols-2 lg:px-[4vw]"
    >
      {JOBS.map((job, j) => (
        <li key={job.id} data-job aria-labelledby={`ts-list-${job.id}`}>
          <div data-job-title>
            <p className="font-mono text-[12.5px] tracking-[0.14em] text-white">
              {pad(j + 1)} <span style={{ color: FOG }}>/ {pad(JOBS.length)}</span>
            </p>
            <h3
              id={`ts-list-${job.id}`}
              className="mt-2.5 font-display text-[clamp(1.9rem,6vw,2.8rem)] font-medium leading-[1] tracking-[-0.03em] !text-white"
            >
              {job.title}
            </h3>
          </div>
          <ul className="mt-5 border-t border-white/[0.1]">
            {job.tools.map((tool) => (
              <ToolRow key={tool.name} tool={tool} />
            ))}
          </ul>
        </li>
      ))}
    </ol>
  );
}

/* ——————————————————————————————————————————————————————— section ———— */

export default function TechStack() {
  const ref = useRef<HTMLElement>(null);
  // Server render and first paint are the list; wide, tall,
  // motion-friendly screens swap to the dial once mounted.
  const [env, setEnv] = useState({ dial: false, motion: false });

  useEffect(() => {
    const room = window.matchMedia("(min-width: 1024px) and (min-height: 620px)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setEnv({ dial: room.matches && !reduced.matches, motion: !reduced.matches });
    update();
    room.addEventListener("change", update);
    reduced.addEventListener("change", update);
    return () => {
      room.removeEventListener("change", update);
      reduced.removeEventListener("change", update);
    };
  }, []);

  useGSAP(
    () => {
      if (!env.motion) return;
      gsap.from("[data-ts-intro] > *", {
        y: 24,
        opacity: 0,
        duration: 0.9,
        stagger: 0.1,
        ease: "expo.out",
        scrollTrigger: { trigger: "[data-ts-intro]", start: "top 85%", once: true },
      });
    },
    { scope: ref, dependencies: [env.motion] },
  );

  return (
    <section
      ref={ref}
      id="stack"
      aria-labelledby="ts-heading"
      className={`relative -mt-px bg-[#070D16] pt-[clamp(80px,12vh,140px)] text-white ${
        env.dial ? "pb-[clamp(56px,8vh,90px)]" : "pb-[clamp(110px,16vh,170px)]"
      }`}
    >
      <Intro />
      {env.dial ? <Dial /> : <JobList motion={env.motion} />}
    </section>
  );
}
