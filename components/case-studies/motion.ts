"use client";

import { gsap, ScrollSmoother, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";
import type { Figure } from "./presentation";

/* ————————————————————————————————————————————————————————————————
   Motion shared by /case-studies and the studies under it.

   Reveals come from components/blog/reveal.ts — the site's "plays
   exactly once" contract (first-paint guard, below-the-fold-only scroll
   reveals, masked line rises that hand the type back). What is here is
   only what those routes add: the queries that decide who gets the
   pinned stages, the pointer label and lean, and figures that count.
   ———————————————————————————————————————————————————————————————— */

/** Pinned, scrubbed stages: wide and tall enough, motion welcome. */
export const STAGE_QUERY =
  "(min-width: 1024px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)";
/** Intros that hold the copy for its first entrance. Phones paint it at rest. */
export const INTRO_QUERY = "(min-width: 1024px) and (prefers-reduced-motion: no-preference)";
export const FINE_POINTER = "(hover: hover) and (pointer: fine)";

/** The brand diagonal — to the right and a little down (About's PULL, 0.5 rad). */
export const DIAGONAL = (0.5 * 180) / Math.PI;

/**
 * Scroll setup for what is below the fold, moved out of the hydration
 * task into a frame of its own. Sections pass their place on the page
 * (`order`), so they set up top to bottom, a frame apart, and no one
 * task carries them all. A delayed call, so useGSAP's context kills it
 * if the section unmounts first; pass `fn` through contextSafe.
 */
export function later(order: number, fn: () => void) {
  return gsap.delayedCall(0.034 * order, fn);
}

/** Keep the fixed navigation and Digi controls clear of the reading area. */
export function holdReadingChrome(section: HTMLElement, className: string) {
  const trigger = ScrollTrigger.create({
    trigger: section,
    start: "top 88px",
    end: "bottom 88px",
    toggleClass: { targets: document.body, className },
  });
  return () => {
    trigger.kill();
    document.body.classList.remove(className);
  };
}

export function formatFigure(f: Figure, v: number) {
  return `${f.prefix}${v.toFixed(f.decimals)}${f.suffix}`;
}

/** Count a figure up from zero; it always lands on the brief's own text. */
export function countUp(el: HTMLElement, f: Figure, vars: gsap.TweenVars = {}) {
  if (f.value === null) return null;
  const state = { v: 0 };
  el.textContent = formatFigure(f, 0);
  return gsap.to(state, {
    v: f.value,
    duration: 1.6,
    ease: "power2.out",
    ...vars,
    onUpdate: () => {
      el.textContent = formatFigure(f, state.v);
    },
    onComplete: () => {
      el.textContent = f.raw;
    },
  });
}

/**
 * The site's pointer label (as on the home case files and the last
 * frame): a small pill that follows the pointer while it is over any
 * `over` element inside `root`. Fine pointers only. Returns a cleanup.
 */
export function followLabel(root: HTMLElement, pill: HTMLElement, over: string) {
  if (!window.matchMedia(FINE_POINTER).matches) return () => {};
  gsap.set(pill, { autoAlpha: 0, scale: 0.6 });
  const px = gsap.quickTo(pill, "x", { duration: 0.5, ease: "power3.out" });
  const py = gsap.quickTo(pill, "y", { duration: 0.5, ease: "power3.out" });
  let on = false;
  const hide = () => {
    if (!on) return;
    on = false;
    gsap.to(pill, { autoAlpha: 0, scale: 0.6, duration: 0.25, ease: "power2.out", overwrite: "auto" });
  };
  const move = (e: PointerEvent) => {
    const box = root.getBoundingClientRect();
    const x = e.clientX - box.left + 18;
    const y = e.clientY - box.top + 20;
    const hit = (e.target as Element | null)?.closest?.(over);
    if (hit && !on) {
      on = true;
      const label = (hit as HTMLElement).dataset.label;
      if (label) pill.querySelector("[data-pill-text]")!.textContent = label;
      gsap.set(pill, { x, y });
      gsap.to(pill, { autoAlpha: 1, scale: 1, duration: 0.45, ease: "expo.out", overwrite: "auto" });
    } else if (!hit) hide();
    px(x);
    py(y);
  };
  root.addEventListener("pointermove", move, { passive: true });
  root.addEventListener("pointerleave", hide);
  return () => {
    root.removeEventListener("pointermove", move);
    root.removeEventListener("pointerleave", hide);
  };
}

/**
 * A photograph that leans toward the pointer inside its frame, and a
 * frame that tilts a degree or two to meet it. `frame` hears the
 * pointer; `box` (default: the frame) is what it is measured against.
 * Transforms only; the tilted element needs `perspective` above it.
 */
export function lean(
  frame: HTMLElement,
  photo: HTMLElement,
  {
    shift = 14,
    tilt = 0,
    tiltEl,
    box = frame,
  }: { shift?: number; tilt?: number; tiltEl?: HTMLElement; box?: HTMLElement } = {},
) {
  if (!window.matchMedia(FINE_POINTER).matches) return () => {};
  const ix = gsap.quickTo(photo, "x", { duration: 0.8, ease: "power3.out" });
  const iy = gsap.quickTo(photo, "y", { duration: 0.8, ease: "power3.out" });
  const rx = tilt && tiltEl ? gsap.quickTo(tiltEl, "rotationX", { duration: 0.8, ease: "power3.out" }) : null;
  const ry = tilt && tiltEl ? gsap.quickTo(tiltEl, "rotationY", { duration: 0.8, ease: "power3.out" }) : null;
  const move = (e: PointerEvent) => {
    const b = box.getBoundingClientRect();
    const nx = Math.max(-0.5, Math.min(0.5, (e.clientX - b.left) / b.width - 0.5));
    const ny = Math.max(-0.5, Math.min(0.5, (e.clientY - b.top) / b.height - 0.5));
    ix(nx * shift * -1);
    iy(ny * shift * -0.8);
    rx?.(ny * -tilt);
    ry?.(nx * tilt);
  };
  const leave = () => {
    ix(0);
    iy(0);
    rx?.(0);
    ry?.(0);
  };
  frame.addEventListener("pointermove", move, { passive: true });
  frame.addEventListener("pointerleave", leave);
  return () => {
    frame.removeEventListener("pointermove", move);
    frame.removeEventListener("pointerleave", leave);
  };
}

/** Glide to a document offset, under ScrollSmoother or not. */
export function scrollToY(y: number) {
  const smoother = ScrollSmoother.get();
  if (smoother && !prefersReducedMotion()) smoother.scrollTo(y, true);
  else window.scrollTo({ top: y, behavior: prefersReducedMotion() ? "auto" : "smooth" });
}
