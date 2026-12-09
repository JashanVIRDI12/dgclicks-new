"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowUpRight, Lock } from "lucide-react";
import { useGSAP } from "@gsap/react";
import { gsap, ScrollSmoother, ScrollTrigger } from "@/lib/gsap";
import { paylessTowingLanding } from "./case-studies/studies/payless-towing";

/* ————————————————————————————————————————————————————————————————
   WORK — "the stack of worlds".

   Five businesses, five solutions, each shown as the thing we built:
   the business's live home page, desktop and phone, on a sheet dressed
   in its own brand world — Active Coach's black and chrome, Harrier's
   dusk purple, Payless Towing's navy and safety orange, Bridge for
   Freight's graphite and crimson, Dee Gee Graphics' black and gold. The
   stage pins and each business slides up over the last, which sinks
   back into the stack, so the headline is proved in pictures before a
   word of it is read. Screens: public/gallery/home, captured from the
   live sites.

   The section is a light sheet laid between two navy ones, rounded at
   both ends, so neither seam is a fade.

   Copy is the approved case-study wording, lightly trimmed. Figures
   appear only where a study supplies them: Active Coach's results, and
   Dee Gee Graphics' own scale — captioned as our parent company, never
   as a client result. Narrow screens, short screens and reduced
   motion get the same sheets as a vertical run.
   ———————————————————————————————————————————————————————————————— */

type Shot = { src: string; w: number; h: number; alt: string };
type Work = {
  slug: string;
  client: string;
  sector?: string;
  line: string;
  detail: string;
  url: string;
  results?: { value: string; label: string }[];
  built?: string[];
  /** Where the sheet leads: its case study, or the live site. */
  link: { href: string; label: string; external?: boolean };
  desktop: Shot;
  phone: Shot;
  /** The sheet: the client's own brand world. */
  world: string;
  accent: string;
  muted: string;
};

const shot = (name: string, alt: string): { desktop: Shot; phone: Shot } => ({
  desktop: { src: `/gallery/home/${name}-desktop.webp`, w: 1800, h: 937, alt },
  phone: { src: `/gallery/home/${name}-phone.webp`, w: 540, h: 969, alt: `The same home page on mobile` },
});

const WORKS: Work[] = [
  {
    slug: "active-coach",
    client: "Active Coach",
    sector: "Charter transportation",
    line: "A connected digital growth engine.",
    detail: "Website, SEO, paid media, social and lead generation built as one growth system.",
    url: "activecoach.ca",
    results: [
      { value: "386+", label: "qualified leads from Google Ads campaigns" },
      { value: "82%", label: "increase in organic website traffic" },
    ],
    link: { href: "/case-studies/active-coach", label: "Read the case study" },
    ...shot(
      "active-coach",
      "Active Coach home page — Toronto’s Trusted Luxury Coach Service for Premium Travel — over a Prevost coach, with call and online quote buttons",
    ),
    world: "radial-gradient(120% 95% at 76% 38%, #2A2D33 0%, #141518 50%, #0A0B0D 100%)",
    accent: "#CDD2DA",
    muted: "rgba(233,236,241,0.74)",
  },
  {
    slug: "harrier-transport",
    client: "Harrier Transport",
    sector: "Transportation & logistics",
    line: "One connected brand ecosystem.",
    detail: "A website, corporate booklet and three social channels for a Canadian freight operator.",
    url: "harriertransport.ca",
    built: ["Website", "Corporate booklet", "Social media"],
    link: { href: "/case-studies/harrier-transport", label: "Read the case study" },
    ...shot(
      "harrier-transport",
      "Harrier Transport home page — Crafting the Future of Canadian Transport — under a giant HARRIER wordmark and a line of trucks at dusk",
    ),
    world: "radial-gradient(120% 95% at 76% 34%, #62429A 0%, #3A2560 48%, #211434 100%)",
    accent: "#D6C4F5",
    muted: "rgba(242,236,252,0.78)",
  },
  {
    slug: "payless-towing",
    client: paylessTowingLanding.name,
    line: paylessTowingLanding.headline,
    detail: paylessTowingLanding.excerpt,
    url: "paylestowing.ca",
    built: [paylessTowingLanding.services],
    link: { href: "/case-studies/payless-towing", label: "Read the case study" },
    ...shot(
      "payless-towing",
      "Payless Towing home page — Built for the heavy jobs. Ready for every road. — with a call-for-assistance button and the 24/7 dispatch number",
    ),
    world: "radial-gradient(120% 95% at 76% 34%, #22407F 0%, #142656 50%, #0A1433 100%)",
    accent: "#FF8A4C",
    muted: "rgba(232,238,250,0.76)",
  },
  {
    slug: "bridge-for-freight",
    client: "Bridge for Freight",
    sector: "Freight & supply chain",
    line: "One end-to-end supply-chain story.",
    detail: "Enterprise logistics — road, air, sea, warehousing and last-mile — presented as one story.",
    url: "bridgeforfreight.ca",
    built: ["Website", "Content structuring", "Corporate booklet"],
    link: { href: "/case-studies/bridge-for-freight", label: "Read the case study" },
    ...shot(
      "bridge-for-freight",
      "Bridge for Freight home page — Freight Coordinated. Delivered with Precision. — over a branded trailer",
    ),
    world: "radial-gradient(120% 95% at 76% 38%, #3B3637 0%, #1F1E20 52%, #111112 100%)",
    accent: "#FF7C85",
    muted: "rgba(236,234,235,0.74)",
  },
  {
    slug: "dee-gee-graphics",
    client: "Dee Gee Graphics",
    sector: "Our parent company",
    line: "From printing to digital solutions.",
    detail:
      "One business, two specialized units — physical branding and commercial print alongside websites, search and paid growth.",
    url: "deegeegraphics.com",
    results: [
      { value: "999+", label: "projects delivered" },
      { value: "100+", label: "customers served" },
    ],
    link: { href: "/case-studies/dee-gee-graphics", label: "Read the story" },
    ...shot(
      "dee-gee-graphics",
      "Dee Gee Graphics home page — Make Every Surface Work For You — beside a wrapped delivery van",
    ),
    world: "radial-gradient(120% 95% at 76% 38%, #2E2720 0%, #17130F 52%, #0B0A08 100%)",
    accent: "#DDBB84",
    muted: "rgba(242,234,222,0.76)",
  },
];

/* The stack's clock: q runs 0 → 4, one step per business, plus a short
   rest on the last one before the pin lets go. */
const STEPS = WORKS.length - 1;
const SPAN = STEPS + 0.35;
const STEP_VH = 0.95;
const HOLD = 0.14;

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const pad = (n: number) => String(n).padStart(2, "0");

/** Ease between businesses and hold each one for a beat. */
function settle(q: number) {
  const k = Math.floor(q);
  const f = q - k;
  if (f <= HOLD) return k;
  if (f >= 1 - HOLD) return k + 1;
  const t = (f - HOLD) / (1 - 2 * HOLD);
  return k + 0.5 - Math.cos(Math.PI * t) / 2;
}

/* ——————————————————————————————————————————————————————— devices ———— */

function Browser({ work }: { work: Work }) {
  return (
    <div className="overflow-hidden rounded-[12px] bg-[#141518] shadow-[0_50px_90px_-40px_rgba(0,0,0,0.75),0_0_0_1px_rgba(255,255,255,0.07)]">
      <div className="flex h-[clamp(26px,2.3vw,34px)] items-center gap-3 px-3.5">
        <span aria-hidden className="flex gap-1.5">
          {[0, 1, 2].map((d) => (
            <span key={d} className="h-2 w-2 rounded-full bg-white/15" />
          ))}
        </span>
        <span className="mx-auto flex min-w-0 items-center gap-1.5 rounded-md bg-white/[0.07] px-3 py-1 text-[11px] text-white/60">
          <Lock aria-hidden className="h-2.5 w-2.5 shrink-0" strokeWidth={2.2} />
          <span className="truncate">{work.url}</span>
        </span>
        <span aria-hidden className="w-[42px]" />
      </div>
      <div className="relative" style={{ aspectRatio: `${work.desktop.w} / ${work.desktop.h}` }}>
        <Image
          src={work.desktop.src}
          alt={work.desktop.alt}
          fill
          sizes="(min-width: 1024px) 56vw, 92vw"
          className="object-cover object-top"
        />
      </div>
    </div>
  );
}

function Phone({ work }: { work: Work }) {
  return (
    <div className="rounded-[clamp(24px,2.3vw,34px)] bg-[#0B0B0D] p-[clamp(5px,0.45vw,7px)] shadow-[0_40px_70px_-24px_rgba(0,0,0,0.8),0_0_0_1px_rgba(255,255,255,0.08)]">
      <div
        className="relative overflow-hidden rounded-[clamp(19px,1.85vw,27px)]"
        style={{ aspectRatio: `${work.phone.w} / ${work.phone.h}` }}
      >
        <Image
          src={work.phone.src}
          alt={work.phone.alt}
          fill
          sizes="(min-width: 1024px) 14vw, 38vw"
          className="object-cover object-top"
        />
      </div>
    </div>
  );
}

/* ————————————————————————————————————————————————————————— a sheet ———— */

function SheetContent({
  work,
  index,
  onFocusSheet,
}: {
  work: Work;
  index: number;
  onFocusSheet?: () => void;
}) {
  const usesBriefCopy = work.slug === "payless-towing";

  return (
    <div
      className="relative z-10 grid h-full gap-8 p-[clamp(22px,3.2vw,52px)] lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.38fr)] lg:gap-[3vw]"
      onFocus={onFocusSheet}
    >
      <div className="flex min-w-0 flex-col">
        <div data-rise className="flex items-baseline justify-between gap-4">
          {work.sector && <p className="text-[14px] font-medium tracking-[0.01em]" style={{ color: work.accent }}>
            {work.sector}
          </p>}
          <p aria-hidden className="font-mono text-[12px] tracking-[0.12em] text-white/50 lg:hidden">
            {pad(index + 1)} / {pad(WORKS.length)}
          </p>
        </div>
        <h3
          data-rise
          id={`work-${work.slug}`}
          className={`mt-2 font-display font-medium leading-[0.98] tracking-[-0.035em] ${usesBriefCopy ? "text-[clamp(1.9rem,3.15vw,3.5rem)]" : "text-[clamp(2.3rem,4.1vw,4.4rem)]"}`}
          style={{ color: "#FFFFFF" }}
        >
          {work.client}
        </h3>

        <div className={`mt-8 lg:mt-auto ${usesBriefCopy ? "lg:pt-5" : "lg:pt-10"}`}>
          <p
            data-rise
            className="max-w-[18ch] font-display text-[clamp(1.35rem,1.9vw,1.95rem)] font-medium leading-[1.12] tracking-[-0.02em] text-white"
          >
            {work.line}
          </p>
          <p data-rise className={`mt-4 text-[15px] leading-[1.6] ${usesBriefCopy ? "max-w-[42ch]" : "max-w-[36ch]"}`} style={{ color: work.muted }}>
            {work.detail}
          </p>

          {work.results ? (
            <dl data-rise className="mt-7 grid max-w-[30rem] grid-cols-2 gap-x-6 border-t border-white/15 pt-5">
              {work.results.map((r) => (
                <div key={r.value}>
                  <dt className="sr-only">{r.label}</dt>
                  <dd className="font-display text-[clamp(2.2rem,3.3vw,3.4rem)] font-medium leading-none tracking-[-0.03em] text-white tabular-nums">
                    {r.value}
                  </dd>
                  <dd aria-hidden className="mt-2 max-w-[17ch] text-[13px] leading-snug" style={{ color: work.muted }}>
                    {r.label}
                  </dd>
                </div>
              ))}
            </dl>
          ) : (
            <div data-rise className="mt-7 max-w-[30rem] border-t border-white/15 pt-5">
              {!usesBriefCopy && (
                <p className="text-[13px]" style={{ color: work.muted }}>
                  What we built
                </p>
              )}
              <p className={`text-[16px] font-medium text-white ${usesBriefCopy ? "" : "mt-1.5"}`}>{work.built?.join(" · ")}</p>
            </div>
          )}

          <Link
            data-rise
            href={work.link.href}
            {...(work.link.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            className="group/cta mt-7 inline-flex items-center gap-3 text-[14px] font-medium text-white"
          >
            <span className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-left-bottom bg-no-repeat pb-0.5 transition-[background-size] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/cta:bg-[length:100%_1px]">
              {work.link.label}
              <span className="sr-only">
                : {work.client}
                {work.link.external ? " (opens in a new tab)" : ""}
              </span>
            </span>
            <span className="grid h-9 w-9 place-items-center rounded-full border border-white/25 transition-colors duration-300 group-hover/cta:border-transparent group-hover/cta:bg-white group-hover/cta:text-[#0F1B2D]">
              <ArrowUpRight aria-hidden className="h-4 w-4" strokeWidth={1.75} />
            </span>
          </Link>
        </div>
      </div>

      {/* The work itself: desktop and phone, in a little depth. The phone
          stands at the lower right, over the hero photography, so the
          home page's own headline stays readable. */}
      <div className="relative min-h-[15rem] [perspective:1800px] sm:min-h-[22rem] lg:min-h-0">
        <div
          data-devices
          className="relative lg:absolute lg:inset-0 lg:[transform-style:preserve-3d]"
          style={{ transformOrigin: "0% 50%" }}
        >
          <div className="w-[104%] lg:absolute lg:left-[4%] lg:top-[8%] lg:w-[108%]">
            <Browser work={work} />
          </div>
          <div
            data-phone
            className="absolute bottom-[-6%] right-[4%] w-[30%] max-w-[190px] lg:bottom-[1%] lg:right-[3%] lg:w-[22%] lg:max-w-[200px]"
          >
            <Phone work={work} />
          </div>
        </div>
      </div>

      <p
        aria-hidden
        className="absolute right-[clamp(22px,3.2vw,52px)] top-[clamp(22px,3.2vw,52px)] hidden font-mono text-[12px] tracking-[0.12em] text-white/50 lg:block"
      >
        {pad(index + 1)} / {pad(WORKS.length)}
      </p>
    </div>
  );
}

/* ———————————————————————————————————————————————————————— section ———— */

export default function FeatureShowcase() {
  const ref = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const jump = useRef<(i: number) => void>(() => {});
  // Server render and first paint are the vertical run; wide, tall,
  // motion-friendly screens swap to the pinned stack once mounted.
  const [stack, setStack] = useState(false);

  useEffect(() => {
    const room = window.matchMedia("(min-width: 1024px) and (min-height: 640px)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setStack(room.matches && !reduced.matches);
    update();
    room.addEventListener("change", update);
    reduced.addEventListener("change", update);
    return () => {
      room.removeEventListener("change", update);
      reduced.removeEventListener("change", update);
    };
  }, []);

  useGSAP(
    () => {
      const root = ref.current;
      if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const intro = root.querySelectorAll<HTMLElement>("[data-work-intro] > *");
      gsap.from(intro, {
        y: 26,
        opacity: 0,
        duration: 0.9,
        stagger: 0.1,
        ease: "expo.out",
        scrollTrigger: { trigger: root, start: "top 78%", once: true },
      });

      if (!stack) {
        // The vertical run: each sheet rises into place as it arrives.
        root.querySelectorAll<HTMLElement>("[data-run-sheet]").forEach((sheet) => {
          const q = gsap.utils.selector(sheet);
          gsap
            .timeline({
              defaults: { ease: "expo.out" },
              scrollTrigger: { trigger: sheet, start: "top 85%", once: true },
            })
            .from(sheet, { y: 60, duration: 1.1 })
            .from(q("[data-devices]"), { y: 50, duration: 1.3 }, 0.08)
            .from(q("[data-rise]"), { y: 20, opacity: 0, duration: 0.8, stagger: 0.05 }, 0.15);
        });
        return;
      }

      const stage = stageRef.current;
      if (!stage) return;
      const sheets = Array.from(stage.querySelectorAll<HTMLElement>("[data-sheet]")).map((el) => ({
        el,
        dim: el.querySelector<HTMLElement>("[data-dim]")!,
        devices: el.querySelector<HTMLElement>("[data-devices]")!,
        phone: el.querySelector<HTMLElement>("[data-phone]")!,
        rises: Array.from(el.querySelectorAll<HTMLElement>("[data-rise]")),
      }));

      let stageH = stage.offsetHeight;
      let progress = 0;
      let enter = 1; // the first sheet's work settling in as the stage arrives
      const render = () => {
        const r = settle(Math.min(progress * SPAN, STEPS));
        sheets.forEach((s, i) => {
          // In: 0 below the stage → 1 in place. Depth: how many sheets lie on top.
          const e = i === 0 ? enter : clamp01(r - (i - 1));
          const depth = Math.max(0, r - i);
          const sunk = Math.min(depth, 2.4);
          // The first sheet arrives with the page; the rest slide up over it.
          const y = (i === 0 ? 0 : (1 - e) * stageH * 1.04) - sunk * 18;
          s.el.style.transform = `translate3d(0,${y.toFixed(1)}px,0) scale(${(1 - sunk * 0.045).toFixed(4)})`;
          s.dim.style.opacity = Math.min(0.78, sunk * 0.42).toFixed(3);

          // The work arrives a beat behind its sheet and settles its tilt.
          const lag = 1 - e;
          s.devices.style.transform = `translate3d(0,${(lag * 150).toFixed(1)}px,0) rotateY(${(-7 - lag * 11).toFixed(2)}deg) rotateX(${(3 + lag * 5).toFixed(2)}deg)`;
          s.phone.style.transform = `translate3d(0,${(lag * 90).toFixed(1)}px,${(40 + lag * 60).toFixed(1)}px)`;
          s.rises.forEach((el, k) => {
            const t = clamp01(e * 1.35 - k * 0.07);
            el.style.transform = `translate3d(0,${((1 - t) * 34).toFixed(1)}px,0)`;
            el.style.opacity = t.toFixed(3);
          });
        });
      };

      const st = ScrollTrigger.create({
        trigger: stage,
        start: "top top",
        end: () => "+=" + window.innerHeight * STEP_VH * SPAN,
        pin: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          progress = self.progress;
          render();
        },
        onRefresh: (self) => {
          stageH = stage.offsetHeight;
          progress = self.progress;
          render();
        },
      });
      const arrival = ScrollTrigger.create({
        trigger: stage,
        start: "top bottom",
        end: "top 30%",
        onUpdate: (self) => {
          enter = self.progress;
          render();
        },
      });
      progress = st.progress;
      enter = arrival.progress;
      render();

      // Fetch and decode the screenshots ahead of the stack: sheets that
      // wait below the stage are clipped, so lazy loading would hold them
      // back until they slide into view.
      ScrollTrigger.create({
        trigger: stage,
        start: "top bottom+=1600",
        once: true,
        onEnter: () =>
          stage.querySelectorAll("img").forEach((img) => {
            img.loading = "eager";
            img.decode?.().catch(() => {});
          }),
      });

      // Keyboard focus landing on a sheet that isn't showing brings it up.
      jump.current = (i: number) => {
        const y = st.start + (Math.min(i, STEPS) / SPAN) * (st.end - st.start);
        const smoother = ScrollSmoother.get();
        if (smoother) smoother.scrollTo(y, true);
        else window.scrollTo({ top: y, behavior: "smooth" });
      };
    },
    { scope: ref, dependencies: [stack], revertOnUpdate: true },
  );

  return (
    <section
      ref={ref}
      id="showcase"
      aria-labelledby="showcase-heading"
      className="relative z-[1] -my-[clamp(28px,3.4vw,52px)] flow-root rounded-[clamp(28px,3.4vw,52px)] bg-[#F4F6FA]"
    >
      <div
        data-work-intro
        className="mx-auto grid max-w-[1400px] gap-8 px-5 pb-[clamp(28px,5vh,56px)] pt-[clamp(96px,15vh,176px)] sm:px-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:items-end lg:px-[4vw]"
      >
        <h2
          id="showcase-heading"
          className="font-display text-[clamp(2.2rem,3.9vw,4rem)] font-medium leading-[1] tracking-[-0.035em]"
          style={{ color: "#0F1B2D" }}
        >
          Different challenges.
          <br />
          Different solutions.
          <br />
          Results built around each business.
        </h2>
        <div className="lg:justify-self-end lg:pb-2">
          <p className="max-w-[27rem] text-[16px] leading-[1.65] text-[#51617A]">
            See how we combine strategy, creative, technology, and marketing to solve real business
            challenges and create measurable progress for our clients.
          </p>
          <Link
            href="/case-studies"
            className="group/all mt-5 inline-flex items-center gap-2 text-[14px] font-medium text-[#0F1B2D] transition-colors hover:text-[#2A5FD9]"
          >
            All case studies
            <ArrowUpRight
              aria-hidden
              className="h-4 w-4 transition-transform duration-300 group-hover/all:-translate-y-0.5 group-hover/all:translate-x-0.5"
              strokeWidth={1.75}
            />
          </Link>
        </div>
      </div>

      {/* Keep the pinned element mounted across breakpoints. ScrollTrigger
          reparents it into a spacer, so replacing it with the mobile list
          would make React remove it from the wrong parent before cleanup. */}
      <div
        ref={stageRef}
        className={stack ? "relative mb-[clamp(44px,7vh,88px)] h-svh overflow-clip" : undefined}
      >
        {stack ? (
          WORKS.map((work, i) => (
            <article
              key={work.slug}
              data-sheet
              aria-labelledby={`work-${work.slug}`}
              className="absolute inset-x-[2.2vw] bottom-[2.2vw] top-[clamp(88px,11.5vh,108px)] origin-top overflow-hidden rounded-[28px] will-change-transform"
              style={{ background: work.world, zIndex: i + 1 } as CSSProperties}
            >
              <SheetContent work={work} index={i} onFocusSheet={() => jump.current(i)} />
              <span data-dim aria-hidden className="pointer-events-none absolute inset-0 z-20 bg-black opacity-0" />
            </article>
          ))
        ) : (
          <ol className="mx-auto max-w-[1400px] space-y-4 px-3 pb-[clamp(64px,10vh,112px)] sm:space-y-6 sm:px-6">
            {WORKS.map((work, i) => (
              <li key={work.slug}>
                <article
                  data-run-sheet
                  aria-labelledby={`work-${work.slug}`}
                  className="relative overflow-hidden rounded-[24px] sm:rounded-[28px] lg:h-[clamp(600px,86vh,800px)]"
                  style={{ background: work.world }}
                >
                  <SheetContent work={work} index={i} />
                </article>
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}
