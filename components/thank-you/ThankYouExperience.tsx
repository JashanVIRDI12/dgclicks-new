"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, Check, Contact, Mail, Phone } from "lucide-react";
import { useGSAP } from "@gsap/react";
import { gsap, SplitText, prefersReducedMotion } from "@/lib/gsap";
import { clockTime, takeArrival, trackLead, type Arrival } from "@/lib/lead";
import FlatOrder from "@/components/contact/FlatOrder";
import { CONTACT_EMAIL, CONTACT_PHONE } from "@/components/contact/ContactForm";
import type { OrderData } from "@/components/contact/work-order";

/* ————————————————————————————————————————————————————————————————
   THANK YOU — "received".

   The page fades in on the visitor's own work order, and a moment
   later the studio's round RECEIVED stamp comes down on it, with the
   time and the real reference.

   Then what happens now, as a live timeline (received → a human reads
   it → discovery call → proposal), how to make sure the reply lands,
   and two things worth reading while they wait.

   Tracking: this is a real page load of /thank-you/, and a fresh
   arrival pushes one `generate_lead` to the dataLayer (lib/lead.ts).
   A reload or a direct visit shows the plain version and pushes
   nothing. The page is noindex and kept out of the sitemap.
   ———————————————————————————————————————————————————————————————— */

const Stage = dynamic(() => import("@/components/contact/WorkOrderStage"), { ssr: false });

const FOG = "#A7BCD2";
const LIME = "#CEDB58";

export type ReadCard = {
  href: string;
  /** CSS aspect-ratio for the picture; both cards share one so they line up. */
  aspect: string;
  kicker: string;
  title: string;
  excerpt: string;
  image: string;
  imageAlt: string;
  cta: string;
};

function firstName(name: string) {
  const first = name.trim().split(/\s+/)[0] ?? "";
  return first.length > 24 ? "" : first;
}

export default function ThankYouExperience({ reads }: { reads: ReadCard[] }) {
  const ref = useRef<HTMLElement>(null);
  const [arrival, setArrival] = useState<Arrival | null>(null);
  const [use3D, setUse3D] = useState(false);
  const [still, setStill] = useState(false);
  const [stamped, setStamped] = useState(false);
  const [revealed, setRevealed] = useState(false);

  // Read the enquiry that just arrived (once), and count it (once).
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const room = window.matchMedia("(min-width: 1024px) and (min-height: 640px)").matches;
    let webgl = false;
    try {
      webgl = Boolean(document.createElement("canvas").getContext("webgl2"));
    } catch {
      webgl = false;
    }
    setStill(reduced);
    const a = takeArrival();
    if (a) {
      setArrival(a);
      setUse3D(webgl && room && !reduced);
      trackLead(a);
    }
    setRevealed(true);
  }, []);

  // Now the page shows what it should (their name, their card): fade it in.
  useEffect(() => {
    if (!revealed) return;
    const root = document.documentElement;
    if (!root.classList.contains("dg-arrive")) return;
    root.classList.remove("dg-arrive");
    root.classList.add("dg-arrived");
    const t = window.setTimeout(() => root.classList.remove("dg-arrived"), 700);
    return () => window.clearTimeout(t);
  }, [revealed]);

  // The RECEIVED stamp comes down once the card is in view (on a phone
  // it sits below the headline) — or straight away for reduced motion.
  const cardWrap = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!arrival) return;
    if (still) {
      setStamped(true);
      return;
    }
    let timer = 0;
    const el = cardWrap.current;
    if (!el) {
      timer = window.setTimeout(() => setStamped(true), 900);
      return () => window.clearTimeout(timer);
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        // In 3D, give the scene a beat to draw first.
        timer = window.setTimeout(() => setStamped(true), use3D ? 1100 : 600);
      },
      { threshold: 0.55 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearTimeout(timer);
    };
  }, [arrival, use3D, still]);

  const time = arrival ? clockTime(arrival.received) : "";
  const order: OrderData | null = useMemo(
    () =>
      arrival
        ? {
            name: arrival.name,
            company: arrival.company ?? "",
            email: arrival.email,
            phone: arrival.phone ?? "",
            service: arrival.service ?? "",
            message: arrival.message,
            focus: null,
            caret: false,
            ready: true,
            dated: arrival.dated,
            received: stamped ? { date: arrival.dated, time, reference: arrival.reference } : null,
          }
        : null,
    [arrival, stamped, time],
  );

  useGSAP(
    () => {
      if (!revealed || prefersReducedMotion()) return;
      const h = ref.current?.querySelector<HTMLElement>("[data-t-title]");
      if (h) {
        const split = new SplitText(h, { type: "lines", mask: "lines" });
        gsap
          .timeline({ defaults: { ease: "expo.out" } })
          .from(split.lines, { yPercent: 110, duration: 1.25, stagger: 0.1, onComplete: () => split.revert() }, 0.1)
          .from("[data-t-rise]", { y: 22, opacity: 0, duration: 0.95, stagger: 0.07 }, 0.4);
      }
      gsap.from("[data-t-track]", {
        scaleX: 0,
        transformOrigin: "left center",
        duration: 1.4,
        ease: "expo.out",
        scrollTrigger: { trigger: "[data-t-steps]", start: "top 85%", once: true },
      });
      gsap.from("[data-t-step]", {
        y: 26,
        opacity: 0,
        duration: 0.9,
        stagger: 0.09,
        ease: "expo.out",
        scrollTrigger: { trigger: "[data-t-steps]", start: "top 85%", once: true },
      });
      gsap.from("[data-t-read]", {
        y: 40,
        opacity: 0,
        duration: 1.1,
        stagger: 0.12,
        ease: "expo.out",
        scrollTrigger: { trigger: "[data-t-reads]", start: "top 82%", once: true },
      });
    },
    { scope: ref, dependencies: [revealed, Boolean(arrival)] },
  );

  const name = arrival ? firstName(arrival.name) : "";
  const correction = arrival
    ? `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`Correction to ${arrival.reference}`)}&body=${encodeURIComponent(
        `Hi Digi Clicks team,\n\nI just sent work order ${arrival.reference}. A correction:\n\n`,
      )}`
    : `mailto:${CONTACT_EMAIL}`;

  const steps = [
    {
      t: "Received",
      d: arrival ? `Today at ${time}. It’s in the team’s inbox.` : "Your brief lands in the team’s inbox.",
      state: "done" as const,
    },
    { t: "A human reads it", d: "And replies within one business day.", state: "now" as const },
    { t: "Discovery call", d: "We learn about your business, goals, audience, and challenges.", state: "next" as const },
    { t: "Strategy & proposal", d: "A customized roadmap aligned with your objectives.", state: "next" as const },
  ];

  return (
    <section ref={ref} className="relative bg-[#070D16] text-white">
      {/* The hero: the work order, received */}
      <div
        className={`mx-auto grid max-w-[1400px] gap-x-[5vw] gap-y-14 px-5 pb-[clamp(90px,13vh,140px)] pt-[clamp(120px,17vh,180px)] sm:px-8 lg:px-[4vw] ${
          arrival ? "lg:grid-cols-[minmax(0,1fr)_minmax(0,1.02fr)]" : ""
        }`}
      >
        <div className="min-w-0 self-center">
          <h1
            data-t-title
            className="max-w-[13ch] font-display text-[clamp(2.9rem,6vw,5.8rem)] font-medium leading-[0.96] tracking-[-0.04em] !text-white"
          >
            {arrival && name ? (
              <>
                <span className="block">Thank you,</span>
                <span className="block">{name}.</span>
              </>
            ) : (
              "Thank you."
            )}
          </h1>

          {arrival ? (
            <>
              <p data-t-rise className="mt-7 max-w-[32rem] font-display text-[clamp(1.35rem,1.9vw,1.75rem)] font-medium leading-[1.3] tracking-[-0.015em] text-white">
                Your work order landed with the team{time ? ` at ${time}` : ""}.
              </p>
              <p data-t-rise className="mt-4 max-w-[32rem] text-[17px] leading-[1.65]" style={{ color: FOG }}>
                A person reads every work order — expect a reply from a human within one business day, sent to{" "}
                <span className="text-white">{arrival.email}</span>.
              </p>
              <dl data-t-rise className="mt-8 flex flex-wrap gap-x-10 gap-y-4 border-t border-white/[0.1] pt-6 text-[14.5px]">
                <div>
                  <dt style={{ color: FOG }}>Reference</dt>
                  <dd className="mt-1 font-mono text-[15px] tracking-[0.04em] text-white">{arrival.reference}</dd>
                </div>
                {arrival.service && (
                  <div>
                    <dt style={{ color: FOG }}>About</dt>
                    <dd className="mt-1 text-white">{arrival.service}</dd>
                  </div>
                )}
                <div>
                  <dt style={{ color: FOG }}>Calling instead?</dt>
                  <dd className="mt-1">
                    <a href="tel:+16475497017" className="text-white underline decoration-[#CEDB58]/50 underline-offset-4 hover:decoration-[#CEDB58]">
                      {CONTACT_PHONE}
                    </a>
                    <span style={{ color: FOG }}> — quote the reference</span>
                  </dd>
                </div>
              </dl>
            </>
          ) : (
            <>
              <p data-t-rise className="mt-7 max-w-[34rem] font-display text-[clamp(1.35rem,1.9vw,1.75rem)] font-medium leading-[1.3] tracking-[-0.015em] text-white">
                If you’ve just sent us a message, it’s with the team.
              </p>
              <p data-t-rise className="mt-4 max-w-[34rem] text-[17px] leading-[1.65]" style={{ color: FOG }}>
                A human replies within one business day. Something urgent? Call{" "}
                <a href="tel:+16475497017" className="text-white underline decoration-[#CEDB58]/50 underline-offset-4">
                  {CONTACT_PHONE}
                </a>{" "}
                or email{" "}
                <a href={`mailto:${CONTACT_EMAIL}`} className="text-white underline decoration-[#CEDB58]/50 underline-offset-4">
                  {CONTACT_EMAIL}
                </a>
                .
              </p>
            </>
          )}

          <div data-t-rise className="mt-9 flex flex-wrap items-center gap-3">
            <Link
              href="/"
              className="group/b inline-flex h-14 items-center gap-3 rounded-full bg-[#CEDB58] pl-7 pr-2 text-[16px] font-medium text-[#0A1528] transition-colors duration-300 hover:bg-white"
            >
              Back to the homepage
              <span className="grid h-10 w-10 place-items-center rounded-full bg-[#0A1528] text-white transition-transform duration-300 group-hover/b:translate-x-0.5">
                <ArrowRight aria-hidden className="h-4 w-4" strokeWidth={1.75} />
              </span>
            </Link>
            <Link
              href={arrival ? "/case-studies/" : "/contact/"}
              className="inline-flex h-14 items-center rounded-full px-7 text-[16px] text-white ring-1 ring-white/20 transition-colors duration-300 hover:bg-white/[0.06]"
            >
              {arrival ? "See our work" : "Start a work order"}
            </Link>
          </div>
          {arrival && (
            <p data-t-rise className="mt-6 text-[14px]" style={{ color: FOG }}>
              Spotted a typo in what you sent?{" "}
              <a href={correction} className="text-white underline decoration-white/30 underline-offset-4 hover:decoration-[#CEDB58]">
                Send us a correction
              </a>
              .
            </p>
          )}
        </div>

        {arrival && order && (
          <div ref={cardWrap} className="relative min-w-0 lg:-mt-6 lg:h-[min(760px,calc(100svh-160px))]">
            {use3D ? (
              <div className="pointer-events-none absolute -inset-x-[10%] -inset-y-[5%]">
                <Stage data={order} />
              </div>
            ) : (
              <FlatOrder data={order} still={still} />
            )}
            <p aria-live="polite" className="sr-only">
              {stamped ? `Received at ${time}. Reference ${arrival.reference}.` : ""}
            </p>
          </div>
        )}
      </div>

      {/* What happens now */}
      <div className="mx-auto max-w-[1400px] px-5 pb-[clamp(110px,16vh,170px)] sm:px-8 lg:px-[4vw]">
        <div className="border-t border-white/[0.1] pt-10">
          <h2 className="font-display text-[clamp(1.6rem,2.4vw,2.2rem)] font-medium tracking-[-0.02em] !text-white">What happens now</h2>
          <ol data-t-steps className="relative mt-10 grid gap-9 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
            {/* The track: lime as far as it's got — past "received", into "a human reads it". */}
            <span aria-hidden className="absolute left-4 right-4 top-4 hidden h-px bg-white/[0.14] lg:block" />
            <span
              aria-hidden
              data-t-track
              className="absolute left-4 top-4 hidden h-px lg:block"
              style={{ width: "calc(25% + 12px)", background: LIME }}
            />
            {steps.map((s, i) => (
              <li key={s.t} data-t-step className="relative">
                <span
                  className={`relative grid h-8 w-8 place-items-center rounded-full ${
                    s.state === "done"
                      ? "bg-[#CEDB58] text-[#0A1528]"
                      : s.state === "now"
                        ? "bg-[#070D16] ring-2 ring-[#CEDB58]"
                        : "bg-[#070D16] ring-1 ring-white/25"
                  }`}
                >
                  {s.state === "done" ? (
                    <Check aria-hidden className="h-4 w-4" strokeWidth={2.25} />
                  ) : s.state === "now" ? (
                    <span aria-hidden className="h-2 w-2 rounded-full bg-[#CEDB58]" />
                  ) : (
                    <span className="font-mono text-[12px] text-white/60">{i + 1}</span>
                  )}
                </span>
                <p className="mt-4 text-[16.5px] font-medium text-white">
                  {s.t}
                  {s.state === "now" && (
                    <span className="ml-2 align-middle text-[12.5px] font-normal" style={{ color: LIME }}>
                      Next
                    </span>
                  )}
                </p>
                <p className="mt-1.5 max-w-[17rem] text-[14.5px] leading-[1.55]" style={{ color: FOG }}>
                  {s.d}
                </p>
              </li>
            ))}
          </ol>

          {/* Make sure the reply lands */}
          <div className="mt-16 grid gap-6 rounded-[20px] bg-white/[0.035] p-6 ring-1 ring-white/[0.08] sm:p-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
            <div className="flex gap-4">
              <Mail aria-hidden className="mt-1 h-5 w-5 shrink-0" style={{ color: LIME }} strokeWidth={1.75} />
              <div>
                <p className="text-[17px] font-medium text-white">Make sure our reply reaches you</p>
                <p className="mt-1.5 max-w-[40rem] text-[15px] leading-[1.6]" style={{ color: FOG }}>
                  It comes from {CONTACT_EMAIL}. Save us to your contacts and it lands in your inbox, not in spam.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              <a
                href="/digi-clicks.vcf"
                download="Digi Clicks.vcf"
                className="inline-flex h-12 items-center gap-2.5 rounded-full bg-white px-6 text-[15px] font-medium text-[#0A1528] transition-colors duration-300 hover:bg-[#CEDB58]"
              >
                <Contact aria-hidden className="h-4 w-4" strokeWidth={1.75} />
                Save our contact card
              </a>
              <a
                href="tel:+16475497017"
                className="inline-flex h-12 items-center gap-2.5 rounded-full px-6 text-[15px] text-white ring-1 ring-white/20 transition-colors duration-300 hover:bg-white/[0.06]"
              >
                <Phone aria-hidden className="h-4 w-4" strokeWidth={1.75} />
                {CONTACT_PHONE}
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* While you wait: a light sheet over the navy */}
      <div className="relative z-[1] rounded-t-[clamp(28px,3.4vw,52px)] bg-[#F4F6FA] pb-[clamp(150px,21vh,230px)] pt-[clamp(90px,13vh,140px)] text-[#0F1B2D]">
        <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-[4vw]">
          <h2 className="font-display text-[clamp(2rem,3.6vw,3.4rem)] font-medium leading-[1.02] tracking-[-0.035em] !text-[#0F1B2D]">
            While you wait
          </h2>
          <div data-t-reads className="mt-10 grid gap-6 md:grid-cols-2">
            {reads.map((r) => (
              <Link
                key={r.href}
                href={r.href}
                data-t-read
                className="group/r flex flex-col overflow-hidden rounded-[16px] bg-white shadow-[0_1px_0_rgba(15,27,45,0.06),0_24px_60px_-34px_rgba(15,27,45,0.35)] ring-1 ring-[#0F1B2D]/[0.06]"
              >
                <div className="relative overflow-hidden bg-[#E6EBF2]" style={{ aspectRatio: r.aspect }}>
                  <Image
                    src={r.image}
                    alt={r.imageAlt}
                    fill
                    sizes="(min-width: 768px) 46vw, 92vw"
                    className="object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/r:scale-[1.04]"
                  />
                </div>
                <div className="flex flex-1 flex-col p-6 sm:p-7">
                  <p className="text-[13.5px] text-[#46586C]">{r.kicker}</p>
                  <p className="mt-2 font-display text-[clamp(1.25rem,1.7vw,1.55rem)] font-medium leading-[1.2] tracking-[-0.015em] text-[#0F1B2D]">
                    {r.title}
                  </p>
                  <p className="mt-3 line-clamp-3 text-[15px] leading-[1.6] text-[#46586C]">{r.excerpt}</p>
                  <span className="mt-auto inline-flex items-center gap-2 pt-6 text-[15px] font-medium text-[#0F1B2D]">
                    {r.cta}
                    <ArrowUpRight
                      aria-hidden
                      className="h-4 w-4 transition-transform duration-300 group-hover/r:-translate-y-0.5 group-hover/r:translate-x-0.5"
                      strokeWidth={1.75}
                    />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
