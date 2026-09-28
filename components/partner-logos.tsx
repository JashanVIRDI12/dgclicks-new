"use client";

import { type CSSProperties, useRef } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useGSAP } from "@gsap/react";
import { operators, type Operator } from "@/lib/data";
import { gsap, ScrollTrigger, SplitText, prefersReducedMotion } from "@/lib/gsap";

/* ————————————————————————————————————————————————————————————————
   OPERATORS — the clients, dealt like a hand of cards.

   The section opens on a squared-up deck under the headline. As it
   scrolls in, the deck deals out, scrubbed to the scroll, into a
   gentle fan (a grid on smaller screens). Hover a card and it lifts
   out of the hand and straightens while its neighbours make room.

   The page's other sections already own horizontal travel (the pinned
   services and audience scrollers) and the draggable constellation
   (tech stack), so this one moves in depth and rotation instead.
   ———————————————————————————————————————————————————————————————— */

/** Resting fan on wide screens: tilt (deg) and drop (px) per card. */
const FAN_ROT = [-7, -4.2, -1.4, 1.4, 4.2, 7];
const FAN_DROP = [30, 11, 0, 0, 11, 30];
/** How the squared-up deck sits before it is dealt. */
const DECK_ROT = [-4, 3, -1.5, 5, -6, 1];
const DECK_NUDGE = [
  [-6, 4],
  [5, -3],
  [-2, 6],
  [7, 2],
  [-8, -4],
  [2, -6],
];

function Card({ op }: { op: Operator }) {
  const surface = op.dark
    ? "bg-[linear-gradient(180deg,#15223b,#0b1426)] text-white shadow-[0_28px_50px_-26px_rgba(5,10,20,0.75),0_4px_10px_-4px_rgba(5,10,20,0.35)] group-hover:shadow-[0_44px_70px_-30px_rgba(5,10,20,0.8),0_6px_14px_-6px_rgba(5,10,20,0.4)]"
    : "bg-[linear-gradient(180deg,#ffffff,#f6f8fc)] text-[#0B1830] shadow-[0_28px_50px_-26px_rgba(11,24,48,0.4),0_4px_10px_-4px_rgba(11,24,48,0.1)] group-hover:shadow-[0_44px_70px_-30px_rgba(11,24,48,0.45),0_6px_14px_-6px_rgba(11,24,48,0.12)]";

  return (
    <span
      data-lift
      className={`relative flex h-full flex-col overflow-hidden rounded-[20px] transition-shadow duration-500 ${surface}`}
    >
      <span className="flex flex-1 items-center justify-center px-4 pt-6">
        {/* eslint-disable-next-line @next/next/no-img-element -- trimmed marks sized
            in container units; next/image adds nothing with an unoptimized export. */}
        <img
          src={op.mark.src}
          alt=""
          loading="lazy"
          decoding="async"
          className="block max-w-full object-contain"
          style={
            {
              width: `calc(${op.mark.w} * 9.4cqw)`,
              height: `calc(${op.mark.h} * 9.4cqw)`,
            } as CSSProperties
          }
        />
      </span>
      <span
        className={`mx-4 mb-4 mt-3 border-t pt-3 ${
          op.dark ? "border-white/10" : "border-[rgba(11,24,48,0.08)]"
        }`}
      >
        <span className="block truncate font-display text-[14px] font-medium tracking-[-0.01em]">
          {op.name}
        </span>
        <span
          className={`mt-0.5 line-clamp-2 block text-[11.5px] leading-snug ${
            op.dark ? "text-[#A7BCD2]" : "text-[#51617A]"
          }`}
        >
          {op.sector}
        </span>
      </span>
      {op.href && (
        <ArrowUpRight
          aria-hidden
          strokeWidth={1.6}
          className={`absolute right-3.5 top-3.5 h-4 w-4 -translate-x-1 translate-y-1 opacity-0 transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 [@media(hover:none)]:translate-x-0 [@media(hover:none)]:translate-y-0 [@media(hover:none)]:opacity-50 ${
            op.dark ? "text-white" : "text-[#0B1830]"
          }`}
        />
      )}
    </span>
  );
}

export default function PartnerLogos() {
  const ref = useRef<HTMLElement>(null);
  const retainers = operators.filter((op) => op.status === "retainer").length;

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      const cards = gsap.utils.toArray<HTMLElement>("[data-card]", root);

      if (prefersReducedMotion()) {
        // Reduced motion: the hand is simply there, already dealt.
        if (window.matchMedia("(min-width: 1024px)").matches) {
          cards.forEach((card, i) => gsap.set(card, { rotation: FAN_ROT[i], y: FAN_DROP[i] }));
        }
        return;
      }

      const heading = root.querySelector<HTMLElement>("#partners-heading");
      const deck = root.querySelector<HTMLElement>("[data-deck]");
      if (!heading || !deck) return;

      const split = new SplitText(heading, { type: "lines", mask: "lines" });
      gsap.from(split.lines, {
        yPercent: 110,
        duration: 1.1,
        ease: "expo.out",
        stagger: 0.09,
        scrollTrigger: { trigger: heading, start: "top 85%", once: true },
        // The line masks are one line box tall and clip descenders;
        // once the lines have risen, put the heading back whole.
        onComplete: () => split.revert(),
      });

      /* The deal. Each card starts on the deck's centre (measured from
         layout, so it survives resizes) and travels to its own slot —
         into the fan on wide screens, into the grid below that. */
      let dealTrigger: ScrollTrigger | undefined;
      const mm = gsap.matchMedia();
      mm.add(
        { wide: "(min-width: 1024px)", narrow: "(max-width: 1023px)" },
        (ctx) => {
          const wide = Boolean(ctx.conditions?.wide);
          const offset = (card: HTMLElement) => {
            const slot = card.parentElement as HTMLElement;
            return {
              x: deck.offsetWidth / 2 - (slot.offsetLeft + slot.offsetWidth / 2),
              y: deck.offsetHeight / 2 - (slot.offsetTop + slot.offsetHeight / 2),
            };
          };
          const deal = gsap.timeline({
            defaults: { ease: "power2.inOut", duration: 1 },
            scrollTrigger: {
              trigger: deck,
              start: wide ? "top 92%" : "top 85%",
              end: wide ? "center 58%" : "center 62%",
              scrub: 0.9,
              invalidateOnRefresh: true,
            },
          });
          dealTrigger = deal.scrollTrigger;
          cards.forEach((card, i) => {
            deal.fromTo(
              card,
              {
                x: () => offset(card).x + DECK_NUDGE[i][0],
                y: () => offset(card).y + DECK_NUDGE[i][1],
                rotation: DECK_ROT[i],
                scale: 0.94,
              },
              {
                x: 0,
                y: wide ? FAN_DROP[i] : 0,
                rotation: wide ? FAN_ROT[i] : 0,
                scale: 1,
              },
              // The top of the deck goes first, like a hand being dealt.
              i * 0.07,
            );
          });
        },
      );

      /* Pull a card from the hand: it lifts and straightens, and its
         neighbours lean away. Only once the hand is fully dealt. */
      const offs: Array<() => void> = [];
      if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        const lifts = cards.map((c) => c.querySelector<HTMLElement>("[data-lift]"));
        const settle = () =>
          lifts.forEach((l) =>
            gsap.to(l, { x: 0, y: 0, rotation: 0, scale: 1, duration: 0.6, ease: "power3.out", overwrite: "auto" }),
          );
        cards.forEach((card, i) => {
          const enter = () => {
            if (dealTrigger && dealTrigger.progress < 0.97) return;
            const wide = window.matchMedia("(min-width: 1024px)").matches;
            lifts.forEach((l, j) => {
              if (!l) return;
              if (j === i) {
                gsap.to(l, {
                  y: -18,
                  rotation: wide ? -FAN_ROT[i] : 0,
                  scale: 1.05,
                  duration: 0.55,
                  ease: "power3.out",
                  overwrite: "auto",
                });
              } else if (wide) {
                const d = j - i;
                gsap.to(l, {
                  x: Math.sign(d) * (16 / Math.abs(d)),
                  y: 0,
                  rotation: 0,
                  scale: 1,
                  duration: 0.55,
                  ease: "power3.out",
                  overwrite: "auto",
                });
              }
            });
          };
          card.addEventListener("pointerenter", enter);
          card.addEventListener("pointerleave", settle);
          card.addEventListener("focus", enter);
          card.addEventListener("blur", settle);
          offs.push(() => {
            card.removeEventListener("pointerenter", enter);
            card.removeEventListener("pointerleave", settle);
            card.removeEventListener("focus", enter);
            card.removeEventListener("blur", settle);
          });
        });
      }

      return () => {
        split.revert();
        mm.revert();
        offs.forEach((off) => off());
      };
    },
    { scope: ref },
  );

  return (
    <section
      ref={ref}
      id="partners"
      aria-labelledby="partners-heading"
      className="partners-wall relative overflow-hidden pb-24 pt-24 md:pb-28 md:pt-32"
    >
      <div aria-hidden className="partners-glow" />

      <div className="wrap relative">
        <h2
          id="partners-heading"
          className="mx-auto max-w-[15em] text-center font-display text-[clamp(2.25rem,4.2vw,3.75rem)] font-medium leading-[1.04] tracking-[-0.035em] text-[#0B1830]"
        >
          Helping businesses build, grow and stand out
        </h2>

        <ul
          data-deck
          aria-label="Operators we ship with"
          className="relative mx-auto mt-14 grid max-w-[1180px] list-none grid-cols-2 gap-4 p-0 sm:grid-cols-3 sm:gap-5 md:mt-20 lg:grid-cols-6"
        >
          {operators.map((op, i) => {
            const cardClass =
              "group relative block aspect-[3/4] w-full rounded-[20px] outline-none [container-type:inline-size] focus-visible:ring-2 focus-visible:ring-[#2A5FD9] focus-visible:ring-offset-4 focus-visible:ring-offset-[#eef2f8]";
            return (
              <li
                key={op.name}
                className="relative mx-auto w-full max-w-[184px] hover:!z-10 focus-within:!z-10"
                style={{ zIndex: operators.length - i }}
              >
                {op.href ? (
                  <Link
                    href={op.href}
                    data-card
                    aria-label={`${op.name}, ${op.sector} — case study`}
                    className={cardClass}
                  >
                    <Card op={op} />
                  </Link>
                ) : (
                  <div data-card className={cardClass}>
                    <Card op={op} />
                  </div>
                )}
              </li>
            );
          })}
        </ul>

        <div className="mx-auto mt-16 flex max-w-[1180px] flex-wrap items-center justify-between gap-x-6 gap-y-3 font-mono text-[11px] uppercase tracking-[0.18em] text-[#51617A] md:mt-20">
          <p className="flex flex-col gap-1 sm:flex-row sm:gap-2">
            <span className="whitespace-nowrap">Operators we ship with</span>
            <span aria-hidden className="hidden sm:inline">
              ·
            </span>
            <span className="whitespace-nowrap">
              {String(retainers).padStart(2, "0")} on retainer
            </span>
          </p>
          <Link
            href="/case-studies"
            className="group inline-flex items-center gap-1.5 text-[#0B1830] transition-colors hover:text-[#2A5FD9]"
          >
            All case studies
            <ArrowUpRight
              aria-hidden
              strokeWidth={1.5}
              className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </Link>
        </div>
      </div>
    </section>
  );
}
