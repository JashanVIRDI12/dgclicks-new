"use client";

import { type PointerEvent, type ReactNode, useRef } from "react";
import { useGSAP } from "@gsap/react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { gsap, SplitText, prefersReducedMotion } from "@/lib/gsap";
import {
  ACCENT,
  type IconName,
  type IndustryIconName,
  type ToolLogoName,
} from "./data";

/* ————————————————————————————————————————————————————————————————
   Shared primitives for the SEO Services page.

   Page signature — "the ranking readout": every section opens with a
   rising three-bar glyph beside its number, so the whole page reads as
   one continuous performance report rather than a stack of cards.
   ———————————————————————————————————————————————————————————————— */

/**
 * One scroll-reveal contract for the whole page. Every section wraps its
 * content here; children opt in with `data-seo-title` (SplitText line lift),
 * `data-seo-fade` (rise + fade), and `data-seo-item` (grid stagger).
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

      q<HTMLElement>("[data-seo-title]").forEach((el) => {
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

      const fades = q("[data-seo-fade]");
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

      const items = q("[data-seo-item]");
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

/* ——— The page mark: three bars climbing, redrawn at every section head ——— */
export function RankGlyph({ className = "" }: { className?: string }) {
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
      <path d="M2 11V8" />
      <path d="M9 11V5" />
      <path d="M16 11V1.5" />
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
        data-seo-fade
        className={`flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.28em] text-white/40 ${
          centered ? "justify-center" : ""
        }`}
      >
        <RankGlyph className="text-[#6FB8F2]" />
        <span className="tabular-nums text-white/55">{num}</span>
        <span className="h-px w-5 bg-white/20" />
        <span>{label}</span>
      </p>
      <Tag
        data-seo-title
        className={`mt-5 font-display text-[clamp(1.9rem,4.2vw,3.4rem)] font-semibold leading-[1.06] tracking-[-0.04em] text-white ${
          centered ? "mx-auto max-w-[22ch]" : "max-w-[20ch]"
        }`}
      >
        {copyNode(title)}
      </Tag>
      {copy && (
        <p
          data-seo-fade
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
      className="group inline-flex items-center gap-3 rounded-full bg-gradient-to-r from-[#6FB8F2] to-[#2A5FD9] py-3.5 pl-7 pr-3.5 text-sm font-semibold text-white shadow-[0_0_28px_-6px_rgba(111,184,242,0.7)] ring-1 ring-inset ring-white/25 transition-shadow duration-300 hover:shadow-[0_0_34px_-2px_rgba(111,184,242,0.9)]"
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
    /* rising traffic curve */
    case "traffic":
      return (
        <svg {...common}>
          <path d="M4 27h24" />
          <path d="M5 22c4-1.5 6.5-5.5 9-9.5S19.5 6 27 5" />
          <path d="M22.5 5.4 27 5l-.4 4.5" />
        </svg>
      );
    /* magnifier over a climbing bar chart */
    case "ranking":
      return (
        <svg {...common}>
          <circle cx="14" cy="14" r="8.5" />
          <path d="m20.4 20.4 6.1 6.1" />
          <path d="M10.5 17v-2.5M14 17v-5.5M17.5 17V9" />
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
    /* compounding return */
    case "roi":
      return (
        <svg {...common}>
          <path d="M4 27h24" />
          <path d="M8 27V17M14.5 27v-6M21 27V12M27.5 27V6" />
          <path d="M4 8.5c5.5 0 5.5 5 11 5" />
        </svg>
      );
    /* two lanes, one pulling ahead */
    case "compete":
      return (
        <svg {...common}>
          <path d="M3.5 20.5h25" />
          <path d="M3.5 27h25" />
          <path d="M7 20.5V15h11l-1.6 2.7 1.6 2.8" />
          <path d="M7 27v-3h6" />
        </svg>
      );
    /* an established mark, recognised */
    case "authority":
      return (
        <svg {...common}>
          <circle cx="16" cy="12.5" r="7.5" />
          <path d="m12.8 12.8 2.4 2.4 4.2-4.6" />
          <path d="M10.5 19.2 8 29l8-3.4 8 3.4-2.5-9.8" />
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
    case "manufacturing":
      return (
        <svg {...common}>
          <path d="M4 27V14l7 4.5V14l7 4.5V9l10 5.5V27H4Z" />
          <path d="M9 22.5h2M16 22.5h2M23 22.5h2" />
        </svg>
      );
    case "saas":
      return (
        <svg {...common}>
          <path d="M9.5 24a5.5 5.5 0 0 1-.6-11 7.5 7.5 0 0 1 14.4 2 4.6 4.6 0 0 1-.8 9H9.5Z" />
          <path d="M13 19.5h6M14.5 22.5h3" />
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
    case "construction":
      return (
        <svg {...common}>
          <path d="M5 27V6l16 4.5" />
          <path d="M5 11.5h13.5v5" />
          <path d="M18.5 16.5v3.5" />
          <path d="M15.5 20h6l-3 4-3-4Z" />
          <path d="M3 27h20" />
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

/* ————————————————————————————— Tool logos —————————————————————————————
   Hand-drawn approximations of each platform's mark, in the same 48×48
   filled style the Website Development stack wall uses. They read as the
   right product at a glance but are not the official artwork — swap in
   licensed SVGs if the brand assets are available. */
export function ToolLogo({ name }: { name: ToolLogoName }) {
  const box = {
    viewBox: "0 0 48 48",
    "aria-hidden": true,
    className: "h-11 w-11",
  };

  switch (name) {
    /* Analytics — three amber bars stepping up */
    case "ga4":
      return (
        <svg {...box}>
          <rect x="32" y="7" width="10" height="34" rx="5" fill="#F9AB00" />
          <rect x="19" y="18" width="10" height="23" rx="5" fill="#F9AB00" opacity="0.75" />
          <circle cx="11" cy="36" r="5" fill="#E37400" />
        </svg>
      );
    /* Search Console — a lens over ranked bars */
    case "searchconsole":
      return (
        <svg {...box}>
          <circle cx="21" cy="20" r="12.5" fill="none" stroke="#4285F4" strokeWidth="3.5" />
          <path d="m30.5 29.5 9 9" stroke="#4285F4" strokeWidth="4" strokeLinecap="round" />
          <rect x="15" y="20" width="3.4" height="7" rx="1.7" fill="#34A853" />
          <rect x="20" y="16" width="3.4" height="11" rx="1.7" fill="#FBBC04" />
          <rect x="25" y="18" width="3.4" height="9" rx="1.7" fill="#EA4335" />
        </svg>
      );
    /* Tag Manager — two chevrons closing into a diamond */
    case "tagmanager":
      return (
        <svg {...box}>
          <path d="M24 4 44 24 24 44 17 37l13-13-13-13 7-7Z" fill="#8AB4F8" />
          <path d="M24 4 11 17 24 30 11 43 4 36l6-12-6-12 7-8Z" fill="#4285F4" />
          <circle cx="24" cy="37" r="4" fill="#246FDB" />
        </svg>
      );
    /* Looker Studio — a dashboard dial */
    case "lookerstudio":
      return (
        <svg {...box}>
          <circle cx="24" cy="24" r="19" fill="#4285F4" />
          <path d="M24 5a19 19 0 0 1 19 19H24V5Z" fill="#669DF6" />
          <rect x="15" y="26" width="4" height="8" rx="2" fill="#fff" />
          <rect x="22" y="21" width="4" height="13" rx="2" fill="#fff" />
          <rect x="29" y="24" width="4" height="10" rx="2" fill="#fff" />
        </svg>
      );
    /* Ahrefs — the blue tile and its 'a' */
    case "ahrefs":
      return (
        <svg {...box}>
          <rect x="4" y="4" width="40" height="40" rx="9" fill="#054ADA" />
          <path
            d="M24.2 14c-4.7 0-8 3.4-8 8.2 0 4.6 3.1 7.9 7.5 7.9 2 0 3.6-.7 4.7-2v1.7h4.2V14.4h-4.2v1.8c-1.1-1.4-2.5-2.2-4.2-2.2Zm.5 4c2.3 0 3.9 1.8 3.9 4.2s-1.6 4.2-3.9 4.2-3.9-1.8-3.9-4.2 1.6-4.2 3.9-4.2Z"
            fill="#fff"
          />
          <rect x="16.2" y="30.2" width="16.4" height="3.8" rx="1.9" fill="#fff" opacity="0.6" />
        </svg>
      );
    /* Semrush — orange tile, open ring */
    case "semrush":
      return (
        <svg {...box}>
          <rect x="4" y="4" width="40" height="40" rx="9" fill="#FF642D" />
          <path
            d="M31 19.5a9 9 0 1 0-1.6 10"
            fill="none"
            stroke="#fff"
            strokeWidth="3.6"
            strokeLinecap="round"
          />
          <circle cx="30.5" cy="17.5" r="3" fill="#fff" />
        </svg>
      );
    /* Screaming Frog — the green head */
    case "screamingfrog":
      return (
        <svg {...box}>
          <path
            d="M24 12c8 0 14 6 14 14v4a6 6 0 0 1-6 6H16a6 6 0 0 1-6-6v-4c0-8 6-14 14-14Z"
            fill="#0FA958"
          />
          <circle cx="17" cy="15" r="6.5" fill="#0FA958" />
          <circle cx="31" cy="15" r="6.5" fill="#0FA958" />
          <circle cx="17" cy="14.5" r="4" fill="#fff" />
          <circle cx="31" cy="14.5" r="4" fill="#fff" />
          <circle cx="17.6" cy="15" r="2" fill="#0B2B18" />
          <circle cx="30.4" cy="15" r="2" fill="#0B2B18" />
          <path d="M18 29h12" stroke="#0B2B18" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    /* Clarity — the ring and its pupil */
    case "clarity":
      return (
        <svg {...box}>
          <circle cx="24" cy="24" r="17" fill="none" stroke="#0078D4" strokeWidth="5" />
          <circle cx="24" cy="24" r="7.5" fill="#50E6FF" />
          <circle cx="24" cy="24" r="3.4" fill="#0B4A82" />
        </svg>
      );
    /* Hotjar — the hooked stem */
    case "hotjar":
      return (
        <svg {...box}>
          <circle cx="24" cy="24" r="20" fill="#FF3C00" />
          <path
            d="M18 13v13.5c0 4.5 3 7.5 7.5 7.5 3 0 5.2-1.2 6.5-3"
            fill="none"
            stroke="#fff"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          <circle cx="30.5" cy="14.5" r="3.2" fill="#fff" />
        </svg>
      );
  }
}
