"use client";

import ContactForm from "@/components/contact/ContactForm";
import { CLOSING, FORM_BUDGETS, FORM_SERVICES } from "./data";
import { RevealSection, Rich } from "./parts";

/* ————————————————————————————————————————————————————————————————
   §13 + §15 — the closing pitch and the strategy-call request. The
   intake sheet is the same ContactForm the /contact page uses, so the
   enquiry experience never drifts between the two; only the service
   options, the budget legend, and the CTA label are page-specific.
   ———————————————————————————————————————————————————————————————— */

export default function PmQuote() {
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
        <div className="absolute left-1/2 top-[8rem] h-[34rem] w-[46rem] -translate-x-1/2 rounded-full bg-[#2A5FD9]/22 blur-[150px]" />
        <div className="absolute left-1/2 top-[14rem] h-[22rem] w-[30rem] -translate-x-1/2 rounded-full bg-[#CEDB58]/[0.09] blur-[140px]" />
      </div>

      {/* ═══════════════ §13 Closing CTA ═══════════════ */}
      <RevealSection className="border-t border-white/[0.08] pb-8 pt-24 md:pt-32">
        <div className="wrap text-center">
          <h2
            data-pm-title
            className="mx-auto max-w-[20ch] font-display text-[clamp(2rem,4.6vw,3.6rem)] font-semibold leading-[1.06] tracking-[-0.04em] text-white"
          >
            {CLOSING.title}
          </h2>
          <p
            data-pm-fade
            className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-white/55 md:text-lg"
          >
            <Rich text={CLOSING.copy} />
          </p>
        </div>
      </RevealSection>

      {/* ═══════════════ §15 Contact form ═══════════════ */}
      <RevealSection
        id="pm-quote"
        className="scroll-mt-24 pb-28 pt-14 md:pb-36"
        ariaLabel="Request a performance marketing strategy call"
      >
        <div className="wrap" data-pm-fade>
          <ContactForm
            services={FORM_SERVICES}
            budgets={FORM_BUDGETS}
            budgetLegend="Monthly media budget"
            ctaLabel="Request My Strategy Call"
            subjectPrefix="Performance marketing enquiry"
            steps={[
              {
                n: "01",
                t: "We review your accounts",
                d: "A specialist looks at your current campaigns, tracking, and conversion journey — or at the market, if you have not run paid yet.",
              },
              {
                n: "02",
                t: "A strategy call",
                d: "We walk you through where budget is leaking, which channels fit the offer, and what we would prioritise first.",
              },
              {
                n: "03",
                t: "A scoped plan",
                d: "Channels, campaign structure, measurement, and reporting you can hold us to — quoted against the actual work.",
              },
            ]}
          />
        </div>
      </RevealSection>
    </div>
  );
}
