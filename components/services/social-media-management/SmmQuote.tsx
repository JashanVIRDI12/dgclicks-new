"use client";

import ContactForm from "@/components/contact/ContactForm";
import { CLOSING, FORM_BUDGETS, FORM_SERVICES } from "./data";
import { RevealSection, Rich } from "./parts";

/* ————————————————————————————————————————————————————————————————
   §13 + §14 — the closing pitch and the consultation request. The
   intake sheet is the same ContactForm the /contact page uses, so the
   enquiry experience never drifts between the two; only the service
   options, the budget legend, and the CTA label are page-specific.
   ———————————————————————————————————————————————————————————————— */

export default function SmmQuote() {
  return (
    <div className="relative isolate">
      {/* One glow behind both the closing pitch and the intake sheet, masked so
          it dies out at either end. Clipping it per-section left a hard
          violet-to-black seam exactly where the CTA meets the form. */}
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
        <div className="absolute left-1/2 top-[8rem] h-[34rem] w-[46rem] -translate-x-1/2 rounded-full bg-[#5B45D6]/25 blur-[150px]" />
      </div>

      {/* ═══════════════ §13 Closing CTA ═══════════════ */}
      <RevealSection className="border-t border-white/[0.08] pb-8 pt-24 md:pt-32">
        <div className="wrap text-center">
          <h2
            data-smm-title
            className="mx-auto max-w-[20ch] font-display text-[clamp(2rem,4.6vw,3.6rem)] font-semibold leading-[1.06] tracking-[-0.04em] text-white"
          >
            {CLOSING.title}
          </h2>
          <p
            data-smm-fade
            className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-white/55 md:text-lg"
          >
            <Rich text={CLOSING.copy} />
          </p>
        </div>
      </RevealSection>

      {/* ═══════════════ §14 Contact form ═══════════════ */}
      <RevealSection
        id="smm-quote"
        className="scroll-mt-24 pb-28 pt-14 md:pb-36"
        ariaLabel="Tell us about your social media goals"
      >
        <div className="wrap" data-smm-fade>
          <p
            className="mx-auto mb-10 max-w-2xl text-center text-sm leading-relaxed text-white/50"
          >
            Share your current platforms, business objectives, target audience,
            and challenges. Our team will review your requirements and recommend
            a suitable approach.
          </p>
          <ContactForm
            services={FORM_SERVICES}
            budgets={FORM_BUDGETS}
            budgetLegend="Monthly marketing budget"
            ctaLabel="Request A Call"
            subjectPrefix="Social media enquiry"
            steps={[
              {
                n: "01",
                t: "We review your accounts",
                d: "A specialist looks at your current profiles, content, and engagement — usually within one business day.",
              },
              {
                n: "02",
                t: "A strategy call",
                d: "We walk you through what is working, where the gaps are, and which platforms deserve the budget first.",
              },
              {
                n: "03",
                t: "A scoped monthly plan",
                d: "Platforms, posting frequency, creative formats, engagement scope, and reporting — quoted against the actual work.",
              },
            ]}
          />
        </div>
      </RevealSection>
    </div>
  );
}
