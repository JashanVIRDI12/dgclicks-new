"use client";

import Link from "next/link";
import { type PointerEvent, type ReactNode, useRef } from "react";
import { useGSAP } from "@gsap/react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { gsap, SplitText, prefersReducedMotion } from "@/lib/gsap";

/* ————————————————————————————————————————————————————————————————
   Shared primitives for the case study routes.

   Page signature — "the case file": every section opens on a hairline
   docket rail (§ number / label) and the challenge ↔ solution ledger
   runs as two facing columns split by a lime seam. One grammar, so a
   reader moving between studies reads the same document each time.
   ———————————————————————————————————————————————————————————————— */

/**
 * One scroll-reveal contract for the whole route. Children opt in with
 * `data-cs-title` (SplitText line lift), `data-cs-fade` (rise + fade),
 * and `data-cs-item` (batched grid stagger). All tweens are gsap.from,
 * so the natural end state is the visible one — a killed or reverted
 * timeline can never strand content hidden.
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

      q<HTMLElement>("[data-cs-title]").forEach((el) => {
        const split = new SplitText(el, { type: "lines", mask: "lines" });
        splits.push(split);
        gsap.from(split.lines, {
          yPercent: 115,
          duration: 0.9,
          stagger: 0.09,
          ease: "power3.out",
          // Keep content visible until the trigger actually fires — otherwise
          // stale ScrollTrigger offsets (common on static hosts) leave the
          // case-study gallery and section images permanently hidden.
          immediateRender: false,
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
        });
      });

      const fades = q("[data-cs-fade]");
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

      const items = q("[data-cs-item]");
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

/* ————————————————————————— Section header ————————————————————————— */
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
        data-cs-fade
        className={`flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.28em] text-white/40 ${
          centered ? "justify-center" : ""
        }`}
      >
        <span className="h-px w-6 bg-white/25" />
        <span className="tabular-nums text-white/55">§ {num}</span>
        <span>{label}</span>
      </p>
      <Tag
        data-cs-title
        className={`mt-5 font-display text-[clamp(1.9rem,4.2vw,3.4rem)] font-semibold leading-[1.06] tracking-[-0.04em] text-white ${
          centered ? "mx-auto max-w-[22ch]" : "max-w-[20ch]"
        }`}
      >
        {title}
      </Tag>
      {copy && (
        <p
          data-cs-fade
          className={`mt-5 text-base leading-relaxed text-white/55 md:text-lg ${
            centered ? "mx-auto max-w-2xl" : "max-w-2xl"
          }`}
        >
          {copy}
        </p>
      )}
    </header>
  );
}

/* Created once at module scope — building it inside the component would
   remount the anchor on every render and drop the spring mid-flight. */
const MotionLink = motion.create(Link);

/* ————————————————————————————— Magnetic CTA —————————————————————————————
   Renders a next/link for internal routes and a plain anchor for hash
   targets and external links, so client-side navigation still applies. */
export function MagneticCta({
  children,
  href,
  variant = "solid",
  external = false,
}: {
  children: ReactNode;
  href: string;
  variant?: "solid" | "ghost";
  external?: boolean;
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

  const isInternal = href.startsWith("/") && !external;
  const Tag = isInternal ? MotionLink : motion.a;

  const shared = {
    href,
    onPointerMove: onMove,
    onPointerLeave: reset,
    ...(external
      ? { target: "_blank", rel: "noopener noreferrer" as const }
      : {}),
  };

  if (variant === "ghost") {
    return (
      <Tag
        {...shared}
        style={{ x, y }}
        className="group inline-flex items-center gap-3 rounded-full border border-white/15 py-3 pl-6 pr-3 text-sm font-medium text-white transition-colors duration-300 hover:border-[#4D9FFF]"
      >
        {children}
        <span className="grid h-8 w-8 place-items-center rounded-full border border-white/15 text-white/70 transition-all duration-300 group-hover:border-transparent group-hover:bg-[#4D9FFF] group-hover:text-[#070707]">
          →
        </span>
      </Tag>
    );
  }

  return (
    <Tag
      {...shared}
      style={{ x, y }}
      className="group inline-flex items-center gap-3 rounded-full bg-gradient-to-r from-[#4D9FFF] to-[#2A5FD9] py-3.5 pl-7 pr-3.5 text-sm font-semibold text-white shadow-[0_0_28px_-6px_rgba(77,159,255,0.7)] ring-1 ring-inset ring-white/25 transition-shadow duration-300 hover:shadow-[0_0_34px_-2px_rgba(77,159,255,0.9)]"
    >
      {children}
      <span className="grid h-8 w-8 place-items-center rounded-full bg-white text-[#0b2a52] transition-transform duration-300 group-hover:translate-x-1">
        →
      </span>
    </Tag>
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

/* ———————————————————————— Registration mark ————————————————————————
   The diagonal of the brand swatch, used as a section cap. It is the
   one recurring motif carried in from the wider site. */
export function RegistrationMark({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden
      className={`h-4 w-4 ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
    >
      <circle cx="12" cy="12" r="7" />
      <path d="M12 1v22M1 12h22" />
    </svg>
  );
}
