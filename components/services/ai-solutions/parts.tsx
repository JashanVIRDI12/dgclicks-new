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
   Shared primitives for the AI Solutions page.

   Page signature — "the node chain": every section opens with two nodes
   joined by a link, so the whole page reads as one connected system
   rather than a stack of cards.
   ———————————————————————————————————————————————————————————————— */

/**
 * One scroll-reveal contract for the whole page. Every section wraps its
 * content here; children opt in with `data-ai-title` (SplitText line lift),
 * `data-ai-fade` (rise + fade), and `data-ai-item` (grid stagger).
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

      q<HTMLElement>("[data-ai-title]").forEach((el) => {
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

      const fades = q("[data-ai-fade]");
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

      const items = q("[data-ai-item]");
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

/* ——— The page mark: two nodes and the link between them ——— */
export function NodeGlyph({ className = "" }: { className?: string }) {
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
      <circle cx="3" cy="6" r="2.1" />
      <circle cx="15" cy="6" r="2.1" />
      <path d="M5.4 6h7.2" />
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
        data-ai-fade
        className={`flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.28em] text-white/40 ${
          centered ? "justify-center" : ""
        }`}
      >
        <NodeGlyph className="text-[#5AD8C9]" />
        <span className="tabular-nums text-white/55">{num}</span>
        <span className="h-px w-5 bg-white/20" />
        <span>{label}</span>
      </p>
      <Tag
        data-ai-title
        className={`mt-5 font-display text-[clamp(1.9rem,4.2vw,3.4rem)] font-semibold leading-[1.06] tracking-[-0.04em] text-white ${
          centered ? "mx-auto max-w-[22ch]" : "max-w-[20ch]"
        }`}
      >
        {copyNode(title)}
      </Tag>
      {copy && (
        <p
          data-ai-fade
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
   The solid variant runs on teal, so its label is near-black: white type
   on #5AD8C9 would not carry the contrast the rest of the site holds. */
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
      className="group inline-flex items-center gap-3 rounded-full bg-gradient-to-r from-[#7BE6D8] to-[#2FA99B] py-3.5 pl-7 pr-3.5 text-sm font-semibold text-[#04211d] shadow-[0_0_28px_-6px_rgba(90,216,201,0.6)] ring-1 ring-inset ring-white/25 transition-shadow duration-300 hover:shadow-[0_0_34px_-2px_rgba(90,216,201,0.8)]"
    >
      {children}
      <span className="grid h-8 w-8 place-items-center rounded-full bg-[#04211d] text-[#5AD8C9] transition-transform duration-300 group-hover:translate-x-1">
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
    /* the loop that runs itself */
    case "automate":
      return (
        <svg {...common}>
          <path d="M6 16a10 10 0 0 1 17-7.1" />
          <path d="M26 16a10 10 0 0 1-17 7.1" />
          <path d="M23.5 4.5v4.5H19M8.5 27.5V23h4.5" />
          <circle cx="16" cy="16" r="2.4" />
        </svg>
      );
    /* fewer manual steps between the same two points */
    case "efficiency":
      return (
        <svg {...common}>
          <path d="M4 22h6l4-12 4 8 3-4h7" />
          <circle cx="4" cy="22" r="1.6" />
          <circle cx="28" cy="14" r="1.6" />
          <path d="M4 27h24" />
        </svg>
      );
    /* effort coming down */
    case "cost":
      return (
        <svg {...common}>
          <circle cx="16" cy="16" r="11.5" />
          <path d="M16 9.5v13M12.5 12.8c0-1.7 1.6-2.8 3.5-2.8s3.5 1.1 3.5 2.6c0 3.6-7 2.2-7 5.8 0 1.6 1.6 2.7 3.5 2.7s3.5-1.1 3.5-2.7" />
        </svg>
      );
    /* a faster answer to the customer */
    case "experience":
      return (
        <svg {...common}>
          <path d="M5 7h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-8l-6 4.5V20H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z" />
          <path d="M9 11.5h8M9 15.5h5" />
          <path d="m24 24.5 2.2 2.2 4.3-4.7" />
        </svg>
      );
    /* scattered data, read as one signal */
    case "decisions":
      return (
        <svg {...common}>
          <path d="M4 27h24" />
          <circle cx="8" cy="20" r="1.5" />
          <circle cx="14" cy="13" r="1.5" />
          <circle cx="20" cy="17" r="1.5" />
          <circle cx="26" cy="8" r="1.5" />
          <path d="M8 20.5 14 14l6 3.5L26 9" />
          <path d="M4 4v23" />
        </svg>
      );
    /* the same system, carrying more */
    case "scale":
      return (
        <svg {...common}>
          <rect x="4" y="19" width="9" height="9" rx="2.2" />
          <rect x="17" y="13" width="11" height="15" rx="2.4" />
          <path d="M8.5 15V6.5h13" />
          <path d="M18.5 3.5 22 6.5 18.5 9.5" />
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
    case "education":
      return (
        <svg {...common}>
          <path d="M16 6.5 29 12l-13 5.5L3 12l13-5.5Z" />
          <path d="M8.5 14.8V21c0 2.2 3.4 4 7.5 4s7.5-1.8 7.5-4v-6.2" />
          <path d="M27 13v6" />
        </svg>
      );
    /* scales, balanced */
    case "legal":
      return (
        <svg {...common}>
          <path d="M16 5.5v21" />
          <path d="M9 27h14" />
          <path d="M6.5 9.5h19" />
          <path d="M6.5 9.5 3 18a3.5 3.5 0 0 0 7 0L6.5 9.5Z" />
          <path d="M25.5 9.5 22 18a3.5 3.5 0 0 0 7 0l-3.5-8.5Z" />
        </svg>
      );
    /* a truck on the move */
    case "logistics":
      return (
        <svg {...common}>
          <path d="M3 8.5h14v14H3z" />
          <path d="M17 13h5.5l4.5 5v4.5H17" />
          <circle cx="9" cy="24.5" r="2.2" />
          <circle cx="22.5" cy="24.5" r="2.2" />
          <path d="M11.2 24.5h9.1" />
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
    case "saas":
      return (
        <svg {...common}>
          <path d="M9.5 24a5.5 5.5 0 0 1-.6-11 7.5 7.5 0 0 1 14.4 2 4.6 4.6 0 0 1-.8 9H9.5Z" />
          <path d="M13 19.5h6M14.5 22.5h3" />
        </svg>
      );
  }
}

/* ————————————————————————————— Tool logos —————————————————————————————
   Hand-drawn approximations of each platform's mark, in the same 48×48
   filled style the other service pages use for their stacks. They read as
   the right product at a glance but are not the official artwork — swap
   in licensed SVGs if the brand assets are available. Gradient ids carry
   an `ai-` prefix so they can never collide with another page's defs. */
export function ToolLogo({ name }: { name: ToolLogoName }) {
  const box = {
    viewBox: "0 0 48 48",
    "aria-hidden": true,
    className: "h-11 w-11",
  };

  switch (name) {
    /* OpenAI — the interlocking knot, drawn as a hexagonal rosette */
    case "openai":
      return (
        <svg {...box}>
          <path
            d="M24 5.5 39.5 14.5v19L24 42.5 8.5 33.5v-19L24 5.5Z"
            fill="none"
            stroke="#10A37F"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path
            d="M24 13.5 32.5 18.5v10L24 33.5 15.5 28.5v-10L24 13.5Z"
            fill="none"
            stroke="#10A37F"
            strokeWidth="2.2"
            strokeLinejoin="round"
            opacity="0.55"
          />
          <circle cx="24" cy="23.5" r="3" fill="#10A37F" />
        </svg>
      );
    /* Gemini — the four-point spark */
    case "gemini":
      return (
        <svg {...box}>
          <defs>
            <linearGradient id="ai-gemini" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0%" stopColor="#4285F4" />
              <stop offset="50%" stopColor="#9B72CB" />
              <stop offset="100%" stopColor="#D96570" />
            </linearGradient>
          </defs>
          <path
            d="M24 4c0 11 9 20 20 20-11 0-20 9-20 20 0-11-9-20-20-20 11 0 20-9 20-20Z"
            fill="url(#ai-gemini)"
          />
        </svg>
      );
    /* Copilot — the ribbon loop */
    case "copilot":
      return (
        <svg {...box}>
          <defs>
            <linearGradient id="ai-copilot" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#3DCBFF" />
              <stop offset="100%" stopColor="#8A6BFF" />
            </linearGradient>
          </defs>
          <path
            d="M10 30c-3.5 0-6-2.6-6-6s2.6-6 6-6h5c3 0 4-8 10-8h9c4.5 0 8 3.5 8 8v6c0 4.5-3.5 8-8 8H19c-4 0-5-2-9-2Z"
            fill="none"
            stroke="url(#ai-copilot)"
            strokeWidth="3.4"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        </svg>
      );
    /* Claude — the burst */
    case "claude":
      return (
        <svg {...box}>
          <g stroke="#D97757" strokeWidth="3.6" strokeLinecap="round">
            <path d="M24 9v12" />
            <path d="M24 27v12" />
            <path d="M9 24h12" />
            <path d="M27 24h12" />
            <path d="m13.4 13.4 8.5 8.5" />
            <path d="m26.1 26.1 8.5 8.5" />
            <path d="m34.6 13.4-8.5 8.5" />
            <path d="m21.9 26.1-8.5 8.5" />
          </g>
        </svg>
      );
    /* LangChain — links in a chain */
    case "langchain":
      return (
        <svg {...box}>
          <rect x="4" y="4" width="40" height="40" rx="9" fill="#1C3C3C" />
          <path
            d="M21 18h-3.5a6 6 0 0 0 0 12H21"
            fill="none"
            stroke="#5AD8C9"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path
            d="M27 30h3.5a6 6 0 0 0 0-12H27"
            fill="none"
            stroke="#5AD8C9"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path d="M18.5 24h11" stroke="#5AD8C9" strokeWidth="3.2" strokeLinecap="round" />
        </svg>
      );
    /* n8n — three nodes wired together */
    case "n8n":
      return (
        <svg {...box}>
          <path
            d="M12 18h6m0 0a6 6 0 0 0 6 6m-6-6a6 6 0 0 1 6-6m0 12h6m-6-12h6"
            fill="none"
            stroke="#EA4B71"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <circle cx="9" cy="18" r="4" fill="#EA4B71" />
          <circle cx="33" cy="12" r="4" fill="#EA4B71" />
          <circle cx="33" cy="30" r="4" fill="#EA4B71" />
        </svg>
      );
    /* Make — the offset gradient tiles */
    case "make":
      return (
        <svg {...box}>
          <rect x="4" y="4" width="40" height="40" rx="9" fill="#6D00CC" />
          <path d="M14 15h4.5l3 18H17L14 15Z" fill="#fff" />
          <path d="M22.5 15H27l3 18h-4.5l-3-18Z" fill="#fff" opacity="0.75" />
          <circle cx="34.5" cy="30" r="3.5" fill="#fff" opacity="0.55" />
        </svg>
      );
    /* Zapier — the orange asterisk */
    case "zapier":
      return (
        <svg {...box}>
          <g stroke="#FF4F00" strokeWidth="5" strokeLinecap="round">
            <path d="M24 9v30" />
            <path d="M9 24h30" />
            <path d="m13.4 13.4 21.2 21.2" />
            <path d="m34.6 13.4-21.2 21.2" />
          </g>
          <circle cx="24" cy="24" r="5.5" fill="#FF4F00" />
        </svg>
      );
    /* Python — the two interlocking snakes */
    case "python":
      return (
        <svg {...box}>
          <path
            d="M23.8 4c-4.6 0-8.4 1-8.4 5.3v4.4h8.7v1.5H12c-4 0-7.5 2.4-7.5 8.5s3 8.7 7 8.7h3.4v-5.2c0-4.2 3.6-7.6 7.8-7.6h8.4c3.5 0 6.3-2.9 6.3-6.4V9.3C37.4 6 34.6 4 31.1 4h-7.3Zm-4.7 3.4a1.9 1.9 0 1 1 0 3.8 1.9 1.9 0 0 1 0-3.8Z"
            fill="#3776AB"
          />
          <path
            d="M24.2 44c4.6 0 8.4-1 8.4-5.3v-4.4h-8.7v-1.5h12.1c4 0 7.5-2.4 7.5-8.5s-3-8.7-7-8.7h-3.4v5.2c0 4.2-3.6 7.6-7.8 7.6h-8.4c-3.5 0-6.3 2.9-6.3 6.4v4.9c0 3.3 2.8 5.3 6.3 5.3h7.3Zm4.7-3.4a1.9 1.9 0 1 1 0-3.8 1.9 1.9 0 0 1 0 3.8Z"
            fill="#FFD43B"
          />
        </svg>
      );
    /* TensorFlow — the two stepped T-forms */
    case "tensorflow":
      return (
        <svg {...box}>
          <path d="M24 4 42 14.4v7.8l-11.6-6.7v6.7l6.4 3.7v7.8L24 26.3V4Z" fill="#FF6F00" />
          <path
            d="M24 4 6 14.4v19.2L13.6 38V18.6L24 12.5V4Z"
            fill="#FF6F00"
            opacity="0.65"
          />
          <path d="M17.6 22.5 24 26.3V44l-6.4-3.7V22.5Z" fill="#FF6F00" />
        </svg>
      );
  }
}
