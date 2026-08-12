"use client";

import { Fragment } from "react";
import type { CaseStudy } from "./types";
import { RevealSection, SectionHead } from "./parts";
import { ApproachAndImplementation } from "./CaseStudyBody";

/* ————————————————————————————————————————————————————————————————
   §3 + §4 MERGED — the facing ledger.

   Challenge and answer sit on the same row, each column running down
   its own numbered spine: muted on the left where the problem is
   stated, lime on the right where it is closed out. Cells are emitted
   in reading order (challenge, solution, challenge, …) into one grid,
   so both columns share a row height and a pair can never drift out
   of alignment no matter how uneven the copy is.

   Below the ledger, the solution overview, development approach and
   implementation list keep the detail that the two-section layout
   carried, without opening a second section for it.
   ———————————————————————————————————————————————————————————————— */

function Marker({
  n,
  tone,
}: {
  n: number;
  tone: "challenge" | "solution";
}) {
  const solution = tone === "solution";
  return (
    <span
      aria-hidden
      className={`absolute left-0 top-0 grid h-9 w-9 place-items-center rounded-full border font-mono text-[11px] tabular-nums ${
        solution
          ? "border-[#CEDB58]/45 bg-[#CEDB58]/[0.08] text-[#CEDB58]"
          : "border-white/20 bg-white/[0.04] text-white/55"
      }`}
    >
      {String(n).padStart(2, "0")}
    </span>
  );
}

function Spine({
  tone,
  className = "",
}: {
  tone: "challenge" | "solution";
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={`absolute bottom-0 left-[1.0625rem] top-9 w-px ${
        tone === "solution"
          ? "bg-gradient-to-b from-[#CEDB58]/45 to-[#CEDB58]/10"
          : "bg-gradient-to-b from-white/20 to-white/5"
      } ${className}`}
    />
  );
}

export default function ChallengesAndSolutions({
  study,
  num,
}: {
  study: CaseStudy;
  num: string;
}) {
  const { lead, pairs } = study.challenges;
  const challengeLabel = study.challenges.challengeLabel ?? "Challenges";
  const solutionLabel = study.challenges.solutionLabel ?? "Solutions";
  const rows = pairs ?? [];
  const last = rows.length - 1;

  return (
    <RevealSection
      id="case-challenges"
      className="scroll-mt-24 py-24 md:py-32"
      ariaLabel="Challenges and solutions"
    >
      <div className="wrap">
        <SectionHead
          num={num}
          label="What had to be solved, and what we did"
          title="Challenges and solutions"
          copy={lead?.[0]}
        />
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

        {/* ——— the ledger ——— */}
        <div className="mt-14 rounded-2xl border border-white/[0.1] bg-[#080b10] p-6 sm:p-9 md:p-11">
          {/* column headers — desktop only; each cell labels itself on mobile */}
          <div
            data-cs-fade
            className="mb-10 hidden grid-cols-2 gap-x-10 lg:grid xl:gap-x-16"
          >
            <p className="flex items-center gap-3 border-b border-white/[0.09] pb-4 font-display text-lg font-semibold tracking-[-0.02em] text-white">
              <span className="h-2 w-2 rounded-full bg-white/45" />
              {challengeLabel}
            </p>
            <p className="flex items-center gap-3 border-b border-[#CEDB58]/25 pb-4 font-display text-lg font-semibold tracking-[-0.02em] text-white">
              <span className="h-2 w-2 rounded-full bg-[#CEDB58] shadow-[0_0_10px_rgba(206,219,88,0.8)]" />
              {solutionLabel}
            </p>
          </div>

          {/* Cells are direct grid children (Fragment emits no box), so a
              challenge and its solution always share one auto-sized row. */}
          <div className="grid gap-x-10 lg:grid-cols-2 xl:gap-x-16">
            {rows.map((p, i) => (
              <Fragment key={p.title}>
                {/* challenge */}
                <div
                  data-cs-item
                  className={`relative pl-14 ${i === last ? "pb-10 lg:pb-0" : "pb-10"}`}
                >
                  <Marker n={i + 1} tone="challenge" />
                  {/* On one column the spine continues into the solution
                      marker below it; on two columns the last row ends. */}
                  <Spine tone="challenge" className={i === last ? "lg:hidden" : ""} />
                  <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-white/35 lg:hidden">
                    {challengeLabel}
                  </p>
                  <h3 className="font-display text-base font-semibold leading-snug tracking-[-0.02em] text-white lg:text-lg">
                    {p.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-white/50">
                    {p.challenge}
                  </p>
                </div>

                {/* solution */}
                <div
                  data-cs-item
                  className={`relative pl-14 ${i === last ? "" : "pb-10"}`}
                >
                  <Marker n={i + 1} tone="solution" />
                  {i !== last && <Spine tone="solution" />}
                  <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-[#CEDB58] lg:hidden">
                    {solutionLabel}
                  </p>
                  <p className="text-sm leading-relaxed text-white/65">
                    {p.solution}
                  </p>
                </div>
              </Fragment>
            ))}
          </div>
        </div>

        {/* No standalone solution overview: the ledger above already
            answers channel by channel what `solution.overview` states in
            summary, and running both made the section repeat itself.
            The data is still on the study for the split layout. */}

        {/* ——— approach + implementation ——— */}
        <ApproachAndImplementation study={study} className="mt-16" />
      </div>
    </RevealSection>
  );
}
