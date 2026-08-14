"use client";

import type { CaseStudy } from "./types";
import ClientPlate from "./ClientPlate";
import { MagneticCta, RevealSection, SectionHead, Tick } from "./parts";

/* ————————————————————————————————————————————————————————————————
   §2 – §5 — the body of the case file.
   ———————————————————————————————————————————————————————————————— */

/* ═══════════════ §2 About the client & product overview ═══════════════ */
export function About({ study, num }: { study: CaseStudy; num: string }) {
  /* Project summary is optional — a study drops it when the brief covers
     the same ground in the challenges or solution sections. */
  const blocks = [
    { label: "Client introduction", copy: study.about.intro },
    { label: "Business overview", copy: study.about.businessOverview },
    { label: "Project summary", copy: study.about.projectSummary },
  ].filter((b): b is { label: string; copy: readonly string[] } =>
    Boolean(b.copy?.length),
  );


  return (
    <RevealSection
      id="case-about"
      className="scroll-mt-24 border-t border-white/[0.08] bg-white/[0.015] py-24 md:py-32"
      ariaLabel={`About ${study.client}`}
    >
      <div className="wrap">
        <SectionHead
          num={num}
          label="The client"
          title={`About ${study.client}`}
        />

        <div className="mt-14 grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <ClientPlate study={study} />

          {/* copy column */}
          {/* Rules separate the blocks and open the column; the last block
              closes on whitespace rather than a trailing hairline. */}
          <div className="divide-y divide-white/[0.09] border-t border-white/[0.09]">
            {blocks.map((b) => (
              <div key={b.label} data-cs-item className="py-9">
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#4D9FFF]">
                  {b.label}
                </p>
                {b.copy.map((p, i) => (
                  <p
                    key={i}
                    className="mt-4 max-w-2xl text-base leading-relaxed text-white/60"
                  >
                    {p}
                  </p>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </RevealSection>
  );
}

/* ═══════════════════ §3 Business challenges ═══════════════════
   The page signature: challenge and solution filed as two facing
   columns split by a lime seam, one numbered row per tension. */
export function Challenges({ study, num }: { study: CaseStudy; num: string }) {
  const { lead, pairs, priorities } = study.challenges;
  const challengeLabel = study.challenges.challengeLabel ?? "The challenge";
  const solutionLabel = study.challenges.solutionLabel ?? "Our solution";

  return (
    <RevealSection
      id="case-challenges"
      className="scroll-mt-24 py-24 md:py-32"
      ariaLabel="Business challenges"
    >
      <div className="wrap">
        <SectionHead
          num={num}
          label="What had to be solved"
          title="Business challenges"
          copy={lead?.[0]}
        />
        {/* Continuation of the paragraph SectionHead already rendered, so
            it is set at the same size rather than dropping a step. */}
        {lead && lead.length > 1 && (
          <div className="mt-5 max-w-2xl space-y-5">
            {lead.slice(1).map((p, i) => (
              <p
                key={i}
                data-cs-fade
                className="text-base leading-relaxed text-white/55 md:text-lg"
              >
                {p}
              </p>
            ))}
          </div>
        )}

        {/* growth-priority checklist, where the brief supplied one */}
        {priorities && (
          <div
            data-cs-fade
            className="mt-12 rounded-2xl border border-white/[0.1] bg-[#080b10] p-7 md:p-9"
          >
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#4D9FFF]">
              {priorities.title}
            </p>
            <ul className="mt-6 grid gap-3.5 sm:grid-cols-2">
              {priorities.items.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-sm leading-snug text-white/65"
                >
                  <Tick className="mt-0.5 text-[#CEDB58]" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* the ledger */}
        {pairs && pairs.length > 0 && (
          <>
            {/* column headings — desktop only, the rows label themselves on mobile */}
            <div
              data-cs-fade
              className="mt-14 hidden grid-cols-2 gap-px lg:grid"
              aria-hidden
            >
              <p className="flex items-center gap-3 pb-4 pl-[5.5rem] font-mono text-[10px] uppercase tracking-[0.26em] text-white/40">
                <span className="h-1.5 w-1.5 rounded-full bg-white/30" />
                {challengeLabel}
              </p>
              <p className="flex items-center gap-3 pb-4 pl-12 font-mono text-[10px] uppercase tracking-[0.26em] text-[#CEDB58]/80">
                <span className="h-1.5 w-1.5 rounded-full bg-[#CEDB58]" />
                {solutionLabel}
              </p>
            </div>

            <ol className="mt-6 space-y-px overflow-hidden rounded-2xl border border-white/[0.09] bg-white/[0.07] lg:mt-0">
              {pairs.map((p, i) => (
                <li
                  key={p.title}
                  data-cs-item
                  className="group relative grid bg-[#070707] transition-colors duration-500 hover:bg-[#0b1119] lg:grid-cols-2"
                >
                  {/* challenge cell */}
                  <div className="flex gap-5 p-7 md:p-9 lg:pr-12">
                    <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full border border-white/15 font-mono text-[11px] tabular-nums text-white/45">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <h3 className="font-display text-lg font-semibold leading-snug tracking-[-0.02em] text-white">
                        {p.title}
                      </h3>
                      <p className="mt-1.5 font-mono text-[9px] uppercase tracking-[0.22em] text-white/35 lg:hidden">
                        {challengeLabel}
                      </p>
                      <p className="mt-3 text-sm leading-relaxed text-white/50">
                        {p.challenge}
                      </p>
                    </div>
                  </div>

                  {/* the seam — the diagonal of the brand swatch */}
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-y-6 left-1/2 hidden w-px bg-gradient-to-b from-transparent via-[#CEDB58]/40 to-transparent lg:block"
                  />

                  {/* solution cell */}
                  <div className="border-t border-white/[0.07] px-7 pb-7 pt-6 md:px-9 md:pb-9 lg:border-t-0 lg:p-9 lg:pl-12">
                    <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-[#CEDB58]">
                      {solutionLabel}
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-white/65">
                      {p.solution}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </>
        )}
      </div>
    </RevealSection>
  );
}

/* Approach and implementation, side by side. Shared by the split
   §4 below and the merged Challenges-and-solutions section, so the
   two layouts cannot drift apart. */
export function ApproachAndImplementation({
  study,
  className = "",
}: {
  study: CaseStudy;
  className?: string;
}) {
  const { approach, implementation } = study.solution;
  /* Implementation is optional — a study with no build to describe
     lets the approach card take the full width rather than sitting
     beside an empty half. */
  const hasImplementation = Boolean(implementation?.length);

  return (
    <div
      className={`grid gap-4 ${hasImplementation ? "lg:grid-cols-2" : ""} ${className}`}
    >
      {/* development approach */}
      <div
        data-cs-item
        className="rounded-2xl border border-white/[0.1] bg-[#080b10] p-7 md:p-9"
      >
        <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#4D9FFF]">
          Development approach
        </p>
        <div className="mt-5 space-y-4">
          {approach.copy.map((p, i) => (
            <p key={i} className="text-sm leading-relaxed text-white/55">
              {p}
            </p>
          ))}
        </div>
        {approach.points && (
          <ul className="mt-6 space-y-3 border-t border-white/[0.09] pt-6">
            {approach.points.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2.5 text-sm leading-snug text-white/60"
              >
                <Tick className="mt-0.5 text-[#CEDB58]" />
                {item}
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* implementation */}
      {implementation && implementation.length > 0 && (
      <div
        data-cs-item
        className="rounded-2xl border border-white/[0.1] bg-[#080b10] p-7 md:p-9"
      >
        <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#4D9FFF]">
          Implementation
        </p>
        {/* Short lines read as a delivery list; full paragraphs stay prose. */}
        {implementation.every((p) => p.length < 140) ? (
          <ul className="mt-5 space-y-3">
            {implementation.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2.5 text-sm leading-snug text-white/60"
              >
                <Tick className="mt-0.5 text-[#CEDB58]" />
                {item}
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-5 space-y-4">
            {implementation.map((p, i) => (
              <p key={i} className="text-sm leading-relaxed text-white/55">
                {p}
              </p>
            ))}
          </div>
        )}
      </div>
      )}
    </div>
  );
}

/* ═══════════════════ §4 Our solution ═══════════════════ */
export function Solution({ study, num }: { study: CaseStudy; num: string }) {
  const { overview } = study.solution;

  return (
    <RevealSection
      id="case-solution"
      className="scroll-mt-24 border-y border-white/[0.08] bg-white/[0.015] py-24 md:py-32"
      ariaLabel="Our solution"
    >
      <div className="wrap">
        <SectionHead num={num} label="What we did" title="Our solution" />

        {/* solution overview */}
        <div className="mt-12 max-w-3xl space-y-5">
          {overview.map((p, i) => (
            <p
              key={i}
              data-cs-fade
              className={`leading-relaxed ${
                i === 0 ? "text-lg text-white/75 md:text-xl" : "text-base text-white/55"
              }`}
            >
              {p}
            </p>
          ))}
        </div>

        <ApproachAndImplementation study={study} className="mt-16" />
      </div>
    </RevealSection>
  );
}

/* ═══════════════════ §5 Key features ═══════════════════ */
export function Features({ study, num }: { study: CaseStudy; num: string }) {
  return (
    <RevealSection
      id="case-features"
      className="scroll-mt-24 py-24 md:py-32"
      ariaLabel="Key features"
    >
      <div className="wrap">
        <SectionHead
          num={num}
          label="Core features & functional highlights"
          title="Key features"
        />

        {/* Individually bordered cards, not a hairline grid: the feature
            count differs per study and must not leave lit empty cells. */}
        <ul className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {study.features.map((f, i) => (
            <li
              key={f.title}
              data-cs-item
              className="group relative overflow-hidden rounded-2xl border border-white/[0.1] bg-[#080b10] p-7 transition-all duration-500 hover:border-[#4D9FFF]/40 hover:bg-[#0b1119] md:p-8"
            >
              <span
                aria-hidden
                className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                style={{
                  background:
                    "radial-gradient(70% 60% at 15% 0%, rgba(77,159,255,0.14), transparent 65%)",
                }}
              />
              <span className="relative font-mono text-[10px] tabular-nums tracking-[0.24em] text-white/30 transition-colors duration-300 group-hover:text-[#CEDB58]">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="relative mt-4 font-display text-lg font-semibold leading-tight tracking-[-0.02em] text-white">
                {f.title}
              </h3>
              <p className="relative mt-3 text-sm leading-relaxed text-white/50">
                {f.copy}
              </p>
            </li>
          ))}
        </ul>

        <div data-cs-fade className="mt-12">
          <MagneticCta href="/contact">Start a project like this</MagneticCta>
        </div>
      </div>
    </RevealSection>
  );
}
