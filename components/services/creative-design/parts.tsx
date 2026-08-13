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
   Shared primitives for the Creative Design Services page.

   Page signature — "the crop marks": every section opens with a small
   registration corner beside its number, so the whole page reads as one
   continuous artboard rather than a stack of cards.
   ———————————————————————————————————————————————————————————————— */

/**
 * One scroll-reveal contract for the whole page. Every section wraps its
 * content here; children opt in with `data-cd-title` (SplitText line lift),
 * `data-cd-fade` (rise + fade), and `data-cd-item` (grid stagger).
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

      q<HTMLElement>("[data-cd-title]").forEach((el) => {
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

      const fades = q("[data-cd-fade]");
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

      const items = q("[data-cd-item]");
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

/* ——— The page mark: a registration corner, redrawn at every section head ——— */
export function CropGlyph({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 14 12"
      aria-hidden
      className={`h-3 w-[0.95rem] shrink-0 ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
    >
      <path d="M1.5 4.5V1.5H5" />
      <path d="M12.5 7.5v3H9" />
      <path d="M6.5 6h1.5" />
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
        data-cd-fade
        className={`flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.28em] text-white/40 ${
          centered ? "justify-center" : ""
        }`}
      >
        <CropGlyph className="text-[#F2996F]" />
        <span className="tabular-nums text-white/55">{num}</span>
        <span className="h-px w-5 bg-white/20" />
        <span>{label}</span>
      </p>
      <Tag
        data-cd-title
        className={`mt-5 font-display text-[clamp(1.9rem,4.2vw,3.4rem)] font-semibold leading-[1.06] tracking-[-0.04em] text-white ${
          centered ? "mx-auto max-w-[22ch]" : "max-w-[20ch]"
        }`}
      >
        {copyNode(title)}
      </Tag>
      {copy && (
        <p
          data-cd-fade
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
      className="group inline-flex items-center gap-3 rounded-full bg-gradient-to-r from-[#F2996F] to-[#D96A4A] py-3.5 pl-7 pr-3.5 text-sm font-semibold text-white shadow-[0_0_28px_-6px_rgba(242,153,111,0.65)] ring-1 ring-inset ring-white/25 transition-shadow duration-300 hover:shadow-[0_0_34px_-2px_rgba(242,153,111,0.85)]"
    >
      {children}
      <span className="grid h-8 w-8 place-items-center rounded-full bg-white text-[#5a2413] transition-transform duration-300 group-hover:translate-x-1">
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
    /* a mark inside its containing frame */
    case "identity":
      return (
        <svg {...common}>
          <rect x="4.5" y="4.5" width="23" height="23" rx="5" />
          <path d="M11.5 21V11h4.2a3.4 3.4 0 0 1 0 6.8h-4.2" />
          <path d="M15.8 17.8 20.5 21" />
        </svg>
      );
    /* attention held — a cursor on a live surface */
    case "engagement":
      return (
        <svg {...common}>
          <path d="M5 6h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H12l-5 4v-4H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Z" />
          <path d="M21.5 19.5 27 25l-2.5 1.2L23.3 29l-2.4-6.6 3.8 1.1Z" />
        </svg>
      );
    /* the first look — an eye opening */
    case "impression":
      return (
        <svg {...common}>
          <path d="M2.5 16s5-7.5 13.5-7.5S29.5 16 29.5 16 24.5 23.5 16 23.5 2.5 16 2.5 16Z" />
          <circle cx="16" cy="16" r="4" />
          <path d="M16 4.5v2M6.4 7.4l1.5 1.5M25.6 7.4l-1.5 1.5" />
        </svg>
      );
    /* clearer message, faster read */
    case "performance":
      return (
        <svg {...common}>
          <path d="M4 8h24M4 14h17M4 20h11M4 26h6" />
          <path d="M21 24.5 24.5 28l5.5-7" />
        </svg>
      );
    /* the mark, repeated until it is recognised */
    case "recognition":
      return (
        <svg {...common}>
          <rect x="3.5" y="3.5" width="10" height="10" rx="2.6" />
          <rect x="18.5" y="3.5" width="10" height="10" rx="2.6" />
          <rect x="3.5" y="18.5" width="10" height="10" rx="2.6" />
          <rect x="18.5" y="18.5" width="10" height="10" rx="2.6" />
          <path d="M8.5 6.8v3.4M23.5 6.8v3.4M8.5 21.8v3.4M23.5 21.8v3.4" />
        </svg>
      );
    /* a foundation the business grows from */
    case "growth":
      return (
        <svg {...common}>
          <path d="M4 27h24" />
          <path d="M7 27V20h6v7M19 27V13h6v14" />
          <path d="M9 15.5 16 8l4 4.5" />
          <path d="M16.5 8h3.5v3.5" />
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
    case "education":
      return (
        <svg {...common}>
          <path d="M16 6.5 29 12l-13 5.5L3 12l13-5.5Z" />
          <path d="M8.5 14.8V21c0 2.2 3.4 4 7.5 4s7.5-1.8 7.5-4v-6.2" />
          <path d="M27 13v6" />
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
    case "manufacturing":
      return (
        <svg {...common}>
          <path d="M4 27V14l7 4.5V14l7 4.5V9l10 5.5V27H4Z" />
          <path d="M9 22.5h2M16 22.5h2M23 22.5h2" />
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
    /* a board and its traces */
    case "technology":
      return (
        <svg {...common}>
          <rect x="10" y="10" width="12" height="12" rx="2.4" />
          <path d="M13.5 6v4M18.5 6v4M13.5 22v4M18.5 22v4" />
          <path d="M6 13.5h4M6 18.5h4M22 13.5h4M22 18.5h4" />
        </svg>
      );
    /* a case, carried */
    case "professional":
      return (
        <svg {...common}>
          <rect x="4" y="10.5" width="24" height="15" rx="3" />
          <path d="M12 10.5V8a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2.5" />
          <path d="M4 17h24" />
          <path d="M14 15.8h4v2.4h-4z" />
        </svg>
      );
  }
}

/* ————————————————————————————— Tool logos —————————————————————————————
   Hand-drawn approximations of each product's mark, in the same 48×48
   filled style the other service pages use for their stacks. They read as
   the right product at a glance but are not the official artwork — swap
   in licensed SVGs if the brand assets are available. */
export function ToolLogo({ name }: { name: ToolLogoName }) {
  const box = {
    viewBox: "0 0 48 48",
    "aria-hidden": true,
    className: "h-11 w-11",
  };

  switch (name) {
    /* Photoshop — the blue tile and its Ps */
    case "photoshop":
      return (
        <svg {...box}>
          <rect x="4" y="4" width="40" height="40" rx="9" fill="#001E36" />
          <path
            d="M12.5 33.5V15.2c0-.3.1-.5.5-.5 1.6-.1 3.5-.1 5.6-.1 5.3 0 8 2.9 8 6.6 0 4.9-3.6 7-8.3 7-.7 0-1 0-1.5-.1v5.4c0 .3-.1.4-.4.4h-3.5c-.3 0-.4-.1-.4-.4Zm4.3-14.8v6c.4.1.7.1 1.4.1 2 0 3.9-.7 3.9-3.2 0-2-1.2-3-3.6-3-.8 0-1.4 0-1.7.1Z"
            fill="#31A8FF"
          />
          <path
            d="M35.4 23.6c-1.9-1-3.1-1.5-3.1-2.4 0-.7.5-1.2 1.9-1.2 1.5 0 2.9.5 3.6.9.2.1.3 0 .3-.2v-3.1c0-.2-.1-.4-.3-.5-1-.4-2.3-.7-3.8-.7-4.1 0-6.2 2.4-6.2 5.1 0 2.5 1.4 3.9 4.4 5.3 1.9.9 2.5 1.4 2.5 2.2 0 .8-.6 1.3-2.2 1.3-1.5 0-3.4-.6-4.4-1.3-.2-.1-.3 0-.3.2v3.3c0 .2.1.4.3.5 1.2.6 2.7.9 4.4.9 4.2 0 6.4-2.1 6.4-5.2 0-2.4-1.3-3.9-3.5-5.1Z"
            fill="#31A8FF"
          />
        </svg>
      );
    /* Illustrator — the orange tile and its Ai */
    case "illustrator":
      return (
        <svg {...box}>
          <rect x="4" y="4" width="40" height="40" rx="9" fill="#330000" />
          <path
            d="M22.6 28.4h-6.4l-1.4 4.5c0 .2-.2.3-.4.3h-3.6c-.2 0-.3-.1-.2-.4l5.7-17.4c.1-.3.2-.7.3-1.6 0-.1.1-.2.2-.2h5c.2 0 .2.1.3.2l6.4 19c.1.2 0 .4-.2.4h-4c-.2 0-.3-.1-.4-.3l-1.3-4.5Zm-5.3-4h4.2c-.5-1.8-1.7-5.6-2.1-7.6h-.1c-.4 2-1.4 5.4-2 7.6Z"
            fill="#FF9A00"
          />
          <path
            d="M34.2 18c-1.3 0-2.2-.9-2.2-2.2 0-1.3 1-2.2 2.2-2.2 1.4 0 2.2.9 2.2 2.2 0 1.3-.9 2.2-2.2 2.2Zm-2 1.9c0-.2.1-.3.3-.3h3.5c.2 0 .3.1.3.3v12.9c0 .2 0 .3-.3.3h-3.5c-.2 0-.3-.1-.3-.4V19.9Z"
            fill="#FF9A00"
          />
        </svg>
      );
    /* InDesign — the magenta tile and its Id */
    case "indesign":
      return (
        <svg {...box}>
          <rect x="4" y="4" width="40" height="40" rx="9" fill="#49021F" />
          <rect x="12.5" y="14.8" width="4.2" height="18.4" rx="0.5" fill="#FF3366" />
          <path
            d="M27.4 33.6c-4 0-6.6-2.6-6.6-7.2 0-4.1 2.8-7.5 7.3-7.5.4 0 .6 0 1 .1v-5.3c0-.2.1-.3.3-.3h4c.2 0 .2.1.2.2v16.9c0 .5 0 1.1.1 1.7 0 .2 0 .2-.2.3-1.7.7-3.5 1.1-6.1 1.1Zm1.7-10.8c-.3-.1-.7-.2-1.2-.2-1.9 0-3.4 1.3-3.4 3.7 0 2.6 1.4 3.7 3.2 3.7.5 0 1 0 1.4-.2v-7Z"
            fill="#FF3366"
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
    /* After Effects — the violet tile and its Ae */
    case "aftereffects":
      return (
        <svg {...box}>
          <rect x="4" y="4" width="40" height="40" rx="9" fill="#00005B" />
          <path
            d="M21.4 28.6h-5.7l-1.2 4.1c0 .2-.1.3-.3.3h-3.3c-.2 0-.2-.1-.2-.3l5.1-16c.1-.3.2-.7.3-1.5 0-.1.1-.2.2-.2h4.5c.1 0 .2 0 .2.2l5.8 17.5c0 .2 0 .3-.2.3h-3.6c-.2 0-.3-.1-.3-.2l-1.3-4.2Zm-4.7-3.7h3.7c-.4-1.6-1.5-5.1-1.8-6.9h-.1c-.4 1.8-1.3 5-1.8 6.9Z"
            fill="#9999FF"
          />
          <path
            d="M32.3 27.4c.1 1.6 1.2 2.7 3.6 2.7 1.2 0 2.3-.2 3.4-.6.1-.1.2 0 .2.2v2.7c0 .2-.1.3-.2.4-1.1.5-2.5.8-4.4.8-5.4 0-7.3-3.7-7.3-7.4 0-4 2.5-7.4 6.9-7.4 4.4 0 6 3.3 6 6 0 .9-.1 1.6-.2 1.9 0 .2-.1.2-.3.3-.5.1-1.9.2-3.5.2h-4.2Zm3.3-2.9c.9 0 1.3 0 1.4-.1v-.2c0-.6-.4-2.4-2.4-2.4-1.8 0-2.5 1.4-2.7 2.7h3.7Z"
            fill="#9999FF"
          />
        </svg>
      );
    /* Canva — the circular tile and its C */
    case "canva":
      return (
        <svg {...box}>
          <defs>
            <linearGradient id="cd-canva" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0%" stopColor="#00C4CC" />
              <stop offset="100%" stopColor="#7D2AE8" />
            </linearGradient>
          </defs>
          <circle cx="24" cy="24" r="20" fill="url(#cd-canva)" />
          <path
            d="M30.5 18.8a6.6 6.6 0 0 0-4.9-2.1c-4.6 0-7.9 4.1-7.9 9 0 4.3 2.7 7.2 6.4 7.2 2.9 0 5.1-1.5 6.6-3.7"
            fill="none"
            stroke="#fff"
            strokeWidth="3.4"
            strokeLinecap="round"
          />
        </svg>
      );
  }
}
