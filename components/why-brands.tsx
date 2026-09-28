"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { useGSAP } from "@gsap/react";
import { gsap, ScrollTrigger } from "@/lib/gsap";

/* ————————————————————————————————————————————————————————————————
   WHY DIGI CLICKS — "the join".

   "We connect the dots", staged. The headline opens surrounded by six
   photographs cut as small round dots, scattered across the stage.
   The stage pins; the headline lifts away and the dots drift into one
   row, where a thin lime line joins them. Then they grow and meet
   edge to edge: six dots become one continuous band. Reading across
   it, each segment takes the light in turn while its principle reads
   beneath, and a lime rule tracks along the band's lower edge. When
   the last one has been read, the whole band lights together and the
   rule runs its full length: "We connect the dots."

   Segment widths never change (the approach strip owns that move);
   the story here is circles becoming one surface. Scroll-linked work
   is transform, clip-path and opacity; the text swaps on a state
   attribute with CSS transitions. Narrow screens, short screens and
   reduced motion get the six principles as a chain of dots joined by
   a line down the left.
   ———————————————————————————————————————————————————————————————— */

type Principle = {
  id: string;
  label: string;
  title: string;
  copy: string;
  img: string;
  /** object-position for the band's tall segments. */
  focus: string;
  /** The subject, as a point in the segment (0–1), that the dot is
      centred on before the band forms. */
  dot: [number, number];
};

const PRINCIPLES: Principle[] = [
  {
    id: "strategic",
    label: "Strategic thinking",
    title: "Objectives first.",
    copy: "Every project starts with understanding what your business needs to achieve. That objective guides the strategy, creative, technology, and decisions that follow.",
    img: "/images/office-remote.webp",
    focus: "70% 50%",
    dot: [0.5, 0.4],
  },
  {
    id: "creative",
    label: "Creative excellence",
    title: "Design that makes an impact.",
    copy: "We create thoughtful, modern visuals that strengthen how your brand is perceived and make every customer touchpoint more engaging, consistent, and memorable.",
    img: "/images/generated/home-design-4k.webp",
    focus: "44% 50%",
    dot: [0.47, 0.33],
  },
  {
    id: "transparent",
    label: "Transparent communication",
    title: "Clarity at every step.",
    copy: "You always know what we are working on, why we are doing it, and what comes next. Clear timelines, open communication, and straightforward reporting keep you informed at every stage.",
    img: "/images/studio-digi-clicks-brand.webp",
    focus: "63% 45%",
    dot: [0.3, 0.68],
  },
  {
    id: "results",
    label: "Results-focused execution",
    title: "Measure. Learn. Improve.",
    copy: "We track what happens after the work goes live. Performance insights help us understand what’s working, identify what can improve, and make smarter decisions as we move forward.",
    img: "/images/dashboard.webp",
    focus: "50% 50%",
    dot: [0.5, 0.45],
  },
  {
    id: "scalable",
    label: "Scalable solutions",
    title: "Grow without starting over.",
    copy: "Your digital foundation should evolve with your business. We create flexible solutions that can expand, adapt, and support new opportunities as they emerge.",
    img: "/images/webdev.webp",
    focus: "56% 50%",
    dot: [0.46, 0.5],
  },
  {
    id: "partners",
    label: "Long-term partnerships",
    title: "We stay invested.",
    copy: "We take the time to understand your business beyond the immediate project, building relationships that allow the strategy, work, and results to get stronger over time.",
    img: "/images/generated/approach-team-v2.webp",
    focus: "68% 50%",
    dot: [0.25, 0.33],
  },
];

const INTRO =
  "We take the time to understand where your business is, where you want it to go, and what digital capabilities can actually help you get there.";

const FOG = "#A7BCD2";
const LIME = "#CEDB58";
const pad = (n: number) => String(n).padStart(2, "0");

/** Where each dot waits before the stage runs, as shares of the stage,
    and how large it is against its full dot size. */
const SCATTER: { x: number; y: number; s: number }[] = [
  { x: 0.12, y: 0.28, s: 0.8 },
  { x: 0.33, y: 0.18, s: 0.6 },
  { x: 0.85, y: 0.22, s: 0.86 },
  { x: 0.11, y: 0.76, s: 0.66 },
  { x: 0.67, y: 0.84, s: 0.8 },
  { x: 0.9, y: 0.63, s: 0.62 },
];
/** How far the photograph is enlarged inside a dot. */
const DOT_ZOOM = 1.4;

/* The stage's clock, in steps:
   0–0.25 hold on the headline · 0.25–1.25 gather into a row ·
   1.25–2.25 grow and join · 2.25–7.25 read across the six ·
   8.25 on, the whole band lit. */
const GATHER = 0.25;
const JOIN = 1.25;
const READ = 2.25;
const DONE = READ + PRINCIPLES.length;
const SPAN = DONE + 0.6;
const STEP_VH = 0.6;
const HOLD = 0.16;
const CORNER = 18;

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (v: number) => v * v * (3 - 2 * v);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Ease between principles and hold each one for a beat. */
function settle(q: number) {
  const k = Math.floor(q);
  const f = q - k;
  if (f <= HOLD) return k;
  if (f >= 1 - HOLD) return k + 1;
  const t = (f - HOLD) / (1 - 2 * HOLD);
  return k + 0.5 - Math.cos(Math.PI * t) / 2;
}

function Heading({ className = "" }: { className?: string }) {
  return (
    <h2
      id="why-heading"
      className={`font-display font-medium leading-[1] tracking-[-0.035em] !text-white ${className}`}
    >
      We don’t just deliver services.
      <br />
      We connect the dots<span style={{ color: LIME }}>.</span>
    </h2>
  );
}

/* ——————————————————————————————————————————— the join (wide screens) ———— */

function Join() {
  const stageRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const stage = stageRef.current;
      if (!stage) return;
      const $ = <T extends Element = HTMLElement>(s: string) => stage.querySelector<T>(s)!;
      const band = $("[data-band]");
      const head = $("[data-head]");
      const line = $<SVGPolylineElement>("[data-line]");
      const svg = $<SVGSVGElement>("[data-line-svg]");
      const marker = $("[data-marker]");
      const segs = Array.from(stage.querySelectorAll<HTMLElement>("[data-seg]")).map((el) => ({
        el,
        img: el.querySelector<HTMLElement>("[data-seg-img]")!,
      }));
      const panels = Array.from(stage.querySelectorAll<HTMLElement>("[data-panel]"));

      /* ——— Geometry, measured on every refresh ——— */
      let W = 1;
      let H = 1;
      let bx = 0;
      let by = 0;
      let bw = 1;
      let bh = 1;
      let sw = 1;
      let D = 100;
      let lineLen = 1;
      const measure = () => {
        W = stage.offsetWidth;
        H = stage.offsetHeight;
        bx = band.offsetLeft;
        by = band.offsetTop;
        bw = band.offsetWidth;
        bh = band.offsetHeight;
        sw = bw / segs.length;
        D = Math.min(sw * 0.72, Math.max(88, W * 0.088), 140);
        svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
        const pts = segs.map((_, i) => `${(bx + sw * (i + 0.5)).toFixed(1)},${(by + bh / 2).toFixed(1)}`);
        line.setAttribute("points", pts.join(" "));
        lineLen = sw * (segs.length - 1);
        line.style.strokeDasharray = `${lineLen}`;
      };

      let lastActive = -2;
      const render = (progress: number) => {
        const q = progress * SPAN;

        // The headline lifts away as the dots begin to move.
        const lift = smooth(clamp01((q - GATHER) / 0.5));
        head.style.opacity = (1 - lift).toFixed(4);
        head.style.transform = `translate3d(0,${(-lift * 70).toFixed(1)}px,0)`;
        head.style.visibility = lift >= 1 ? "hidden" : "";

        const j = smooth(clamp01((q - JOIN) / 1));
        segs.forEach((s, i) => {
          const sc = SCATTER[i];
          // Each dot sets off a beat after the one before it.
          const g = smooth(clamp01((q - GATHER - 0.05 - i * 0.06) / 0.72));
          const cx = bx + sw * (i + 0.5);
          const cy = by + bh / 2;
          const x = lerp(sc.x * W, cx, g) - cx;
          const y = lerp(sc.y * H, cy, g) - cy;
          const d = D * lerp(sc.s, 1, g);
          const iv = ((bh - d) / 2) * (1 - j);
          const ih = ((sw - d) / 2) * (1 - j);
          const r = d / 2;
          const outL = i === 0 ? CORNER : 0;
          const outR = i === segs.length - 1 ? CORNER : 0;
          const tl = lerp(r, outL, j);
          const tr = lerp(r, outR, j);
          s.el.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0)`;
          s.el.style.clipPath = `inset(${iv.toFixed(2)}px ${ih.toFixed(2)}px round ${tl.toFixed(2)}px ${tr.toFixed(2)}px ${tr.toFixed(2)}px ${tl.toFixed(2)}px)`;
          // Inside a dot the photograph is enlarged and centred on its
          // subject; both settle as the band forms.
          const [px, py] = PRINCIPLES[i].dot;
          const z = lerp(DOT_ZOOM, 1, j);
          const ox = -(px - 0.5) * DOT_ZOOM * 100 * (1 - j);
          const oy = -(py - 0.5) * DOT_ZOOM * 100 * (1 - j);
          s.img.style.transform = `translate3d(${ox.toFixed(2)}%,${oy.toFixed(2)}%,0) scale(${z.toFixed(4)})`;
        });

        // The line that joins the row, drawn as the dots arrive.
        const draw = clamp01((q - (GATHER + 0.62)) / 0.45);
        line.style.strokeDashoffset = `${(lineLen * (1 - draw)).toFixed(1)}`;
        line.style.opacity = (draw > 0 ? 1 - smooth(clamp01((q - JOIN - 0.1) / 0.35)) : 0).toFixed(4);

        // Reading across: the rule tracks the segment in the light, then
        // runs the band's full length once all six have been read.
        const reading = q >= READ - 0.15;
        const rr = settle(Math.min(Math.max(q - READ, 0), PRINCIPLES.length - 1));
        const end = smooth(clamp01((q - DONE) / 0.3));
        marker.style.opacity = smooth(clamp01((q - (READ - 0.2)) / 0.3)).toFixed(4);
        marker.style.transform = `translate3d(${(rr * sw * (1 - end)).toFixed(2)}px,0,0) scaleX(${lerp(1 / segs.length, 1, end).toFixed(4)})`;

        const active = !reading ? -1 : q >= DONE ? PRINCIPLES.length : Math.round(rr);
        if (active !== lastActive) {
          lastActive = active;
          stage.dataset.reading = String(active >= 0 && active < PRINCIPLES.length);
          segs.forEach((s, i) => (s.el.dataset.active = String(i === active)));
          panels.forEach((p, i) => (p.dataset.active = String(i === active)));
        }
      };

      measure();
      const st = ScrollTrigger.create({
        trigger: stage,
        start: "top top",
        end: () => "+=" + window.innerHeight * STEP_VH * SPAN,
        pin: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => render(self.progress),
        onRefresh: (self) => {
          measure();
          lastActive = -2;
          render(self.progress);
        },
      });
      render(st.progress);

      // Fetch and decode the photographs before the stage arrives.
      ScrollTrigger.create({
        trigger: stage,
        start: "top bottom+=1400",
        once: true,
        onEnter: () =>
          stage.querySelectorAll("img").forEach((img) => {
            img.loading = "eager";
            img.decode?.().catch(() => {});
          }),
      });
    },
    { scope: stageRef },
  );

  return (
    <div ref={stageRef} data-reading="false" className="group/stage relative h-svh min-h-[640px] overflow-hidden">
      {/* The band: six segments, which start life as scattered dots */}
      <div
        data-band
        aria-hidden
        className="absolute inset-x-0 top-[clamp(104px,14.5vh,140px)] mx-auto h-[min(43vh,440px)] w-[min(92vw,1320px)]"
      >
        {PRINCIPLES.map((p, i) => (
          <div
            key={p.id}
            data-seg
            data-active="false"
            className="group/seg absolute top-0 h-full overflow-hidden will-change-transform"
            style={{ left: `${(i * 100) / PRINCIPLES.length}%`, width: `${100 / PRINCIPLES.length}%` }}
          >
            <div data-seg-img className="absolute inset-0 will-change-transform">
              <div className="absolute inset-0 transition-transform duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-data-[active=true]/seg:scale-[1.06]">
                <Image
                  src={p.img}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 16vw, 30vw"
                  className="object-cover"
                  style={{ objectPosition: p.focus }}
                />
              </div>
            </div>
            {/* One cast over every photograph, so six sources read as one band */}
            <span className="absolute inset-0 bg-[#0A1528]/[0.16]" />
            {/* Out of the light while another is being read */}
            <span className="absolute inset-0 bg-[#070D16] opacity-0 transition-opacity duration-700 group-data-[reading=true]/stage:opacity-[0.64] group-data-[active=true]/seg:!opacity-0" />
          </div>
        ))}
        {/* The rule along the band's lower edge */}
        <span
          data-marker
          className="absolute -bottom-4 left-0 h-[2px] w-full origin-left rounded-full opacity-0"
          style={{ background: LIME }}
        />
      </div>

      {/* The line that joins the row */}
      <svg data-line-svg aria-hidden className="pointer-events-none absolute inset-0 h-full w-full">
        <polyline
          data-line
          fill="none"
          stroke={LIME}
          strokeWidth="1.5"
          strokeLinecap="round"
          style={{ opacity: 0 }}
        />
      </svg>

      {/* The opening: the headline among the dots */}
      <div
        data-head
        className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-8 text-center"
      >
        <Heading className="text-[clamp(2.6rem,4.9vw,5.1rem)]" />
        <p className="mt-7 max-w-[34rem] text-[17px] leading-[1.65]" style={{ color: FOG }}>
          {INTRO}
        </p>
      </div>

      {/* The principles, read beneath the band */}
      <ol
        className="absolute inset-x-0 top-[calc(clamp(104px,14.5vh,140px)+min(43vh,440px)+clamp(44px,6.5vh,64px))] mx-auto grid w-[min(92vw,1320px)]"
      >
        {PRINCIPLES.map((p, i) => (
          <li
            key={p.id}
            data-panel
            data-active="false"
            className="group/panel col-start-1 row-start-1 grid grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] items-start gap-x-[5vw]"
          >
            <div className="translate-y-3 opacity-0 transition-[opacity,transform] duration-300 group-data-[active=true]/panel:translate-y-0 group-data-[active=true]/panel:opacity-100 group-data-[active=true]/panel:duration-700 group-data-[active=true]/panel:delay-100 group-data-[active=true]/panel:ease-[cubic-bezier(0.22,1,0.36,1)]">
              <p className="flex items-center gap-3 text-[13.5px]" style={{ color: FOG }}>
                <span className="font-mono tracking-[0.12em] text-white">
                  {pad(i + 1)} / {pad(PRINCIPLES.length)}
                </span>
                {p.label}
              </p>
              <h3 className="mt-3 font-display text-[clamp(2rem,3.3vw,3.4rem)] font-medium leading-[1] tracking-[-0.03em] !text-white">
                {p.title}
              </h3>
            </div>
            <p
              className="translate-y-3 pt-7 text-[16px] leading-[1.65] opacity-0 transition-[opacity,transform] duration-300 group-data-[active=true]/panel:translate-y-0 group-data-[active=true]/panel:opacity-100 group-data-[active=true]/panel:duration-700 group-data-[active=true]/panel:delay-200 group-data-[active=true]/panel:ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{ color: FOG }}
            >
              {p.copy}
            </p>
          </li>
        ))}
        {/* When all six have been read */}
        <li
          data-panel
          data-active="false"
          aria-hidden
          className="group/panel col-start-1 row-start-1 flex justify-center"
        >
          <p className="translate-y-3 font-display text-[clamp(2rem,3.3vw,3.4rem)] font-medium leading-[1] tracking-[-0.03em] text-white opacity-0 transition-[opacity,transform] duration-300 group-data-[active=true]/panel:translate-y-0 group-data-[active=true]/panel:opacity-100 group-data-[active=true]/panel:duration-700 group-data-[active=true]/panel:delay-100">
            We connect the dots<span style={{ color: LIME }}>.</span>
          </p>
        </li>
      </ol>
    </div>
  );
}

/* ——————————————————————————— the chain (narrow, short, reduced motion) ———— */

function Chain({ motion }: { motion: boolean }) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!motion) return;
      // The line runs down the chain as it scrolls past.
      gsap.fromTo(
        "[data-chain-line]",
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: "none",
          scrollTrigger: { trigger: "[data-chain]", start: "top 70%", end: "bottom 70%", scrub: true },
        },
      );
      gsap.utils.toArray<HTMLElement>("[data-link]").forEach((item) => {
        const q = gsap.utils.selector(item);
        gsap
          .timeline({
            defaults: { ease: "expo.out" },
            scrollTrigger: { trigger: item, start: "top 72%", once: true },
          })
          .fromTo(q("[data-link-dot]"), { scale: 0.4 }, { scale: 1, duration: 1.1 })
          .from(q("[data-link-text] > *"), { y: 16, opacity: 0, duration: 0.8, stagger: 0.06 }, 0.1);
      });
    },
    { scope: ref, dependencies: [motion] },
  );

  return (
    <div ref={ref} className="mx-auto max-w-[1400px] px-5 pt-[clamp(120px,17vh,190px)] sm:px-8 lg:px-[4vw]">
      <Heading className="text-[clamp(2.3rem,6.5vw,4.6rem)]" />
      <p className="mt-6 max-w-[32rem] text-[16px] leading-[1.65]" style={{ color: FOG }}>
        {INTRO}
      </p>

      <ol data-chain className="relative mt-[clamp(56px,9vh,96px)] space-y-12 sm:space-y-14">
        {/* The line that joins the dots, behind them */}
        <span aria-hidden className="absolute bottom-10 left-[31px] top-10 w-px bg-white/[0.1] sm:left-[39px]" />
        <span
          data-chain-line
          aria-hidden
          className="absolute bottom-10 left-[31px] top-10 w-px origin-top sm:left-[39px]"
          style={{ background: LIME }}
        />
        {PRINCIPLES.map((p, i) => (
          <li key={p.id} data-link className="relative grid grid-cols-[64px_minmax(0,1fr)] gap-5 sm:grid-cols-[80px_minmax(0,1fr)] sm:gap-8">
            <div
              data-link-dot
              aria-hidden
              className="relative h-16 w-16 overflow-hidden rounded-full ring-2 ring-[#070D16] sm:h-20 sm:w-20"
            >
              <Image
                src={p.img}
                alt=""
                fill
                sizes="80px"
                className="object-cover"
                style={{ objectPosition: p.focus }}
              />
            </div>
            <div data-link-text className="pt-1">
              <p className="flex items-center gap-3 text-[13.5px]" style={{ color: FOG }}>
                <span className="font-mono tracking-[0.12em] text-white">{pad(i + 1)}</span>
                {p.label}
              </p>
              <h3 className="mt-2.5 font-display text-[clamp(1.7rem,5.6vw,2.6rem)] font-medium leading-[1.02] tracking-[-0.03em] !text-white">
                {p.title}
              </h3>
              <p className="mt-3 max-w-[36rem] text-[15.5px] leading-[1.62]" style={{ color: FOG }}>
                {p.copy}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

/* ——————————————————————————————————————————————————————— section ———— */

export default function WhyBrands() {
  const ref = useRef<HTMLElement>(null);
  // Server render and first paint are the chain; wide, tall,
  // motion-friendly screens swap to the join once mounted.
  const [env, setEnv] = useState({ join: false, motion: false });

  useEffect(() => {
    const room = window.matchMedia("(min-width: 1024px) and (min-height: 640px)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setEnv({ join: room.matches && !reduced.matches, motion: !reduced.matches });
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
      gsap.from("[data-why-close] > *", {
        y: 22,
        opacity: 0,
        duration: 0.9,
        stagger: 0.1,
        ease: "expo.out",
        scrollTrigger: { trigger: "[data-why-close]", start: "top 88%", once: true },
      });
    },
    { scope: ref, dependencies: [env.motion] },
  );

  return (
    <section
      ref={ref}
      id="why-us"
      aria-labelledby="why-heading"
      className="relative bg-[#070D16] text-white"
    >
      {env.join ? <Join /> : <Chain motion={env.motion} />}

      <div
        className={`relative z-10 mx-auto max-w-[1400px] px-5 pb-[clamp(96px,14vh,150px)] sm:px-8 lg:px-[4vw] ${
          // With the stage above, the close rises into its empty lower third.
          env.join ? "-mt-[clamp(90px,15vh,170px)] pt-4" : "pt-[clamp(72px,11vh,120px)]"
        }`}
      >
        <div
          data-why-close
          className="flex flex-col gap-8 border-t border-white/[0.12] pt-10 lg:flex-row lg:items-center lg:justify-between"
        >
          <p className="max-w-[22ch] font-display text-[clamp(1.8rem,3vw,2.8rem)] font-medium leading-[1.08] tracking-[-0.025em] text-white">
            The right digital partner will make your next move clearer.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/contact"
              className="inline-flex h-12 items-center gap-2.5 rounded-full bg-[#F3F6FB] px-7 text-[15px] font-medium text-[#0A1528] transition-colors duration-300 hover:bg-[#CEDB58]"
            >
              Book a call
              <ArrowRight aria-hidden className="h-4 w-4" strokeWidth={1.75} />
            </Link>
            <Link
              href="/services"
              className="inline-flex h-12 items-center rounded-full border border-white/20 px-7 text-[15px] font-medium text-white transition-colors duration-300 hover:border-white/50"
            >
              Explore services
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
