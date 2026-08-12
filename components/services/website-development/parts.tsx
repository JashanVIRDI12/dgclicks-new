"use client";

import { type PointerEvent, type ReactNode, useRef } from "react";
import { useGSAP } from "@gsap/react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { gsap, SplitText, prefersReducedMotion } from "@/lib/gsap";
import {
  ACCENT,
  type IconName,
  type IndustryIconName,
  type TechName,
} from "./data";

/* ————————————————————————————————————————————————————————————————
   Shared primitives for the Website Development page.

   Page signature — "the build sheet": every section opens with a
   hairline spec rail (§ number / label) rather than a repeated
   eyebrow chip, so the page reads as one technical document.
   ———————————————————————————————————————————————————————————————— */

/**
 * One scroll-reveal contract for the whole page. Every section wraps its
 * content here; children opt in with `data-wd-title` (SplitText line lift),
 * `data-wd-fade` (rise + fade), and `data-wd-item` (batched grid stagger).
 * All tweens are gsap.from, so the natural end state is the visible one —
 * a killed or reverted timeline can never strand content hidden.
 *
 * Every trigger is `once: true` and clears the props it touched. ScrollSmoother
 * refreshes ScrollTrigger on load and on resize; a still-live trigger would
 * re-render its tween's start state on a mis-measured refresh and fade already
 * revealed content back out. Retiring the trigger after it fires makes that
 * impossible — once a section is shown, it stays shown.
 */
export function RevealSection({
  children,
  className = "",
  id,
  ariaLabel,
}: {
  children: ReactNode;
  className?: string;
  id?: string;
  ariaLabel?: string;
}) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion() || !ref.current) return;
      const q = gsap.utils.selector(ref);
      const splits: SplitText[] = [];

      q<HTMLElement>("[data-wd-title]").forEach((el) => {
        const split = new SplitText(el, { type: "lines", mask: "lines" });
        splits.push(split);
        gsap.from(split.lines, {
          yPercent: 115,
          duration: 0.9,
          stagger: 0.09,
          ease: "power3.out",
          immediateRender: false,
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
        });
      });

      const fades = q("[data-wd-fade]");
      if (fades.length) {
        gsap.from(fades, {
          y: 24,
          autoAlpha: 0,
          duration: 0.7,
          stagger: 0.07,
          ease: "power3.out",
          immediateRender: false,
          clearProps: "opacity,visibility,transform",
          scrollTrigger: { trigger: ref.current, start: "top 78%", once: true },
        });
      }

      const items = q("[data-wd-item]");
      if (items.length) {
        gsap.from(items, {
          y: 34,
          autoAlpha: 0,
          duration: 0.7,
          stagger: 0.05,
          ease: "power3.out",
          immediateRender: false,
          clearProps: "opacity,visibility,transform",
          scrollTrigger: { trigger: ref.current, start: "top 76%", once: true },
        });
      }

      return () => splits.forEach((s) => s.revert());
    },
    { scope: ref },
  );

  return (
    <section ref={ref} id={id} aria-label={ariaLabel} className={className}>
      {children}
    </section>
  );
}

/* ————————————————————————————— Rich copy —————————————————————————————
   The briefs mark their target keywords with <strong>…</strong> inside
   otherwise-plain copy strings. This renders that one tag as real markup
   and passes everything else through as text, so a stray angle bracket in
   the copy can never become live HTML the way dangerouslySetInnerHTML
   would allow. */
const STRONG = /(<strong>[\s\S]*?<\/strong>)/g;

export function Rich({ text }: { text: string }) {
  if (!text.includes("<strong>")) return <>{text}</>;
  return (
    <>
      {text.split(STRONG).map((part, i) =>
        part.startsWith("<strong>") ? (
          <strong key={i} className="font-semibold text-white/90">
            {part.slice(8, -9)}
          </strong>
        ) : (
          part
        ),
      )}
    </>
  );
}

/** Copy slots take either a plain brief string (parsed for <strong>) or JSX. */
export function copyNode(copy: ReactNode) {
  return typeof copy === "string" ? <Rich text={copy} /> : copy;
}

export function SectionHead({
  num,
  label,
  title,
  copy,
  as: Tag = "h2",
  align = "left",
}: {
  num: string;
  label: string;
  title: ReactNode;
  copy?: ReactNode;
  as?: "h2" | "h3";
  align?: "left" | "center";
}) {
  const centered = align === "center";
  return (
    <header className={centered ? "mx-auto max-w-3xl text-center" : ""}>
      <p
        data-wd-fade
        className={`flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.28em] text-white/40 ${
          centered ? "justify-center" : ""
        }`}
      >
        <span className="h-px w-6 bg-white/25" />
        <span className="tabular-nums text-white/55">§ {num}</span>
        <span>{label}</span>
      </p>
      <Tag
        data-wd-title
        className={`mt-5 font-display text-[clamp(1.9rem,4.2vw,3.4rem)] font-semibold leading-[1.06] tracking-[-0.04em] text-white ${
          centered ? "mx-auto max-w-[22ch]" : "max-w-[20ch]"
        }`}
      >
        {copyNode(title)}
      </Tag>
      {copy && (
        <p
          data-wd-fade
          className={`mt-5 text-base leading-relaxed text-white/55 md:text-lg ${
            centered ? "mx-auto max-w-2xl" : "max-w-2xl"
          }`}
        >
          {copyNode(copy)}
        </p>
      )}
    </header>
  );
}

/* ————————————————————————————— Magnetic CTA ————————————————————————————— */
export function MagneticCta({
  children,
  href,
  accent = ACCENT,
  variant = "solid",
}: {
  children: ReactNode;
  href: string;
  accent?: string;
  variant?: "solid" | "ghost";
}) {
  const reduce = useReducedMotion();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, { stiffness: 240, damping: 18, mass: 0.5 });
  const y = useSpring(my, { stiffness: 240, damping: 18, mass: 0.5 });

  const onMove = (e: PointerEvent<HTMLAnchorElement>) => {
    if (reduce || e.pointerType === "touch") return;
    const b = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - (b.left + b.width / 2)) * 0.28);
    my.set((e.clientY - (b.top + b.height / 2)) * 0.38);
  };
  const reset = () => {
    mx.set(0);
    my.set(0);
  };

  if (variant === "ghost") {
    return (
      <motion.a
        href={href}
        onPointerMove={onMove}
        onPointerLeave={reset}
        style={{ x, y, ["--h" as string]: accent }}
        className="group inline-flex items-center gap-3 rounded-full border border-white/15 py-3 pl-6 pr-3 text-sm font-medium text-white transition-colors duration-300 hover:border-[var(--h)]"
      >
        {children}
        <span
          className="grid h-8 w-8 place-items-center rounded-full border border-white/15 text-white/70 transition-all duration-300 group-hover:border-transparent group-hover:text-[#070707] group-hover:[background-color:var(--h)]"
        >
          →
        </span>
      </motion.a>
    );
  }

  return (
    <motion.a
      href={href}
      onPointerMove={onMove}
      onPointerLeave={reset}
      style={{ x, y }}
      className="group inline-flex items-center gap-3 rounded-full bg-gradient-to-r from-[#4D9FFF] to-[#2A5FD9] py-3.5 pl-7 pr-3.5 text-sm font-semibold text-white shadow-[0_0_28px_-6px_rgba(77,159,255,0.7)] ring-1 ring-inset ring-white/25 transition-shadow duration-300 hover:shadow-[0_0_34px_-2px_rgba(77,159,255,0.9)]"
    >
      {children}
      <span className="grid h-8 w-8 place-items-center rounded-full bg-white text-[#0b2a52] transition-transform duration-300 group-hover:translate-x-1">
        →
      </span>
    </motion.a>
  );
}

/* ————————————————————————————— Check mark ————————————————————————————— */
export function Tick({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      aria-hidden
      className={`h-4 w-4 shrink-0 ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 8.4 6.3 11.7 13 5" />
    </svg>
  );
}

export function Arrow({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      aria-hidden
      className={`h-4 w-4 shrink-0 ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 8h10M9 4l4 4-4 4" />
    </svg>
  );
}

/* ————————————————————————————— Value icons —————————————————————————————
   Drawn inline as thin-stroke instruments so they share the page's
   technical language and never pull a runtime icon dependency. */
export function ValueIcon({ name }: { name: IconName }) {
  const common = {
    viewBox: "0 0 32 32",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.25,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
    className: "h-7 w-7",
  };

  switch (name) {
    case "shield":
      return (
        <svg {...common}>
          <path d="M16 3.5 26 7v8.2c0 6-4.1 11.2-10 13.3-5.9-2.1-10-7.3-10-13.3V7l10-3.5Z" />
          <path d="m11.5 15.8 3.2 3.2 6-6.2" />
        </svg>
      );
    case "leads":
      return (
        <svg {...common}>
          <path d="M4 26h24" />
          <path d="M7 26v-6.5M13 26v-11M19 26v-7.5M25 26v-15" />
          <circle cx="25" cy="7.5" r="2" />
        </svg>
      );
    case "device":
      return (
        <svg {...common}>
          <rect x="3" y="6" width="18" height="13" rx="1.6" />
          <path d="M3 22.5h13" />
          <rect x="21" y="13" width="8" height="14" rx="1.6" />
          <path d="M24 24.5h2" />
        </svg>
      );
    case "search":
      return (
        <svg {...common}>
          <circle cx="14" cy="14" r="8.5" />
          <path d="m20.4 20.4 6.1 6.1" />
          <path d="M9 14.5c2.4-3 7.6-3 10 0" />
        </svg>
      );
    case "bolt":
      return (
        <svg {...common}>
          <path d="M17.5 3 7 18h7l-1.5 11L23 14h-7l1.5-11Z" />
        </svg>
      );
    case "cms":
      return (
        <svg {...common}>
          <rect x="4" y="5" width="24" height="22" rx="2" />
          <path d="M4 11h24M9 8h.01M12.5 8h.01" />
          <path d="M9 16h8M9 21h12" />
        </svg>
      );
  }
}

/* ————————————————————————————— Industry icons —————————————————————————————
   Same drawing language as ValueIcon — 32 grid, 1.25 stroke, no fills — so
   the industries band reads as part of the same document. */
export function IndustryIcon({ name }: { name: IndustryIconName }) {
  const common = {
    viewBox: "0 0 32 32",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.25,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
    className: "h-9 w-9",
  };

  switch (name) {
    case "health":
      return (
        <svg {...common}>
          <path d="M16 27.5s-9.5-5.8-9.5-12.6A5.4 5.4 0 0 1 16 11a5.4 5.4 0 0 1 9.5 3.9c0 6.8-9.5 12.6-9.5 12.6Z" />
          <path d="M16 15v6M13 18h6" />
        </svg>
      );
    case "construction":
      return (
        <svg {...common}>
          <path d="M3.5 23.5h25" />
          <path d="M7 23.5v-2a9 9 0 0 1 18 0v2" />
          <path d="M13 21.5V14.8A1.8 1.8 0 0 1 14.8 13h2.4a1.8 1.8 0 0 1 1.8 1.8v6.7" />
        </svg>
      );
    case "restaurant":
      return (
        <svg {...common}>
          <path d="M9.8 4.5v6M13 4.5v6M16.2 4.5v6" />
          <path d="M9.3 10.5h7.4v1.1a3.7 3.7 0 0 1-7.4 0v-1.1Z" />
          <path d="M13 15.3V27.5" />
          <path d="M21.6 18.6V6.3c0-.9.7-1.5 1.4-1.2 2 1 3.4 4.4 3.4 7.8 0 3.2-1.8 5.7-4.8 5.7Z" />
          <path d="M22.7 18.6v8.9" />
        </svg>
      );
    case "realestate":
      return (
        <svg {...common}>
          <path d="m4 15.5 12-9.5 12 9.5" />
          <path d="M7.5 13v14h17V13" />
          <path d="M13 27v-7h6v7" />
        </svg>
      );
    case "manufacturing":
      return (
        <svg {...common}>
          <path d="M4 27h24" />
          <path d="M6 27V14l7 4.5V14l7 4.5V9.5h5.5V27" />
          <path d="M9 22.5h.01M16 22.5h.01M23 22.5h.01" />
        </svg>
      );
    case "retail":
      return (
        <svg {...common}>
          <path d="M8.5 11h15l1.5 16.5h-18L8.5 11Z" />
          <path d="M12.5 14V9.5a3.5 3.5 0 0 1 7 0V14" />
        </svg>
      );
    case "education":
      return (
        <svg {...common}>
          <path d="m16 6.5 12 5-12 5-12-5 12-5Z" />
          <path d="M9 14.4V21c0 2.1 3.1 3.8 7 3.8s7-1.7 7-3.8v-6.6" />
          <path d="M28 11.5v6" />
        </svg>
      );
    case "law":
      return (
        <svg {...common}>
          <path d="M16 6.5V27" />
          <path d="M9 27h14" />
          <path d="M5.5 11h21" />
          <path d="m5.5 11-3 7.5h6L5.5 11Z" />
          <path d="m26.5 11-3 7.5h6l-3-7.5Z" />
        </svg>
      );
    case "finance":
      return (
        <svg {...common}>
          <circle cx="16" cy="16" r="11" />
          <path d="M19.5 12.3c-.8-1.3-2-2-3.5-2-2 0-3.6 1.2-3.6 2.9 0 3.9 7.2 2.3 7.2 6.2 0 1.8-1.8 3-3.8 3-1.7 0-3.1-.7-3.9-2.1" />
          <path d="M16 8v16" />
        </svg>
      );
    case "homeservices":
      return (
        <svg {...common}>
          <path d="M24.8 8.4a5.4 5.4 0 0 0-7.2 6.6L7 25.6 9.4 28 20 17.4a5.4 5.4 0 0 0 6.6-7.2l-3.3 3.3-2.8-2.8 3.3-3.3Z" />
          <path d="M9.6 24.4h.01" />
        </svg>
      );
    case "beauty":
      return (
        <svg {...common}>
          <path d="m14 4 2.6 7 7 2.6-7 2.6-2.6 7-2.6-7-7-2.6 7-2.6L14 4Z" />
          <path d="m24 19 1.2 3.1 3.1 1.2-3.1 1.2L24 27.6l-1.2-3.1-3.1-1.2 3.1-1.2L24 19Z" />
        </svg>
      );
    case "automotive":
      return (
        <svg {...common}>
          <path d="M5.5 21.5v-3.8l2.6-5.9a1.8 1.8 0 0 1 1.6-1h12.6a1.8 1.8 0 0 1 1.6 1l2.6 5.9v3.8" />
          <path d="M5.5 17.7h21" />
          <path d="M12.9 11.8v5.9M19.1 11.8v5.9" />
          <path d="M13.1 21.5h5.8" />
          <circle cx="10.6" cy="21.5" r="2.5" />
          <circle cx="21.4" cy="21.5" r="2.5" />
        </svg>
      );
  }
}

/* ————————————————————————————— Tech logos —————————————————————————————
   Brand marks drawn inline in each product's own colours, so the stack row
   reads like a logo wall without shipping a dozen image requests. Complex
   marks (Laravel, MySQL) are reduced to their recognisable silhouette. */
export function TechLogo({ name }: { name: TechName }) {
  const box = {
    viewBox: "0 0 48 48",
    "aria-hidden": true,
    className: "h-11 w-11",
  };

  switch (name) {
    case "html5":
      return (
        <svg {...box}>
          <path d="M8 5h32l-2.9 33.4L24 43l-13.1-4.6L8 5Z" fill="#E34F26" />
          <path d="M24 8.5v31.2l10.6-3.7L37 8.5H24Z" fill="#EF652A" />
          <path
            d="M17 14h14l-.4 4H21l.3 4h9l-1 11-5.3 1.6L18.7 33l-.3-3.6h3.5l.2 2 2 .6 2-.6.3-3.6h-8L17 14Z"
            fill="#fff"
          />
        </svg>
      );
    case "css3":
      return (
        <svg {...box}>
          <path d="M8 5h32l-2.9 33.4L24 43l-13.1-4.6L8 5Z" fill="#264DE4" />
          <path d="M24 8.5v31.2l10.6-3.7L37 8.5H24Z" fill="#2965F1" />
          <path
            d="M17 14h14l-.4 4h-9.3l.3 4h8.7l-1.1 11.6L24 35.2l-5.2-1.6-.35-4h3.5l.18 2 1.87.5 1.9-.5.3-3.4h-7.8L17 14Z"
            fill="#fff"
          />
        </svg>
      );
    case "javascript":
      return (
        <svg {...box}>
          <rect x="6" y="6" width="36" height="36" rx="3" fill="#F7DF1E" />
          <path
            d="M20.8 32.4c.6 1 1.3 1.8 2.7 1.8 1.1 0 1.9-.6 1.9-2.7V19.9h3.4v11.7c0 3.6-2.1 5.3-5.2 5.3-2.8 0-4.4-1.4-5.2-3.2l2.4-1.3Zm12 .3c.9 1.4 2 2.4 4 2.4 1.7 0 2.7-.8 2.7-2 0-1.4-1.1-1.9-3-2.7l-1-.4c-3-1.3-4.9-2.8-4.9-6.1 0-3 2.3-5.3 5.9-5.3 2.6 0 4.4.9 5.7 3.2l-3.1 2c-.7-1.2-1.4-1.7-2.6-1.7-1.2 0-2 .8-2 1.7 0 1.2.8 1.7 2.6 2.5l1 .4c3.5 1.5 5.4 3 5.4 6.4 0 3.6-2.9 5.6-6.7 5.6-3.8 0-6.2-1.8-7.4-4.1l3.4-2Z"
            fill="#000"
            transform="translate(-4 0)"
          />
        </svg>
      );
    case "react":
      return (
        <svg {...box}>
          <circle cx="24" cy="24" r="4" fill="#61DAFB" />
          <g fill="none" stroke="#61DAFB" strokeWidth="2">
            <ellipse cx="24" cy="24" rx="18" ry="7" />
            <ellipse cx="24" cy="24" rx="18" ry="7" transform="rotate(60 24 24)" />
            <ellipse cx="24" cy="24" rx="18" ry="7" transform="rotate(120 24 24)" />
          </g>
        </svg>
      );
    case "wordpress":
      return (
        <svg {...box}>
          <circle cx="24" cy="24" r="19" fill="#21759B" />
          <path
            d="M9.6 24c0 5.7 3.3 10.6 8.1 12.9L10.9 18a14.2 14.2 0 0 0-1.3 6Zm24.1-.7c0-1.8-.6-3-1.2-4-.8-1.2-1.5-2.2-1.5-3.4 0-1.3 1-2.6 2.5-2.6h.2A14.3 14.3 0 0 0 24 9.7c-5 0-9.4 2.6-12 6.4h1c1.5 0 3.9-.2 3.9-.2.8 0 .9 1.1.1 1.2 0 0-.8.1-1.7.1l5.3 15.8 3.2-9.6-2.3-6.2c-.8 0-1.5-.1-1.5-.1-.8 0-.7-1.2 0-1.2 0 0 2.4.2 3.8.2 1.5 0 3.9-.2 3.9-.2.8 0 .9 1.1.1 1.2 0 0-.8.1-1.7.1l5.2 15.7 1.5-4.8c.7-2.1 1-3.6 1-4.8Zm-9.4 2-4.4 12.7c1.3.4 2.7.6 4.1.6 1.7 0 3.3-.3 4.8-.8l-.1-.2-4.4-12.3Zm12.3-8.1c.1.5.1 1 .1 1.6 0 1.6-.3 3.4-1.2 5.6l-4.8 13.9A14.3 14.3 0 0 0 36.6 17.2Z"
            fill="#fff"
          />
        </svg>
      );
    case "shopify":
      return (
        <svg {...box}>
          <path
            d="M13.6 13.2 24 11l10.4 2.2L37 39.5l-13 3.5-13-3.5 2.6-26.3Z"
            fill="#95BF47"
          />
          <path d="M24 11l10.4 2.2L37 39.5l-13 3.5V11Z" fill="#5E8E3E" />
          <path
            d="M20 8.6c0-2.6 1.8-4.6 4-4.6s4 2 4 4.6v3.2h-2.6V8.6c0-1.3-.6-2.2-1.4-2.2s-1.4.9-1.4 2.2v3.2H20V8.6Z"
            fill="#95BF47"
          />
          <path
            d="M27.3 20.7 26 24.6s-1.2-.6-2.6-.5c-2 .1-2.1 1.4-2 1.7.2 1.8 5 2.2 5.3 6.5.2 3.4-1.8 5.7-4.7 5.9-3.5.2-5.4-1.9-5.4-1.9l.7-3.1s1.9 1.5 3.5 1.4c1-.1 1.4-.9 1.3-1.5-.2-2.3-4.1-2.2-4.4-6.1-.2-3.3 1.9-6.7 6.7-7 1.9-.1 2.9.4 2.9.4Z"
            fill="#fff"
          />
        </svg>
      );
    case "woocommerce":
      return (
        <svg {...box}>
          <path
            d="M6 11h36a4 4 0 0 1 4 4v13a4 4 0 0 1-4 4H27l-8 7v-7H6a4 4 0 0 1-4-4V15a4 4 0 0 1 4-4Z"
            fill="#7F54B3"
            transform="scale(0.92) translate(2 2)"
          />
          <path
            d="M10.5 17.5c.6 0 1 .4 1.1 1l1 6.6 2.6-5.4c.2-.5.6-.8 1-.8.5 0 .8.3.9.9l1.4 6.4 2.3-5.6c.3-.7.7-1 1.2-1 .7 0 1.1.5 1 1.2 0 .2-.1.4-.2.6l-3.5 8c-.3.6-.6.9-1.2.9-.6 0-1-.4-1.1-1L17 22.9l-2.8 5.9c-.3.7-.7 1-1.3 1-.6 0-1-.4-1.1-1.1l-1.6-9.4c-.1-.9.3-1.4 1-1.4l.3.1Zm17 0c1.9 0 3.2 1.3 3.5 3.3.3 2.3-.4 4.6-1.9 6.1-.9.9-1.9 1.4-3 1.4-1.9 0-3.2-1.3-3.5-3.3-.3-2.3.4-4.6 1.9-6.1.9-.9 1.9-1.4 3-1.4Zm-.2 2.7c-.4 0-.8.2-1.1.6-.8.9-1.2 2.4-1 3.6.1.7.4 1.1.9 1.1.4 0 .8-.2 1.1-.6.8-.9 1.2-2.4 1-3.6-.1-.7-.4-1.1-.9-1.1Zm9.2-2.7c1.9 0 3.2 1.3 3.5 3.3.3 2.3-.4 4.6-1.9 6.1-.9.9-1.9 1.4-3 1.4-1.9 0-3.2-1.3-3.5-3.3-.3-2.3.4-4.6 1.9-6.1.9-.9 1.9-1.4 3-1.4Zm-.2 2.7c-.4 0-.8.2-1.1.6-.8.9-1.2 2.4-1 3.6.1.7.4 1.1.9 1.1.4 0 .8-.2 1.1-.6.8-.9 1.2-2.4 1-3.6-.1-.7-.4-1.1-.9-1.1Z"
            fill="#fff"
          />
        </svg>
      );
    case "php":
      return (
        <svg {...box}>
          <ellipse cx="24" cy="24" rx="22" ry="12" fill="#777BB4" />
          <path
            d="M11 18h5.6c1.6 0 2.8.4 3.4 1.3.6.8.8 2 .5 3.5-.3 1.6-1 2.8-2 3.5-1 .8-2.3 1.1-3.9 1.1h-2.5l-.7 3.6H8.3L11 18Zm2 2.3-1.1 5.6h1.7c1.1 0 1.9-.2 2.4-.6.5-.4.9-1.1 1.1-2.1.2-1 .1-1.7-.3-2.1-.4-.4-1.1-.6-2.2-.6H13Zm9.2-6.4h3.1l-.7 3.6h2.8c1.5 0 2.6.3 3.2 1 .6.6.7 1.5.5 2.7L29.4 30h-3.1l1.6-8c.1-.6.1-1-.1-1.2-.2-.2-.6-.4-1.3-.4h-2.5L22.2 30h-3.1l3.1-16.1ZM33 18h5.6c1.6 0 2.8.4 3.4 1.3.6.8.8 2 .5 3.5-.3 1.6-1 2.8-2 3.5-1 .8-2.3 1.1-3.9 1.1h-2.5l-.7 3.6h-3.1L33 18Zm2 2.3-1.1 5.6h1.7c1.1 0 1.9-.2 2.4-.6.5-.4.9-1.1 1.1-2.1.2-1 .1-1.7-.3-2.1-.4-.4-1.1-.6-2.2-.6H35Z"
            fill="#fff"
          />
        </svg>
      );
    case "laravel":
      return (
        <svg {...box}>
          <path
            d="M6 10h5v24h13v5H6V10Z"
            fill="#FF2D20"
          />
          <path
            d="M26 9h6l10 17-10 17h-6l10-17L26 9Z"
            fill="#FF2D20"
            opacity="0.55"
          />
        </svg>
      );
    case "mysql":
      return (
        <svg {...box}>
          <ellipse cx="24" cy="13" rx="14" ry="5" fill="#00758F" />
          <path
            d="M10 13v9c0 2.8 6.3 5 14 5s14-2.2 14-5v-9c0 2.8-6.3 5-14 5s-14-2.2-14-5Z"
            fill="#00758F"
            opacity="0.85"
          />
          <path
            d="M10 24v9c0 2.8 6.3 5 14 5s14-2.2 14-5v-9c0 2.8-6.3 5-14 5s-14-2.2-14-5Z"
            fill="#F29111"
          />
        </svg>
      );
    case "figma":
      return (
        <svg {...box}>
          <path d="M18 6h6v12h-6a6 6 0 0 1 0-12Z" fill="#F24E1E" />
          <path d="M24 6h6a6 6 0 0 1 0 12h-6V6Z" fill="#FF7262" />
          <circle cx="30" cy="24" r="6" fill="#1ABCFE" />
          <path d="M18 18h6v12h-6a6 6 0 0 1 0-12Z" fill="#A259FF" />
          <path d="M24 30v6a6 6 0 1 1-6-6h6Z" fill="#0ACF83" />
        </svg>
      );
    case "xd":
      return (
        <svg {...box}>
          <rect x="5" y="7" width="38" height="34" rx="7" fill="#470137" />
          <path
            d="m13 17 3.3 5.6L19.8 17h3.4l-4.9 7.6 5 7.7h-3.5l-3.5-5.8-3.5 5.8H9.4l5-7.8-4.8-7.5H13Zm18.9-1.5h2.9v16.8h-2.7l-.1-1.3c-.8 1-1.9 1.6-3.4 1.6-3 0-5-2.4-5-6.2 0-3.9 2.2-6.3 5.3-6.3 1.3 0 2.3.4 3 1.2v-5.8Zm-2.4 8.7c-1.6 0-2.6 1.3-2.6 3.5s1 3.5 2.6 3.5c1.5 0 2.5-1.3 2.5-3.5s-1-3.5-2.5-3.5Z"
            fill="#FF61F6"
          />
        </svg>
      );
  }
}
