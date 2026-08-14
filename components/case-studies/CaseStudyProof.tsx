"use client";

import Image from "next/image";
import Link from "next/link";
import type { CaseStudy, GalleryShot, Kpi } from "./types";
import { MagneticCta, RegistrationMark, RevealSection, SectionHead } from "./parts";
import { TechIcon } from "./tech-icons";
import { CapIcon } from "./capability-icons";
import DeviceCarousel from "./DeviceCarousel";
import ImpactTimeline from "./ImpactTimeline";

/* ————————————————————————————————————————————————————————————————
   §6 – §9 — stack, results, gallery, and the closing statement.
   ———————————————————————————————————————————————————————————————— */

/* ═══════════════════ §6 Technology stack ═══════════════════ */
export function Stack({ study, num }: { study: CaseStudy; num: string }) {
  const bands =
    study.stackLayout === "bands" || study.stack.some((g) => g.tools?.length);

  return (
    <RevealSection
      id="case-stack"
      className="scroll-mt-24 border-t border-white/[0.08] bg-white/[0.015] py-24 md:py-32"
      ariaLabel="Technology stack"
    >
      <div className="wrap">
        <SectionHead
          num={num}
          label="What it runs on"
          title="Technology stack"
          copy="Chosen per project, never by habit — the stack follows what the client's team has to run after we hand it over."
        />

        {bands ? <StackBands study={study} /> : <StackAsLists study={study} />}
      </div>
    </RevealSection>
  );
}

/* Text-only stack: every entry is a capability, so a compact card grid
   per category is the right density. Used by the four studies whose
   briefs name no products. */
function StackAsLists({ study }: { study: CaseStudy }) {
  return (
    <div
      className={`mt-14 grid gap-4 sm:grid-cols-2 ${
        study.stack.length === 4
          ? "lg:grid-cols-4"
          : study.stack.length > 4
            ? "lg:grid-cols-3"
            : "lg:grid-cols-2"
      }`}
    >
      {study.stack.map((g) => (
        <div
          key={g.group}
          data-cs-item
          className="rounded-2xl border border-white/[0.1] bg-[#080b10] p-6"
        >
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#4D9FFF]">
            {g.group}
          </p>
          <ul className="mt-5 space-y-3">
            {g.items?.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2.5 text-sm leading-snug text-white/60"
              >
                <span
                  aria-hidden
                  className="mt-[0.5rem] h-1 w-1 shrink-0 rounded-full bg-[#CEDB58]"
                />
                {item}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

/* A full-width band per category rather than a column in a grid: the
   category name and its capabilities sit on the left, logo tiles get the
   open right-hand side. That keeps the marks large enough to read as
   logos instead of crowding five columns of glyphs into one strip.

   A category with no named products drops the split and lets its
   capabilities run the full width of the band, so a study whose brief
   names no tools at all still reads as a deliberate layout rather than
   a grid with a hole in it. */
function StackBands({ study }: { study: CaseStudy }) {
  return (
    <div className="mt-14 overflow-hidden rounded-2xl border border-white/[0.1] bg-[#080b10]">
      {study.stack.map((g, i) => (
        <div
          key={g.group}
          data-cs-item
          className={`grid gap-8 p-7 md:p-9 lg:gap-14 ${
            g.tools?.length
              ? "lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]"
              : "lg:grid-cols-1"
          } ${i > 0 ? "border-t border-white/[0.08]" : ""}`}
        >
          {/* category + capabilities */}
          <div>
            <h3 className="flex items-center gap-3 font-display text-lg font-semibold tracking-[-0.02em] text-white">
              <span className="font-mono text-[10px] tabular-nums text-white/30">
                {String(i + 1).padStart(2, "0")}
              </span>
              {g.group}
            </h3>
            {g.items && g.items.length > 0 && (
              <ul className="mt-5 flex flex-wrap gap-2">
                {g.items.map((item) => (
                  <li
                    key={item}
                    className="rounded-full border border-white/[0.1] px-3 py-1.5 text-[13px] leading-none text-white/55"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            )}

            {/* Icon tiles where the brief describes capabilities rather
                than products — a concept mark, never a logo. */}
            {g.capabilities && g.capabilities.length > 0 && (
              /* One column when logo tiles share the band — the left
                 side is only 0.9fr there and three columns of tiles
                 would wrap every label. Three when it has the row. */
              <ul
                className={`mt-6 grid gap-2.5 sm:grid-cols-2 ${
                  g.tools?.length ? "lg:grid-cols-1" : "lg:grid-cols-3"
                }`}
              >
                {g.capabilities.map((c) => (
                  <li
                    key={c.name}
                    className="group/cap flex items-center gap-3 rounded-xl border border-white/[0.09] bg-[#070707] px-4 py-3.5 transition-colors duration-400 hover:border-[#4D9FFF]/35 hover:bg-[#0b1119]"
                  >
                    <span className="shrink-0 text-[#4D9FFF] transition-colors duration-300 group-hover/cap:text-[#CEDB58]">
                      <CapIcon name={c.icon} className="h-[1.15rem] w-[1.15rem]" />
                    </span>
                    <span className="text-[13px] leading-snug text-white/60 transition-colors duration-300 group-hover/cap:text-white">
                      {c.name}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Logo tiles, in the same dark hairline cell the services
              pages use for their stack grid. Individually bordered
              rather than a shared gap-px grid: tool counts vary per
              category, and a shared grid lights up its empty cells. */}
          {g.tools && g.tools.length > 0 && (
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {g.tools.map((t) => (
                <li
                  key={t.name}
                  className="group flex flex-col items-center justify-center gap-3 rounded-xl border border-white/[0.09] bg-[#070707] px-3 py-7 text-center transition-colors duration-400 hover:border-white/20 hover:bg-[#0b1119]"
                >
                  <TechIcon
                    name={t.icon}
                    className="h-8 w-8 transition-transform duration-400 group-hover:scale-110"
                  />
                  <span className="font-display text-[11px] font-medium leading-tight tracking-[-0.01em] text-white/60 transition-colors duration-300 group-hover:text-white">
                    {t.name}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      ))}
    </div>
  );
}

/* ————————————————————— The figure ledger —————————————————————
   Client-reported numbers read as a report, not a wall of tiles: the
   figures lead each row in one tabular column so the eye scans down
   them, grouped by the channel each one measures.

   One border (the panel) and one divider weight (between rows) — an
   earlier pass stacked per-row rules, dotted leaders and channel
   markers together and the section turned into noise. Mixed units
   (percentages, counts, impressions) sit together without a bar or a
   tile grid implying they are comparable. */
function FigureLedger({
  kpis,
  client,
}: {
  kpis: readonly Kpi[];
  client: string;
}) {
  /* Bucket by channel, preserving first-seen order. Figures with no
     group (a short board) fall into one unlabelled block. */
  const buckets: Array<{ name?: string; rows: Kpi[] }> = [];
  for (const k of kpis) {
    const found = buckets.find((b) => b.name === k.group);
    if (found) found.rows.push(k);
    else buckets.push({ name: k.group, rows: [k] });
  }

  return (
    <>
      <div
        data-cs-fade
        className="mt-14 rounded-2xl border border-white/[0.1] bg-[#080b10] p-7 md:p-10"
      >
        <div
          className={`grid gap-x-14 gap-y-10 ${
            buckets.length > 1 ? "lg:grid-cols-2" : ""
          }`}
        >
          {buckets.map((b) => (
            <div key={b.name ?? "all"}>
              {b.name && (
                <p className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.26em] text-white/45">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#CEDB58] shadow-[0_0_10px_rgba(206,219,88,0.7)]" />
                  {b.name}
                </p>
              )}
              <dl
                className={`divide-y divide-white/[0.08] ${b.name ? "mt-4" : ""}`}
              >
                {b.rows.map((k) => (
                  /* Value first visually, label second; DOM order stays
                     dt→dd so the definition list reads correctly. */
                  <div
                    key={k.label}
                    className="flex items-baseline gap-5 py-4 first:pt-0 last:pb-0"
                  >
                    <dt className="order-2 text-sm leading-snug text-white/60">
                      {k.label}
                    </dt>
                    <dd className="order-1 w-[5rem] shrink-0 font-display text-[clamp(1.5rem,2.4vw,1.95rem)] font-semibold leading-none tabular-nums tracking-[-0.04em] text-[#CEDB58] sm:w-24">
                      {k.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
      </div>
      <p
        data-cs-fade
        className="mt-5 font-mono text-[10px] uppercase tracking-[0.2em] text-white/30"
      >
        Figures as reported by {client}
      </p>
    </>
  );
}

/* ═══════════════════ §7 Business results ═══════════════════ */
export function Results({ study, num }: { study: CaseStudy; num: string }) {
  const { kpis, kpiNote, impact, performance } = study.results;

  return (
    <RevealSection
      id="case-results"
      className="scroll-mt-24 py-24 md:py-32"
      ariaLabel="Business impact"
    >
      <div className="wrap">
        <SectionHead
          num={num}
          label="What changed"
          title="Business impact"
          copy={kpiNote}
        />

        {/* Figure ledger — client-reported numbers only */}
        {kpis && kpis.length > 0 && <FigureLedger kpis={kpis} client={study.client} />}

        {/* business impact */}
        {impact && impact.length > 0 && (
          <div className="mt-16">
            {study.results.impactLayout === "timeline" ? (
              <ImpactTimeline
                impact={impact}
                backdrop={study.results.impactBackdrop}
              />
            ) : (
            /* Each outcome is carried by a ghosted index numeral and a
               concept mark rather than a paragraph alone — a study with
               no figures still needs something for the eye to land on.
               The numeral is decoration, not data: it counts outcomes,
               and is never mistaken for a measurement. */
            <ul className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {impact.map((r, i) => (
                <li
                  key={r.title}
                  data-cs-item
                  className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/[0.1] bg-[#080b10] p-7 transition-all duration-500 hover:border-[#CEDB58]/35 hover:bg-[#0b1119]"
                >
                  <span
                    aria-hidden
                    className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-[#CEDB58]/0 blur-3xl transition-colors duration-500 group-hover:bg-[#CEDB58]/[0.12]"
                  />
                  <span
                    aria-hidden
                    className="pointer-events-none absolute -top-5 right-1 font-display text-[5rem] font-semibold leading-none tracking-[-0.06em] tabular-nums text-white/[0.05] transition-colors duration-500 group-hover:text-white/[0.09]"
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>

                  {r.icon && (
                    <span className="relative mb-5 grid h-11 w-11 place-items-center rounded-xl border border-white/[0.1] bg-white/[0.03] text-[#CEDB58]">
                      <CapIcon name={r.icon} className="h-[1.35rem] w-[1.35rem]" />
                    </span>
                  )}

                  <h4 className="relative font-display text-lg font-semibold leading-snug tracking-[-0.02em] text-white">
                    {r.title}
                  </h4>
                  <p className="relative mt-3 flex-1 text-sm leading-relaxed text-white/50">
                    {r.copy}
                  </p>
                  <span
                    aria-hidden
                    className="relative mt-6 h-px w-full origin-left scale-x-0 bg-gradient-to-r from-[#CEDB58] to-transparent transition-transform duration-500 group-hover:scale-x-100"
                  />
                </li>
              ))}
            </ul>
            )}
          </div>
        )}

        {/* performance improvements */}
        {performance && performance.length > 0 && (
          <div
            data-cs-fade
            className="mt-16 rounded-2xl border border-white/[0.1] bg-[#080b10] p-7 md:p-10"
          >
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#4D9FFF]">
              Performance improvements
            </p>
            <div className="mt-6 max-w-3xl space-y-5">
              {performance.map((p, i) => (
                <p
                  key={i}
                  className={`leading-relaxed ${
                    i === 0
                      ? "font-display text-xl font-semibold tracking-[-0.02em] text-white md:text-2xl"
                      : "text-base text-white/55"
                  }`}
                >
                  {p}
                </p>
              ))}
            </div>
          </div>
        )}
      </div>
    </RevealSection>
  );
}

/* ═══════════════════ §8 Project gallery ═══════════════════
   The photographed plate is real; the grouped lists below are the
   shot index for each surface we delivered. Nothing is mocked up to
   look like a screenshot we cannot show. */
export function Gallery({ study, num }: { study: CaseStudy; num: string }) {
  const hasCaptures = study.gallery.some(
    (g) => g.shots?.length || g.combos?.length,
  );
  /* The host the laptop's address bar shows — the study's own live link,
     never a hardcoded one. */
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
          label="What we delivered"
          title="Project gallery"
          copy={`Every surface produced for ${study.client}, indexed by where it lives.`}
        />

        {/* Lead plate — the project photograph, shown only where the
            study has no real captures of the work. Once actual screens
            are in the gallery the photo is just a second hero. */}
        {!hasCaptures && (
          <div
            data-cs-fade
            className="relative mt-14 overflow-hidden rounded-2xl border border-white/[0.1]"
          >
            <div className="relative aspect-[16/9] w-full sm:aspect-[21/9]">
              <Image
                src={study.image}
                alt={study.imageAlt}
                fill
                sizes="(max-width: 1279px) 92vw, 1200px"
                className="object-cover"
              />
              <div
                aria-hidden
                className="absolute inset-0 bg-[linear-gradient(190deg,transparent_40%,rgba(7,7,7,0.8)_100%)]"
              />
            </div>
            <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-center justify-between gap-3 p-6">
              <p className="font-display text-lg font-semibold tracking-[-0.02em] text-white">
                {study.client}
              </p>
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#CEDB58]">
                {study.tags.join(" · ")}
              </p>
            </div>
          </div>
        )}

        {/* groups: real captures where we have them, a text index where
            we do not */}
        <div className="mt-12 space-y-14">
          {study.gallery.map((g) => (
            <div key={g.group} data-cs-fade>
              <p className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.26em] text-white/45">
                <RegistrationMark className="text-[#4D9FFF]/60" />
                {g.group}
              </p>

              {g.frame === "carousel" && g.combos && g.combos.length > 0 && (
                <DeviceCarousel combos={g.combos} siteUrl={siteUrl} />
              )}
              {g.shots && g.frame === "phone" && <PhoneRow shots={g.shots} />}
              {g.shots && g.frame !== "phone" && <PlateRow shots={g.shots} />}

              {/* Group lengths vary, so each entry carries its own border
                  rather than sharing a lit grid. */}
              {g.items && g.items.length > 0 && (
                <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {g.items.map((item, i) => (
                    <li
                      key={item}
                      data-cs-item
                      className="group flex items-center gap-4 rounded-xl border border-white/[0.09] bg-[#080b10] px-5 py-4 transition-all duration-400 hover:border-[#4D9FFF]/35 hover:bg-[#0b1119]"
                    >
                      <span className="font-mono text-[10px] tabular-nums text-white/25 transition-colors duration-300 group-hover:text-[#CEDB58]">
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

/* Mobile captures in a device frame, matching the phone drawn on the
   website-development hero so the site keeps one idea of what a phone
   looks like.

   The screen is pinned to 9/16 and the capture is object-top: the three
   files are 0.51–0.57 in aspect, so a taller frame would crop them
   horizontally and cut into the page content. At 9/16 the widest file
   loses ~1.5% off its sides and the narrower two crop from the bottom,
   which costs nothing — the top of the page is the part worth showing. */
function PhoneRow({ shots }: { shots: readonly GalleryShot[] }) {
  return (
    <ul className="mt-7 grid justify-items-center gap-8 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
      {shots.map((s) => (
        <li key={s.src} data-cs-item className="w-full max-w-[16rem]">
          <div className="relative rounded-[1.8rem] border border-white/15 bg-[#0d1117] p-1.5 shadow-[0_30px_60px_-24px_rgba(0,0,0,0.95)]">
            <div className="relative aspect-[9/16] w-full overflow-hidden rounded-[1.45rem]">
              <Image
                src={s.src}
                alt={s.alt}
                fill
                sizes="(max-width: 639px) 80vw, (max-width: 1023px) 40vw, 16rem"
                className="object-cover object-top"
              />
            </div>
            <span
              aria-hidden
              className="absolute left-1/2 top-[0.6rem] h-1 w-9 -translate-x-1/2 rounded-full bg-white/20"
            />
          </div>
          <p className="mt-4 text-center text-[13px] leading-snug text-white/55">
            {s.caption}
          </p>
        </li>
      ))}
    </ul>
  );
}

/* Creative laid out at a fixed size — banners, social posts.

   A justified row: each plate takes `flex-grow` equal to its own aspect
   ratio against `flex-basis: 0`, so widths come out proportional to
   aspect and every plate in the row lands on the same height. A 16:9
   banner and a 4:5 post sit together as one tidy band with nothing
   cropped and no letterboxing — putting them in equal columns instead
   is what made their heights disagree. Stacks to full width on narrow
   screens, where each simply keeps its own shape. */
function PlateRow({ shots }: { shots: readonly GalleryShot[] }) {
  /* Width is capped by the height the row would reach, not by a fixed
     max-width. Sizing purely by aspect against a fixed width means a
     lone portrait plate stretches the full column and becomes absurdly
     tall, while a 4:1 banner starves anything beside it. Solving for a
     target height instead keeps every row's plates at a sane size
     whatever mix of shapes it holds; the outer cap still applies. */
  const GAP = 16;
  const TARGET_HEIGHT = 420;
  const MAX_WIDTH = 896;
  const aspects = shots.map((s) => s.width / s.height);
  const totalAspect = aspects.reduce((sum, a) => sum + a, 0);
  const maxWidth = Math.min(
    MAX_WIDTH,
    Math.round(TARGET_HEIGHT * totalAspect + GAP * (shots.length - 1)),
  );

  /* When every plate is the same shape — a run of booklet pages, say —
     equal columns already produce equal heights, so a grid is the better
     container: it wraps, which a justified row cannot, and four plates
     crammed onto one line get too small to read. The justified row stays
     for mixed shapes, where matching heights has to be solved for. */
  const uniform = Math.max(...aspects) / Math.min(...aspects) < 1.15;
  const columns =
    shots.length === 1
      ? /* A lone plate takes the whole container — it has nothing to sit
           beside, so splitting the row into columns only shrinks it. The
           TARGET_HEIGHT cap above still keeps a tall shape in check. */
        "grid-cols-1"
      : shots.length === 2
        ? "grid-cols-1 sm:grid-cols-2"
        : shots.length === 3
          ? "grid-cols-2 sm:grid-cols-3"
          : shots.length === 4
            ? "grid-cols-2 lg:grid-cols-4"
            : "grid-cols-2 lg:grid-cols-3";

  return (
    <ul
      className={
        uniform
          ? `mx-auto mt-7 grid gap-4 ${columns}`
          : "mx-auto mt-7 flex flex-col gap-4 sm:flex-row"
      }
      style={{ maxWidth }}
    >
      {shots.map((s) => (
        <li
          key={s.src}
          data-cs-item
          className="min-w-0"
          /* Only the justified row needs the aspect-weighted grow; grid
             items ignore it, so it is left off there. */
          style={
            uniform ? undefined : { flexGrow: s.width / s.height, flexBasis: 0 }
          }
        >
          <div className="overflow-hidden rounded-2xl border border-white/[0.1] bg-[#080b10]">
            <Image
              src={s.src}
              alt={s.alt}
              width={s.width}
              height={s.height}
              sizes="(max-width: 639px) 92vw, 45vw"
              className="h-auto w-full"
            />
          </div>
          <p className="mt-3 text-[13px] leading-snug text-white/55">
            {s.caption}
          </p>
        </li>
      ))}
    </ul>
  );
}

/* ═══════════════════ §9 Closing + next study ═══════════════════ */
export function Closing({
  study,
  next,
}: {
  study: CaseStudy;
  next?: CaseStudy;
}) {
  const liveLink = study.meta.find((m) => m.href);

  return (
    <RevealSection
      className="relative isolate overflow-hidden py-24 md:py-32"
      ariaLabel="In closing"
    >
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden>
        <div className="absolute left-1/4 top-1/3 h-[28rem] w-[28rem] -translate-y-1/2 rounded-full bg-[#2A5FD9]/22 blur-[130px]" />
        <div className="absolute right-1/4 top-0 h-[20rem] w-[20rem] rounded-full bg-[#CEDB58]/[0.07] blur-[120px]" />
      </div>

      <div className="wrap">
        <h2
          data-cs-title
          className="max-w-[22ch] font-display text-[clamp(1.9rem,4.2vw,3.4rem)] font-semibold leading-[1.06] tracking-[-0.04em] text-white"
        >
          {study.closing.title}
        </h2>
        {/* One statement across several paragraphs — all set at the same
            size, no lead-in step. */}
        <div className="mt-7 max-w-3xl space-y-5">
          {study.closing.copy.map((p, i) => (
            <p
              key={i}
              data-cs-fade
              className="text-lg leading-relaxed text-white/75 md:text-xl"
            >
              {p}
            </p>
          ))}
        </div>

        <div data-cs-fade className="mt-10 flex flex-wrap items-center gap-4">
          <MagneticCta href="/contact">Start your project</MagneticCta>
          {liveLink && (
            <MagneticCta href={liveLink.href!} variant="ghost" external>
              Visit {liveLink.value}
            </MagneticCta>
          )}
        </div>

        {/* next study */}
        {next && (
          <Link
            data-cs-fade
            href={`/case-studies/${next.slug}`}
            className="group mt-20 flex flex-col gap-6 rounded-2xl border border-white/[0.1] bg-[#080b10] p-6 transition-all duration-500 hover:border-[#4D9FFF]/40 hover:bg-[#0b1119] sm:flex-row sm:items-center sm:gap-8 sm:p-7"
          >
            <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden rounded-xl sm:w-56">
              <Image
                src={next.image}
                alt=""
                fill
                sizes="224px"
                className={`transition-transform duration-700 ease-out group-hover:scale-[1.06] ${
                  next.imageFit === "contain"
                    ? "object-contain p-6"
                    : "object-cover"
                }`}
              />
            </div>
            <div className="flex-1">
              <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-white/40">
                Next case study
              </p>
              <p className="mt-3 font-display text-xl font-semibold tracking-[-0.025em] text-white sm:text-2xl">
                {next.client}
              </p>
              <p className="mt-2 max-w-lg text-sm leading-snug text-white/50">
                {next.excerpt}
              </p>
            </div>
            <span
              aria-hidden
              className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-white/15 text-white/60 transition-all duration-300 group-hover:border-transparent group-hover:bg-[#4D9FFF] group-hover:text-[#070707]"
            >
              →
            </span>
          </Link>
        )}
      </div>
    </RevealSection>
  );
}
