"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";
import WrapHero from "./WrapHero";
import { CLOSE, LESSONS, SHOP } from "./about-data";
import s from "./about.module.css";

/* ════════════════════════════════════════════════════════════════
   ABOUT — one story, told in the shop's own materials.

   1. The wrap (WrapHero): a truck takes its vinyl; the print lifts off
      and lands as the home page. Navy bay.
   2. The trim: the parent company, with three lookbook pages that come
      off a press sheet and are cut to size as they scroll in. Light
      sheet over the bay.
   3. The weed: three rules from the road, each set as cut vinyl whose
      excess is pulled away along the brand diagonal. Navy sheet.
   4. The close: the audit, and who you'll be talking to. Light sheet,
      then the footer.

   Each change between light and dark arrives as a sheet with rounded
   top corners over the section before it (DESIGN.md, Seams).
   ════════════════════════════════════════════════════════════════ */

const SHEET =
  "relative -mt-[clamp(28px,3.4vw,52px)] rounded-t-[clamp(28px,3.4vw,52px)]";

export default function AboutExperience() {
  return (
    <>
      <WrapHero />
      <Shop />
      <Lessons />
      <Close />
    </>
  );
}

/* ————————————————————————————— 2 · The trim ————————————————————————————— */

/** How far the print runs past the trim, in px. */
const BLEED = 10;
/** Where each page settles once cut. */
const SETTLE = [
  { rotate: -2.4, x: 10, y: 4 },
  { rotate: 0.9, x: 0, y: -8 },
  { rotate: 2.8, x: -10, y: 6 },
];
const PATCHES = [
  "#00A3E0",
  "#E6007E",
  "#FFE500",
  "#1D1D1B",
  "#7FD1EF",
  "#F27FBE",
  "#FFF27F",
  "#8E8E8D",
  "#4A89C8",
  "#CEDB58",
];

/** A page's crop marks. The horizontal ones only on the sheet's outer
 *  edges: in the gutters between pages they would run into each other. */
function CropMarks({ left, right }: { left: boolean; right: boolean }) {
  const gap = "calc(100% + 7px)";
  const edge = "calc(100% - 1px)";
  const marks: Array<[boolean, React.CSSProperties, boolean]> = [
    [true, { top: 0, right: gap }, left],
    [false, { left: 0, bottom: gap }, true],
    [true, { top: 0, left: gap }, right],
    [false, { left: edge, bottom: gap }, true],
    [true, { top: edge, right: gap }, left],
    [false, { left: 0, top: gap }, true],
    [true, { top: edge, left: gap }, right],
    [false, { left: edge, top: gap }, true],
  ];
  return (
    <>
      {marks.filter(([, , on]) => on).map(([horizontal, style], i) => (
        <span
          key={i}
          data-crop
          aria-hidden
          className={s.crop}
          data-h={horizontal ? "" : undefined}
          data-v={horizontal ? undefined : ""}
          style={{ ...style, opacity: 0 }}
        />
      ))}
    </>
  );
}

function RegMark({ className }: { className: string }) {
  return (
    <svg aria-hidden viewBox="0 0 20 20" className={`absolute h-4 w-4 text-[#142638] ${className}`}>
      <circle cx="10" cy="10" r="5.5" fill="none" stroke="currentColor" strokeWidth="0.9" />
      <path d="M10 0v20M0 10h20" stroke="currentColor" strokeWidth="0.9" />
    </svg>
  );
}

function Shop() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        const sheet = root.querySelector<HTMLElement>("[data-sheet]");
        const stock = root.querySelector<HTMLElement>("[data-stock]");
        if (!sheet || !stock) return;
        const pages = gsap.utils.toArray<HTMLElement>("[data-page]", root);
        const shadows = gsap.utils.toArray<HTMLElement>("[data-page-shadow]", root);
        const bleeds = gsap.utils.toArray<HTMLElement>("[data-bleed]", root);
        const crops = gsap.utils.toArray<HTMLElement>("[data-crop]", root);
        const patches = gsap.utils.toArray<HTMLElement>("[data-patch]", root);
        const B = `${BLEED}px`;

        // Off the press: the sheet, uncut, its pages flat on the bed.
        gsap.set(stock, { autoAlpha: 1 });
        gsap.set(pages, { x: 0, y: 0, rotate: 0, force3D: true });
        gsap.set(shadows, { opacity: 0 });
        gsap.set(bleeds, { clipPath: "inset(0px 0px 0px 0px)" });
        gsap.set(patches, { opacity: 0 });

        gsap
          .timeline({
            defaults: { ease: "none" },
            scrollTrigger: { trigger: sheet, start: "top 92%", end: "bottom 38%", scrub: 0.8 },
          })
          // The sheet settles onto the bed; its marks print in.
          .fromTo(sheet, { y: 40 }, { y: 0, duration: 0.3, ease: "power2.out" }, 0)
          .to(crops, { opacity: 1, duration: 0.14, stagger: { each: 0.004, from: "random" } }, 0.08)
          .to(patches, { opacity: 1, duration: 0.12, stagger: 0.012 }, 0.1)
          // The cut, one edge at a time, the way the guillotine takes it.
          .to(bleeds, { clipPath: `inset(${B} 0px 0px 0px)`, duration: 0.07, ease: "power2.inOut" }, 0.32)
          .to(bleeds, { clipPath: `inset(${B} 0px ${B} 0px)`, duration: 0.07, ease: "power2.inOut" }, 0.41)
          .to(bleeds, { clipPath: `inset(${B} 0px ${B} ${B})`, duration: 0.07, ease: "power2.inOut" }, 0.5)
          .to(bleeds, { clipPath: `inset(${B} ${B} ${B} ${B})`, duration: 0.07, ease: "power2.inOut" }, 0.59)
          // The offcuts drop away and the pages are lifted off the bed.
          .to(crops, { opacity: 0, duration: 0.08 }, 0.69)
          .to(stock, { autoAlpha: 0, scale: 0.985, duration: 0.22, ease: "power1.in" }, 0.7)
          .to(
            pages,
            {
              x: (i) => SETTLE[i].x,
              y: (i) => SETTLE[i].y,
              rotate: (i) => SETTLE[i].rotate,
              duration: 0.24,
              ease: "power3.out",
              stagger: 0.035,
            },
            0.72,
          )
          .to(shadows, { opacity: 1, duration: 0.24, ease: "power2.out", stagger: 0.035 }, 0.72);
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <section
      ref={ref}
      aria-labelledby="shop-heading"
      className={`${SHEET} z-[1] bg-cloud pb-[clamp(7rem,12vw,10rem)] pt-[clamp(5.5rem,10vw,8.5rem)]`}
    >
      <div className="wrap grid gap-14 lg:grid-cols-12 lg:items-center lg:gap-10">
        <div className="lg:col-span-5">
          <h2
            id="shop-heading"
            className="font-display text-[clamp(2.4rem,4.4vw,4rem)] font-bold leading-[1.02] tracking-[-0.035em] text-ink"
          >
            {SHOP.heading}
          </h2>
          <div className="mt-7 max-w-[34rem] space-y-5 text-[1.0625rem] leading-[1.7] text-slate">
            {SHOP.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          <Link
            href={SHOP.link.href}
            className="group mt-9 inline-flex items-center gap-2 text-[15px] font-semibold text-ink underline decoration-ink/25 underline-offset-[6px] transition-colors hover:decoration-[#2A5FD9]"
          >
            {SHOP.link.label}
            <ArrowRight
              aria-hidden
              className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
            />
          </Link>
        </div>

        <figure className="lg:col-span-7">
          <div data-sheet className="relative px-[7%] pb-[13%] pt-[9%]">
            {/* The press sheet: stock, registration, colour bar, slug. */}
            <div
              data-stock
              aria-hidden
              className="invisible absolute inset-0 rounded-[3px] bg-[#F7F4EE] opacity-0 shadow-[0_34px_60px_-34px_rgba(15,27,45,0.45)]"
            >
              <RegMark className="left-1/2 top-[3%] -translate-x-1/2" />
              <RegMark className="bottom-[3%] left-1/2 -translate-x-1/2" />
              <RegMark className="left-[2%] top-1/2 -translate-y-1/2" />
              <RegMark className="right-[2%] top-1/2 -translate-y-1/2" />
              <div className="absolute bottom-[4.6%] left-[7%] flex gap-px">
                {PATCHES.map((c) => (
                  <span key={c} data-patch className="block h-3 w-3" style={{ background: c }} />
                ))}
              </div>
              <p className="absolute bottom-[4.6%] right-[7%] max-w-[34%] truncate font-mono text-[9px] uppercase leading-3 tracking-[0.14em] text-[#5D6B7D]">
                {SHOP.slug}
              </p>
            </div>

            <div className="relative grid grid-cols-3 gap-[7%]">
              {SHOP.pages.map((page, i) => (
                <div
                  key={page.src}
                  data-page
                  className="relative aspect-[8.5/11] bg-[#111] will-change-transform"
                  style={{
                    transform: `translate(${SETTLE[i].x}px, ${SETTLE[i].y}px) rotate(${SETTLE[i].rotate}deg)`,
                  }}
                >
                  {/* The lift's shadow, faded rather than repainted. */}
                  <div
                    data-page-shadow
                    aria-hidden
                    className="pointer-events-none absolute inset-0 shadow-[0_26px_44px_-22px_rgba(15,27,45,0.55)]"
                  />
                  <div
                    data-bleed
                    className="absolute overflow-hidden"
                    style={{ inset: -BLEED, clipPath: `inset(${BLEED}px)` }}
                  >
                    <Image
                      src={page.src}
                      alt={page.alt}
                      fill
                      loading="eager"
                      sizes="(min-width: 1024px) 18vw, 30vw"
                      className="object-cover"
                    />
                  </div>
                  <CropMarks left={i === 0} right={i === SHOP.pages.length - 1} />
                </div>
              ))}
            </div>
          </div>
          <figcaption className="mt-6 text-sm text-slate">{SHOP.caption}</figcaption>
        </figure>
      </div>
    </section>
  );
}

/* ————————————————————————————— 3 · The weed ————————————————————————————— */

/** The pull runs to the right and a little down: the brand diagonal. */
const PULL = 0.5;

/** The vinyl still to come off: the slab beyond the weeding front. */
function excessPath(w: number, h: number, front: number) {
  const c = Math.cos(PULL);
  const sn = Math.sin(PULL);
  const pts: Array<[number, number]> = [
    [0, 0],
    [w, 0],
    [w, h],
    [0, h],
  ];
  const out: Array<[number, number]> = [];
  for (let i = 0; i < 4; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % 4];
    const fa = a[0] * c + a[1] * sn - front;
    const fb = b[0] * c + b[1] * sn - front;
    if (fa >= 0) out.push(a);
    if (fa >= 0 !== fb >= 0) {
      const t = fa / (fa - fb);
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
  }
  if (out.length < 3) return "polygon(0px 0px, 0px 0px, 0px 0px)";
  return `polygon(${out.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(", ")})`;
}

const RULE_SIZE = "clamp(2.75rem,6.6vw,6rem)";
const RULE_TYPE =
  "font-display text-[clamp(2.75rem,6.6vw,6rem)] font-bold leading-[0.98] tracking-[-0.035em] [text-wrap:balance]";

function Lessons() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const items = gsap.utils.toArray<HTMLElement>("[data-weed]", root);
        const tweens = items.map((weed) => {
          const rule = weed.querySelector<HTMLElement>("[data-rule]")!;
          const excess = weed.querySelector<HTMLElement>("[data-excess]")!;
          const cut = weed.querySelector<HTMLElement>("[data-cut]")!;
          const lip = weed.querySelector<HTMLElement>("[data-lip]")!;
          const shadeBox = weed.querySelector<HTMLElement>("[data-shade-box]")!;
          const shade = weed.querySelector<HTMLElement>("[data-shade]")!;
          excess.style.display = "block";
          shadeBox.style.display = "block";

          const c = Math.cos(PULL);
          const sn = Math.sin(PULL);
          const state = { d: 0 };
          let w = 0;
          let h = 0;

          const draw = () => {
            const reach = w * c + h * sn;
            // The front starts just off the slab's corner and leaves past
            // the far one, so the fold never sits half-drawn at either end.
            const front = state.d * (reach + 40) - 20;
            excess.style.clipPath = excessPath(w, h, front);
            const run = (w + h) * 2;
            const at = `translate(${(front * c).toFixed(1)}px, ${(front * sn).toFixed(1)}px) rotate(${PULL}rad)`;
            lip.style.height = `${run}px`;
            shade.style.height = `${run}px`;
            lip.style.transform = `${at} translate(0px, ${-run / 2}px)`;
            shade.style.transform = `${at} translate(-100%, ${-run / 2}px)`;
            const live = state.d > 0.002 && state.d < 0.998 ? "1" : "0";
            lip.style.opacity = live;
            shade.style.opacity = live;
          };

          // The slab hugs the set lines (not the column), with a margin of
          // vinyl round them; the cut lines keep the headline's own breaks.
          const measure = () => {
            const size = parseFloat(getComputedStyle(rule).fontSize);
            const padX = size * 0.2;
            const padY = size * 0.08;
            const box = rule.getBoundingClientRect();
            const range = document.createRange();
            range.selectNodeContents(rule);
            let right = 0;
            for (const r of Array.from(range.getClientRects())) right = Math.max(right, r.right - box.left);
            range.detach();
            w = Math.ceil(right + padX * 2);
            h = Math.ceil(box.height + padY * 2);
            for (const el of [excess, shadeBox]) {
              el.style.left = `${-padX}px`;
              el.style.top = `${-padY}px`;
              el.style.width = `${w}px`;
              el.style.height = `${h}px`;
            }
            cut.style.left = `${padX}px`;
            cut.style.top = `${padY}px`;
            cut.style.width = `${box.width}px`;
            draw();
          };
          measure();

          return gsap.to(state, {
            d: 1,
            ease: "power1.inOut",
            onUpdate: draw,
            scrollTrigger: {
              trigger: weed,
              start: "top 80%",
              end: "top 32%",
              scrub: 0.6,
              onRefresh: measure,
            },
          });
        });
        return () => {
          tweens.forEach((t) => t.scrollTrigger?.kill());
          items.forEach((weed) => {
            weed.querySelectorAll<HTMLElement>("[data-excess], [data-shade-box]").forEach((el) => {
              el.removeAttribute("style");
            });
          });
        };
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <section
      ref={ref}
      aria-labelledby="lessons-heading"
      className={`${SHEET} z-[1] bg-night pb-[clamp(7rem,12vw,10rem)] pt-[clamp(5.5rem,10vw,8.5rem)]`}
    >
      <div className="wrap">
        <h2
          id="lessons-heading"
          className="max-w-[18ch] font-display text-[clamp(2.4rem,4.4vw,4rem)] font-bold leading-[1.02] tracking-[-0.035em] !text-white"
        >
          What the road taught us.
        </h2>

        <ol className="mt-[clamp(3.5rem,7vw,6rem)]">
          {LESSONS.map((lesson) => (
            <li
              key={lesson.rule}
              className="grid gap-x-12 gap-y-6 border-t border-white/10 py-[clamp(2.5rem,5vw,4rem)] lg:grid-cols-[minmax(0,1fr)_minmax(0,21rem)] lg:items-end"
            >
              <div>
                <p className="text-[1.0625rem] leading-[1.6] text-fog">{lesson.road}</p>
                <div data-weed className="relative mt-5">
                  <h3 data-rule className={`${RULE_TYPE} !text-[#6FB8F2]`}>
                    {lesson.rule}
                  </h3>
                  {/* The shadow the lifting vinyl casts on what's been weeded. */}
                  <div
                    data-shade-box
                    aria-hidden
                    className="pointer-events-none absolute hidden overflow-hidden"
                    style={{ fontSize: RULE_SIZE }}
                  >
                    <div
                      data-shade
                      className="absolute left-0 top-0 w-[0.42em] origin-top-left"
                      style={{ background: "linear-gradient(to left, rgba(2,7,14,0.5), rgba(2,7,14,0))" }}
                    />
                  </div>
                  {/* The excess vinyl round the cut letters, until it's pulled. */}
                  <div
                    data-excess
                    aria-hidden
                    className="pointer-events-none absolute hidden overflow-hidden bg-[#6FB8F2]"
                    style={{ fontSize: RULE_SIZE }}
                  >
                    <p
                      data-cut
                      className={`${RULE_TYPE} absolute text-transparent [text-wrap:balance]`}
                      style={{ WebkitTextStroke: "1px rgba(10,22,38,0.5)" }}
                    >
                      {lesson.rule}
                    </p>
                    {/* The fold where it lifts: lit along the edge, the
                        underside falling into shade behind it. */}
                    <div
                      data-lip
                      className="absolute left-0 top-0 w-[0.3em] origin-top-left"
                      style={{
                        background:
                          "linear-gradient(to right, rgba(255,255,255,0.75) 0%, rgba(232,243,255,0.45) 14%, rgba(14,26,40,0.16) 52%, rgba(14,26,40,0) 100%)",
                      }}
                    />
                  </div>
                </div>
              </div>
              <p className="max-w-[40ch] text-[1.0625rem] leading-[1.65] text-[#C3D2E3]">
                {lesson.online}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ————————————————————————————— 4 · The close ————————————————————————————— */

function StudioClock() {
  const [time, setTime] = useState<string | null>(null);
  useEffect(() => {
    const format = () =>
      setTime(
        new Intl.DateTimeFormat("en-CA", {
          timeZone: "America/Toronto",
          hour: "numeric",
          minute: "2-digit",
        }).format(new Date()),
      );
    format();
    const id = window.setInterval(format, 30_000);
    return () => window.clearInterval(id);
  }, []);
  if (!time) return null;
  return (
    <>
      {" "}
      It’s <span className="tabular-nums text-ink">{time}</span> here.
    </>
  );
}

function Close() {
  return (
    <section
      aria-labelledby="close-heading"
      className={`${SHEET} z-[1] bg-cloud pb-[clamp(8rem,13vw,11rem)] pt-[clamp(5.5rem,10vw,8.5rem)]`}
    >
      <div className="wrap">
        <h2
          id="close-heading"
          className="max-w-[16ch] font-display text-[clamp(2.6rem,5.6vw,5.5rem)] font-bold leading-[1.0] tracking-[-0.035em] text-ink"
        >
          {CLOSE.heading[0]} <span className="text-[#2A5FD9]">{CLOSE.heading[1]}</span>
        </h2>
        <div className="mt-10 grid gap-10 border-t border-ink/10 pt-10 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
          <div>
            <p className="max-w-[36rem] text-[1.125rem] leading-[1.65] text-slate">{CLOSE.line}</p>
            <p className="mt-6 text-[15px] leading-[1.6] text-slate">
              One studio in Caledon, Ontario, and a remote bench of specialists.
              <StudioClock />
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link href={CLOSE.primary.href} className="btn-primary h-12 px-7 text-[15px]">
              {CLOSE.primary.label}
              <ArrowRight aria-hidden className="h-4 w-4" />
            </Link>
            <Link href={CLOSE.secondary.href} className="btn-secondary h-12 px-7 text-[15px]">
              {CLOSE.secondary.label}
              <ArrowUpRight aria-hidden className="h-4 w-4" />
            </Link>
          </div>
        </div>
        <p className="mt-14 text-[12px] leading-[1.5] text-slate">
          The van in the wrap bay is{" "}
          <a
            href="https://sketchfab.com/3d-models/shvan-92-low-poly-model-09d718c9cf72401b8534d265a06a803f"
            className="underline decoration-ink/25 underline-offset-2 hover:text-ink"
            rel="noopener noreferrer"
            target="_blank"
          >
            “Shvan ’92”
          </a>{" "}
          by Daniel Zhabotinsky, licensed under{" "}
          <a
            href="https://creativecommons.org/licenses/by/4.0/"
            className="underline decoration-ink/25 underline-offset-2 hover:text-ink"
            rel="noopener noreferrer license"
            target="_blank"
          >
            CC BY 4.0
          </a>
          , repainted for this page. The wrap on it is Dee Gee Graphics’ livery for
          PRIMEX Construction Ltd.
        </p>
      </div>
    </section>
  );
}
