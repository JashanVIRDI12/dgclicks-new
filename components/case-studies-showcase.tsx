"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, type ReactNode } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useGSAP } from "@gsap/react";
import { gsap, ScrollTrigger, SplitText, prefersReducedMotion } from "@/lib/gsap";

/* ————————————————————————————————————————————————————————————————
   CASE STUDIES — "the case files".

   Four client studies, each filed the same way: the client's hero
   photograph as the cover, one real printed or social piece we made
   for them laid over its corner like a proof on the table, and beside
   it the file itself — the goal the business came with, what we
   delivered, and what came of it.

   The motion is all in the details, on native scroll. Each cover
   opens from a thin centre line like shutters parting while the
   photograph inside settles from 1.3× (scrubbed, so it answers the
   wheel in both directions); the proof drifts at its own speed; the
   client's name rises out of a mask and the file's lines follow; the
   figures count up once. A small label follows the pointer over a
   cover.

   Every word and figure is the approved case-study wording (goal from
   the overview, headline from the closing title), so the section never
   claims more than the pages it links to. Only Active Coach supplied
   figures. Reduced motion shows everything at rest.
   ———————————————————————————————————————————————————————————————— */

type Shot = { src: string; w: number; h: number; alt: string };
type CaseFile = {
  slug: string;
  client: string;
  sector: string;
  headline: string;
  goal: string;
  delivered: string[];
  results?: { value: number; suffix: string; label: string }[];
  outcome?: string;
  cover: Shot;
  proof: Shot;
};

const FILES: CaseFile[] = [
  {
    slug: "active-coach",
    client: "Active Coach",
    sector: "Charter transportation",
    headline: "One growth system, not six separate services.",
    goal: "Present the company professionally, support customer decisions, strengthen search visibility and generate qualified enquiries.",
    delivered: ["Website", "SEO", "Paid advertising", "Social media", "Lead generation", "Corporate booklet"],
    results: [
      { value: 82, suffix: "%", label: "more organic website traffic" },
      { value: 64, suffix: "%", label: "more qualified website enquiries" },
      { value: 28, suffix: "%", label: "lower cost per qualified lead" },
    ],
    cover: {
      src: "/activecoach.webp",
      w: 1600,
      h: 1195,
      alt: "An Active Coach motor coach on a mountain highway",
    },
    proof: {
      src: "/gallery/active-coach/social-post-single-coach.webp",
      w: 1080,
      h: 1350,
      alt: "Active Coach social post: Here’s why you need to choose a single coach",
    },
  },
  {
    slug: "harrier-transport",
    client: "Harrier Transport",
    sector: "Transportation & logistics",
    headline: "A connected brand built for the road ahead.",
    goal: "A modern, cohesive brand presence that reflects the professionalism, reach and operational capabilities of the business.",
    delivered: ["Website", "Corporate booklet", "Social media"],
    outcome: "Services presented clearly, and a stronger first impression across every customer touchpoint.",
    cover: {
      src: "/images/case-harrier-1920.webp",
      w: 1920,
      h: 1434,
      alt: "A Harrier Transport tractor trailer on a highway at night, city lights behind",
    },
    proof: {
      src: "/gallery/harrier/booklet-cover.webp",
      w: 1068,
      h: 1462,
      alt: "Harrier Transport corporate booklet cover: Dependable freight solutions across every mile",
    },
  },
  {
    slug: "phantom-logistics",
    client: "Phantom Logistics",
    sector: "Trucking & freight",
    headline: "A brand experience built around accessibility.",
    goal: "A digital identity that presents a versatile freight operation through a clear, professional, customer-focused experience.",
    delivered: ["Website", "Content structuring", "Corporate booklet"],
    outcome: "Shippers, partners and prospective drivers reach the right information and take the next step with confidence.",
    cover: {
      src: "/phantom.webp",
      w: 1920,
      h: 1434,
      alt: "A Phantom Logistics tractor trailer at a freight terminal at dusk",
    },
    proof: {
      src: "/gallery/phantom/booklet-cover.webp",
      w: 1110,
      h: 1464,
      alt: "Phantom Logistics corporate booklet cover",
    },
  },
  {
    slug: "bridge-for-freight",
    client: "Bridge for Freight",
    sector: "Freight & supply chain",
    headline: "A digital platform that reflects operational intelligence.",
    goal: "Translate deep operational expertise into a digital presence enterprise customers can understand and trust.",
    delivered: ["Website", "Content structuring", "Corporate booklet"],
    outcome: "Prospective clients get a clear view of services, processes, technology and sector expertise.",
    cover: {
      src: "/images/case-bridge.webp",
      w: 1280,
      h: 955,
      alt: "A Bridge for Freight truck crossing a bridge at night",
    },
    proof: {
      src: "/gallery/bridge-for-freight/booklet-cover.webp",
      w: 1114,
      h: 1472,
      alt: "Bridge for Freight corporate booklet cover: Where freight finds its way",
    },
  },
];

const INK = "#0F1B2D";
const SLATE = "#51617A";

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-1.5 border-b border-[#0F1B2D]/10 py-4 sm:grid-cols-[9.5rem_minmax(0,1fr)] sm:gap-5">
      <dt className="text-[13.5px]" style={{ color: SLATE }}>
        {label}
      </dt>
      <dd className="text-[15px] leading-[1.6]" style={{ color: INK }}>
        {children}
      </dd>
    </div>
  );
}

function FileCard({ file }: { file: CaseFile }) {
  const href = `/case-studies/${file.slug}`;
  return (
    <article
      data-file
      aria-labelledby={`file-${file.slug}`}
      className="grid items-center gap-y-16 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-x-[5.5vw]"
    >
      {/* The cover, with a proof laid over its corner */}
      <Link
        href={href}
        data-cover
        tabIndex={-1}
        aria-hidden
        className="group relative block"
      >
        <div
          data-frame
          className="relative aspect-[4/3] overflow-hidden rounded-[16px] bg-[#0B1627]"
        >
          <div data-cover-img className="absolute inset-x-0 -inset-y-[8%] will-change-transform">
            <div className="absolute inset-0 transition-transform duration-[1100ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.035]">
              <Image
                src={file.cover.src}
                alt=""
                fill
                sizes="(min-width: 1024px) 52vw, 100vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
        <div
          data-proof
          className="absolute -bottom-[9%] right-[4%] w-[28%] will-change-transform lg:right-[-5%] lg:w-[25%]"
        >
          <div className="overflow-hidden rounded-[6px] shadow-[0_30px_60px_-24px_rgba(15,27,45,0.55),0_8px_18px_-8px_rgba(15,27,45,0.25)]">
            <Image
              src={file.proof.src}
              alt=""
              width={file.proof.w}
              height={file.proof.h}
              sizes="(min-width: 1024px) 14vw, 30vw"
              className="block h-auto w-full"
            />
          </div>
        </div>
      </Link>

      {/* The file */}
      <div data-file-text>
        <h3
          id={`file-${file.slug}`}
          data-split
          className="font-display text-[clamp(2.3rem,3.6vw,3.6rem)] font-medium leading-[1] tracking-[-0.035em] !text-[#0F1B2D]"
        >
          {file.client}
        </h3>
        <p data-rise className="mt-2.5 text-[15px]" style={{ color: SLATE }}>
          {file.sector}
        </p>
        <p
          data-rise
          className="mt-7 max-w-[24ch] font-display text-[clamp(1.3rem,1.75vw,1.7rem)] font-medium leading-[1.2] tracking-[-0.015em]"
          style={{ color: INK }}
        >
          {file.headline}
        </p>

        <dl data-rise className="mt-8 border-t border-[#0F1B2D]/10">
          <Row label="The goal">{file.goal}</Row>
          <Row label="What we delivered">
            {file.delivered.map((item, i) => (
              <span key={item}>
                <span className="whitespace-nowrap">
                  {item}
                  {i < file.delivered.length - 1 && " ·"}
                </span>{" "}
              </span>
            ))}
          </Row>
          {file.outcome && <Row label="The outcome">{file.outcome}</Row>}
        </dl>

        {file.results && (
          <dl data-rise className="mt-6 grid grid-cols-3 gap-4">
            {file.results.map((r) => (
              <div key={r.label}>
                <dt className="sr-only">{r.label}</dt>
                <dd
                  className="font-display text-[clamp(2rem,3vw,2.9rem)] font-medium leading-none tracking-[-0.03em] tabular-nums"
                  style={{ color: INK }}
                >
                  <span data-count={r.value}>{r.value}</span>
                  {r.suffix}
                </dd>
                <dd aria-hidden className="mt-2 max-w-[13ch] text-[13px] leading-snug" style={{ color: SLATE }}>
                  {r.label}
                </dd>
              </div>
            ))}
          </dl>
        )}

        <Link
          data-rise
          href={href}
          className="group/cta mt-9 inline-flex items-center gap-3 text-[15px] font-medium"
          style={{ color: INK }}
        >
          <span className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-left-bottom bg-no-repeat pb-0.5 transition-[background-size] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/cta:bg-[length:100%_1px]">
            Read the case study<span className="sr-only">: {file.client}</span>
          </span>
          <span className="grid h-10 w-10 place-items-center rounded-full border border-[#0F1B2D]/15 transition-colors duration-300 group-hover/cta:border-transparent group-hover/cta:bg-[#0F1B2D] group-hover/cta:text-white">
            <ArrowUpRight aria-hidden className="h-4 w-4" strokeWidth={1.75} />
          </span>
        </Link>
      </div>
    </article>
  );
}

export default function CaseStudiesShowcase() {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const root = ref.current;
      if (!root || prefersReducedMotion()) return;
      const splits: SplitText[] = [];
      const offs: Array<() => void> = [];

      // The heading rises out of its mask; the rest of the intro follows.
      const heading = root.querySelector<HTMLElement>("[data-heading]");
      if (heading) {
        const split = new SplitText(heading, { type: "lines", mask: "lines" });
        splits.push(split);
        gsap
          .timeline({
            defaults: { ease: "expo.out" },
            scrollTrigger: { trigger: heading, start: "top 85%", once: true },
          })
          .from(split.lines, {
            yPercent: 110,
            duration: 1.2,
            stagger: 0.09,
            // Line masks are one line box tall and clip descenders; once
            // the lines have risen, put the heading back whole.
            onComplete: () => split.revert(),
          })
          .from("[data-intro-rise]", { y: 18, opacity: 0, duration: 0.9, stagger: 0.08 }, 0.2);
      }

      gsap.utils.toArray<HTMLElement>("[data-file]").forEach((file) => {
        const q = gsap.utils.selector(file);
        const frame = q("[data-frame]")[0] as HTMLElement;

        // The cover opens from a thin centre line, like shutters parting.
        gsap.fromTo(
          frame,
          { clipPath: "inset(0% 44% 0% 44% round 16px)" },
          {
            clipPath: "inset(0% 0% 0% 0% round 16px)",
            ease: "power2.out",
            scrollTrigger: { trigger: frame, start: "top 92%", end: "top 30%", scrub: true },
          },
        );
        // The photograph settles as it opens, then drifts through the frame.
        gsap.fromTo(
          q("[data-cover-img]"),
          { scale: 1.3, yPercent: 6 },
          {
            scale: 1.02,
            yPercent: -6,
            ease: "none",
            scrollTrigger: { trigger: frame, start: "top bottom", end: "bottom top", scrub: true },
          },
        );
        // The proof moves at its own speed, like a print on the table above it.
        gsap.fromTo(
          q("[data-proof]"),
          { y: 120, rotation: 5 },
          {
            y: -64,
            rotation: 1,
            ease: "none",
            scrollTrigger: { trigger: frame, start: "top bottom", end: "bottom top", scrub: true },
          },
        );

        const name = q("[data-split]")[0] as HTMLElement;
        const split = new SplitText(name, { type: "lines", mask: "lines" });
        splits.push(split);
        const counts = q("[data-count]") as HTMLElement[];
        const tl = gsap.timeline({
          defaults: { ease: "expo.out" },
          scrollTrigger: { trigger: q("[data-file-text]")[0], start: "top 80%", once: true },
          onStart: () => counts.forEach((el) => (el.textContent = "0")),
        });
        tl.from(split.lines, { yPercent: 110, duration: 1.2, onComplete: () => split.revert() }).from(
          q("[data-rise]"),
          { y: 18, opacity: 0, duration: 0.9, stagger: 0.07 },
          0.12,
        );
        // Keyboard focus arriving before the scroll does finishes the reveal.
        const finish = () => tl.progress(1);
        file.addEventListener("focusin", finish);
        offs.push(() => file.removeEventListener("focusin", finish));
        counts.forEach((el) => {
          const to = Number(el.dataset.count);
          const state = { v: 0 };
          tl.to(
            state,
            {
              v: to,
              duration: 1.5,
              ease: "power2.out",
              onUpdate: () => {
                el.textContent = String(Math.round(state.v));
              },
            },
            0.45,
          );
        });
      });

      // Fetch and decode the covers and proofs before they scroll in.
      ScrollTrigger.create({
        trigger: root,
        start: "top bottom+=1600",
        once: true,
        onEnter: () =>
          root.querySelectorAll("img").forEach((img) => {
            img.loading = "eager";
            img.decode?.().catch(() => {});
          }),
      });

      gsap.from("[data-cs-close] > *", {
        y: 20,
        opacity: 0,
        duration: 0.9,
        stagger: 0.1,
        ease: "expo.out",
        scrollTrigger: { trigger: "[data-cs-close]", start: "top 88%", once: true },
      });

      // A small label that follows the pointer over a cover.
      if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        const pill = root.querySelector<HTMLElement>("[data-pill]")!;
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
          const over = (e.target as Element | null)?.closest?.("[data-cover]");
          if (over && !on) {
            on = true;
            gsap.set(pill, { x, y });
            gsap.to(pill, { autoAlpha: 1, scale: 1, duration: 0.45, ease: "expo.out", overwrite: "auto" });
          } else if (!over) hide();
          px(x);
          py(y);
        };
        root.addEventListener("pointermove", move, { passive: true });
        root.addEventListener("pointerleave", hide);
        offs.push(() => {
          root.removeEventListener("pointermove", move);
          root.removeEventListener("pointerleave", hide);
        });
      }

      return () => {
        splits.forEach((s) => s.revert());
        offs.forEach((off) => off());
      };
    },
    { scope: ref },
  );

  return (
    <section
      ref={ref}
      id="results"
      aria-labelledby="cs-heading"
      className="relative z-[1] -my-[clamp(28px,3.4vw,52px)] flow-root rounded-[clamp(28px,3.4vw,52px)] bg-[#F4F6FA] pb-[clamp(130px,19vh,210px)] pt-[clamp(110px,16vh,180px)]"
    >
      <div className="mx-auto grid max-w-[1400px] gap-8 px-5 sm:px-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:items-end lg:px-[4vw]">
        <h2
          id="cs-heading"
          data-heading
          className="font-display text-[clamp(2.3rem,4.4vw,4.6rem)] font-medium leading-[1] tracking-[-0.035em] !text-[#0F1B2D]"
        >
          Work built around
          <br />
          real business goals.
        </h2>
        <div className="lg:justify-self-end lg:pb-2">
          <p data-intro-rise className="max-w-[27rem] text-[16px] leading-[1.65]" style={{ color: SLATE }}>
            Different businesses need different solutions. Explore how we combine strategy, creative,
            technology, and marketing to turn specific objectives into measurable progress.
          </p>
          <Link
            data-intro-rise
            href="/case-studies"
            className="group/all mt-5 inline-flex items-center gap-2 text-[14px] font-medium transition-colors hover:text-[#2A5FD9]"
            style={{ color: INK }}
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

      <ol className="mx-auto mt-[clamp(72px,12vh,128px)] max-w-[1400px] space-y-[clamp(120px,22vh,220px)] px-5 sm:px-8 lg:px-[4vw]">
        {FILES.map((file) => (
          <li key={file.slug}>
            <FileCard file={file} />
          </li>
        ))}
      </ol>

      <div className="mx-auto mt-[clamp(120px,20vh,200px)] max-w-[1400px] px-5 sm:px-8 lg:px-[4vw]">
        <div
          data-cs-close
          className="flex flex-col gap-8 border-t border-[#0F1B2D]/10 pt-10 lg:flex-row lg:items-center lg:justify-between"
        >
          <p
            className="max-w-[26ch] font-display text-[clamp(1.5rem,2.2vw,2.1rem)] font-medium leading-[1.2] tracking-[-0.02em]"
            style={{ color: INK }}
          >
            Each study covers the brief, the build and the results.
          </p>
          <div className="flex flex-wrap items-center gap-x-7 gap-y-3">
            <Link
              href="/case-studies"
              className="inline-flex h-12 items-center gap-2.5 rounded-full bg-[#0F1B2D] px-7 text-[15px] font-medium text-white transition-colors duration-300 hover:bg-[#2A5FD9]"
            >
              View all case studies
              <ArrowRight aria-hidden className="h-4 w-4" strokeWidth={1.75} />
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 text-[15px] font-medium transition-colors hover:text-[#2A5FD9]"
              style={{ color: INK }}
            >
              Start a project like these
              <ArrowRight aria-hidden className="h-4 w-4" strokeWidth={1.75} />
            </Link>
          </div>
        </div>
      </div>

      {/* Pointer label over a cover */}
      <div
        data-pill
        aria-hidden
        className="pointer-events-none invisible absolute left-0 top-0 z-30 flex items-center gap-2 whitespace-nowrap rounded-full bg-[#0F1B2D] py-2 pl-4 pr-3 text-[13px] font-medium text-white shadow-[0_14px_34px_-12px_rgba(2,6,14,0.55)]"
      >
        Read the case study
        <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2} />
      </div>
    </section>
  );
}
