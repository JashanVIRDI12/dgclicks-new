"use client";

import ContactForm from "@/components/contact/ContactForm";
import { CLOSING, FORM_BUDGETS, FORM_SERVICES } from "./data";
import { MagneticCta, RevealSection, Rich } from "./parts";

/* ————————————————————————————————————————————————————————————————
   §12 + §13 — the closing pitch and the project request. The intake
   sheet is the same ContactForm the /contact page uses, so the enquiry
   experience never drifts between the two; only the service options,
   the budget legend, and the CTA label are page-specific.
   ———————————————————————————————————————————————————————————————— */

export default function CdQuote() {
  return (
    <div className="relative isolate">
      {/* One glow behind both the closing pitch and the intake sheet, masked so
          it dies out at either end. Clipping it per-section leaves a hard
          accent-to-black seam exactly where the CTA meets the form. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[52rem] overflow-hidden"
        style={{
          maskImage:
            "linear-gradient(to bottom, transparent 0%, black 30%, black 58%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(to bottom, transparent 0%, black 30%, black 58%, transparent 100%)",
        }}
      >
        <div className="absolute left-1/2 top-[8rem] h-[34rem] w-[46rem] -translate-x-1/2 rounded-full bg-[#D96A4A]/22 blur-[150px]" />
        <div className="absolute left-1/2 top-[14rem] h-[22rem] w-[30rem] -translate-x-1/2 rounded-full bg-[#F2996F]/[0.1] blur-[140px]" />
      </div>

      {/* ═══════════════ §12 Closing CTA ═══════════════ */}
      <RevealSection className="border-t border-white/[0.08] pb-8 pt-24 md:pt-32">
        <div className="wrap text-center">
          <h2
            data-cd-title
            className="mx-auto max-w-[22ch] font-display text-[clamp(2rem,4.6vw,3.6rem)] font-semibold leading-[1.06] tracking-[-0.04em] text-white"
          >
            {CLOSING.title}
          </h2>
          <p
            data-cd-fade
            className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-white/55 md:text-lg"
          >
            <Rich text={CLOSING.copy} />
          </p>
          <div
            data-cd-fade
            className="mt-9 flex flex-wrap items-center justify-center gap-4"
          >
            <MagneticCta href="/contact">Request a call</MagneticCta>
            <MagneticCta href="/case-studies" variant="ghost">
              View our portfolio
            </MagneticCta>
          </div>
        </div>
      </RevealSection>

      {/* ═══════════════ §13 Contact form ═══════════════ */}
      <RevealSection
        id="cd-quote"
        className="scroll-mt-24 pb-28 pt-14 md:pb-36"
        ariaLabel="Start a creative design project"
      >
        <div className="wrap" data-cd-fade>
          <ContactForm
            services={FORM_SERVICES}
            budgets={FORM_BUDGETS}
            budgetLegend="Project budget"
            ctaLabel="Request My Design Quote"
            subjectPrefix="Creative design enquiry"
            steps={[
              {
                n: "01",
                t: "We review the brief",
                d: "A designer looks at what you need made, where it has to work, and what already exists — usually within one business day.",
              },
              {
                n: "02",
                t: "A creative call",
                d: "We walk you through the direction we would take, the deliverables we would recommend, and how many revision rounds it needs.",
              },
              {
                n: "03",
                t: "A scoped quote",
                d: "Clear deliverables, file formats, a realistic schedule, and a price quoted against the actual work.",
              },
            ]}
          />
        </div>
      </RevealSection>
    </div>
  );
}
