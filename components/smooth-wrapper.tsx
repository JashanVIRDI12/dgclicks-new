"use client";

import { useGSAP } from "@gsap/react";
import { useRef } from "react";
import {
  ScrollSmoother,
  ScrollTrigger,
  prefersReducedMotion,
  registerGsap,
} from "@/lib/gsap";

registerGsap();

export default function SmoothWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    if (prefersReducedMotion()) return;

    const smoother = ScrollSmoother.create({
      wrapper: wrapperRef.current!,
      content: contentRef.current!,
      smooth: 1,
      effects: false,
      ignoreMobileResize: true,
    });

    /* ScrollTrigger measures every trigger's start/end once, against the
       document height at the moment it is created. Section reveals are
       `gsap.from(..., { autoAlpha: 0 })`, so an element is hidden up
       front and only shown when its trigger fires — if the page grows
       after measuring, triggers below the growth sit at stale offsets,
       never fire, and their content stays invisible until a reload.
       (Reloading hides the bug: fonts and images come from cache, so
       the layout is already settled when triggers are built.)

       `load` alone is not enough to catch that. It does not wait for
       lazy images below the fold, and webfont swap re-flows text after
       it. So refresh on three signals: load, fonts settling, and any
       change in content height at all. */
    const onRefresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", onRefresh);
    document.fonts?.ready.then(onRefresh);

    /* Debounced, and only when the height genuinely moved: a refresh
       can re-lay-out pinned sections on other routes, which would feed
       straight back into this observer. */
    let queued: number | undefined;
    let lastHeight = contentRef.current?.offsetHeight ?? 0;
    const ro = new ResizeObserver(() => {
      const height = contentRef.current?.offsetHeight ?? 0;
      if (height === lastHeight) return;
      lastHeight = height;
      if (queued) window.clearTimeout(queued);
      queued = window.setTimeout(onRefresh, 180);
    });
    if (contentRef.current) ro.observe(contentRef.current);

    return () => {
      window.removeEventListener("load", onRefresh);
      if (queued) window.clearTimeout(queued);
      ro.disconnect();
      smoother.kill();
    };
  }, []);

  return (
    <div id="smooth-wrapper" ref={wrapperRef}>
      <div id="smooth-content" ref={contentRef}>
        {children}
      </div>
    </div>
  );
}
