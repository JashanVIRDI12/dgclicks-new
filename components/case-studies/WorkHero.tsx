"use client";

import Link from "next/link";
import { useRef, type CSSProperties, type MouseEvent } from "react";
import { useGSAP } from "@gsap/react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { releaseIntro, riseLines, whenFonts } from "@/components/blog/reveal";
import { track } from "@/lib/track";
import CoverImage from "./CoverImage";
import { SMARTX, type Cover } from "./presentation";
import type { Card } from "./shown";
import { FINE_POINTER, INTRO_QUERY } from "./motion";
import s from "./work.module.css";

/* ————————————————————————————————————————————————————————————————
   /case-studies — the hero. "Results, on the record." over the work
   itself: the studies' photographs laid on a navy table as prints at
   three depths, near ones large and sharp, far ones small and out of
   focus. They open from the bottom edge on arrival, lean with the
   pointer by depth, and part at their own speeds as the page scrolls,
   so the table reads as space rather than a collage.

   The SmartX photograph is the one print with no study behind it: it
   is the client's truck, so it sits on the table, but it links nowhere
   until a brief exists. Along the foot, the credits: every study by
   name, each one a jump to its frame in the reel below.
   ———————————————————————————————————————————————————————————————— */

type Depth = "near" | "mid" | "far";
type Print = {
  key: string;
  cover: Cover;
  href?: string;
  name: string;
  depth: Depth;
  /** Desktop placement, % of the hero; width in vw. */
  x: number;
  y: number;
  w: number;
  /** Phone placement inside the print band. */
  mx: number;
  my: number;
  mw: number;
  r: number;
};

type Place = Omit<Print, "key" | "cover" | "href" | "name">;

/** Where each print lies on the table. A study missing here is simply not laid out. */
const TABLE: [string, Place][] = [
  ["phantom-logistics", { depth: "far", x: 80, y: 12, w: 14, mx: 66, my: 2, mw: 34, r: 2.5 }],
  ["smartx", { depth: "far", x: 52, y: 70, w: 15, mx: 2, my: 66, mw: 34, r: -3.5 }],
  ["harrier-transport", { depth: "near", x: 50, y: 22, w: 30, mx: 4, my: 12, mw: 64, r: -2 }],
  ["bridge-for-freight", { depth: "mid", x: 73, y: 47, w: 21, mx: 50, my: 46, mw: 48, r: 3 }],
  ["active-coach", { depth: "mid", x: 85, y: 31, w: 12.5, mx: 0, my: 0, mw: 0, r: -1.5 }],
];

function printsOf(cards: Card[]): Print[] {
  return TABLE.flatMap(([key, place]) => {
    if (key === "smartx") return [{ key, cover: SMARTX, name: "SmartX Logistics", ...place }];
    const c = cards.find((x) => x.slug === key);
    return c?.cover ? [{ key, cover: c.cover, href: `/case-studies/${key}/`, name: c.client, ...place }] : [];
  });
}

const LIFT: Record<Depth, number> = { near: 1, mid: 0.62, far: 0.34 };

const COUNT = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve"];

export default function WorkHero({ cards }: { cards: Card[] }) {
  const ref = useRef<HTMLElement>(null);
  const prints = printsOf(cards);
  const titleRef = useRef<HTMLHeadingElement>(null);

  useGSAP(
    (_, contextSafe) => {
      const root = ref.current;
      if (!root || !contextSafe || prefersReducedMotion()) {
        releaseIntro();
        return;
      }
      const q = gsap.utils.selector(root);
      const prints = q<HTMLElement>("[data-print]");
      const mm = gsap.matchMedia();

      /* The intro. The copy and prints were hidden before first paint by
         the route's guard; set the start state, lift it, and play once the
         headline's font is in, so the lines split are the lines it keeps.
         Phones skip it and paint at rest. */
      // The intro's own contextSafe, not the outer one: when the fonts are
      // already in, whenFonts calls back synchronously — inside this
      // matchMedia context — and the outer wrapper would nest each context
      // in the other (GSAP then recurses forever on revert).
      mm.add(INTRO_QUERY, (_ctx, safe) => {
        const rise = q("[data-rise]");
        const title = titleRef.current;
        gsap.set(rise, { autoAlpha: 0, y: 22 });
        if (title) gsap.set(title, { autoAlpha: 0 });
        gsap.set(prints, { clipPath: "inset(100% 0% 0% 0% round 12px)" });
        gsap.set(q("[data-print-img]"), { scale: 1.32, yPercent: 6 });
        releaseIntro();

        let dead = false;
        whenFonts(
          safe!(() => {
            if (dead) return;
            const tl = gsap.timeline({ delay: 0.08 });
            // Near prints land first; the table fills in behind them.
            const order = [...prints].sort((a, b) => LIFT[b.dataset.depth as Depth] - LIFT[a.dataset.depth as Depth]);
            tl.to(order, { clipPath: "inset(0% 0% 0% 0% round 12px)", duration: 1.5, stagger: 0.12, ease: "expo.inOut" }, 0);
            tl.to(q("[data-print-img]"), { scale: 1, yPercent: 0, duration: 2, stagger: 0.12, ease: "expo.out" }, 0.25);
            if (title) riseLines(tl, title, 0.2, { duration: 1.15, stagger: 0.12 });
            tl.to(
              rise,
              { autoAlpha: 1, y: 0, duration: 0.85, stagger: 0.08, ease: "power3.out", clearProps: "transform,opacity,visibility" },
              0.6,
            );
            tl.set(prints, { clearProps: "clipPath" });
          }) as () => void,
        );
        return () => {
          dead = true;
        };
      });

      // The table parts as it leaves: near prints rise fastest.
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        prints.forEach((p) => {
          gsap.to(p, {
            yPercent: -60 * LIFT[p.dataset.depth as Depth],
            ease: "none",
            scrollTrigger: { trigger: root, start: "top top", end: "bottom top", scrub: true },
          });
        });
        gsap.to(q("[data-hero-copy]"), {
          y: -70,
          autoAlpha: 0.15,
          ease: "none",
          scrollTrigger: { trigger: root, start: "top top", end: "bottom 25%", scrub: true },
        });
      });

      // And leans with the pointer, by depth.
      mm.add(`(min-width: 1024px) and ${FINE_POINTER}`, () => {
        const movers = q<HTMLElement>("[data-print-lean]").map((el) => {
          const d = LIFT[(el.closest("[data-print]") as HTMLElement).dataset.depth as Depth];
          return {
            d,
            x: gsap.quickTo(el, "x", { duration: 1.1, ease: "power3.out" }),
            y: gsap.quickTo(el, "y", { duration: 1.1, ease: "power3.out" }),
          };
        });
        const move = (e: PointerEvent) => {
          const nx = e.clientX / window.innerWidth - 0.5;
          const ny = e.clientY / window.innerHeight - 0.5;
          movers.forEach((m) => {
            m.x(nx * -46 * m.d);
            m.y(ny * -30 * m.d);
          });
        };
        root.addEventListener("pointermove", move, { passive: true });
        return () => root.removeEventListener("pointermove", move);
      });

      return () => mm.revert();
    },
    { scope: ref },
  );

  /* A credit jumps to its frame in the reel (ReelStage listens), or to
     the frame on the swipe rail where there is no stage. */
  const jump = (e: MouseEvent<HTMLAnchorElement>, slug: string) => {
    e.preventDefault();
    track("case_jump", { case_slug: slug, from: "hero_credits" });
    window.dispatchEvent(new CustomEvent("dg:reel-to", { detail: { slug } }));
  };

  return (
    <section ref={ref} className={s.hero} aria-labelledby="work-title">
      <div className={s.heroBody}>
        <div className="wrap">
          <div className={s.heroCopy} data-hero-copy>
            <p className={s.kicker} data-rise data-intro>
              Case studies
            </p>
            <h1 id="work-title" ref={titleRef} className={s.heroTitle} data-intro>
              Results, <br />
              <span className={s.tail}>on the record.</span>
            </h1>
            <p className={s.heroLede} data-rise data-intro>
              {COUNT[cards.length] ?? cards.length} businesses came to us with a goal. See what we built and the results clients shared.
            </p>
            <div className={s.heroActions} data-rise data-intro>
              <a href="#reel" className={s.primary} onClick={(e) => jump(e, cards[0].slug)}>
                See the work
                <ArrowDown size={18} aria-hidden />
              </a>
              <Link href="/contact/" className={s.ghost}>
                Start your project
                <ArrowUpRight size={18} aria-hidden />
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className={s.prints} aria-hidden>
        {prints.map((p) => (
          <div
            key={p.key}
            className={s.print}
            data-print
            data-depth={p.depth}
            data-intro
            {...(p.depth === "far" || p.mw === 0 ? { "data-far": "" } : {})}
            style={
              {
                "--x": `${p.x}%`,
                "--y": `${p.y}%`,
                "--w": `${p.w}vw`,
                "--mx": `${p.mx}%`,
                "--my": `${p.my}%`,
                "--mw": `${p.mw || 30}%`,
                "--r": `${p.r}deg`,
              } as CSSProperties
            }
          >
            <div className={s.printFrame} data-print-lean>
              <div className={s.printImg} data-print-img>
                <CoverImage
                  cover={p.cover}
                  alt=""
                  sizes={`(min-width: 1024px) ${p.w}vw, 60vw`}
                  eager={p.depth === "near"}
                />
              </div>
              {p.href && (
                <>
                  <Link href={p.href} className={s.printLink} tabIndex={-1} prefetch={false} />
                  <span className={s.printTag}>{p.name}</span>
                </>
              )}
            </div>
          </div>
        ))}
      </div>

      <nav className={s.credits} aria-label="The case studies">
        <div className="wrap">
          <ol className={s.creditsInner} data-rise data-intro>
            {cards.map((c, i) => (
              <li key={c.slug}>
                <a href={`#reel-${c.slug}`} className={s.credit} onClick={(e) => jump(e, c.slug)}>
                  <sup>{String(i + 1).padStart(2, "0")}</sup>
                  {c.client}
                </a>
              </li>
            ))}
          </ol>
        </div>
      </nav>
    </section>
  );
}
