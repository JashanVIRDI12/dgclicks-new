"use client";

import { gsap, ScrollTrigger, SplitText } from "@/lib/gsap";

/* ————————————————————————————————————————————————————————————————
   Reveals for the /blog routes — every element animates in exactly
   once, and nothing is ever seen before its animation starts.

   Two ways that used to go wrong, and what this does about them:

   1. First paint. The server HTML paints with the copy visible; then
      the page hydrates, GSAP hides it and plays it in, so the reader
      sees the text twice. The blog routes put `dg-intro` on <html> from
      an inline script before the content paints (app/blog/*), which
      hides every [data-intro] element; an intro sets its own start state
      inline, then calls releaseIntro(). Both happen in a layout effect,
      before the browser paints. Reduced motion never gets the class,
      and a timeout in the script lifts it if the app never boots.

   2. Scroll reveals. A tween that only hides its element when the
      trigger fires lets the reader see it first, then watch it vanish
      and come back. revealOnScroll() hides what is below the fold up
      front and only ever animates *to* visible. Anything already on
      screen when the page sets up is left alone.

   Callbacks that fire later (scroll, fonts) run through the caller's
   `safe` (useGSAP's contextSafe), so they are reverted on unmount.
   ———————————————————————————————————————————————————————————————— */

// eslint-disable-next-line @typescript-eslint/no-unsafe-function-type
type Safe = <T extends Function>(fn: T) => T;

function belowFold(el: Element, at = 0.92) {
  return el.getBoundingClientRect().top > window.innerHeight * at;
}

export function releaseIntro() {
  document.documentElement.classList.remove("dg-intro");
}

/** Run once the web fonts have settled, so line splits match the type. */
export function whenFonts(fn: () => void) {
  const fonts = document.fonts;
  if (fonts && fonts.status !== "loaded") fonts.ready.then(fn, fn);
  else fn();
}

/** Masked line rise for a headline already on screen (an intro).
    Returns the timeline position's tween so callers can sequence. */
export function riseLines(tl: gsap.core.Timeline, el: HTMLElement, at: number, vars: gsap.TweenVars = {}) {
  const split = new SplitText(el, { type: "lines", mask: "lines" });
  tl.set(el, { autoAlpha: 1 }, at).from(
    split.lines,
    {
      yPercent: 112,
      duration: 1.05,
      stagger: 0.1,
      ease: "power4.out",
      // The masks clip descenders once the rise is over; hand the type back.
      onComplete: () => split.revert(),
      ...vars,
    },
    at,
  );
  return split;
}

/** Fade-and-lift for repeated elements as they scroll into view. */
export function revealOnScroll(
  targets: Element[],
  from: gsap.TweenVars,
  safe: Safe,
  { start = "top 92%", duration = 0.65, delay = 0 }: { start?: string; duration?: number; delay?: number } = {},
) {
  const pending = targets.filter((el) => belowFold(el));
  if (!pending.length) return;
  gsap.set(pending, { autoAlpha: 0, ...from });
  ScrollTrigger.batch(pending, {
    start,
    once: true,
    onEnter: safe((batch: Element[]) => {
      // A long jump enters everything above the fold at once: those are
      // behind the reader already, so they simply appear.
      const live = batch.filter((el) => el.getBoundingClientRect().bottom > 0);
      const passed = batch.filter((el) => !live.includes(el));
      if (passed.length) gsap.set(passed, { clearProps: "transform,opacity,visibility" });
      if (live.length)
        gsap.to(live, {
          autoAlpha: 1,
          x: 0,
          y: 0,
          duration,
          delay,
          ease: "power3.out",
          stagger: Math.min(0.06, 0.36 / live.length),
          overwrite: true,
          clearProps: "transform,opacity,visibility",
        });
    }),
  });
}

/** A section headline rising line by line when it scrolls into view.
    Split at that moment, not at setup, so the lines match the loaded font. */
export function revealTitle(el: HTMLElement | null | undefined, safe: Safe, start = "top 88%") {
  if (!el || !belowFold(el, 0.9)) return;
  gsap.set(el, { autoAlpha: 0 });
  ScrollTrigger.create({
    trigger: el,
    start,
    once: true,
    onEnter: safe(() => {
      const split = new SplitText(el, { type: "lines", mask: "lines" });
      gsap.set(el, { autoAlpha: 1 });
      gsap.from(split.lines, {
        yPercent: 112,
        duration: 1,
        stagger: 0.1,
        ease: "power4.out",
        onComplete: () => split.revert(),
      });
    }),
  });
}
