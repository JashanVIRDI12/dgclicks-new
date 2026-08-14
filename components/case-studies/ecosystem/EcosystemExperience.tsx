"use client";

import Image from "next/image";
import type { CaseStudy, StackGroup } from "../types";
import type { BusinessUnit, EcosystemContent, UnitSide } from "./types";
import { ServiceMark } from "./service-icons";
import {
  MagneticCta,
  RegistrationMark,
  RevealSection,
  SectionHead,
} from "../parts";
import { Closing } from "../CaseStudyProof";
import DeviceCarousel from "../DeviceCarousel";
import EcosystemHero from "./EcosystemHero";
import Lookbook from "./Lookbook";
import { AZURE, GOLD, LIME, TONE, ramp } from "./tone";

/* ————————————————————————————————————————————————————————————————
   THE ECOSYSTEM STUDY — Dee Gee Graphics.

   Our own parent company, and the one study on the site that is not a
   client engagement. Running it through the standard nine sections
   would have filed a business *structure* into a format built for a
   project: "business challenges" would have to be read as advantages,
   and the two units — the entire point — would have had nowhere to
   go but a paragraph.

   So this study gets its own document. The content still comes from
   the same `CaseStudy` contract, field for field; what changes is the
   argument the layout makes. Every section is built on one division —
   physical left, digital right, gold and azure — and the sections
   that talk about the combined company are the ones where the
   division closes into a single full-width band. The page is the
   claim: two halves, one business.

     §01  Two units, one company     ← ecosystem.units + .combined
     §02  About Dee Gee Graphics     ← about
     §03  Benefits of the ecosystem  ← challenges.pairs
     §04  The capability matrix      ← stack (2 × 2)
     §05  How we work                ← solution.approach + features
     §06  Business scale and impact  ← results.kpis + solution.implementation
     §07  Project gallery            ← gallery
     §08  In closing                 ← closing  (shared component)
   ———————————————————————————————————————————————————————————————— */

export default function EcosystemExperience({
  study,
  eco,
  next,
}: {
  study: CaseStudy;
  eco: EcosystemContent;
  next?: CaseStudy;
}) {
  return (
    <>
      <EcosystemHero study={study} />
      <Units eco={eco} num="01" />
      <AboutCompany study={study} eco={eco} num="02" />
      <Benefits study={study} num="03" />
      <Matrix study={study} eco={eco} num="04" />
      <Method study={study} num="05" />
      <Scale study={study} eco={eco} num="06" />
      <Gallery study={study} num="07" />
      <Closing study={study} next={next} />
    </>
  );
}

/* ═══════════════════ §01 Two units, one company ═══════════════════
   The page signature. Two panels facing each other across a lit seam,
   with the company's name sitting on the seam itself — you cannot read
   either unit without the other one in your eye. Below it, the seam
   closes: the combined model runs full width, because that section is
   about what stops being two things. */
function Units({ eco, num }: { eco: EcosystemContent; num: string }) {
  const { units, combined } = eco;

  return (
    <RevealSection
      id="ecosystem-units"
      className="scroll-mt-24 border-t border-white/[0.08] bg-white/[0.015] py-24 md:py-32"
      ariaLabel="One company, two specialized business units"
    >
      <div className="wrap">
        <SectionHead
          num={num}
          label="How the company is built"
          title="One company, two specialized units"
          copy="The two units let a business reach specialized creative, production and marketing capability through one relationship — instead of briefing a printer and an agency separately and hoping the two arrive at the same brand."
        />

        {/* ——— the diptych ——— */}
        <div className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-white/[0.09] bg-white/[0.07] lg:grid-cols-2">
          {units.map((u) => (
            <UnitPanel key={u.name} unit={u} />
          ))}
        </div>

        {/* ——— the join ———
            The node used to float on the seam at the centre of the
            diptych, which meant it sat on top of whatever chip happened
            to be under it. It reads better as a connector anyway: the
            two panels resolve into it, and it feeds the combined-model
            band below. Decorative — the section heading already says
            "One company, two specialized units" — so it is hidden from
            assistive tech rather than repeated to it. */}
        <div
          aria-hidden
          data-cs-fade
          className="flex flex-col items-center"
        >
          <span
            className="h-7 w-px"
            style={{
              background: `linear-gradient(to bottom, ${GOLD}, ${LIME})`,
            }}
          />
          <span className="inline-flex items-center gap-2.5 rounded-full border border-[#CEDB58]/30 bg-[#070707] px-4 py-2 font-mono text-[9px] uppercase tracking-[0.24em] text-[#CEDB58] shadow-[0_0_40px_-6px_rgba(206,219,88,0.35)]">
            <RegistrationMark className="h-3.5 w-3.5" />
            One company
          </span>
          <span
            className="h-7 w-px"
            style={{
              background: `linear-gradient(to bottom, ${LIME}, ${AZURE})`,
            }}
          />
        </div>

        {/* ——— the combined model: the seam closes ——— */}
        <div
          data-cs-fade
          className="relative overflow-hidden rounded-2xl border border-white/[0.1] bg-[#080b10] p-7 md:p-10"
        >
          <span
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 h-px"
            style={{
              background: `linear-gradient(to right, ${GOLD}, ${AZURE})`,
            }}
          />
          

          <div className="mt-4 grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
            <div>
              <h3 className="max-w-[24ch] font-display text-2xl font-semibold leading-snug tracking-[-0.03em] text-white md:text-3xl">
                {combined.title}
              </h3>
              <div className="mt-5 space-y-4">
                {combined.copy.map((p, i) => (
                  <p key={i} className="text-base leading-relaxed text-white/60">
                    {p}
                  </p>
                ))}
              </div>
            </div>

            {/* The chain: one identity walked from a truck door to a
                paid campaign, each link tinted at its own point on the
                ramp. Vertical, so the ramp is legible as a run rather
                than as six chips that happen to be different colours —
                and so the band has something on its right-hand side. */}
            <div>
              <p className="font-mono text-[9px] uppercase tracking-[0.24em] text-white/35">
                Where that identity has to hold
              </p>
              <ol className="relative mt-5">
                <span
                  aria-hidden
                  className="absolute bottom-4 left-[0.3125rem] top-4 w-px"
                  style={{
                    background: `linear-gradient(to bottom, ${GOLD}, ${AZURE})`,
                  }}
                />
                {combined.touchpoints.map((t, i) => {
                  const tint = ramp(
                    i / Math.max(combined.touchpoints.length - 1, 1),
                  );
                  return (
                    <li key={t} className="relative flex items-center gap-4 py-2">
                      <span
                        aria-hidden
                        className="h-2.5 w-2.5 shrink-0 rounded-full ring-4 ring-[#080b10]"
                        style={{ backgroundColor: tint }}
                      />
                      <span
                        className="text-[15px] leading-none"
                        style={{ color: tint }}
                      >
                        {t}
                      </span>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </RevealSection>
  );
}

function UnitPanel({ unit }: { unit: BusinessUnit }) {
  const tone = TONE[unit.side];

  return (
    <div
      data-cs-item
      className={`group relative overflow-hidden bg-[#070707] p-7 transition-colors duration-500 md:p-10 ${tone.surface}`}
    >
      <span
        aria-hidden
        className={`pointer-events-none absolute -right-24 -top-24 h-56 w-56 rounded-full blur-[90px] transition-opacity duration-500 ${tone.glow}`}
      />
      <p
        className={`relative flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.26em] ${tone.text}`}
      >
        <span className={`h-1.5 w-1.5 rounded-full ${tone.dot}`} />
        {unit.kicker}
      </p>
      <h3 className="relative mt-5 font-display text-2xl font-semibold tracking-[-0.03em] text-white md:text-3xl">
        {unit.name}
      </h3>
      <p className="relative mt-4 max-w-md text-base leading-relaxed text-white/60">
        {unit.role}
      </p>
      <ul className="relative mt-7 flex flex-wrap gap-2">
        {unit.surfaces.map((s) => (
          <li
            key={s}
            className={`rounded-full border px-3 py-1.5 text-[13px] leading-none transition-colors duration-300 ${tone.chip}`}
          >
            {s}
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ═══════════════════ §02 About Dee Gee Graphics ═══════════════════ */
function AboutCompany({
  study,
  eco,
  num,
}: {
  study: CaseStudy;
  eco: EcosystemContent;
  num: string;
}) {
  const blocks = [
    { label: "The company", copy: study.about.intro },
    { label: "How the work runs", copy: study.about.businessOverview },
  ];

  return (
    <RevealSection
      id="ecosystem-about"
      className="scroll-mt-24 py-24 md:py-32"
      ariaLabel={`About ${study.client}`}
    >
      <div className="wrap">
        <SectionHead
          num={num}
          label="The parent company"
          title={`About ${study.client}`}
        />

        <div className="mt-14 grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
          <div className="divide-y divide-white/[0.09] border-t border-white/[0.09]">
            {blocks.map((b) => (
              <div key={b.label} data-cs-item className="py-9">
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#D6A94F]">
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

          {/* One page of the company's own catalogue, shown as printed
              rather than reflowed — the section is about a print shop,
              so the artefact is the argument.

              On the wide layout the plate is stretched to the height
              the copy sets rather than drawn at the file's own
              proportions: a 2550 × 3300 page is much taller than two
              blocks of text, and letting it run past them left the
              section ending on a ragged edge. `flex-1` inside a
              full-height figure takes whatever the copy column leaves
              after the caption, so the two columns finish level by
              construction rather than by a tuned ratio. Stacked, there
              is no second column to match, so it keeps a portrait
              shape of its own. */}
          <figure data-cs-fade className="flex flex-col lg:h-full lg:pt-9">
            {/* Contained, not cropped, on a plate painted the cover's
                own ground (#1d1b1b, sampled from the file). Cropping a
                printed cover to fill the box cut the monogram in half
                and lost the title line; matting it instead keeps the
                page whole, and because the artwork's black meets a
                plate of the same black the fit is invisible — it reads
                as a mounted print rather than a letterboxed image. */}
            <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-[#D6A94F]/25 bg-[#1d1b1b] shadow-[0_40px_80px_-36px_rgba(0,0,0,0.9)] lg:aspect-auto lg:min-h-0 lg:flex-1">
              <Image
                src={eco.plate.src}
                alt={eco.plate.alt}
                fill
                sizes="(max-width: 1023px) 92vw, 40vw"
                className="object-contain"
              />
            </div>
            <figcaption className="mt-4 flex items-baseline gap-3">
              <RegistrationMark className="h-3.5 w-3.5 shrink-0 translate-y-0.5 text-[#D6A94F]/60" />
              <span className="text-[13px] leading-snug text-white/55">
                {eco.plate.caption}
              </span>
            </figcaption>
          </figure>
        </div>
      </div>
    </RevealSection>
  );
}

/* ═══════════════════ §03 Benefits of the ecosystem ═══════════════════
   The brief frames this as a two-column table of business advantage
   against value delivered, so it stays a table. What it does not do is
   borrow the challenge ↔ solution ledger the client studies use: there
   is no problem here being answered, and reusing that instrument would
   claim one. The two columns are made of different material instead —
   the value column sits on gold — so the eye reads a ledger of
   consequences rather than a fix. */
function Benefits({ study, num }: { study: CaseStudy; num: string }) {
  const { lead, pairs, challengeLabel, solutionLabel } = study.challenges;
  if (!pairs?.length) return null;

  return (
    <RevealSection
      id="ecosystem-benefits"
      className="scroll-mt-24 border-y border-white/[0.08] bg-white/[0.015] py-24 md:py-32"
      ariaLabel="Benefits of the integrated ecosystem"
    >
      <div className="wrap">
        <SectionHead
          num={num}
          label="Why the structure exists"
          title="Benefits of the integrated ecosystem"
          copy={lead?.[0]}
        />

        {/* column headings — wide layout only; each row labels itself
            once it stacks */}
        <div
          data-cs-fade
          className="mt-14 hidden grid-cols-[4.5rem_1fr_1fr] lg:grid"
          aria-hidden
        >
          <span />
          <p className="flex items-center gap-3 pb-4 font-mono text-[10px] uppercase tracking-[0.26em] text-white/40">
            <span className="h-1.5 w-1.5 rounded-full bg-white/30" />
            {challengeLabel ?? "Business advantage"}
          </p>
          <p className="flex items-center gap-3 pb-4 pl-9 font-mono text-[10px] uppercase tracking-[0.26em] text-[#D6A94F]/85">
            <span className="h-1.5 w-1.5 rounded-full bg-[#D6A94F]" />
            {solutionLabel ?? "Value delivered"}
          </p>
        </div>

        <ol className="mt-6 space-y-px overflow-hidden rounded-2xl border border-white/[0.09] bg-white/[0.07] lg:mt-0">
          {pairs.map((p, i) => (
            <li
              key={p.title}
              data-cs-item
              className="group grid bg-[#070707] transition-colors duration-500 hover:bg-[#0b1119] lg:grid-cols-[4.5rem_1fr_1fr]"
            >
              {/* index gutter — a column of its own on the wide layout,
                  so both copy columns start on the same baseline */}
              <div className="flex items-start px-7 pt-7 md:px-9 md:pt-9 lg:justify-center lg:px-0">
                <span className="font-mono text-[11px] tabular-nums text-white/30 transition-colors duration-300 group-hover:text-[#D6A94F]">
                  {String(i + 1).padStart(2, "0")}
                </span>
              </div>

              <div className="px-7 pb-7 pt-3 md:px-9 md:pb-9 lg:py-9 lg:pl-0 lg:pr-10">
                <h3 className="font-display text-lg font-semibold leading-snug tracking-[-0.02em] text-white">
                  {p.title}
                </h3>
                <p className="mt-1.5 font-mono text-[9px] uppercase tracking-[0.22em] text-white/35 lg:hidden">
                  {challengeLabel ?? "Business advantage"}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-white/55">
                  {p.challenge}
                </p>
              </div>

              <div className="border-t border-[#D6A94F]/15 bg-[#D6A94F]/[0.035] px-7 pb-7 pt-6 md:px-9 md:pb-9 lg:border-l lg:border-t-0 lg:py-9 lg:pl-9">
                {/* Both cells label themselves only while stacked; on
                    the wide layout the column headings above already
                    say which is which. */}
                <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-[#D6A94F] lg:hidden">
                  {solutionLabel ?? "Value delivered"}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-white/70 lg:mt-0">
                  {p.solution}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </RevealSection>
  );
}

/* ═══════════════════ §04 The capability matrix ═══════════════════
   Two questions the brief answers separately — what the company sells,
   and what it can actually operate — laid over the same physical /
   digital split, so they can be read as one grid. `study.stack` is
   ordered in pairs for exactly this: [physical, digital] per row. */
function Matrix({
  study,
  eco,
  num,
}: {
  study: CaseStudy;
  eco: EcosystemContent;
  num: string;
}) {
  /* Pairs, so a mis-sized stack degrades into rows with an empty right
     cell rather than throwing. The data file keeps it at four. */
  const rows: (typeof study.stack)[] = [];
  for (let i = 0; i < study.stack.length; i += 2) {
    rows.push(study.stack.slice(i, i + 2));
  }

  return (
    <RevealSection
      id="ecosystem-capabilities"
      className="scroll-mt-24 py-24 md:py-32"
      ariaLabel="Capabilities"
    >
      <div className="wrap">
        <SectionHead
          num={num}
          label="What we make and what we run"
          title="Capabilities, end to end"
        />

        <div className="mt-10 max-w-3xl space-y-5">
          {study.solution.overview.map((p, i) => (
            <p
              key={i}
              data-cs-fade
              className={`leading-relaxed ${
                i === 0
                  ? "text-lg text-white/75 md:text-xl"
                  : "text-base text-white/55"
              }`}
            >
              {p}
            </p>
          ))}
        </div>

        <div className="mt-14 overflow-hidden rounded-2xl border border-white/[0.1] bg-[#080b10]">
          {/* the matrix column heads */}
          <div className="hidden border-b border-white/[0.09] lg:grid lg:grid-cols-2">
            <p className="flex items-center gap-3 px-9 py-5 font-mono text-[10px] uppercase tracking-[0.26em] text-[#D6A94F]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#D6A94F]" />
              Physical
            </p>
            <p className="flex items-center gap-3 border-l border-white/[0.09] px-9 py-5 font-mono text-[10px] uppercase tracking-[0.26em] text-[#4D9FFF]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#4D9FFF]" />
              Digital
            </p>
          </div>

          {rows.map((row, r) => (
            <div key={eco.matrixRows[r] ?? r}>
              {/* row heading — a full-width strip, so the grid reads as
                  a matrix rather than four loose panels */}
              <p className="border-b border-white/[0.09] bg-white/[0.02] px-7 py-4 font-mono text-[10px] uppercase tracking-[0.22em] text-white/45 md:px-9">
                {eco.matrixRows[r] ?? ""}
              </p>
              <div className="grid lg:grid-cols-2">
                {row.map((g, c) => (
                  <MatrixCell
                    key={g.group}
                    group={g}
                    side={c === 0 ? "physical" : "digital"}
                    onRight={c === 1}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </RevealSection>
  );
}

/* One quadrant of the board.

   The services were a wall of identical pills, which is the one layout
   that manages to describe forty-one different things and show none of
   them. They are now a ruled index: a drawn mark per service in its own
   square well, the name beside it, one hairline per line. That gives
   the eye something to land on per row, and the marks are specific
   objects — a van, a raceway letter, a vinyl roll, a platen — so the
   quadrant reads as a shop's capability sheet instead of a tag cloud.

   Two columns rather than a tile grid: the names run to five words
   ("Shipping across Canada and the United States") and a square tile
   would either wrap them four deep or force them to be abbreviated
   into something the company does not call them. */
function MatrixCell({
  group,
  side,
  onRight,
}: {
  group: StackGroup;
  side: UnitSide;
  onRight: boolean;
}) {
  const tone = TONE[side];
  const services = group.services ?? [];

  return (
    <div
      data-cs-item
      className={`border-b border-white/[0.09] p-7 last:border-b-0 md:p-9 lg:border-b-0 ${
        onRight ? "lg:border-l lg:border-white/[0.09]" : ""
      } ${tone.surface}`}
    >
      <div className="flex items-baseline justify-between gap-5">
        <h3 className="font-display text-lg font-semibold tracking-[-0.02em] text-white">
          {group.group}
        </h3>
        <span
          className={`shrink-0 font-mono text-[10px] tabular-nums tracking-[0.18em] ${tone.text}`}
        >
          {String(services.length || group.items?.length || 0).padStart(2, "0")}
        </span>
      </div>
      {group.groupNote && (
        <p className="mt-2.5 max-w-md text-[13px] leading-relaxed text-white/45">
          {group.groupNote}
        </p>
      )}

      {services.length > 0 ? (
        /* Every row carries its rule, including the last. Suppressing
           it on the final row only works when the count fills both
           columns — at 9 or 11 services it un-ruled one row's right
           cell while its neighbour stayed ruled, which read as a
           mistake. A closing rule reads as a table. */
        <ul className="mt-6 grid sm:grid-cols-2 sm:gap-x-8">
          {services.map((s) => (
            <li
              key={s.name}
              className="group/svc flex items-center gap-3.5 border-b border-white/[0.06] py-3"
            >
              <span
                className={`grid h-10 w-10 shrink-0 place-items-center rounded-[7px] border bg-[#070707]/60 transition-colors duration-300 ${tone.border} ${tone.text} group-hover/svc:border-[#CEDB58]/50 group-hover/svc:text-[#CEDB58]`}
              >
                <ServiceMark name={s.icon} className="h-[1.3rem] w-[1.3rem]" />
              </span>
              <span className="text-[13px] leading-snug text-white/65 transition-colors duration-300 group-hover/svc:text-white">
                {s.name}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        /* No marks supplied — fall back to the pill list rather than
           rendering an empty quadrant. */
        <ul className="mt-5 flex flex-wrap gap-2">
          {group.items?.map((item) => (
            <li
              key={item}
              className={`rounded-full border px-3 py-1.5 text-[13px] leading-none transition-colors duration-300 ${tone.chip}`}
            >
              {item}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* ═══════════════════ §05 How we work ═══════════════════
   Six stages on one spine that starts gold and ends azure. That is not
   a gradient for its own sake: the method genuinely starts in the
   physical shop's habits — understand the business, plan the formats —
   and finishes in digital's, with campaigns, updates and ongoing
   support. The colour is the argument the six labels alone cannot
   make. */
function Method({ study, num }: { study: CaseStudy; num: string }) {
  return (
    <RevealSection
      id="ecosystem-method"
      className="scroll-mt-24 border-y border-white/[0.08] bg-white/[0.015] py-24 md:py-32"
      ariaLabel="How we work"
    >
      <div className="wrap">
        <SectionHead
          num={num}
          label="The working method"
          title="How we work"
          copy={study.solution.approach.copy[0]}
        />

        <div className="relative mt-16">
          {/* the spine — horizontal once the stages sit in a row,
              vertical while they stack, anchored to the node centre */}
          <span
            aria-hidden
            className="absolute left-0 top-[1.125rem] hidden h-px w-full lg:block"
            style={{
              background: `linear-gradient(to right, ${GOLD}, ${AZURE})`,
            }}
          />
          <span
            aria-hidden
            className="absolute left-[1.125rem] top-0 h-full w-px lg:hidden"
            style={{
              background: `linear-gradient(to bottom, ${GOLD}, ${AZURE})`,
            }}
          />

          <ol className="grid gap-10 lg:grid-cols-6 lg:gap-5">
            {study.features.map((f, i) => {
              const tint = ramp(i / Math.max(study.features.length - 1, 1));
              return (
                <li
                  key={f.title}
                  data-cs-item
                  className="relative pl-14 lg:pl-0 lg:pt-14"
                >
                  <span
                    aria-hidden
                    className="absolute left-0 top-0 grid h-9 w-9 place-items-center rounded-full border bg-[#070707]"
                    style={{ borderColor: `${tint}80` }}
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: tint }}
                    />
                  </span>
                  <p
                    className="font-mono text-[10px] tabular-nums tracking-[0.24em]"
                    style={{ color: `${tint}b3` }}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </p>
                  <h3 className="mt-2 font-display text-base font-semibold leading-snug tracking-[-0.02em] text-white lg:text-lg">
                    {f.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-white/55">
                    {f.copy}
                  </p>
                </li>
              );
            })}
          </ol>
        </div>

        <div data-cs-fade className="mt-14">
          <MagneticCta href="/contact">Start a project like this</MagneticCta>
        </div>
      </div>
    </RevealSection>
  );
}

/* ═══════════════════ §06 Business scale and impact ═══════════════════
   The only figures on the page, and the only lime: what the ecosystem
   has actually shipped.

   Three full-width records rather than a row of number tiles above a
   row of paragraph cards. That earlier split was the problem — a
   figure and the sentence explaining it read as two unrelated blocks,
   and the eye had to guess which paragraph belonged to which number.
   Here each figure sits in its own column with its narrative facing it
   across a gold seam, so the pairing is the layout. The data enforces
   it too: value, label and copy are one object (`ecosystem.scale`),
   not two arrays hoping to stay in step. */
function Scale({
  study,
  eco,
  num,
}: {
  study: CaseStudy;
  eco: EcosystemContent;
  num: string;
}) {
  return (
    <RevealSection
      id="case-results"
      className="scroll-mt-24 py-24 md:py-32"
      ariaLabel="Business scale and impact"
    >
      <div className="wrap">
        <SectionHead
          num={num}
          label="What the ecosystem has shipped"
          title="Business scale and impact"
          copy={study.results.kpiNote}
        />

        <dl className="mt-14 overflow-hidden rounded-2xl border border-white/[0.1] bg-[#080b10]">
          {eco.scale.map((s, i) => (
            <div
              key={s.label}
              data-cs-item
              className={`group grid p-7 transition-colors duration-500 hover:bg-[#0b1119] md:p-10 lg:grid-cols-[minmax(0,0.38fr)_minmax(0,0.62fr)] ${
                i > 0 ? "border-t border-white/[0.09]" : ""
              }`}
            >
              {/* the figure — no glyph over it; a short gold tick is
                  enough structure and lets the numeral lead */}
              <div className="lg:pr-12">
                <span
                  aria-hidden
                  className="block h-px w-10 bg-[#D6A94F] transition-all duration-500 group-hover:w-16"
                />
                <dd className="mt-6 font-display text-[clamp(2.8rem,7vw,4.4rem)] font-semibold leading-[0.95] tabular-nums tracking-[-0.055em] text-[#CEDB58]">
                  {s.value}
                </dd>
                <dt className="mt-3 font-mono text-[10px] uppercase tracking-[0.26em] text-white/45">
                  {s.label}
                </dt>
              </div>

              {/* what it means — across the seam */}
              <p className="mt-7 border-t border-[#D6A94F]/20 pt-7 text-base leading-relaxed text-white/60 lg:mt-0 lg:border-l lg:border-t-0 lg:pl-12 lg:pt-0">
                {s.copy}
              </p>
            </div>
          ))}
        </dl>

        <p
          data-cs-fade
          className="mt-5 font-mono text-[10px] uppercase tracking-[0.2em] text-white/30"
        >
          Figures as reported by {study.client}
        </p>
      </div>
    </RevealSection>
  );
}

/* ═══════════════════ §07 Project gallery ═══════════════════
   Two real artefacts lead — the printed catalogue and the live site,
   one from each half of the company — and the text indexes below say
   what else the work covers without mocking up anything we cannot
   show. */
function Gallery({ study, num }: { study: CaseStudy; num: string }) {
  const siteUrl = study.meta.find((m) => m.href)?.value;

  return (
    <RevealSection
      id="case-gallery"
      className="scroll-mt-24 border-y border-white/[0.08] bg-white/[0.015] py-24 md:py-32"
      ariaLabel="Project gallery"
    >
      <div className="wrap">
        <SectionHead
          num={num}
          label="What the work looks like"
          title="Project gallery"
          copy="One printed catalogue and one live website, both carrying the same identity — then the surfaces that identity has to hold on everywhere else."
        />

        <div className="mt-12 space-y-16">
          {study.gallery.map((g) => (
            <div key={g.group} data-cs-fade>
              <p className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.26em] text-white/45">
                <RegistrationMark
                  className={
                    g.frame === "lookbook"
                      ? "text-[#D6A94F]/70"
                      : "text-[#4D9FFF]/60"
                  }
                />
                {g.group}
              </p>

              {g.frame === "lookbook" && g.shots && g.shots.length > 0 && (
                <Lookbook pages={g.shots} />
              )}
              {g.frame === "carousel" && g.combos && g.combos.length > 0 && (
                <DeviceCarousel combos={g.combos} siteUrl={siteUrl} />
              )}

              {g.items && g.items.length > 0 && (
                <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {g.items.map((item, i) => (
                    <li
                      key={item}
                      data-cs-item
                      className="group flex items-center gap-4 rounded-xl border border-white/[0.09] bg-[#080b10] px-5 py-4 transition-all duration-400 hover:border-[#D6A94F]/40 hover:bg-[#0b1119]"
                    >
                      <span className="font-mono text-[10px] tabular-nums text-white/25 transition-colors duration-300 group-hover:text-[#D6A94F]">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="text-sm leading-snug text-white/65 transition-colors duration-300 group-hover:text-white">
                        {item}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </div>
    </RevealSection>
  );
}
