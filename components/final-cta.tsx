"use client";

import Link from "next/link";
import { useRef } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useGSAP } from "@gsap/react";
import { gsap, SplitText, prefersReducedMotion } from "@/lib/gsap";

/* ————————————————————————————————————————————————————————————————
   FINAL CTA — "the last frame", part one.

   The page's last line, set as the biggest type on it: "Let's talk."
   is one enormous link to the contact page. Its letters rise out of
   the baseline with the scroll, and over it a lime "Book a discovery
   call" label follows the pointer, so the whole line reads as the
   button it is. Beneath, the promise and the two ways out.

   A light sheet between the navy stack above and the navy footer
   below. Reduced motion shows the line at rest.
   ———————————————————————————————————————————————————————————————— */

const INK = "#0F1B2D";
const SLATE = "#51617A";

export default function FinalCta() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const root = ref.current;
      if (!root || prefersReducedMotion()) return;
      const offs: Array<() => void> = [];

      // The big line rises out of its baseline, letter by letter, with
      // the scroll.
      const big = root.querySelector<HTMLElement>("[data-talk-words]");
      let split: SplitText | undefined;
      if (big) {
        split = new SplitText(big, { type: "chars,lines", mask: "lines" });
        gsap.fromTo(
          split.chars,
          { yPercent: 108 },
          {
            yPercent: 0,
            ease: "none",
            stagger: 0.06,
            scrollTrigger: { trigger: big, start: "top 96%", end: "top 42%", scrub: true },
          },
        );
      }
      gsap.from("[data-talk-lead]", {
        y: 22,
        opacity: 0,
        duration: 1,
        ease: "expo.out",
        scrollTrigger: { trigger: root, start: "top 78%", once: true },
      });
      gsap.from("[data-talk-row] > *", {
        y: 18,
        opacity: 0,
        duration: 0.9,
        stagger: 0.1,
        ease: "expo.out",
        scrollTrigger: { trigger: "[data-talk-row]", start: "top 92%", once: true },
      });

      // The lime label that follows the pointer over the big line.
      if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        const link = root.querySelector<HTMLElement>("[data-talk]")!;
        const pill = root.querySelector<HTMLElement>("[data-talk-pill]")!;
        gsap.set(pill, { autoAlpha: 0, scale: 0.5 });
        const px = gsap.quickTo(pill, "x", { duration: 0.55, ease: "power3.out" });
        const py = gsap.quickTo(pill, "y", { duration: 0.55, ease: "power3.out" });
        const place = (e: PointerEvent, snap = false) => {
          const box = root.getBoundingClientRect();
          const x = e.clientX - box.left - pill.offsetWidth / 2;
          const y = e.clientY - box.top - pill.offsetHeight / 2;
          if (snap) gsap.set(pill, { x, y });
          px(x);
          py(y);
        };
        const enter = (e: PointerEvent) => {
          place(e, true);
          gsap.to(pill, { autoAlpha: 1, scale: 1, duration: 0.5, ease: "expo.out", overwrite: "auto" });
        };
        const leave = () =>
          gsap.to(pill, { autoAlpha: 0, scale: 0.5, duration: 0.3, ease: "power2.out", overwrite: "auto" });
        const move = (e: PointerEvent) => place(e);
        link.addEventListener("pointerenter", enter);
        link.addEventListener("pointermove", move, { passive: true });
        link.addEventListener("pointerleave", leave);
        offs.push(() => {
          link.removeEventListener("pointerenter", enter);
          link.removeEventListener("pointermove", move);
          link.removeEventListener("pointerleave", leave);
        });
      }

      return () => {
        split?.revert();
        offs.forEach((off) => off());
      };
    },
    { scope: ref },
  );

  return (
    <section
      ref={ref}
      id="final-cta"
      aria-labelledby="final-cta-heading"
      className="relative z-[1] -mt-[clamp(28px,3.4vw,52px)] rounded-t-[clamp(28px,3.4vw,52px)] bg-[#F4F6FA] pb-[clamp(150px,21vh,230px)] pt-[clamp(120px,17vh,190px)]"
    >
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-[4vw]">
        <h2 id="final-cta-heading" className="!text-[#0F1B2D]">
          <span
            data-talk-lead
            className="block font-display text-[clamp(1.6rem,2.7vw,2.7rem)] font-medium leading-[1.1] tracking-[-0.02em]"
            style={{ color: INK }}
          >
            Have something in mind?
          </span>
          <Link
            href="/contact"
            data-talk
            aria-label="Let’s talk — book a discovery call"
            className="group mt-[clamp(6px,1vw,14px)] inline-block cursor-pointer rounded-[12px] outline-offset-8"
          >
            <span
              data-talk-words
              className="block font-display text-[clamp(4.2rem,14.5vw,15.5rem)] font-medium leading-[1.02] tracking-[-0.045em] text-[#0F1B2D] transition-colors duration-500 group-hover:text-[#2A5FD9]"
            >
              Let’s talk.
            </span>
          </Link>
        </h2>

        <div
          data-talk-row
          className="mt-[clamp(40px,6vh,72px)] flex flex-col gap-8 border-t border-[#0F1B2D]/10 pt-9 lg:flex-row lg:items-center lg:justify-between"
        >
          <p className="max-w-[31rem] text-[16.5px] leading-[1.65]" style={{ color: SLATE }}>
            Every successful business begins with a strong foundation. Let’s build a digital presence
            that reflects the quality of your business.
          </p>
          <div className="flex flex-wrap items-center gap-x-7 gap-y-3">
            <Link
              href="/contact"
              className="inline-flex h-12 items-center gap-2.5 rounded-full bg-[#0F1B2D] px-7 text-[15px] font-medium text-white transition-colors duration-300 hover:bg-[#2A5FD9]"
            >
              Book a discovery call
              <ArrowRight aria-hidden className="h-4 w-4" strokeWidth={1.75} />
            </Link>
            <Link
              href="/about"
              className="inline-flex items-center gap-2 text-[15px] font-medium transition-colors hover:text-[#2A5FD9]"
              style={{ color: INK }}
            >
              Meet the team
              <ArrowRight aria-hidden className="h-4 w-4" strokeWidth={1.75} />
            </Link>
          </div>
        </div>
      </div>

      {/* The label that follows the pointer over "Let's talk." */}
      <div
        data-talk-pill
        aria-hidden
        className="pointer-events-none invisible absolute left-0 top-0 z-20 flex items-center gap-2 whitespace-nowrap rounded-full bg-[#CEDB58] py-3 pl-5 pr-4 text-[15px] font-medium text-[#0A1528] shadow-[0_18px_40px_-16px_rgba(15,27,45,0.45)]"
      >
        Book a discovery call
        <ArrowUpRight className="h-4 w-4" strokeWidth={2} />
      </div>
    </section>
  );
}
