"use client";

import Image from "next/image";
import Link from "next/link";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
} from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useGSAP } from "@gsap/react";
import { services, type Service } from "@/lib/data";
import { gsap, ScrollSmoother, ScrollTrigger } from "@/lib/gsap";

/* ————————————————————————————————————————————————————————————————
   SERVICES — "the screening".

   The lights go down as the section pins. Six service films run
   right-to-left through a fixed projector gate: the frame in the
   gate is lit, full size and in focus; the frames either side sit
   smaller and dimmed. The film in the gate spills its colour into
   the room, and its title, line and deliverables change underneath
   like subtitles, so no text slides while it is being read. A
   six-part timeline tracks the reel and jumps to any service. When
   the last film leaves the gate the lights come back up for the end
   card, on the same ground as the section that follows.

   One scrubbed value drives everything. The reel eases into each
   frame and holds it for a beat, while the photograph inside keeps a
   slow push-in running on raw scroll, so a held frame still answers
   the wheel. Scroll-linked work is transform and opacity only, plus
   a 160×90 canvas for the spill.

   Narrow screens, short screens and reduced motion get the same
   content as a vertical screening list.
   ———————————————————————————————————————————————————————————————— */

type Film = {
  id: string;
  title: string;
  tagline: string;
  copy: string;
  deliverables: string[];
  image: Service["image"];
  alt: string;
  href: string;
  /** Timeline name — short enough for six to share one row. */
  label: string;
  /** object-position for the 2.39:1 gate crop of a 16:9 photograph. */
  focus: string;
};

const ROUTES: Record<Service["visual"], Pick<Film, "href" | "label" | "focus">> = {
  seo: { href: "/services/seo-services", label: "SEO", focus: "50% 16%" },
  web: { href: "/services/website-development", label: "Websites", focus: "50% 14%" },
  smm: { href: "/services/social-media-management", label: "Social", focus: "50% 24%" },
  ads: { href: "/services/performance-marketing", label: "Performance", focus: "50% 32%" },
  graphic: { href: "/services/creative-design-services", label: "Design", focus: "50% 46%" },
  ai: { href: "/services/ai-solutions", label: "AI", focus: "50% 34%" },
};

/** The outcome lines arrive in mixed case; set them as sentences. */
function toTagline(outcome: string) {
  const s = outcome.trim().toLowerCase().replace(/\bai\b/g, "AI");
  const t = s.charAt(0).toUpperCase() + s.slice(1);
  return /[.!?]$/.test(t) ? t : `${t}.`;
}

const FILMS: Film[] = services.map((s) => ({
  id: s.id,
  title: s.title,
  tagline: toTagline(s.outcome),
  copy: s.copy,
  deliverables: s.deliverables.map((d) => d.trim()),
  image: s.image,
  alt: s.alt,
  ...ROUTES[s.visual],
}));

const INTRO =
  "Strategy, creativity, technology, and performance work better together. Our six core services strengthen every stage of your digital presence, from getting discovered to turning attention into business growth.";

/* The reel's clock. q runs 0 → 7: 0 is the title card, 1–6 put
   each film in the gate, 7 is the end card; the extra 0.3 is a
   short rest on the end card before the pin lets go. */
const SPAN = 7.3;
/** Viewport heights of scroll per step of q. */
const STEP_VH = 0.9;
/** Share of each step spent holding a frame in the gate, per side. */
const HOLD = 0.12;
/** Scale of a frame outside the gate. */
const SIDE_SCALE = 0.6;

const LIGHT = {
  fg: "#0F1B2D",
  fg2: "#51617A",
  tag: "#2A5FD9",
  rule: "rgba(15,27,45,0.14)",
  accent: "#2A5FD9",
  dim: "#EEF2F8",
};
const DARK = {
  fg: "#F3F6FB",
  fg2: "#A7BCD2",
  tag: "#86C3F4",
  rule: "rgba(232,236,242,0.16)",
  accent: "#CEDB58",
  dim: "#060D1B",
};

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (v: number) => v * v * (3 - 2 * v);

/** Map raw scroll onto the reel: ease between frames, hold on each. */
function settle(q: number) {
  const k = Math.floor(q);
  const f = q - k;
  if (f <= HOLD) return k;
  if (f >= 1 - HOLD) return k + 1;
  const t = (f - HOLD) / (1 - 2 * HOLD);
  return k + 0.5 - Math.cos(Math.PI * t) / 2;
}

const STAGE_VARS = {
  "--gw": "clamp(420px, min(64vw, (100svh - 470px) * 2.39), 1500px)",
  "--gh": "calc(var(--gw) / 2.39)",
  "--lw": "max(var(--gw), min(62vw, 1180px))",
  "--lock": "4px",
  "--fg": LIGHT.fg,
  "--fg2": LIGHT.fg2,
  "--tag": LIGHT.tag,
  "--rule": LIGHT.rule,
  "--accent": LIGHT.accent,
  "--dim": LIGHT.dim,
} as CSSProperties;

/* ———————————————————————————————— desktop: the screening room ———— */

function Screening() {
  const stageRef = useRef<HTMLDivElement>(null);
  // Handlers the markup calls into; the scroll machinery fills them in.
  const jump = useRef<(q: number) => void>(() => {});
  const frameClick = useRef<(e: ReactMouseEvent, i: number) => void>(() => {});

  useGSAP(
    () => {
      const stage = stageRef.current;
      if (!stage) return;
      const $ = <T extends Element = HTMLElement>(sel: string) => stage.querySelector<T>(sel)!;
      const $$ = <T extends Element = HTMLElement>(sel: string) =>
        Array.from(stage.querySelectorAll<T>(sel));

      const vignette = $("[data-vignette]");
      const dark = $("[data-dark]");
      const ground = $("[data-ground]");
      const gate = $("[data-gate]");
      const open = $("[data-card='open']");
      const close = $("[data-card='close']");
      const ambient = $<HTMLCanvasElement>("[data-ambient]");
      const frames = $$("[data-frame]").map((el) => ({
        el,
        dim: el.querySelector<HTMLElement>("[data-frame-dim]")!,
        img: el.querySelector<HTMLElement>("[data-frame-img]")!,
        pic: el.querySelector<HTMLImageElement>("img"),
        shown: true,
      }));
      const subs = $$("[data-sub]").map((el) => ({
        el,
        parts: Array.from(el.querySelectorAll<HTMLElement>("[data-drift]")).map((p) => ({
          p,
          by: parseFloat(p.dataset.drift || "0"),
        })),
        live: true,
      }));
      const levers = $$("[data-lever]");
      const fills = levers.map((l) => l.querySelector<HTMLElement>("[data-fill]")!);

      /* ——— Geometry, measured on every refresh ——— */
      let gw = 0;
      let pitch = 0; // gate centre → neighbour centre
      let pitch2 = 0; // between two frames outside the gate
      let stageW = 1;
      let stageH = 1;
      let gateY = 0.4; // gate centre as a share of stage height
      const measure = () => {
        gw = gate.offsetWidth;
        stageW = stage.offsetWidth || window.innerWidth;
        const gap = Math.max(22, stageW * 0.024);
        // A linear scale falloff keeps the visible gap constant while
        // a frame travels from the gate to the neighbour slot.
        pitch = (gw * (1 + SIDE_SCALE)) / 2 + gap;
        pitch2 = gw * SIDE_SCALE + gap;
        const s = stage.getBoundingClientRect();
        const g = gate.getBoundingClientRect();
        stageH = s.height || window.innerHeight;
        gateY = (g.top - s.top + g.height / 2) / stageH;
      };
      // While a card holds the screen the reel waits off stage, then runs
      // in (and out) faster than it travels between films.
      const wingsAt = (r: number) => (Math.max(0, -r) - Math.max(0, r - 5)) * stageW * 0.25;

      /* ——— The spill: each film's colour, blurred, behind the gate ———
         A 160×90 backing store stretched over the stage: the GPU's
         upscale does the rest of the blur for free. */
      const AW = 160;
      const AH = 90;
      const SW = 128;
      const SH = 72;
      ambient.width = AW;
      ambient.height = AH;
      const actx = ambient.getContext("2d");
      const swatches: (HTMLCanvasElement | null)[] = frames.map(() => null);
      let ambientDirty = true;
      const buildSwatch = (i: number) => {
        const pic = frames[i].pic;
        if (!actx || !pic || !pic.naturalWidth) return;
        const c = document.createElement("canvas");
        c.width = SW;
        c.height = SH;
        const x = c.getContext("2d");
        if (!x) return;
        // The photograph, small, blurred and deepened: its colour, not its detail.
        const iw = SW * 0.78;
        const ih = SH * 0.62;
        const ir = pic.naturalWidth / pic.naturalHeight;
        let sw = pic.naturalWidth;
        let sh = pic.naturalHeight;
        if (ir > iw / ih) sw = sh * (iw / ih);
        else sh = sw / (iw / ih);
        x.filter = "blur(5px) saturate(1.9) brightness(0.8)";
        x.drawImage(
          pic,
          (pic.naturalWidth - sw) / 2,
          (pic.naturalHeight - sh) / 2,
          sw,
          sh,
          (SW - iw) / 2,
          (SH - ih) / 2,
          iw,
          ih,
        );
        x.filter = "none";
        // Feathered to an ellipse, so the spill has no edge to find.
        x.globalCompositeOperation = "destination-in";
        x.translate(SW / 2, SH / 2);
        x.scale(1, SH / SW);
        const g = x.createRadialGradient(0, 0, 0, 0, 0, SW / 2);
        g.addColorStop(0, "rgba(0,0,0,1)");
        g.addColorStop(0.5, "rgba(0,0,0,0.7)");
        g.addColorStop(1, "rgba(0,0,0,0)");
        x.fillStyle = g;
        x.fillRect(-SW / 2, -SW / 2, SW, SW);
        swatches[i] = c;
        ambientDirty = true;
      };
      const drawAmbient = (r: number) => {
        if (!actx) return;
        actx.clearRect(0, 0, AW, AH);
        const gh = gw / 2.39;
        const w = ((gw / 0.78) * 1.25 * AW) / stageW;
        const h = ((gh / 0.62) * 1.25 * AH) / stageH;
        const wings = wingsAt(r);
        for (let i = 0; i < swatches.length; i++) {
          const sw = swatches[i];
          const d = i - r;
          const a = 1 - Math.abs(d);
          if (!sw || a <= 0) continue;
          actx.globalAlpha = a;
          const cx = AW / 2 + ((d * pitch + wings) / stageW) * AW;
          actx.drawImage(sw, cx - w / 2, AH * gateY - h / 2, w, h);
        }
        actx.globalAlpha = 1;
      };

      /* ——— Colour of the room ———
         Type flips on a steeper curve than the room, so while the
         ground passes through grey the words are already on the side
         of it they can be read against. */
      const TYPE = new Set(["fg", "fg2", "tag"]);
      const mixes = (Object.keys(LIGHT) as (keyof typeof LIGHT)[]).map((k) => ({
        prop: `--${k}`,
        type: TYPE.has(k),
        at: gsap.utils.interpolate(LIGHT[k], DARK[k]),
      }));

      let lastLights = -1;
      let lastR = Number.NaN;
      let active = -2;
      let pillHide: () => void = () => {};

      const render = (progress: number) => {
        const q = Math.min(progress * SPAN, 7);
        const r = settle(q) - 1; // -1 title card · 0–5 films · 6 end card

        /* Lights. Going down, the edges of the room darken first and
           the middle follows, like a house dimming before a film; coming
           up, the middle brightens first. */
        const edges =
          smooth(clamp01((q - 0.03) / 0.3)) * (1 - smooth(clamp01((q - 6.5) / 0.32)));
        const lights =
          smooth(clamp01((q - 0.16) / 0.34)) * (1 - smooth(clamp01((q - 6.36) / 0.34)));
        vignette.style.opacity = edges.toFixed(4);
        if (Math.abs(lights - lastLights) > 0.0004) {
          lastLights = lights;
          const ink = smooth(clamp01((lights - 0.28) / 0.44));
          dark.style.opacity = lights.toFixed(4);
          ambient.style.opacity = (lights * 0.95).toFixed(4);
          for (const m of mixes) stage.style.setProperty(m.prop, m.at(m.type ? ink : lights));
          // Hand the ground over to the next section's while it's dark.
          ground.style.backgroundColor = q < 3.5 ? "#EEF2F8" : "#F4F6FA";
        }
        // The films leave with the house lights; the end card stands alone.
        const reelFade = 1 - smooth(clamp01((q - 6.3) / 0.45));

        const moved = r !== lastR;
        lastR = r;
        if (moved) pillHide();

        /* The reel. */
        const wings = wingsAt(r);
        for (let i = 0; i < frames.length; i++) {
          const f = frames[i];
          const d = i - r;
          const a = Math.abs(d);
          if (a > 2.6) {
            if (f.shown) {
              f.el.style.visibility = "hidden";
              f.shown = false;
            }
            continue;
          }
          if (!f.shown) {
            f.el.style.visibility = "";
            f.shown = true;
          }
          const near = Math.min(a, 1);
          const x = (a <= 1 ? d * pitch : Math.sign(d) * (pitch + (a - 1) * pitch2)) + wings;
          const s = 1 - (1 - SIDE_SCALE) * near;
          f.el.style.transform = `translate3d(${x.toFixed(2)}px,0,0) scale(${s.toFixed(4)})`;
          f.el.style.opacity = reelFade.toFixed(4);
          // In the dark a side frame is dimmed; on the pale ground, faded.
          f.dim.style.opacity = (near * (0.5 + 0.28 * lights)).toFixed(4);
          // Parallax against the travel, plus a slow push-in on raw scroll.
          const push = clamp01((q - i) / 2);
          f.img.style.transform = `translate3d(${(-d * 4.5).toFixed(3)}%,0,0) scale(${(1.04 + push * 0.1).toFixed(4)})`;
        }

        /* Title card and end card ride the reel as frames −1 and 6. */
        const openT = clamp01((r + 1) / 0.5);
        open.style.transform = `translate3d(${((-1 - r) * pitch * 0.85).toFixed(1)}px,0,0)`;
        open.style.opacity = (1 - smooth(openT)).toFixed(4);
        open.style.visibility = openT >= 1 ? "hidden" : "";
        const closeT = clamp01((r - 5.4) / 0.6);
        close.style.transform = `translate3d(${((6 - r) * pitch * 0.85).toFixed(1)}px,0,0)`;
        close.style.opacity = smooth(closeT).toFixed(4);
        close.style.visibility = closeT <= 0 ? "hidden" : "";
        close.style.pointerEvents = closeT > 0.6 ? "" : "none";

        /* Subtitles: never two at once; each layer drifts at its own rate. */
        for (let i = 0; i < subs.length; i++) {
          const s = subs[i];
          const dd = i - r;
          const v = smooth(clamp01(1 - Math.abs(dd) * 2.4));
          if (v === 0 && !s.live) continue;
          s.live = v > 0;
          s.el.style.opacity = v.toFixed(4);
          s.el.style.pointerEvents = v > 0.6 ? "" : "none";
          for (const { p, by } of s.parts) p.style.transform = `translate3d(${(dd * by).toFixed(2)}px,0,0)`;
        }

        /* The gate hunts while the reel moves and locks when it lands. */
        const off = Math.abs(r - Math.round(r));
        const inReel = r > -0.45 && r < 5.45 ? 1 : 0;
        const focus = 1 - smooth(clamp01(off / 0.32));
        gate.style.opacity = (lights * focus * inReel).toFixed(4);
        gate.style.setProperty("--lock", `${(4 + (1 - focus) * 18).toFixed(2)}px`);

        /* Timeline. */
        for (let i = 0; i < fills.length; i++) {
          fills[i].style.transform = `scaleX(${clamp01(q - i - 0.5).toFixed(4)})`;
        }
        const now = r > -0.5 && r < 5.5 ? Math.round(r) : -1;
        if (now !== active) {
          active = now;
          levers.forEach((l, i) => {
            l.dataset.active = String(i === now);
            if (i === now) l.setAttribute("aria-current", "step");
            else l.removeAttribute("aria-current");
          });
        }

        if (moved || ambientDirty) {
          ambientDirty = false;
          drawAmbient(r);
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
          lastR = Number.NaN;
          ambientDirty = true;
          render(self.progress);
        },
      });
      render(st.progress);

      /* Photographs: fetch and decode ahead of the reel, and paint the
         spill once each one lands. */
      frames.forEach((f, i) => {
        const pic = f.pic;
        if (!pic) return;
        if (pic.complete && pic.naturalWidth) buildSwatch(i);
        else
          pic.addEventListener(
            "load",
            () => {
              buildSwatch(i);
              render(st.progress);
            },
            { once: true },
          );
      });
      ScrollTrigger.create({
        trigger: stage,
        start: "top bottom+=1600",
        once: true,
        onEnter: () =>
          frames.forEach(({ pic }) => {
            if (!pic) return;
            pic.loading = "eager";
            pic.decode?.().catch(() => {});
          }),
      });

      /* Jumping: the timeline, a click on a neighbouring frame, or
         keyboard focus landing on a subtitle that isn't showing. */
      jump.current = (q: number) => {
        const y = st.start + (q / SPAN) * (st.end - st.start);
        const smoother = ScrollSmoother.get();
        if (smoother) smoother.scrollTo(y, true);
        else window.scrollTo({ top: y, behavior: "smooth" });
      };
      frameClick.current = (e, i) => {
        if (i === active) return; // the film in the gate opens its service
        e.preventDefault();
        jump.current(i + 1);
      };

      /* A label that follows the pointer over the reel. */
      const cleanups: Array<() => void> = [];
      if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        const pill = $("[data-pill]");
        const label = $("[data-pill-label]");
        gsap.set(pill, { autoAlpha: 0, scale: 0.6 });
        const px = gsap.quickTo(pill, "x", { duration: 0.5, ease: "power3.out" });
        const py = gsap.quickTo(pill, "y", { duration: 0.5, ease: "power3.out" });
        let over = -1;
        let seen = false;
        pillHide = () => {
          if (over === -1) return;
          over = -1;
          gsap.to(pill, { autoAlpha: 0, scale: 0.6, duration: 0.25, ease: "power2.out", overwrite: "auto" });
        };
        const move = (e: PointerEvent) => {
          const hit = (e.target as Element | null)?.closest?.("[data-frame]") as HTMLElement | null;
          const i = hit ? Number(hit.dataset.frame) : -1;
          const fresh = i !== over && i >= 0;
          if (fresh) label.textContent = i === active ? "View service" : `Go to ${FILMS[i].label}`;
          // Beside the pointer, flipped to its other side near an edge.
          const box = stage.getBoundingClientRect();
          const mx = e.clientX - box.left;
          const my = e.clientY - box.top;
          const x = mx + 18 + pill.offsetWidth > box.width - 16 ? mx - 14 - pill.offsetWidth : mx + 18;
          const y = my + 20 + pill.offsetHeight > box.height - 16 ? my - 14 - pill.offsetHeight : my + 20;
          // Appearing: start where the pointer is, rather than glide in.
          if (!seen || (fresh && over === -1)) {
            gsap.set(pill, { x, y });
            seen = true;
          }
          px(x);
          py(y);
          if (i === over) return;
          if (i < 0) {
            pillHide();
            return;
          }
          over = i;
          gsap.to(pill, { autoAlpha: 1, scale: 1, duration: 0.45, ease: "expo.out", overwrite: "auto" });
        };
        const leave = () => pillHide();
        stage.addEventListener("pointermove", move, { passive: true });
        stage.addEventListener("pointerleave", leave);
        cleanups.push(() => {
          stage.removeEventListener("pointermove", move);
          stage.removeEventListener("pointerleave", leave);
        });
      }

      return () => cleanups.forEach((off) => off());
    },
    { scope: stageRef },
  );

  return (
    <div
      ref={stageRef}
      className="relative h-svh min-h-[600px] overflow-hidden"
      style={STAGE_VARS}
    >
      {/* The room */}
      <div data-ground aria-hidden className="absolute inset-0 bg-[#EEF2F8]" />
      <div
        data-vignette
        aria-hidden
        className="absolute inset-0 opacity-0"
        style={{
          background:
            "radial-gradient(78% 72% at 50% 44%, rgba(5,10,20,0) 0%, rgba(5,10,20,0) 34%, rgba(5,10,20,0.62) 72%, #050A14 100%)",
        }}
      />
      <div
        data-dark
        aria-hidden
        className="absolute inset-0 opacity-0"
        style={{
          background:
            "radial-gradient(115% 85% at 50% 38%, #12233D 0%, #0A1528 46%, #050A14 100%)",
        }}
      />
      <canvas
        data-ambient
        aria-hidden
        className="pointer-events-none absolute inset-0 h-full w-full opacity-0 [mask-image:radial-gradient(85%_80%_at_50%_40%,#000_50%,transparent_100%)]"
      />

      {/* Title card */}
      <div
        data-card="open"
        className="absolute inset-0 flex items-center justify-center px-8 pt-10 will-change-transform"
      >
        <div className="max-w-[76rem] text-center">
          <h2
            id="services-heading"
            className="font-display text-[clamp(2.75rem,5vw,5.5rem)] font-medium leading-[0.98] tracking-[-0.035em]"
            style={{ color: "var(--fg)" }}
          >
            Six Levers.
            <br />
            One Connected Growth System.
          </h2>
          <p
            className="mx-auto mt-7 max-w-[35rem] text-[17px] leading-[1.65]"
            style={{ color: "var(--fg2)" }}
          >
            {INTRO}
          </p>
        </div>
      </div>

      {/* The screen: reel above, subtitles below */}
      <div className="absolute inset-x-0 bottom-[clamp(68px,10.5vh,104px)] top-[clamp(84px,11vh,108px)] flex flex-col items-center justify-center">
        <div className="relative w-full shrink-0" style={{ height: "var(--gh)" }}>
          {FILMS.map((film, i) => (
            <Link
              key={film.id}
              href={film.href}
              data-frame={i}
              tabIndex={-1}
              aria-hidden
              onClick={(e) => frameClick.current(e, i)}
              className="group absolute left-1/2 top-0 block overflow-hidden rounded-[4px] bg-[#0B1627] will-change-transform"
              style={{
                width: "var(--gw)",
                height: "var(--gh)",
                marginLeft: "calc(var(--gw) / -2)",
              }}
            >
              <div data-frame-img className="absolute -inset-x-[9%] inset-y-0 will-change-transform">
                <div className="absolute inset-0 transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.035]">
                  <Image
                    src={film.image.src}
                    alt={film.alt}
                    fill
                    sizes="(min-width: 1024px) 76vw, 100vw"
                    className="object-cover"
                    style={{ objectPosition: film.focus }}
                  />
                </div>
              </div>
              <span
                data-frame-dim
                className="absolute inset-0"
                style={{ background: "var(--dim)" }}
              />
              <span className="pointer-events-none absolute inset-0 rounded-[4px] ring-1 ring-inset ring-white/[0.09]" />
            </Link>
          ))}

          {/* The gate: registration corners that lock onto each frame */}
          <div
            data-gate
            aria-hidden
            className="pointer-events-none absolute left-1/2 top-0 -translate-x-1/2 opacity-0"
            style={{ width: "var(--gw)", height: "var(--gh)" }}
          >
            {[
              "left-0 top-0 border-l-[1.5px] border-t-[1.5px] [transform:translate(calc(var(--lock)*-1),calc(var(--lock)*-1))]",
              "right-0 top-0 border-r-[1.5px] border-t-[1.5px] [transform:translate(var(--lock),calc(var(--lock)*-1))]",
              "bottom-0 left-0 border-b-[1.5px] border-l-[1.5px] [transform:translate(calc(var(--lock)*-1),var(--lock))]",
              "bottom-0 right-0 border-b-[1.5px] border-r-[1.5px] [transform:translate(var(--lock),var(--lock))]",
            ].map((corner) => (
              <span key={corner} className={`absolute h-5 w-5 border-white/70 ${corner}`} />
            ))}
          </div>
        </div>

        {/* Subtitles: stacked in one cell so the tallest sets the height */}
        <div
          className="relative mt-[clamp(22px,4.2vh,46px)] grid shrink-0"
          style={{ width: "var(--lw)" }}
        >
          {FILMS.map((film, i) => (
            <article
              key={film.id}
              data-sub={i}
              aria-labelledby={`film-${film.id}`}
              onFocus={() => jump.current(i + 1)}
              className="col-start-1 row-start-1 grid grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] items-start gap-x-[clamp(28px,4vw,72px)] opacity-0"
            >
              <div>
                <h3
                  id={`film-${film.id}`}
                  data-drift="120"
                  className="font-display text-[clamp(1.75rem,2.9vw,3.1rem)] font-medium leading-[1.02] tracking-[-0.03em]"
                  style={{ color: "var(--fg)" }}
                >
                  {film.title}
                </h3>
                <p
                  data-drift="96"
                  className="mt-3 font-display text-[clamp(1rem,1.3vw,1.3rem)] font-medium leading-snug tracking-[-0.01em]"
                  style={{ color: "var(--tag)" }}
                >
                  {film.tagline}
                </p>
                <div data-drift="84" className="mt-6">
                  <Link
                    href={film.href}
                    className="group/cta inline-flex items-center gap-3 rounded-full text-[14px] font-medium outline-offset-4"
                    style={{ color: "var(--fg)" }}
                  >
                    <span className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-left-bottom bg-no-repeat pb-0.5 transition-[background-size] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/cta:bg-[length:100%_1px]">
                      Explore {film.title}
                    </span>
                    <span
                      className="grid h-9 w-9 place-items-center rounded-full border transition-colors duration-300 group-hover/cta:border-transparent group-hover/cta:bg-[var(--accent)] group-hover/cta:text-[#0A1528]"
                      style={{ borderColor: "var(--rule)" }}
                    >
                      <ArrowUpRight aria-hidden className="h-4 w-4" strokeWidth={1.75} />
                    </span>
                  </Link>
                </div>
              </div>
              <div>
                <p
                  data-drift="72"
                  className="text-[15px] leading-[1.62]"
                  style={{ color: "var(--fg2)" }}
                >
                  {film.copy}
                </p>
                <ul
                  data-drift="56"
                  className="mt-5 hidden [@media(min-width:1180px)_and_(min-height:760px)]:block"
                >
                  {film.deliverables.map((d) => (
                    <li
                      key={d}
                      className="border-t py-2 text-[13.5px] leading-snug"
                      style={{ borderColor: "var(--rule)", color: "var(--fg)" }}
                    >
                      <span className="opacity-80">{d}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Timeline: the six levers */}
      <nav
        aria-label="Services reel"
        className="absolute bottom-[clamp(18px,3.4vh,34px)] left-1/2 -translate-x-1/2"
        style={{ width: "var(--lw)" }}
      >
        <ol className="grid grid-cols-6 gap-3">
          {FILMS.map((film, i) => (
            <li key={film.id} className="min-w-0">
              <button
                type="button"
                data-lever={i}
                onClick={() => jump.current(i + 1)}
                className="group block w-full cursor-pointer rounded-[4px] pb-1 pt-3 text-left outline-offset-4"
              >
                <span
                  className="relative block h-[2px] overflow-hidden rounded-full"
                  style={{ background: "var(--rule)" }}
                >
                  <span
                    data-fill
                    className="absolute inset-0 origin-left scale-x-0"
                    style={{ background: "var(--accent)" }}
                  />
                </span>
                <span className="mt-3 block truncate text-[12.5px] font-medium tracking-[0.01em] transition-colors duration-300 [color:var(--fg2)] group-hover:[color:var(--fg)] group-data-[active=true]:[color:var(--fg)]">
                  <span className="sr-only">Show </span>
                  {film.label}
                </span>
              </button>
            </li>
          ))}
        </ol>
      </nav>

      {/* End card */}
      <div
        data-card="close"
        className="absolute inset-0 flex flex-col items-center justify-center px-8 pb-10 text-center will-change-transform"
        style={{ opacity: 0, visibility: "hidden" }}
        onFocus={() => jump.current(7)}
      >
        <p
          className="font-display text-[clamp(2.4rem,4.8vw,5rem)] font-medium leading-[1.02] tracking-[-0.035em]"
          style={{ color: "var(--fg)" }}
        >
          Six capabilities. One team.
          <br />
          One direction: growth.
        </p>
        <Link
          href="/services"
          className="mt-10 inline-flex h-12 items-center gap-2.5 rounded-full bg-[#0F1B2D] px-7 text-[15px] font-medium text-white transition-colors duration-300 hover:bg-[#2A5FD9]"
        >
          Explore the services
          <ArrowRight aria-hidden className="h-4 w-4" strokeWidth={1.75} />
        </Link>
      </div>

      {/* Pointer label */}
      <div
        data-pill
        aria-hidden
        className="pointer-events-none invisible absolute left-0 top-0 z-30 flex items-center gap-2 whitespace-nowrap rounded-full bg-white py-2 pl-4 pr-3 text-[13px] font-medium text-[#0F1B2D] shadow-[0_14px_34px_-12px_rgba(2,6,14,0.55)]"
      >
        <span data-pill-label>View service</span>
        <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2} />
      </div>
    </div>
  );
}

/* ———————————————————————— narrow, short, or reduced motion ———— */

function ScreeningList({ motion }: { motion: boolean }) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!motion) return;
      gsap.utils.toArray<HTMLElement>("[data-scene]").forEach((scene) => {
        const q = gsap.utils.selector(scene);
        gsap
          .timeline({
            defaults: { ease: "expo.out" },
            scrollTrigger: { trigger: scene, start: "top 80%", once: true },
          })
          .fromTo(
            q("[data-scene-frame]"),
            { clipPath: "inset(0% 100% 0% 0%)" },
            { clipPath: "inset(0% 0% 0% 0%)", duration: 1.2 },
          )
          .fromTo(
            q("[data-scene-img]"),
            { scale: 1.16, xPercent: 5 },
            { scale: 1, xPercent: 0, duration: 1.5 },
            0,
          )
          .from(
            q("[data-scene-text] > *"),
            { y: 16, opacity: 0, duration: 0.8, stagger: 0.06 },
            0.25,
          );
      });
    },
    { scope: ref, dependencies: [motion] },
  );

  return (
    <div ref={ref}>
      <div className="mx-auto max-w-5xl px-5 pb-16 pt-24 sm:px-10 sm:pt-28">
        <h2
          id="services-heading"
          className="font-display text-[clamp(2.4rem,8vw,4.5rem)] font-medium leading-[1] tracking-[-0.035em]"
          style={{ color: LIGHT.fg }}
        >
          Six Levers.
          <br />
          One Connected Growth System.
        </h2>
        <p className="mt-6 max-w-[36rem] text-[16px] leading-[1.65]" style={{ color: LIGHT.fg2 }}>
          {INTRO}
        </p>
      </div>

      {/* The dark room, as a sheet over the pale ground */}
      <div className="rounded-t-[28px] bg-[#0A1528] px-5 pb-[calc(28px+4rem)] pt-16 sm:rounded-t-[40px] sm:px-10">
        <ol className="mx-auto max-w-5xl space-y-20 sm:space-y-24">
          {FILMS.map((film) => (
            <li key={film.id} data-scene>
              <article aria-labelledby={`scene-${film.id}`}>
                <Link
                  href={film.href}
                  tabIndex={-1}
                  aria-hidden
                  data-scene-frame
                  className="relative block aspect-[16/10] overflow-hidden rounded-[4px] bg-[#0B1627] md:aspect-[2.39/1]"
                >
                  <div data-scene-img className="absolute inset-0">
                    <Image
                      src={film.image.src}
                      alt={film.alt}
                      fill
                      sizes="(min-width: 1024px) 1024px, 100vw"
                      className="object-cover"
                      style={{ objectPosition: film.focus }}
                    />
                  </div>
                  <span className="pointer-events-none absolute inset-0 rounded-[4px] ring-1 ring-inset ring-white/[0.09]" />
                </Link>
                <div
                  data-scene-text
                  className="mt-7 grid gap-x-12 gap-y-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]"
                >
                  <div>
                    <h3
                      id={`scene-${film.id}`}
                      className="font-display text-[clamp(1.9rem,6vw,2.75rem)] font-medium leading-[1.04] tracking-[-0.03em]"
                      style={{ color: DARK.fg }}
                    >
                      {film.title}
                    </h3>
                    <p
                      className="mt-2.5 font-display text-[1.125rem] font-medium leading-snug"
                      style={{ color: DARK.tag }}
                    >
                      {film.tagline}
                    </p>
                  </div>
                  <div>
                    <p className="text-[15px] leading-[1.62]" style={{ color: DARK.fg2 }}>
                      {film.copy}
                    </p>
                    <ul className="mt-5">
                      {film.deliverables.map((d) => (
                        <li
                          key={d}
                          className="border-t border-white/[0.12] py-2.5 text-[14px] leading-snug text-[#F3F6FB]/80"
                        >
                          {d}
                        </li>
                      ))}
                    </ul>
                    <Link
                      href={film.href}
                      className="group/cta mt-6 inline-flex items-center gap-3 text-[14px] font-medium text-[#F3F6FB]"
                    >
                      Explore {film.title}
                      <span className="grid h-9 w-9 place-items-center rounded-full border border-white/[0.16] transition-colors duration-300 group-hover/cta:border-transparent group-hover/cta:bg-[#CEDB58] group-hover/cta:text-[#0A1528]">
                        <ArrowUpRight aria-hidden className="h-4 w-4" strokeWidth={1.75} />
                      </span>
                    </Link>
                  </div>
                </div>
              </article>
            </li>
          ))}
        </ol>
      </div>

      {/* The lights back up, as a sheet over the dark */}
      <div className="relative z-[1] -mt-7 rounded-t-[28px] bg-[#F4F6FA] px-5 pb-24 pt-16 text-center sm:-mt-10 sm:rounded-t-[40px] sm:px-10">
        <p
          className="font-display text-[clamp(2rem,6.5vw,3.5rem)] font-medium leading-[1.04] tracking-[-0.035em]"
          style={{ color: LIGHT.fg }}
        >
          Six capabilities. One team.
          <br />
          One direction: growth.
        </p>
        <Link
          href="/services"
          className="mt-9 inline-flex h-12 items-center gap-2.5 rounded-full bg-[#0F1B2D] px-7 text-[15px] font-medium text-white transition-colors duration-300 hover:bg-[#2A5FD9]"
        >
          Explore the services
          <ArrowRight aria-hidden className="h-4 w-4" strokeWidth={1.75} />
        </Link>
      </div>
    </div>
  );
}

/* ——————————————————————————————————————————————————— section ———— */

export default function ServicesInMotion() {
  // Server render and first paint are the list; wide, tall-enough,
  // motion-friendly screens swap to the screening once mounted.
  const [env, setEnv] = useState<{ stage: boolean; motion: boolean }>({
    stage: false,
    motion: false,
  });

  useEffect(() => {
    const room = window.matchMedia("(min-width: 1024px) and (min-height: 600px)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () =>
      setEnv({ stage: room.matches && !reduced.matches, motion: !reduced.matches });
    update();
    room.addEventListener("change", update);
    reduced.addEventListener("change", update);
    return () => {
      room.removeEventListener("change", update);
      reduced.removeEventListener("change", update);
    };
  }, []);

  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className="relative bg-[#EEF2F8]"
    >
      {env.stage ? <Screening /> : <ScreeningList motion={env.motion} />}
    </section>
  );
}
