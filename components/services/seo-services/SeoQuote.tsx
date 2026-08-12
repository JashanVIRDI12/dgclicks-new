"use client";

import ContactForm from "@/components/contact/ContactForm";
import { CLOSING, FORM_BUDGETS, FORM_SERVICES } from "./data";
import { RevealSection, Rich } from "./parts";

/* ————————————————————————————————————————————————————————————————
   §12 + §14 — the closing pitch and the consultation request. The
   intake sheet is the same ContactForm the /contact page uses, so the
   enquiry experience never drifts between the two; only the service
   options, the budget legend, and the CTA label are page-specific.
   ———————————————————————————————————————————————————————————————— */

export default function SeoQuote() {
  return (
    <div className="relative isolate">
      {/* One glow behind both the closing pitch and the intake sheet, masked so
          it dies out at either end. Clipping it per-section left a hard blue-to
          -black seam exactly where the CTA meets the form. */}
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
        <div className="absolute left-1/2 top-[8rem] h-[34rem] w-[46rem] -translate-x-1/2 rounded-full bg-[#2A5FD9]/25 blur-[150px]" />
      </div>

      {/* ═══════════════ §12 Closing CTA ═══════════════ */}
      <RevealSection className="border-t border-white/[0.08] pb-8 pt-24 md:pt-32">
        <div className="wrap text-center">
          <h2
            data-seo-title
            className="mx-auto max-w-[20ch] font-display text-[clamp(2rem,4.6vw,3.6rem)] font-semibold leading-[1.06] tracking-[-0.04em] text-white"
          >
            {CLOSING.title}
          </h2>
          <p
            data-seo-fade
            className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-white/55 md:text-lg"
          >
            <Rich text={CLOSING.copy} />
          </p>
        </div>
      </RevealSection>

      {/* ═══════════════ §14 Contact form ═══════════════ */}
      <RevealSection
        id="seo-quote"
        className="scroll-mt-24 pb-28 pt-14 md:pb-36"
        ariaLabel="Start growing your organic visibility"
      >
        <div className="wrap" data-seo-fade>
          <ContactForm
            services={FORM_SERVICES}
            budgets={FORM_BUDGETS}
            budgetLegend="Monthly marketing budget"
            ctaLabel="Request My SEO Consultation"
            subjectPrefix="SEO enquiry"
            steps={[
              {
                n: "01",
                t: "We review your site",
                d: "A specialist looks at your current visibility, technical health, and competitive position — usually within one business day.",
              },
              {
                n: "02",
                t: "A findings call",
                d: "We walk you through what is holding the site back, where the opportunity is, and what we would prioritise first.",
              },
              {
                n: "03",
                t: "A scoped roadmap",
                d: "Clear deliverables, a realistic timeline, and reporting you can hold us to — quoted against the actual work.",
              },
            ]}
          />
        </div>
      </RevealSection>
    </div>
  );
}
