"use client";

import ContactForm from "@/components/contact/ContactForm";
import { FORM_BUDGETS, FORM_SERVICES } from "./data";
import { RevealSection } from "./parts";

/* ————————————————————————————————————————————————————————————————
   §14 + §15 — the closing pitch and the quote request. The intake
   sheet is the same ContactForm the /contact page uses, so the
   enquiry experience never drifts between the two; only the service
   options, the budget legend, and the CTA label are page-specific.
   ———————————————————————————————————————————————————————————————— */

export default function WebDevQuote() {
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

      {/* ═══════════════ §14 Closing CTA ═══════════════ */}
      <RevealSection className="border-t border-white/[0.08] pb-8 pt-24 md:pt-32">
        <div className="wrap text-center">
          <h2
            data-wd-title
            className="mx-auto max-w-[20ch] font-display text-[clamp(2rem,4.6vw,3.6rem)] font-semibold leading-[1.06] tracking-[-0.04em] text-white"
          >
            Ready to build a website that drives results?
          </h2>
          <p
            data-wd-fade
            className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-white/55 md:text-lg"
          >
            Let&apos;s create a professional website that strengthens your brand,
            attracts the right audience, and helps turn more visitors into
            customers.
          </p>
        </div>
      </RevealSection>

      {/* ═══════════════ §15 Quote form ═══════════════ */}
      <RevealSection
        id="website-quote"
        className="scroll-mt-24 pb-28 pt-14 md:pb-36"
        ariaLabel="Request a website quote"
      >
        <div className="wrap" data-wd-fade>
          <ContactForm
            services={FORM_SERVICES}
            budgets={FORM_BUDGETS}
            budgetLegend="Project budget"
            ctaLabel="Get My Free Proposal"
            subjectPrefix="Website project enquiry"
            steps={[
              {
                n: "01",
                t: "We read the brief",
                d: "A human reviews your goals, pages, and timeline — usually within one business day.",
              },
              {
                n: "02",
                t: "A scoped proposal",
                d: "Fixed deliverables, a realistic schedule, and a quote based on the actual work.",
              },
              {
                n: "03",
                t: "Kickoff",
                d: "Discovery, sitemap, and design start — with one accountable team through launch.",
              },
            ]}
          />
        </div>
      </RevealSection>
    </div>
  );
}
