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
} from "./data";

/* ————————————————————————————————————————————————————————————————
   Shared primitives for the Performance Marketing page.

   Page signature — "the funnel rule": every section opens with three
   narrowing bars beside its number, so the whole page reads as one
   continuous acquisition funnel rather than a stack of cards.
   ———————————————————————————————————————————————————————————————— */

/**
 * One scroll-reveal contract for the whole page. Every section wraps its
 * content here; children opt in with `data-pm-title` (SplitText line lift),
 * `data-pm-fade` (rise + fade), and `data-pm-item` (grid stagger).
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

      q<HTMLElement>("[data-pm-title]").forEach((el) => {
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

      const fades = q("[data-pm-fade]");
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

      const items = q("[data-pm-item]");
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

/* ——— The page mark: a funnel narrowing, redrawn at every section head ——— */
export function FunnelGlyph({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 18 12"
      aria-hidden
      className={`h-3 w-[1.15rem] shrink-0 ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
    >
      <path d="M1.5 2h15" />
      <path d="M4 6h10" />
      <path d="M6.5 10h5" />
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
        data-pm-fade
        className={`flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.28em] text-white/40 ${
          centered ? "justify-center" : ""
        }`}
      >
        <FunnelGlyph className="text-[#CEDB58]" />
        <span className="tabular-nums text-white/55">{num}</span>
        <span className="h-px w-5 bg-white/20" />
        <span>{label}</span>
      </p>
      <Tag
        data-pm-title
        className={`mt-5 font-display text-[clamp(1.9rem,4.2vw,3.4rem)] font-semibold leading-[1.06] tracking-[-0.04em] text-white ${
          centered ? "mx-auto max-w-[22ch]" : "max-w-[20ch]"
        }`}
      >
        {copyNode(title)}
      </Tag>
      {copy && (
        <p
          data-pm-fade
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

/* ————————————————————————————— Magnetic CTA —————————————————————————————
   The solid variant runs on lime, so its label is near-black: white type
   on #CEDB58 would not carry the contrast the rest of the site holds. */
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
      className="group inline-flex items-center gap-3 rounded-full bg-gradient-to-r from-[#DCE96B] to-[#A9BC2E] py-3.5 pl-7 pr-3.5 text-sm font-semibold text-[#0d1105] shadow-[0_0_28px_-6px_rgba(206,219,88,0.6)] ring-1 ring-inset ring-white/25 transition-shadow duration-300 hover:shadow-[0_0_34px_-2px_rgba(206,219,88,0.8)]"
    >
      {children}
      <span className="grid h-8 w-8 place-items-center rounded-full bg-[#0d1105] text-[#CEDB58] transition-transform duration-300 group-hover:translate-x-1">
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
    /* a coin stack with the line climbing over it */
    case "revenue":
      return (
        <svg {...common}>
          <ellipse cx="11" cy="10" rx="7" ry="3" />
          <path d="M4 10v11c0 1.65 3.13 3 7 3" />
          <path d="M4 15.5c0 1.65 3.13 3 7 3" />
          <path d="M17 27l4.5-6 3.5 2.5L29 16" />
          <path d="M25.2 15.4 29 16l-.4 3.8" />
        </svg>
      );
    /* spend going out, more value coming back */
    case "roas":
      return (
        <svg {...common}>
          <path d="M5 11h18a4 4 0 0 1 0 8h-4" />
          <path d="M22.5 15.5 19 19l3.5 3.5" />
          <path d="M4 24h9" />
          <path d="M4 6h13" />
        </svg>
      );
    /* a crowd, one of them selected */
    case "audience":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="4.2" />
          <path d="M4.5 25c0-4.2 3.4-6.6 7.5-6.6s7.5 2.4 7.5 6.6" />
          <circle cx="23" cy="10.5" r="3.2" />
          <path d="M21.5 17.6c3.6-.3 6.5 2 6.5 5.9" />
        </svg>
      );
    /* stepping the investment up where it works */
    case "scale":
      return (
        <svg {...common}>
          <path d="M4 27h24" />
          <path d="M6 27v-5h5v5M13.5 27V17h5v10M21 27V10h5v17" />
          <path d="M6 8.5l6-4 6 3 8-5.5" />
        </svg>
      );
    /* a gauge reading the spend */
    case "track":
      return (
        <svg {...common}>
          <path d="M4.5 23a12.5 12.5 0 1 1 23 0" />
          <path d="m16 18 6.5-6" />
          <circle cx="16" cy="19.5" r="1.8" />
          <path d="M6.8 14.2 8.6 15M25.2 14.2 23.4 15M16 6.5v2" />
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
    case "ecommerce":
      return (
        <svg {...common}>
          <path d="M4 6h3l3 14.5h14" />
          <path d="M8.4 9.5H27l-2.2 8H10.2" />
          <circle cx="12" cy="25.5" r="1.8" />
          <circle cx="22" cy="25.5" r="1.8" />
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
    case "education":
      return (
        <svg {...common}>
          <path d="M16 6.5 29 12l-13 5.5L3 12l13-5.5Z" />
          <path d="M8.5 14.8V21c0 2.2 3.4 4 7.5 4s7.5-1.8 7.5-4v-6.2" />
          <path d="M27 13v6" />
        </svg>
      );
    case "saas":
      return (
        <svg {...common}>
          <path d="M9.5 24a5.5 5.5 0 0 1-.6-11 7.5 7.5 0 0 1 14.4 2 4.6 4.6 0 0 1-.8 9H9.5Z" />
          <path d="M13 19.5h6M14.5 22.5h3" />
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
    case "manufacturing":
      return (
        <svg {...common}>
          <path d="M4 27V14l7 4.5V14l7 4.5V9l10 5.5V27H4Z" />
          <path d="M9 22.5h2M16 22.5h2M23 22.5h2" />
        </svg>
      );
    /* a storefront and its awning */
    case "retail":
      return (
        <svg {...common}>
          <path d="M5 11.5 7 5.5h18l2 6" />
          <path d="M5 11.5a3.4 3.4 0 0 0 5.5 0 3.4 3.4 0 0 0 5.5 0 3.4 3.4 0 0 0 5.5 0 3.4 3.4 0 0 0 5.5 0" />
          <path d="M7 14.5V26.5h18V14.5" />
          <path d="M13 26.5v-7h6v7" />
        </svg>
      );
    case "hospitality":
      return (
        <svg {...common}>
          <path d="M6 24v-9a3 3 0 0 1 3-3h11a6 6 0 0 1 6 6v6" />
          <path d="M4 24h24" />
          <path d="M6 18h20" />
          <path d="M11 12V9.5a2 2 0 0 1 2-2h3" />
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
  }
}

/* ————————————————————————————— Platform marks —————————————————————————————
   Hand-drawn approximations of each ad platform's mark, in the same 48×48
   filled style the other service pages use for their stacks. They read as
   the right platform at a glance but are not the official artwork — swap
   in licensed SVGs if the brand assets are available. Gradient ids carry a
   `pm-` prefix so they can never collide with another page's defs. */
export function PlatformLogo({ name }: { name: PlatformName }) {
  const box = {
    viewBox: "0 0 48 48",
    "aria-hidden": true,
    className: "h-12 w-12",
  };

  switch (name) {
    /* Google Ads — the two leaning bars and the anchoring dot */
    case "googleads":
      return (
        <svg {...box}>
          <rect
            x="7.5"
            y="11"
            width="9.5"
            height="30"
            rx="4.75"
            fill="#FBBC04"
            transform="rotate(-30 12.25 26)"
          />
          <rect
            x="31"
            y="11"
            width="9.5"
            height="30"
            rx="4.75"
            fill="#4285F4"
            transform="rotate(30 35.75 26)"
          />
          <circle cx="24" cy="36.5" r="6" fill="#34A853" />
        </svg>
      );
    /* Meta Ads — the infinity ribbon */
    case "metaads":
      return (
        <svg {...box}>
          <defs>
            <linearGradient id="pm-meta" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#0064E0" />
              <stop offset="100%" stopColor="#00A2FF" />
            </linearGradient>
          </defs>
          <path
            d="M14 34c-5.5 0-10-4.5-10-10s4.5-10 10-10c10 0 10 20 20 20 5.5 0 10-4.5 10-10s-4.5-10-10-10c-10 0-10 20-20 20Z"
            fill="none"
            stroke="url(#pm-meta)"
            strokeWidth="4.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "linkedinads":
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
    /* the note, offset in cyan and magenta the way the mark stacks it */
    case "tiktokads":
      return (
        <svg {...box}>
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
        </svg>
      );
    case "youtubeads":
      return (
        <svg {...box}>
          <rect x="3" y="11" width="42" height="26" rx="7.5" fill="#FF0000" />
          <path d="M20 17.8 32.5 24 20 30.2V17.8Z" fill="#fff" />
        </svg>
      );
    case "pinterestads":
      return (
        <svg {...box}>
          <circle cx="24" cy="24" r="20" fill="#E60023" />
          <path
            d="M24.6 10.5c-7.3 0-11.2 4.7-11.2 9.8 0 2.35 1.3 5.3 3.4 6.2.32.15.5.08.57-.23l.24-1.02c.08-.3.05-.42-.18-.7-.73-.88-1.15-2.05-1.15-3.37 0-4.3 3.25-8.15 8.75-8.15 4.78 0 7.42 2.87 7.42 6.7 0 5-2.24 9.17-5.6 9.17-1.85 0-3.24-1.53-2.8-3.42.54-2.24 1.6-4.68 1.6-6.3 0-1.46-.8-2.66-2.44-2.66-1.94 0-3.48 1.98-3.48 4.63 0 1.7.57 2.84.57 2.84l-2.3 9.56c-.5 2.14-.08 4.78-.04 5.05.02.16.23.2.32.08.14-.17 1.9-2.32 2.48-4.47.16-.6.94-3.68.94-3.68.48.9 1.87 1.68 3.35 1.68 4.4 0 7.38-3.97 7.38-9.28 0-4.02-3.45-7.98-8.8-7.98Z"
            fill="#fff"
          />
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
  }
}
