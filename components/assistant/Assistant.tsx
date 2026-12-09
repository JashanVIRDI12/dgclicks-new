"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import RobotFace from "./RobotFace";
import styles from "./assistant.module.css";

/* ————————————————————————————————————————————————————————————————
   DIGI — the site's AI growth co-pilot. Launcher.

   The robot's visor sits bottom-right; its eyes follow the pointer
   anywhere on the page and blink now and then. Once per visit, after a
   while on a page, it offers one page-aware line. The panel's code is
   fetched on first intent (hover, focus or tap), so the launcher costs
   the page almost nothing.

   Lives in the root layout, outside the smooth-scroll wrapper, so it
   stays fixed and keeps its conversation across page changes.
   ———————————————————————————————————————————————————————————————— */

const loadPanel = () => import("./Panel");
const Panel = dynamic(loadPanel, { ssr: false });

const NUDGED = "digi-nudged";

function nudgeFor(path: string) {
  if (path.startsWith("/services/")) return "Want to see how this would work for your business?";
  if (path.startsWith("/case-studies")) return "Curious how we’d do this for you? Ask me.";
  if (path.startsWith("/contact")) return "Not sure what to ask for? I can sketch a plan with you.";
  return "Want a growth plan for your business? Four taps.";
}

export default function Assistant() {
  const path = usePathname() || "/";
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [nudge, setNudge] = useState<string | null>(null);
  // A question another part of the site started for the visitor (the blog's
  // "Ask Digi about this article"); the panel puts it in the composer, unsent.
  const [seed, setSeed] = useState<{ text: string; n: number } | null>(null);
  const faceRef = useRef<HTMLSpanElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const show = useCallback(() => {
    setMounted(true);
    setOpen(true);
    setNudge(null);
    try {
      sessionStorage.setItem(NUDGED, "1");
    } catch {
      /* ignore */
    }
    try {
      (window as unknown as { dataLayer?: unknown[] }).dataLayer?.push({ event: "digi_open" });
    } catch {
      /* ignore */
    }
  }, []);
  const hide = useCallback(() => {
    setOpen(false);
    window.setTimeout(() => buttonRef.current?.focus({ preventScroll: true }), 50);
  }, []);

  // Other parts of the site can open Digi (the AI page's "Or ask Digi").
  useEffect(() => {
    const onAsk = (e: Event) => {
      const draft = (e as CustomEvent<{ draft?: unknown } | undefined>).detail?.draft;
      if (typeof draft === "string" && draft.trim()) {
        setSeed((s) => ({ text: draft.slice(0, 400), n: (s?.n ?? 0) + 1 }));
      }
      show();
    };
    window.addEventListener("dg:ask-digi", onAsk);
    return () => window.removeEventListener("dg:ask-digi", onAsk);
  }, [show]);

  // The eyes follow the pointer.
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let px = 0;
    let py = 0;
    const apply = () => {
      raf = 0;
      const face = faceRef.current;
      if (!face) return;
      const r = face.getBoundingClientRect();
      const dx = px - (r.left + r.width / 2);
      const dy = py - (r.top + r.height / 2);
      const d = Math.hypot(dx, dy) || 1;
      const reach = Math.min(1, d / 260);
      face.style.setProperty("--ex", `${((dx / d) * 3.2 * reach).toFixed(2)}px`);
      face.style.setProperty("--ey", `${((dy / d) * 2.6 * reach).toFixed(2)}px`);
    };
    const move = (e: PointerEvent) => {
      px = e.clientX;
      py = e.clientY;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      window.removeEventListener("pointermove", move);
      cancelAnimationFrame(raf);
    };
  }, []);

  // One nudge per visit, after a while on a page, never while open.
  useEffect(() => {
    setNudge(null);
    let seen = false;
    try {
      seen = sessionStorage.getItem(NUDGED) === "1";
    } catch {
      /* ignore */
    }
    if (seen || open) return;
    const t = window.setTimeout(() => {
      setNudge(nudgeFor(path));
      try {
        sessionStorage.setItem(NUDGED, "1");
      } catch {
        /* ignore */
      }
    }, 16000);
    return () => window.clearTimeout(t);
  }, [path, open]);
  useEffect(() => {
    if (!nudge) return;
    const t = window.setTimeout(() => setNudge(null), 12000);
    return () => window.clearTimeout(t);
  }, [nudge]);

  return (
    <>
      <div
        data-digi-launcher
        className={`fixed bottom-4 right-4 z-[90] flex flex-col items-end gap-2.5 transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:bottom-6 sm:right-6 ${
          open ? "pointer-events-none translate-y-3 opacity-0" : "opacity-100"
        }`}
      >
        {nudge && !open && (
          <div data-digi-nudge className={`${styles.word} relative max-w-[250px] rounded-[16px_16px_5px_16px] bg-white py-3 pl-4 pr-9 text-[13.5px] leading-snug text-[#0F1B2D] shadow-[0_20px_44px_-18px_rgba(2,6,14,0.55)]`}>
            <button type="button" onClick={show} className="text-left">
              {nudge}
            </button>
            <button
              type="button"
              onClick={() => setNudge(null)}
              aria-label="Dismiss"
              className="absolute right-2 top-2 grid h-6 w-6 place-items-center rounded-full text-[#51617A] hover:bg-[#0F1B2D]/[0.06]"
            >
              <X className="h-3.5 w-3.5" strokeWidth={2} />
            </button>
          </div>
        )}
        <button
          ref={buttonRef}
          type="button"
          onClick={show}
          onPointerEnter={() => void loadPanel()}
          onFocus={() => void loadPanel()}
          aria-label="Ask Digi, the DG Clicks AI assistant"
          aria-expanded={open}
          className={`${styles.breath} group flex items-center gap-3 rounded-full bg-[#0A1528] p-1.5 text-left ring-1 ring-white/10 transition-transform duration-300 hover:-translate-y-0.5 sm:pr-5`}
        >
          <span ref={faceRef} className="block shrink-0">
            <RobotFace size={46} />
          </span>
          <span data-digi-label className="hidden sm:block">
            <span className="block font-display text-[15px] font-medium leading-tight text-white">Ask Digi</span>
            <span className="block text-[12px] leading-tight text-[#A7BCD2]">AI growth co-pilot</span>
          </span>
        </button>
      </div>
      {mounted && <Panel open={open} onClose={hide} path={path} seed={seed} />}
    </>
  );
}
