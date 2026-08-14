"use client";

import Image from "next/image";
import Link from "next/link";
import { CASE_STUDIES } from "./studies";
import { MagneticCta, RevealSection, SectionHead } from "./parts";

/* ————————————————————————————————————————————————————————————————
   CASE STUDIES INDEX — the file drawer. One wide row per study,
   photograph alternating sides so the eye keeps moving, and the
   client-reported figures surfacing only where the brief supplied
   them. Everything else stays qualitative on purpose.
   ———————————————————————————————————————————————————————————————— */

export function StudyIndex() {
  return (
    <RevealSection
      id="all-case-studies"
      className="scroll-mt-24 border-t border-white/[0.08] bg-white/[0.015] py-24 md:py-32"
      ariaLabel="All case studies"
    >
      <div className="wrap">
        <SectionHead
          num="01"
          label="Selected work"
          title="Projects on record"
          copy="Transportation, freight, logistics and brand production — the sectors where a clear digital system changes how quickly a business gets asked for a quote."
        />

        <ol className="mt-14 space-y-4">
          {CASE_STUDIES.map((s, i) => {
            const headline = s.results.kpis?.slice(0, 3);
            const flip = i % 2 === 1;
            /* Artwork is padded and shown whole; a photograph fills the
               panel and takes the wash that lifts the sector chip off
               it. A wordmark needs neither — there is nothing behind it
               to darken. */
            const contain = s.imageFit === "contain";

            return (
              <li key={s.slug} data-cs-item>
                <Link
                  href={`/case-studies/${s.slug}`}
                  className="group relative grid overflow-hidden rounded-2xl border border-white/[0.1] bg-[#080b10] transition-all duration-500 hover:border-[#4D9FFF]/40 hover:bg-[#0b1119] lg:grid-cols-2"
                >
                  {/* photograph */}
                  <div
                    className={`relative min-h-[15rem] overflow-hidden lg:min-h-[22rem] ${
                      flip ? "lg:order-2" : ""
                    }`}
                  >
                    <Image
                      src={s.image}
                      alt={s.imageAlt}
                      fill
                      sizes="(max-width: 1023px) 92vw, 50vw"
                      className={`transition-transform duration-700 ease-out group-hover:scale-[1.05] ${
                        contain
                          ? "object-contain p-10 sm:p-14 lg:p-16"
                          : "object-cover"
                      }`}
                    />
                    {!contain && (
                      <div
                        aria-hidden
                        className="absolute inset-0 bg-[linear-gradient(200deg,transparent_45%,rgba(7,7,7,0.7)_100%)]"
                      />
                    )}
                    <span className="absolute left-5 top-5 rounded-full border border-white/25 bg-black/35 px-3.5 py-1.5 font-mono text-[9px] uppercase tracking-[0.2em] text-white/90 backdrop-blur-md">
                      {s.sector}
                    </span>
                  </div>

                  {/* narrative */}
                  <div className="flex flex-col justify-between gap-8 p-7 md:p-10">
                    <div>
                      <p className="font-mono text-[10px] tabular-nums tracking-[0.24em] text-white/30">
                        {String(i + 1).padStart(2, "0")}
                      </p>
                      <h3 className="mt-4 font-display text-2xl font-semibold tracking-[-0.03em] text-white sm:text-3xl">
                        {s.client}
                      </h3>
                      <p className="mt-3 max-w-md text-base leading-relaxed text-white/55">
                        {s.excerpt}
                      </p>

                      {/* client-reported figures, where they exist */}
                      {headline && headline.length > 0 && (
                        <dl className="mt-7 grid grid-cols-3 gap-4 border-t border-white/[0.09] pt-6">
                          {headline.map((k) => (
                            <div key={k.label}>
                              <dt className="sr-only">{k.label}</dt>
                              <dd>
                                <span className="block font-display text-xl font-semibold tabular-nums tracking-[-0.03em] text-[#CEDB58] sm:text-2xl">
                                  {k.value}
                                </span>
                                <span className="mt-1.5 block text-[11px] leading-snug text-white/45">
                                  {k.label}
                                </span>
                              </dd>
                            </div>
                          ))}
                        </dl>
                      )}

                      <ul className="mt-7 flex flex-wrap gap-2">
                        {s.tags.map((t) => (
                          <li
                            key={t}
                            className="rounded-full border border-white/12 px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-white/45"
                          >
                            {t}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <span className="inline-flex items-center gap-3 text-sm font-medium text-white">
                      Read the case study
                      <span
                        aria-hidden
                        className="grid h-9 w-9 place-items-center rounded-full border border-white/15 text-white/60 transition-all duration-300 group-hover:border-transparent group-hover:bg-[#4D9FFF] group-hover:text-[#070707]"
                      >
                        →
                      </span>
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ol>
      </div>
    </RevealSection>
  );
}

/* ═══════════════════ Closing CTA ═══════════════════ */
export function IndexCta() {
  return (
    <RevealSection className="relative isolate overflow-hidden py-20 md:py-28">
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden>
        <div className="absolute left-1/4 top-1/2 h-[26rem] w-[26rem] -translate-y-1/2 rounded-full bg-[#2A5FD9]/25 blur-[130px]" />
        <div className="absolute right-1/4 top-0 h-[20rem] w-[20rem] rounded-full bg-[#CEDB58]/[0.08] blur-[120px]" />
      </div>
      <div className="wrap flex flex-col items-start gap-8 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2
            data-cs-title
            className="max-w-[20ch] font-display text-[clamp(1.7rem,3.4vw,2.7rem)] font-semibold leading-[1.08] tracking-[-0.035em] text-white"
          >
            Your project belongs in this drawer next.
          </h2>
          <p data-cs-fade className="mt-4 max-w-xl text-base leading-relaxed text-white/55">
            Tell us what the business needs to prove. We will show you what the
            work would look like, and what we would measure it against.
          </p>
        </div>
        <div data-cs-fade className="shrink-0">
          <MagneticCta href="/contact">Book a conversation</MagneticCta>
        </div>
      </div>
    </RevealSection>
  );
}
