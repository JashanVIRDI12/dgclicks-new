"use client";

import Image from "next/image";
import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";
import type { Block, Post, Section, SubSection } from "./types";
import PostContents from "./PostContents";
import { Cross, Inline, RichText, RevealSection, Tick } from "./parts";

/* ————————————————————————————————————————————————————————————————
   ARTICLE BODY — the block renderer.

   Every shape the content contract allows has exactly one rendering
   here, so the type scale, rhythm and colour of an article are decided
   once rather than per post. Data files carry copy and structure; they
   never carry markup.

   Layout is two columns from `lg`: the contents rail on the left,
   which stays put while the article scrolls past it, and the prose on
   the right at a fixed measure. Below `lg` the rail stacks above the
   article and scrolls away with it.

   Holding the rail in place takes a ScrollTrigger pin rather than
   `position: sticky`. ScrollSmoother drives this site: it sizes
   #smooth-wrapper to the viewport with `overflow: hidden` and moves
   #smooth-content by transform, so the document never actually
   scrolls and a sticky element never has a scroll offset to react to
   — it just rides along with the page. Pinning is what GSAP provides
   for the job, and components/ui/zoom-parallax.tsx makes the same
   call for the same reason.

   Reduced motion takes the other path: no smoother is created, the
   document scrolls natively, and plain CSS sticky is enough. The two
   are applied strictly one or the other, never both on one element —
   GSAP measures a pin against any sticky offset already on the node
   and parks the rail a navbar-height too low if both are present
   (measured, not guessed). So the sticky class is added from the
   effect on that branch alone, rather than sitting in the markup.
   ———————————————————————————————————————————————————————————————— */

/* ───────────────────────────── Blocks ───────────────────────────── */

function BlockView({ block }: { block: Block }) {
  switch (block.kind) {
    case "p":
      return (
        <p data-cs-fade className="text-base leading-[1.75] text-white/60">
          <RichText value={block.text} />
        </p>
      );

    case "list": {
      const warn = block.tone === "warn";
      const Mark = warn ? Cross : Tick;
      return (
        <ul data-cs-fade className="grid gap-3 sm:grid-cols-2">
          {block.items.map((item, i) => (
            <li
              key={i}
              className="flex items-start gap-2.5 text-[15px] leading-relaxed text-white/65"
            >
              <Mark
                className={`mt-1 ${warn ? "text-[#F87171]" : "text-[#CEDB58]"}`}
              />
              <span>
                <RichText value={item} />
              </span>
            </li>
          ))}
        </ul>
      );
    }

    case "steps":
      return (
        <ol data-cs-fade className="divide-y divide-white/[0.09] border-y border-white/[0.09]">
          {block.items.map((step, i) => (
            <li key={i} className="grid gap-4 py-7 sm:grid-cols-[auto_1fr] sm:gap-7">
              <span className="font-mono text-[11px] tabular-nums tracking-[0.2em] text-[#4D9FFF]">
                Step {String(i + 1).padStart(2, "0")}
              </span>
              <div>
                <h4 className="font-display text-lg font-semibold tracking-[-0.02em] text-white">
                  {step.title}
                </h4>
                <p className="mt-2.5 text-base leading-[1.7] text-white/60">
                  <RichText value={step.copy} />
                </p>
              </div>
            </li>
          ))}
        </ol>
      );

    case "defs": {
      /* No card per row: the term already separates one entry from the
         next, and a stack of boxes competes with the section around it.
         The marker, where a tone asks for one, does the same job in far
         less ink. */
      const defWarn = block.tone === "warn";
      const DefMark = defWarn ? Cross : Tick;
      return (
        <dl data-cs-fade className="grid gap-5">
          {block.items.map((d, i) => (
            <div key={i} className="flex items-start gap-3">
              {block.tone && (
                <DefMark
                  className={`mt-1 ${
                    defWarn ? "text-[#F87171]" : "text-[#CEDB58]"
                  }`}
                />
              )}
              <div>
                <dt className="font-display text-[15px] font-semibold tracking-[-0.01em] text-white">
                  {d.term}
                </dt>
                <dd className="mt-1.5 text-[15px] leading-relaxed text-white/55">
                  <RichText value={d.copy} />
                </dd>
              </div>
            </div>
          ))}
        </dl>
      );
    }

    case "note":
      return (
        <aside
          data-cs-fade
          className="rounded-2xl border border-[#CEDB58]/25 bg-[#CEDB58]/[0.05] p-6 md:p-7"
        >
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#CEDB58]">
            {block.label}
          </p>
          <p className="mt-3 text-base leading-[1.7] text-white/75">
            <RichText value={block.text} />
          </p>
        </aside>
      );

    case "figure":
      return (
        <figure
          data-cs-fade
          className="overflow-hidden rounded-2xl border border-white/[0.1] bg-[#080b10]"
        >
          <div
            className="relative"
            style={{ aspectRatio: block.aspect ?? "3 / 2" }}
          >
            <Image
              src={block.src}
              alt={block.alt}
              fill
              sizes="(max-width: 768px) 92vw, 46rem"
              className="object-contain"
            />
          </div>
          {block.caption && (
            <figcaption className="border-t border-white/[0.08] px-5 py-3.5 text-[13px] leading-relaxed text-white/45">
              {block.caption}
            </figcaption>
          )}
        </figure>
      );

    case "table":
      /* Scrolls sideways inside its own frame on narrow screens rather
         than pushing the page wider. */
      return (
        <div
          data-cs-fade
          className="overflow-x-auto rounded-2xl border border-white/[0.1]"
        >
          <table className="w-full min-w-[32rem] border-collapse text-left">
            <thead>
              <tr className="bg-white/[0.03]">
                {block.head.map((h, i) => (
                  <th
                    key={i}
                    scope="col"
                    className={`px-5 py-3.5 font-mono text-[10px] font-normal uppercase tracking-[0.22em] ${
                      i === 0 ? "text-[#4D9FFF]" : "text-[#CEDB58]"
                    }`}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.08]">
              {block.rows.map((row, r) => (
                <tr key={r}>
                  {row.map((cell, c) => (
                    <td
                      key={c}
                      className={`px-5 py-4 align-top text-[15px] leading-relaxed text-white/60 ${
                        c > 0 ? "border-l border-white/[0.08]" : ""
                      }`}
                    >
                      <RichText value={cell} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
  }
}

function Blocks({ blocks }: { blocks: readonly Block[] }) {
  return (
    <div className="space-y-6">
      {blocks.map((b, i) => (
        <BlockView key={i} block={b} />
      ))}
    </div>
  );
}

/* ──────────────────────────── Headings ──────────────────────────── */

function SubSectionView({ sub }: { sub: SubSection }) {
  return (
    <section id={sub.id} className="scroll-mt-28">
      <h3
        data-cs-fade
        className="font-display text-[clamp(1.15rem,2vw,1.5rem)] font-semibold leading-[1.2] tracking-[-0.025em] text-white"
      >
        {sub.title}
      </h3>
      <div className="mt-5">
        <Blocks blocks={sub.blocks} />
      </div>
    </section>
  );
}

function SectionView({ section, num }: { section: Section; num: string }) {
  return (
    <section id={section.id} className="scroll-mt-28">
      <p
        data-cs-fade
        className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.24em] text-white/40"
      >
        <span className="h-px w-6 bg-white/25" />
        <span className="tabular-nums text-white/55">§ {num}</span>
      </p>

      <h2
        data-cs-fade
        className="mt-4 font-display text-[clamp(1.6rem,3.2vw,2.35rem)] font-semibold leading-[1.1] tracking-[-0.035em] text-white"
      >
        {section.title}
      </h2>

      <div className="mt-6">
        <Blocks blocks={section.blocks} />
      </div>

      {section.subsections && section.subsections.length > 0 && (
        <div className="mt-10 space-y-10 border-l border-white/[0.09] pl-6 md:pl-8">
          {section.subsections.map((sub) => (
            <SubSectionView key={sub.id} sub={sub} />
          ))}
        </div>
      )}
    </section>
  );
}

/* ───────────────────────────── The body ───────────────────────────── */

export default function PostBody({ post }: { post: Post }) {
  const layoutRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLElement>(null);
  const articleRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const rail = railRef.current;
      if (!rail) return;

      /* See the note above: sticky is the reduced-motion path, and it
         has to be the only mechanism on the node. */
      if (prefersReducedMotion()) {
        rail.classList.add("lg:sticky", "lg:top-28");
        return () => rail.classList.remove("lg:sticky", "lg:top-28");
      }

      /* Only from `lg`, where the rail has a column of its own. Below
         that it is a plain list above the article and must scroll away.
         matchMedia reverts the pin cleanly on a resize across the
         breakpoint, which a bare ScrollTrigger would not. */
      const mm = gsap.matchMedia();

      mm.add("(min-width: 1024px)", () => {
        const article = articleRef.current;
        if (!article) return;

        const trigger = ScrollTrigger.create({
          trigger: rail,
          // 112px is `top-28`, clearing the fixed navbar.
          start: "top 112px",
          // Released when the article runs out, so the rail does not
          // hang over the sections that follow it.
          endTrigger: article,
          end: "bottom bottom",
          pin: rail,
          // The rail sits in its own fixed-width grid column, so the
          // usual spacer would only add dead height under it.
          pinSpacing: false,
          invalidateOnRefresh: true,
        });

        return () => trigger.kill();
      });

      return () => mm.revert();
    },
    { scope: layoutRef },
  );

  return (
    <RevealSection
      className="border-t border-white/[0.08] bg-white/[0.015] py-20 md:py-24"
      ariaLabel="Article"
    >
      <div
        ref={layoutRef}
        className="wrap grid gap-14 lg:grid-cols-[16rem_minmax(0,1fr)] lg:items-start lg:gap-16 xl:grid-cols-[18rem_minmax(0,1fr)]"
      >
        {/* Deliberately unstyled for position: the effect above either
            pins this element or makes it sticky, and putting either in
            the markup would apply it on both paths. `items-start` on
            the track keeps the item content-height for both. */}
        <aside ref={railRef}>
          <PostContents post={post} />
        </aside>

        <article ref={articleRef} className="max-w-[46rem]">
          {/* standfirst — set a step up from body copy */}
          <div className="space-y-5 border-b border-white/[0.09] pb-10">
            {post.intro.map((p, i) => (
              <p
                key={i}
                data-cs-fade
                className="text-[1.0625rem] leading-[1.75] text-white/70 md:text-lg"
              >
                <Inline text={p} />
              </p>
            ))}
          </div>

          <div className="mt-12 space-y-14 md:space-y-16">
            {post.sections.map((s, i) => (
              <SectionView
                key={s.id}
                section={s}
                num={String(i + 1).padStart(2, "0")}
              />
            ))}
          </div>

          {/* tags */}
          <ul className="mt-16 flex flex-wrap gap-2 border-t border-white/[0.09] pt-8">
            {post.tags.map((t) => (
              <li
                key={t}
                className="rounded-full border border-white/12 px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-white/45"
              >
                {t}
              </li>
            ))}
          </ul>
        </article>
      </div>
    </RevealSection>
  );
}
