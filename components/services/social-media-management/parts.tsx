"use client";

import { type PointerEvent, type ReactNode, useRef } from "react";
import { useGSAP } from "@gsap/react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { gsap, SplitText, prefersReducedMotion } from "@/lib/gsap";
import {
  ACCENT,
  type IconName,
  type IndustryIconName,
  type PlatformName,
  type ToolLogoName,
} from "./data";

/* ————————————————————————————————————————————————————————————————
   Shared primitives for the Social Media Management page.

   Page signature — "the engagement pulse": every section opens with a
   small conversation bubble carrying a rising pulse, so the whole page
   reads as one continuous stream of activity rather than a stack of
   cards. The Website Development page uses a cursor, SEO uses a ranking
   readout; this one is the bubble.
   ———————————————————————————————————————————————————————————————— */

/**
 * One scroll-reveal contract for the whole page. Every section wraps its
 * content here; children opt in with `data-smm-title` (SplitText line lift),
 * `data-smm-fade` (rise + fade), and `data-smm-item` (grid stagger).
 * All tweens are gsap.from, so the natural end state is the visible one —
 * a killed or reverted timeline can never strand content hidden.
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

      q<HTMLElement>("[data-smm-title]").forEach((el) => {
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

      const fades = q("[data-smm-fade]");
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

      const items = q("[data-smm-item]");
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

/* ——— The page mark: a conversation bubble with a rising pulse ——— */
export function PulseGlyph({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 18 14"
      aria-hidden
      className={`h-3.5 w-[1.15rem] shrink-0 ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M2 4.2A2.7 2.7 0 0 1 4.7 1.5h8.6A2.7 2.7 0 0 1 16 4.2v4.1a2.7 2.7 0 0 1-2.7 2.7H7.4L4 13.2v-2.2a2.7 2.7 0 0 1-2-2.7V4.2Z" />
      <path d="M4.9 7.1h2l1.3-2.5 1.7 4 1.2-2.2h2" />
    </svg>
  );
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
        data-smm-fade
        className={`flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.28em] text-white/40 ${
          centered ? "justify-center" : ""
        }`}
      >
        <PulseGlyph className="text-[#9B8CFF]" />
        <span className="tabular-nums text-white/55">{num}</span>
        <span className="h-px w-5 bg-white/20" />
        <span>{label}</span>
      </p>
      <Tag
        data-smm-title
        className={`mt-5 font-display text-[clamp(1.9rem,4.2vw,3.4rem)] font-semibold leading-[1.06] tracking-[-0.04em] text-white ${
          centered ? "mx-auto max-w-[22ch]" : "max-w-[20ch]"
        }`}
      >
        {copyNode(title)}
      </Tag>
      {copy && (
        <p
          data-smm-fade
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
        <span className="grid h-8 w-8 place-items-center rounded-full border border-white/15 text-white/70 transition-all duration-300 group-hover:border-transparent group-hover:text-[#070707] group-hover:[background-color:var(--h)]">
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
      className="group inline-flex items-center gap-3 rounded-full bg-gradient-to-r from-[#9B8CFF] to-[#5B45D6] py-3.5 pl-7 pr-3.5 text-sm font-semibold text-white shadow-[0_0_28px_-6px_rgba(155,140,255,0.7)] ring-1 ring-inset ring-white/25 transition-shadow duration-300 hover:shadow-[0_0_34px_-2px_rgba(155,140,255,0.9)]"
    >
      {children}
      <span className="grid h-8 w-8 place-items-center rounded-full bg-white text-[#2b2160] transition-transform duration-300 group-hover:translate-x-1">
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

/* ————————————————————————————— Value icons —————————————————————————————
   Thin-stroke instruments drawn inline, so the page keeps one visual
   language and never pulls a runtime icon dependency. */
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
    /* a signal broadcasting outward */
    case "awareness":
      return (
        <svg {...common}>
          <circle cx="16" cy="16" r="2.6" />
          <path d="M11.2 20.8a6.8 6.8 0 0 1 0-9.6M20.8 11.2a6.8 6.8 0 0 1 0 9.6" />
          <path d="M7.4 24.6a12.2 12.2 0 0 1 0-17.2M24.6 7.4a12.2 12.2 0 0 1 0 17.2" />
        </svg>
      );
    /* a shield, verified */
    case "trust":
      return (
        <svg {...common}>
          <path d="M16 3.5 27 7v9c0 6.6-4.6 11-11 13.5C9 27 4.4 22.6 4.4 16V7L16 3.5Z" />
          <path d="m11.6 16.2 3 3 5.9-6.4" />
        </svg>
      );
    /* target with a captured lead */
    case "leads":
      return (
        <svg {...common}>
          <circle cx="16" cy="16" r="11" />
          <circle cx="16" cy="16" r="6" />
          <circle cx="16" cy="16" r="1.6" />
          <path d="M16 5V2M16 30v-3M5 16H2M30 16h-3" />
        </svg>
      );
    /* two bubbles in conversation */
    case "engagement":
      return (
        <svg {...common}>
          <path d="M4 10.5A3.5 3.5 0 0 1 7.5 7h9A3.5 3.5 0 0 1 20 10.5v4A3.5 3.5 0 0 1 16.5 18H11l-4.4 3.4V18a3.5 3.5 0 0 1-2.6-3.4v-4Z" />
          <path d="M23 12.5A3.5 3.5 0 0 1 26.5 16v4.5a3.5 3.5 0 0 1-2.4 3.3v3.3L20 24h-3.5" />
        </svg>
      );
    /* clicks arriving at a page */
    case "traffic":
      return (
        <svg {...common}>
          <rect x="4" y="5.5" width="24" height="18" rx="3" />
          <path d="M4 11h24" />
          <path d="m13 15 9 3.4-3.7 1.4-1.4 3.7L13 15Z" />
        </svg>
      );
    /* a community, gathered */
    case "community":
      return (
        <svg {...common}>
          <circle cx="16" cy="11" r="4.2" />
          <path d="M9 25.5a7 7 0 0 1 14 0" />
          <circle cx="26.2" cy="14.5" r="3" />
          <path d="M24.5 22.4a5.4 5.4 0 0 1 4.9 3.1" />
          <circle cx="5.8" cy="14.5" r="3" />
          <path d="M7.5 22.4a5.4 5.4 0 0 0-4.9 3.1" />
        </svg>
      );
  }
}

/* ————————————————————————————— Industry icons —————————————————————————————
   Same thin-stroke instrument language as the value icons, drawn at the
   larger size the industry wall uses. */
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
    case "realestate":
      return (
        <svg {...common}>
          <path d="M5 14.5 16 5.5l11 9" />
          <path d="M8 13v13h16V13" />
          <path d="M13.5 26v-6.5h5V26" />
        </svg>
      );
    case "ecommerce":
      return (
        <svg {...common}>
          <path d="M4 6h3l3 14.5h14" />
          <path d="M8.4 9.5H27l-2.2 8H10.2" />
          <circle cx="12" cy="25.5" r="1.8" />
          <circle cx="22" cy="25.5" r="1.8" />
        </svg>
      );
    /* a laid place setting — plate between fork and knife */
    case "restaurants":
      return (
        <svg {...common}>
          <circle cx="16" cy="17" r="7" />
          <circle cx="16" cy="17" r="3.2" />
          <path d="M5.5 5v6.5a2 2 0 0 0 2 2v13.5" />
          <path d="M9.5 5v6.5a2 2 0 0 1-2 2" />
          <path d="M26.5 5c1.7 2.1 2.4 4.7 2.4 7.2 0 1.7-.8 2.6-2.4 2.6V5Z" />
          <path d="M26.5 14.8V27" />
        </svg>
      );
    case "manufacturing":
      return (
        <svg {...common}>
          <path d="M4 27V14l7 4.5V14l7 4.5V9l10 5.5V27H4Z" />
          <path d="M9 22.5h2M16 22.5h2M23 22.5h2" />
        </svg>
      );
    case "education":
      return (
        <svg {...common}>
          <path d="M16 6.5 29 12l-13 5.5L3 12l13-5.5Z" />
          <path d="M8.5 14.8V21c0 2.2 3.4 4 7.5 4s7.5-1.8 7.5-4v-6.2" />
          <path d="M27 13v6" />
        </svg>
      );
    case "finance":
      return (
        <svg {...common}>
          <path d="M4 13 16 6l12 7" />
          <path d="M6.5 13v11M12 13v11M20 13v11M25.5 13v11" />
          <path d="M4 27h24" />
        </svg>
      );
    case "homeservices":
      return (
        <svg {...common}>
          <path d="M5 14.5 16 5.5l11 9" />
          <path d="M8 13v13h16V13" />
          <path d="M19.5 17.5a3.2 3.2 0 0 0-4.3 4.1l-2.8 2.8 1.6 1.6 2.8-2.8a3.2 3.2 0 0 0 4.1-4.3l-1.8 1.8-1.4-1.4 1.8-1.8Z" />
        </svg>
      );
    /* a lotus — the wellness mark */
    case "beauty":
      return (
        <svg {...common}>
          <path d="M16 26.5c-3.2-2.6-5-6.3-5-10S12.8 9.2 16 6.5c3.2 2.7 5 6.3 5 10s-1.8 7.4-5 10Z" />
          <path d="M16 26.5c-5.4 0-9.8-3.7-9.8-8.4 3.2 0 6 1.1 7.8 2.9" />
          <path d="M16 26.5c5.4 0 9.8-3.7 9.8-8.4-3.2 0-6 1.1-7.8 2.9" />
        </svg>
      );
    /* a made bed — hospitality, and clearly not the restaurant plate */
    case "hospitality":
      return (
        <svg {...common}>
          <path d="M4 11v16" />
          <path d="M4 20h19a5 5 0 0 1 5 5v2" />
          <path d="M4 25h24" />
          <path d="M7.5 20v-2.6a1.6 1.6 0 0 1 1.6-1.6h4.6a1.6 1.6 0 0 1 1.6 1.6V20" />
          <path d="M6 27v2M26 27v2" />
        </svg>
      );
    case "automotive":
      return (
        <svg {...common}>
          <path d="M5 21v-3.6l2.4-6A2 2 0 0 1 9.3 10h13.4a2 2 0 0 1 1.9 1.4l2.4 6V21" />
          <path d="M5 17.4h22" />
          <path d="M4 21h24v2.5H4z" />
          <circle cx="9.5" cy="23.5" r="1.8" />
          <circle cx="22.5" cy="23.5" r="1.8" />
        </svg>
      );
  }
}

/* ————————————————————————————— Platform marks —————————————————————————————
   Hand-drawn approximations of each network's mark, in the same 48×48
   filled style the other service pages use for their stacks. They read as
   the right platform at a glance but are not the official artwork — swap
   in licensed SVGs if the brand assets are available. */
export function PlatformLogo({ name }: { name: PlatformName }) {
  const box = {
    viewBox: "0 0 48 48",
    "aria-hidden": true,
    className: "h-12 w-12",
  };

  switch (name) {
    case "facebook":
      return (
        <svg {...box}>
          <circle cx="24" cy="24" r="20" fill="#1877F2" />
          <path
            d="M27.2 38V26.2h4l.75-4.65h-4.75v-3c0-1.35.44-2.53 1.7-2.53h3.1v-4.06c-.54-.07-1.7-.23-3.87-.23-4.55 0-7.2 2.4-7.2 7.87v1.95h-4.06v4.65h4.06V38h6.27Z"
            fill="#fff"
          />
        </svg>
      );
    case "instagram":
      return (
        <svg {...box}>
          <defs>
            <linearGradient id="smm-ig" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0%" stopColor="#FEDA75" />
              <stop offset="30%" stopColor="#FA7E1E" />
              <stop offset="60%" stopColor="#D62976" />
              <stop offset="85%" stopColor="#962FBF" />
              <stop offset="100%" stopColor="#4F5BD5" />
            </linearGradient>
          </defs>
          <rect x="4" y="4" width="40" height="40" rx="12" fill="url(#smm-ig)" />
          <rect
            x="13"
            y="13"
            width="22"
            height="22"
            rx="7"
            fill="none"
            stroke="#fff"
            strokeWidth="2.8"
          />
          <circle cx="24" cy="24" r="5.6" fill="none" stroke="#fff" strokeWidth="2.8" />
          <circle cx="32.4" cy="15.6" r="1.9" fill="#fff" />
        </svg>
      );
    case "linkedin":
      return (
        <svg {...box}>
          <rect x="4" y="4" width="40" height="40" rx="9" fill="#0A66C2" />
          <circle cx="15" cy="15.4" r="3.1" fill="#fff" />
          <rect x="12.2" y="20.2" width="5.6" height="16" rx="0.6" fill="#fff" />
          <path
            d="M21.6 20.2h5.4v2.2c.85-1.5 2.6-2.6 5.1-2.6 3.9 0 6.1 2.4 6.1 6.9v9.5h-5.7v-8.4c0-2-.72-3.3-2.5-3.3-1.85 0-2.9 1.25-2.9 3.3v8.4h-5.5v-16Z"
            fill="#fff"
          />
        </svg>
      );
    case "youtube":
      return (
        <svg {...box}>
          <rect x="3" y="11" width="42" height="26" rx="7.5" fill="#FF0000" />
          <path d="M20 17.8 32.5 24 20 30.2V17.8Z" fill="#fff" />
        </svg>
      );
    /* the note, offset in cyan and magenta the way the mark stacks it */
    case "tiktok":
      return (
        <svg {...box}>
          <g>
            <path
              d="M30.4 6h-5.2v21.4a4.3 4.3 0 1 1-3.1-4.13v-5.3a9.6 9.6 0 1 0 8.3 9.5V17.6a11.4 11.4 0 0 0 6.6 2.1v-5.2A6.5 6.5 0 0 1 30.4 6Z"
              fill="#25F4EE"
              transform="translate(-2.6 2.6)"
            />
            <path
              d="M30.4 6h-5.2v21.4a4.3 4.3 0 1 1-3.1-4.13v-5.3a9.6 9.6 0 1 0 8.3 9.5V17.6a11.4 11.4 0 0 0 6.6 2.1v-5.2A6.5 6.5 0 0 1 30.4 6Z"
              fill="#FE2C55"
              transform="translate(2.6 -1.4)"
            />
            <path
              d="M30.4 6h-5.2v21.4a4.3 4.3 0 1 1-3.1-4.13v-5.3a9.6 9.6 0 1 0 8.3 9.5V17.6a11.4 11.4 0 0 0 6.6 2.1v-5.2A6.5 6.5 0 0 1 30.4 6Z"
              fill="#fff"
            />
          </g>
        </svg>
      );
    case "pinterest":
      return (
        <svg {...box}>
          <circle cx="24" cy="24" r="20" fill="#E60023" />
          <path
            d="M24.6 10.5c-7.3 0-11.2 4.7-11.2 9.8 0 2.35 1.3 5.3 3.4 6.2.32.15.5.08.57-.23l.24-1.02c.08-.3.05-.42-.18-.7-.73-.88-1.15-2.05-1.15-3.37 0-4.3 3.25-8.15 8.75-8.15 4.78 0 7.42 2.87 7.42 6.7 0 5-2.24 9.17-5.6 9.17-1.85 0-3.24-1.53-2.8-3.42.54-2.24 1.6-4.68 1.6-6.3 0-1.46-.8-2.66-2.44-2.66-1.94 0-3.48 1.98-3.48 4.63 0 1.7.57 2.84.57 2.84l-2.3 9.56c-.5 2.14-.08 4.78-.04 5.05.02.16.23.2.32.08.14-.17 1.9-2.32 2.48-4.47.16-.6.94-3.68.94-3.68.48.9 1.87 1.68 3.35 1.68 4.4 0 7.38-3.97 7.38-9.28 0-4.02-3.45-7.98-8.8-7.98Z"
            fill="#fff"
          />
        </svg>
      );
    case "x":
      return (
        <svg {...box}>
          <rect x="4" y="4" width="40" height="40" rx="9" fill="#0F0F0F" />
          <path
            d="M13 13h6.2l6.1 8.2L32.6 13h3.9l-9.3 10.7L37.4 36h-6.2l-6.6-8.9L17 36h-3.9l10-11.5L13 13Z"
            fill="#fff"
          />
        </svg>
      );
  }
}

/* ————————————————————————————— Tool logos —————————————————————————————
   The same hand-drawn 48×48 treatment. Where a platform's mark is widely
   recognised (Meta, Canva, Adobe, Buffer, GA4) the glyph approximates it;
   where it is a wordmark rather than a symbol (Later, Metricool) the tile
   carries a functional glyph in the product's colour instead. None of
   these are official artwork — swap in licensed SVGs if available. */
export function ToolLogo({ name }: { name: ToolLogoName }) {
  const box = {
    viewBox: "0 0 48 48",
    "aria-hidden": true,
    className: "h-11 w-11",
  };

  switch (name) {
    /* Meta Business Suite — the infinity mark */
    case "metasuite":
      return (
        <svg {...box}>
          <defs>
            <linearGradient id="smm-meta" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#0064E0" />
              <stop offset="100%" stopColor="#00A2FF" />
            </linearGradient>
          </defs>
          {/* the path is the infinity *curve*; stroking it produces the ribbon */}
          <path
            d="M14 34c-5.5 0-10-4.5-10-10s4.5-10 10-10c10 0 10 20 20 20 5.5 0 10-4.5 10-10s-4.5-10-10-10c-10 0-10 20-20 20Z"
            fill="none"
            stroke="url(#smm-meta)"
            strokeWidth="4.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    /* Canva — the circular tile and its C */
    case "canva":
      return (
        <svg {...box}>
          <defs>
            <linearGradient id="smm-canva" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0%" stopColor="#00C4CC" />
              <stop offset="100%" stopColor="#7D2AE8" />
            </linearGradient>
          </defs>
          <circle cx="24" cy="24" r="20" fill="url(#smm-canva)" />
          <path
            d="M30.5 18.8a6.6 6.6 0 0 0-4.9-2.1c-4.6 0-7.9 4.1-7.9 9 0 4.3 2.7 7.2 6.4 7.2 2.9 0 5.1-1.5 6.6-3.7"
            fill="none"
            stroke="#fff"
            strokeWidth="3.4"
            strokeLinecap="round"
          />
        </svg>
      );
    /* Adobe Creative Suite — the red tile and its A */
    case "adobe":
      return (
        <svg {...box}>
          <rect x="4" y="4" width="40" height="40" rx="9" fill="#FA0F00" />
          <path
            d="M14.5 36 24 12l9.5 24"
            fill="none"
            stroke="#fff"
            strokeWidth="3.6"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <path d="M19.4 28.5h9.2" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" />
        </svg>
      );
    /* Hootsuite — the owl */
    case "hootsuite":
      return (
        <svg {...box}>
          <circle cx="24" cy="24" r="20" fill="#FF4C46" />
          <circle cx="17.6" cy="21" r="5.6" fill="#fff" />
          <circle cx="30.4" cy="21" r="5.6" fill="#fff" />
          <circle cx="18.4" cy="21" r="2.5" fill="#3A0603" />
          <circle cx="29.6" cy="21" r="2.5" fill="#3A0603" />
          {/* beak */}
          <path d="M24 25.5 20.9 31h6.2L24 25.5Z" fill="#FFCB47" />
          {/* breast */}
          <path d="M14.5 30.5a9.5 9.5 0 0 0 19 0" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" opacity="0.85" />
        </svg>
      );
    /* Buffer — three stacked layers */
    case "buffer":
      return (
        <svg {...box}>
          <path d="M24 7 42 15.5 24 24 6 15.5 24 7Z" fill="#168EEA" />
          <path d="M24 26 38.5 19.2 42 20.8 24 29.3 6 20.8l3.5-1.6L24 26Z" fill="#168EEA" opacity="0.68" />
          <path d="M24 32.6 38.5 25.8 42 27.4 24 36 6 27.4l3.5-1.6L24 32.6Z" fill="#168EEA" opacity="0.42" />
        </svg>
      );
    /* Later — the visual planning grid */
    case "later":
      return (
        <svg {...box}>
          <rect x="4" y="4" width="40" height="40" rx="9" fill="#7B61FF" />
          <rect x="12" y="12" width="10" height="10" rx="2.4" fill="#fff" />
          <rect x="26" y="12" width="10" height="10" rx="2.4" fill="#fff" opacity="0.55" />
          <rect x="12" y="26" width="10" height="10" rx="2.4" fill="#fff" opacity="0.55" />
          <rect x="26" y="26" width="10" height="10" rx="2.4" fill="#fff" />
        </svg>
      );
    /* Metricool — the measured climb */
    case "metricool":
      return (
        <svg {...box}>
          <rect x="4" y="4" width="40" height="40" rx="9" fill="#00A8E8" />
          <rect x="12" y="26" width="5" height="10" rx="2.5" fill="#fff" />
          <rect x="21.5" y="20" width="5" height="16" rx="2.5" fill="#fff" />
          <rect x="31" y="13" width="5" height="23" rx="2.5" fill="#fff" />
        </svg>
      );
    /* Analytics — three amber bars stepping up */
    case "ga4":
      return (
        <svg {...box}>
          <rect x="32" y="7" width="10" height="34" rx="5" fill="#F9AB00" />
          <rect x="19" y="18" width="10" height="23" rx="5" fill="#F9AB00" opacity="0.75" />
          <circle cx="11" cy="36" r="5" fill="#E37400" />
        </svg>
      );
    /* Meta Ads Manager — the blue tile and its performance curve */
    case "metaads":
      return (
        <svg {...box}>
          <defs>
            <linearGradient id="smm-metaads" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0%" stopColor="#0064E0" />
              <stop offset="100%" stopColor="#00A2FF" />
            </linearGradient>
          </defs>
          <rect x="4" y="4" width="40" height="40" rx="9" fill="url(#smm-metaads)" />
          <path
            d="M12 31.5c4.5 0 6-4.5 9-9s5-8 8-8"
            fill="none"
            stroke="#fff"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path d="M24.4 14.5H29V19" fill="none" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M12 36h24" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" opacity="0.55" />
        </svg>
      );
  }
}
