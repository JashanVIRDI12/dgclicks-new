"use client";

import ContactForm from "@/components/contact/ContactForm";
import { CLOSING, FORM_BUDGETS, FORM_EXTRA_FIELDS, FORM_SERVICES } from "./data";
import { MagneticCta, RevealSection, Rich } from "./parts";

/* ————————————————————————————————————————————————————————————————
   §13 + §14 — the closing pitch and the consultation request. The
   intake sheet is the same ContactForm the /contact page uses, so the
   enquiry experience never drifts between the two; only the service
   options, the budget legend, the CTA label, and the extra questions
   are page-specific.

   The brief asks for phone, website, and current tools alongside the
   standard fields. They come through ContactForm's optional
   `extraFields`, so this is the only page that renders them — every
   other caller passes none and keeps the form it already had.
   ———————————————————————————————————————————————————————————————— */

export default function AiQuote() {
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
        <div className="absolute left-1/2 top-[14rem] h-[22rem] w-[30rem] -translate-x-1/2 rounded-full bg-[#5AD8C9]/[0.11] blur-[140px]" />
      </div>

      {/* ═══════════════ §13 Closing CTA ═══════════════ */}
      <RevealSection className="border-t border-white/[0.08] pb-8 pt-24 md:pt-32">
        <div className="wrap text-center">
          <p
            data-ai-fade
            className="font-mono text-[10px] uppercase tracking-[0.28em] text-white/40"
          >
            Get started with AI
          </p>
          <h2
            data-ai-title
            className="mx-auto mt-5 max-w-[22ch] font-display text-[clamp(2rem,4.6vw,3.6rem)] font-semibold leading-[1.06] tracking-[-0.04em] text-white"
          >
            {CLOSING.title}
          </h2>
          <p
            data-ai-fade
            className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-white/55 md:text-lg"
          >
            <Rich text={CLOSING.copy} />
          </p>
          <div
            data-ai-fade
            className="mt-9 flex flex-wrap items-center justify-center gap-4"
          >
            <MagneticCta href="#ai-quote">Book a free consultation</MagneticCta>
            <MagneticCta href="/contact" variant="ghost">
              Talk to an AI specialist
            </MagneticCta>
          </div>
        </div>
      </RevealSection>

      {/* ═══════════════ §14 Contact form ═══════════════ */}
      <RevealSection
        id="ai-quote"
        className="scroll-mt-24 pb-28 pt-14 md:pb-36"
        ariaLabel="Book a free AI consultation"
      >
        <div className="wrap" data-ai-fade>
          <ContactForm
            services={FORM_SERVICES}
            budgets={FORM_BUDGETS}
            budgetLegend="Indicative project budget"
            companyLabel="Company name"
            companyPlaceholder="Acme Inc."
            extraFields={FORM_EXTRA_FIELDS}
            ctaLabel="Book My Free AI Consultation"
            subjectPrefix="AI solutions enquiry"
            steps={[
              {
                n: "01",
                t: "We look at the problem",
                d: "Tell us where the time is going. A specialist reviews the workflow, the systems involved, and whether AI is genuinely the right answer.",
              },
              {
                n: "02",
                t: "A discovery call",
                d: "We walk you through what is worth automating, what should stay human, and what a practical first implementation looks like.",
              },
              {
                n: "03",
                t: "A scoped plan",
                d: "Use case, architecture, integrations, success criteria, and a realistic timeline — quoted against the actual work.",
              },
            ]}
          />
        </div>
      </RevealSection>
    </div>
  );
}
