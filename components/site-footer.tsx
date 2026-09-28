"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { ArrowUp, ArrowUpRight } from "lucide-react";
import { useGSAP } from "@gsap/react";
import BrandLogo from "@/components/brand-logo";
import { gsap, ScrollSmoother, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";

/* ————————————————————————————————————————————————————————————————
   FOOTER — "the last frame", part two.

   A navy sheet that rises over whatever comes before it, rounded at
   the top like every seam on the site. Its contents move a little
   slower than the page, so the sheet seems to uncover them, like a
   curtain going up. The address to write to is set large; the rest —
   phone, studio, pages, profiles — sits quietly beside it. At the very
   bottom the DIGICLICKS wordmark from the hero comes back to close the
   page, rising letter by letter as the last of the scroll arrives.

   The wordmark is lit, not painted: the letters are white inside an
   isolated group, and a light layer over them — a slow-drifting navy →
   cobalt → azure gradient, a sheen that sweeps across every few
   seconds, a lime spotlight that follows the pointer — is blended on
   with "darken", so it shows only through the letters. Every light
   moves by transform, so the shimmer never repaints; the loops sleep
   while the wordmark is offscreen. Letters near the pointer lift.

   Used on every route. Reduced motion shows everything at rest.
   ———————————————————————————————————————————————————————————————— */

const PAGES = [
  { label: "Services", href: "/services" },
  { label: "Case Studies", href: "/case-studies" },
  { label: "AI Solutions", href: "/ai" },
  { label: "About", href: "/about" },
  { label: "Blog", href: "/blog" },
  { label: "Contact", href: "/contact" },
];

const EMAIL = "info@digiclicks.ca";
const PHONE = "(647) 549-7017";
const WORD = "DIGICLICKS";
const FOG = "#A7BCD2";

function FooterLink({ href, children, external }: { href: string; children: React.ReactNode; external?: boolean }) {
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="group/fl inline-flex items-center gap-1.5 text-[15px] text-white/85 transition-colors hover:text-white"
    >
      <span className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-left-bottom bg-no-repeat pb-0.5 transition-[background-size] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/fl:bg-[length:100%_1px]">
        {children}
      </span>
    </a>
  );
}

export default function SiteFooter() {
  const ref = useRef<HTMLElement>(null);
  const wordRef = useRef<HTMLDivElement>(null);

  // The wordmark is sized to span the footer exactly, whatever face the
  // route's display font resolves to.
  useEffect(() => {
    const box = wordRef.current;
    const word = box?.querySelector<HTMLElement>("[data-word]");
    if (!box || !word) return;
    const fit = () => {
      const cs = getComputedStyle(box);
      const room = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      word.style.fontSize = "100px";
      const natural = word.getBoundingClientRect().width || 1;
      word.style.fontSize = `${(room / natural) * 100}px`;
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(box);
    document.fonts?.ready.then(fit);
    return () => ro.disconnect();
  }, []);

  useGSAP(
    () => {
      const root = ref.current;
      if (!root || prefersReducedMotion()) return;
      // The contents trail the sheet, so it seems to uncover them.
      gsap.fromTo(
        "[data-footer-inner]",
        { y: () => -Math.min(window.innerHeight * 0.18, 150) },
        {
          y: 0,
          ease: "none",
          scrollTrigger: {
            trigger: root,
            start: "top bottom",
            end: "bottom bottom",
            scrub: true,
            invalidateOnRefresh: true,
          },
        },
      );
      // The name rises to close the page.
      gsap.fromTo(
        "[data-letter]",
        { yPercent: 105 },
        {
          yPercent: 0,
          ease: "none",
          stagger: 0.08,
          scrollTrigger: { trigger: "[data-wordmark]", start: "top bottom", end: "bottom bottom", scrub: true },
        },
      );

      /* ——— The light on the wordmark ——— */
      const group = root.querySelector<HTMLElement>("[data-wm]")!;
      const sheen = root.querySelector<HTMLElement>("[data-wm-sheen]")!;
      const spot = root.querySelector<HTMLElement>("[data-wm-spot]")!;
      const lifts = Array.from(root.querySelectorAll<HTMLElement>("[data-lift]"));

      // The gradient drifts, one tile per loop, so it never jumps.
      const drift = gsap.to("[data-wm-base]", {
        xPercent: -100 / 3,
        duration: 34,
        ease: "none",
        repeat: -1,
        paused: true,
      });
      // A sheen crosses the letters every few seconds.
      const sweep = gsap
        .timeline({ repeat: -1, repeatDelay: 3.8, paused: true, delay: 0.6 })
        .fromTo(
          sheen,
          { x: () => -sheen.offsetWidth * 1.4 },
          { x: () => group.offsetWidth + sheen.offsetWidth * 0.4, duration: 2.4, ease: "power2.inOut" },
        );
      const offs: Array<() => void> = [];
      ScrollTrigger.create({
        trigger: group,
        start: "top bottom",
        end: "bottom top",
        onToggle: (self) => {
          if (self.isActive) {
            drift.play();
            sweep.play();
          } else {
            drift.pause();
            sweep.pause();
          }
        },
      });
      offs.push(() => {
        drift.kill();
        sweep.kill();
      });

      // The pointer: a spotlight follows it, and the letters near it lift.
      if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        gsap.set(spot, { autoAlpha: 0, scale: 0.6 });
        const sx = gsap.quickTo(spot, "x", { duration: 0.6, ease: "power3.out" });
        const sy = gsap.quickTo(spot, "y", { duration: 0.6, ease: "power3.out" });
        const lift = lifts.map((el) => gsap.quickTo(el, "yPercent", { duration: 0.7, ease: "power3.out" }));
        let centres: number[] = [];
        let reach = 1;
        const measure = () => {
          const g = group.getBoundingClientRect();
          centres = lifts.map((el) => {
            const r = el.getBoundingClientRect();
            return r.left - g.left + r.width / 2;
          });
          reach = (g.width / lifts.length) * 1.7;
        };
        const move = (e: PointerEvent) => {
          const g = group.getBoundingClientRect();
          const x = e.clientX - g.left;
          const y = e.clientY - g.top;
          sx(x - spot.offsetWidth / 2);
          sy(y - spot.offsetHeight / 2);
          centres.forEach((c, i) => {
            const t = Math.max(0, 1 - Math.abs(c - x) / reach);
            lift[i](-t * t * (3 - 2 * t) * 7);
          });
        };
        const enter = (e: PointerEvent) => {
          measure();
          const g = group.getBoundingClientRect();
          gsap.set(spot, {
            x: e.clientX - g.left - spot.offsetWidth / 2,
            y: e.clientY - g.top - spot.offsetHeight / 2,
          });
          gsap.to(spot, { autoAlpha: 1, scale: 1, duration: 0.7, ease: "expo.out", overwrite: "auto" });
        };
        const leave = () => {
          gsap.to(spot, { autoAlpha: 0, scale: 0.6, duration: 0.6, ease: "power2.out", overwrite: "auto" });
          lift.forEach((fn) => fn(0));
        };
        group.addEventListener("pointerenter", enter);
        group.addEventListener("pointermove", move, { passive: true });
        group.addEventListener("pointerleave", leave);
        offs.push(() => {
          group.removeEventListener("pointerenter", enter);
          group.removeEventListener("pointermove", move);
          group.removeEventListener("pointerleave", leave);
        });
      }

      return () => offs.forEach((off) => off());
    },
    { scope: ref },
  );

  const toTop = () => {
    const smoother = ScrollSmoother.get();
    if (smoother && !prefersReducedMotion()) smoother.scrollTo(0, true);
    else window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  };

  return (
    <footer
      ref={ref}
      className="relative z-[2] -mt-[clamp(28px,3.4vw,52px)] overflow-hidden rounded-t-[clamp(28px,3.4vw,52px)] bg-[#070D16] text-white"
    >
      <div data-footer-inner className="[will-change:transform]">
        <div className="mx-auto max-w-[1400px] px-5 pt-[clamp(120px,18vh,190px)] sm:px-8 lg:px-[4vw]">
          <div className="grid gap-14 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:gap-[6vw]">
            {/* Write to us */}
            <div>
              <a
                href={`mailto:${EMAIL}`}
                className="group/mail inline-flex items-center gap-[0.35em] font-display text-[clamp(2rem,4.6vw,4.6rem)] font-medium leading-[1] tracking-[-0.035em] text-white"
              >
                <span className="bg-[linear-gradient(#CEDB58,#CEDB58)] bg-[length:0%_3px] bg-left-bottom bg-no-repeat pb-[0.08em] transition-[background-size] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/mail:bg-[length:100%_3px]">
                  {EMAIL}
                </span>
                <ArrowUpRight
                  aria-hidden
                  className="h-[0.7em] w-[0.7em] shrink-0 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/mail:-translate-y-1 group-hover/mail:translate-x-1"
                  strokeWidth={1.5}
                />
              </a>
              <div className="mt-10 grid gap-8 sm:grid-cols-2 sm:gap-10">
                <div>
                  <p className="text-[13.5px]" style={{ color: FOG }}>
                    Call the studio
                  </p>
                  <a
                    href="tel:+16475497017"
                    className="mt-2 block font-display text-[clamp(1.25rem,1.7vw,1.6rem)] font-medium tracking-[-0.015em] text-white transition-colors hover:text-[#CEDB58]"
                  >
                    {PHONE}
                  </a>
                </div>
                <div>
                  <p className="text-[13.5px]" style={{ color: FOG }}>
                    Visit
                  </p>
                  <address className="mt-2 text-[15px] not-italic leading-[1.6] text-white/85">
                    12545 Coleraine Drive, Unit 9
                    <br />
                    Caledon, ON L7E 3B5
                  </address>
                </div>
              </div>
            </div>

            {/* Pages and profiles */}
            <div className="grid grid-cols-2 gap-10 lg:pt-3">
              <nav aria-label="Footer">
                <p className="text-[13.5px]" style={{ color: FOG }}>
                  Explore
                </p>
                <ul className="mt-4 space-y-3">
                  {PAGES.map((page) => (
                    <li key={page.href}>
                      <Link
                        href={page.href}
                        className="group/fl inline-flex text-[15px] text-white/85 transition-colors hover:text-white"
                      >
                        <span className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-left-bottom bg-no-repeat pb-0.5 transition-[background-size] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/fl:bg-[length:100%_1px]">
                          {page.label}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
              <div>
                <p className="text-[13.5px]" style={{ color: FOG }}>
                  Follow
                </p>
                <ul className="mt-4 space-y-3">
                  <li>
                    <FooterLink href="https://www.linkedin.com/" external>
                      LinkedIn
                    </FooterLink>
                  </li>
                  <li>
                    <FooterLink href={`mailto:${EMAIL}`}>Email</FooterLink>
                  </li>
                </ul>
                <Link
                  href="/contact"
                  className="mt-9 inline-flex h-11 items-center gap-2 rounded-full bg-[#CEDB58] px-5 text-[14px] font-medium text-[#0A1528] transition-colors duration-300 hover:bg-white"
                >
                  Book a call
                  <ArrowUpRight aria-hidden className="h-4 w-4" strokeWidth={1.75} />
                </Link>
              </div>
            </div>
          </div>

          {/* The small print */}
          <div className="mt-[clamp(64px,10vh,110px)] flex flex-wrap items-center justify-between gap-x-8 gap-y-4 border-t border-white/[0.1] pt-7 text-[13.5px]" style={{ color: FOG }}>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
              <BrandLogo className="h-9 w-auto brightness-0 invert" />
              <p>© {new Date().getFullYear()} Digi Clicks. All rights reserved.</p>
              <p>Privacy · Terms</p>
            </div>
            <button
              type="button"
              onClick={toTop}
              className="group/top inline-flex items-center gap-2 rounded-full py-1 text-white/85 transition-colors hover:text-white"
            >
              Back to top
              <span className="grid h-9 w-9 place-items-center rounded-full border border-white/20 transition-colors duration-300 group-hover/top:border-transparent group-hover/top:bg-white group-hover/top:text-[#070D16]">
                <ArrowUp aria-hidden className="h-4 w-4" strokeWidth={1.75} />
              </span>
            </button>
          </div>
        </div>

        {/* The name, closing the page */}
        <div
          ref={wordRef}
          data-wordmark
          aria-hidden
          className="mx-auto mt-[clamp(28px,4vh,48px)] max-w-[1400px] px-5 sm:px-8 lg:px-[4vw]"
        >
          {/* An isolated group: white letters on the footer's own navy,
              with the light blended over them. */}
          <div data-wm className="relative isolate overflow-hidden bg-[#070D16]">
            <p
              data-word
              className="flex w-max select-none whitespace-nowrap pb-[0.02em] pt-[0.06em] font-display font-extrabold leading-[0.8] tracking-[-0.045em] text-white"
              style={{ fontSize: "15.5vw" }}
            >
              {WORD.split("").map((ch, i) => (
                <span key={i} data-letter className="inline-block will-change-transform">
                  <span data-lift className="inline-block will-change-transform">
                    {ch}
                  </span>
                </span>
              ))}
            </p>
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 overflow-hidden [mix-blend-mode:darken]"
            >
              {/* Three tiles of the gradient, drifting one tile per loop */}
              <div
                data-wm-base
                className="absolute inset-y-0 left-0 w-[300%] will-change-transform"
                style={{
                  backgroundImage:
                    "linear-gradient(90deg, #1B3363 0%, #2A5FD9 22%, #6FB8F2 42%, #9CD2F7 50%, #6FB8F2 58%, #2A5FD9 78%, #1B3363 100%)",
                  backgroundSize: "33.3334% 100%",
                }}
              />
              {/* Top-to-bottom depth: brighter crowns, deeper feet */}
              <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.14)_0%,rgba(255,255,255,0)_45%,rgba(7,13,22,0.35)_100%)]" />
              <div
                data-wm-sheen
                className="absolute inset-y-[-20%] left-0 w-[26%] -translate-x-[150%] will-change-transform [mix-blend-mode:screen]"
              >
                <div
                  className="h-full w-full skew-x-[-18deg]"
                  style={{
                    backgroundImage:
                      "linear-gradient(90deg, rgba(238,246,210,0) 0%, rgba(238,246,210,0.55) 42%, rgba(255,255,255,0.9) 50%, rgba(238,246,210,0.55) 58%, rgba(238,246,210,0) 100%)",
                  }}
                />
              </div>
              <div
                data-wm-spot
                className="invisible absolute left-0 top-0 h-[min(40vw,560px)] w-[min(40vw,560px)] rounded-full will-change-transform"
                style={{
                  backgroundImage:
                    "radial-gradient(closest-side, rgba(206,219,88,1) 0%, rgba(206,219,88,0.92) 22%, rgba(172,214,132,0.6) 44%, rgba(111,184,242,0.22) 70%, rgba(111,184,242,0) 100%)",
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
