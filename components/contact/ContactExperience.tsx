"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { AlertCircle, ArrowRight, ArrowUpRight, Mail, MapPin, Phone, RotateCw } from "lucide-react";
import { useGSAP } from "@gsap/react";
import { gsap, ScrollTrigger, SplitText, prefersReducedMotion } from "@/lib/gsap";
import { datedToday, goToThankYou, sendLead, type Lead } from "@/lib/lead";
import { CONTACT_ADDRESS, CONTACT_EMAIL, CONTACT_PHONE } from "./ContactForm";
import FlatOrder from "./FlatOrder";
import type { OrderData, OrderField } from "./work-order";

/* ————————————————————————————————————————————————————————————————
   CONTACT — "the work order".

   The visitor's brief becomes a real object. Beside the form, a printed
   work order hangs in 3D and fills in as they type: their name typed
   onto the stock, the service swiped with a lime highlighter, the brief
   on its ruled lines — and once a name and an email are in (the brief is
   optional), READY TO SEND is rubber-stamped into its status box.

   Send, and the card turns square and holds still while the server
   (EmailJS, via lib/lead.ts) sends the email. The moment
   it has gone, the page fades to /thank-you/ — a real page view for
   tracking. If it didn't go, nothing is lost: the brief stays in the
   form, with Try again and a one-tap email fallback.

   Phones, short screens and reduced motion get the same card, flat.
   ———————————————————————————————————————————————————————————————— */

const Stage = dynamic(() => import("./WorkOrderStage"), { ssr: false });

const SERVICES = [
  "Website Development",
  "SEO",
  "Performance Marketing",
  "Social Media",
  "Creative Design",
  "AI Solutions",
  "Not sure yet",
] as const;

const STEPS = [
  { t: "Discovery call", d: "We learn about your business, goals, audience, and challenges." },
  { t: "Strategy & proposal", d: "A customized roadmap aligned with your objectives." },
  { t: "We get to work", d: "Design, development, and execution with full transparency." },
];

const FOG = "#A7BCD2";
const LIME = "#CEDB58";

type Form = { name: string; email: string; phone: string; company: string; service: string; message: string };
const EMPTY: Form = { name: "", email: "", phone: "", company: "", service: "", message: "" };
type Status = "idle" | "sending" | "error" | "sent";

/* ——— A field: label, input, a lime rule when it's being written ——— */
function Field({ id, label, hint, children }: { id: string; label: string; hint?: string; children: ReactNode }) {
  return (
    <div className="group/f relative">
      <label htmlFor={id} className="flex items-baseline justify-between gap-3 text-[13.5px]" style={{ color: FOG }}>
        <span>{label}</span>
        {hint && <span className="text-[12.5px] text-white/35">{hint}</span>}
      </label>
      {children}
      <span aria-hidden className="absolute inset-x-0 bottom-0 h-px bg-white/[0.14]" />
      <span
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-[2px] origin-left scale-x-0 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-focus-within/f:scale-x-100"
        style={{ background: LIME }}
      />
    </div>
  );
}

const INPUT =
  "mt-2 block w-full bg-transparent pb-3 font-display text-[clamp(1.15rem,1.5vw,1.4rem)] font-medium tracking-[-0.01em] text-white placeholder:text-white/25 focus:outline-none disabled:opacity-60";

export default function ContactExperience() {
  const ref = useRef<HTMLElement>(null);
  const openedAt = useRef(0);
  const sendInFlight = useRef(false);
  const fallback = useRef<number | undefined>(undefined);
  const [form, setForm] = useState<Form>(EMPTY);
  const [trap, setTrap] = useState("");
  const [focus, setFocus] = useState<OrderField | null>(null);
  const [caret, setCaret] = useState(true);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [sentRef, setSentRef] = useState("");
  const [slow, setSlow] = useState(false);
  const [use3D, setUse3D] = useState(false);
  const [still, setStill] = useState(false);
  const [dated, setDated] = useState("");

  // Name and email are enough to send; the brief is optional (for now).
  const valid = Boolean(form.name.trim()) && /^\S+@\S+\.\S+$/.test(form.email.trim());
  const set = (k: keyof Form) => (v: string) => setForm((f) => ({ ...f, [k]: v }));
  const sending = status === "sending";

  useEffect(() => {
    openedAt.current = Date.now();
    setDated(datedToday());
  }, []);

  /* An offer elsewhere on the site (a blog article's audit) can arrive with
     the work order started: `?service=` picks the matching chip, `?brief=`
     drafts the brief. Both stay editable; an unknown service is ignored. */
  useEffect(() => {
    try {
      const q = new URLSearchParams(window.location.search);
      const service = q.get("service") ?? "";
      const brief = (q.get("brief") ?? "").slice(0, 600);
      const known = (SERVICES as readonly string[]).includes(service);
      if (known || brief) {
        setForm((f) => ({
          ...f,
          service: known ? service : f.service,
          message: f.message || brief,
        }));
      }
    } catch {
      /* malformed query: start blank */
    }
  }, []);

  // 3D only where it has room, motion and WebGL.
  useEffect(() => {
    const room = window.matchMedia("(min-width: 1024px) and (min-height: 640px)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let webgl = false;
    try {
      webgl = Boolean(document.createElement("canvas").getContext("webgl2"));
    } catch {
      webgl = false;
    }
    const update = () => {
      setUse3D(webgl && room.matches && !reduced.matches);
      setStill(reduced.matches);
    };
    update();
    room.addEventListener("change", update);
    reduced.addEventListener("change", update);
    return () => {
      room.removeEventListener("change", update);
      reduced.removeEventListener("change", update);
    };
  }, []);

  // Back from the thank-you page (restored from memory): a fresh order.
  useEffect(() => {
    const onShow = (e: PageTransitionEvent) => {
      if (!e.persisted) return;
      window.clearTimeout(fallback.current);
      sendInFlight.current = false;
      document.documentElement.classList.remove("dg-leave");
      setForm(EMPTY);
      setStatus("idle");
      setError("");
      openedAt.current = Date.now();
    };
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);

  // The caret on the card blinks while a line is being written.
  useEffect(() => {
    if (!focus) return;
    setCaret(true);
    const t = window.setInterval(() => setCaret((c) => !c), 530);
    return () => window.clearInterval(t);
  }, [focus]);

  const order: OrderData = useMemo(
    () => ({ ...form, focus, caret: Boolean(focus) && caret, ready: valid, dated }),
    [form, focus, caret, valid, dated],
  );

  const mailto = useMemo(() => {
    const details = [
      form.company.trim() && `Company / website: ${form.company.trim()}`,
      form.phone.trim() && `Phone: ${form.phone.trim()}`,
      form.service && `Service: ${form.service}`,
    ].filter(Boolean);
    const body = [
      "Hi Digi Clicks team,",
      "",
      ...(form.message.trim() ? [form.message.trim(), ""] : []),
      `— ${form.name.trim()}`,
      ...details,
    ].join("\n");
    return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`New enquiry — ${form.name.trim() || "website"}`)}&body=${encodeURIComponent(body)}`;
  }, [form]);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const h = ref.current?.querySelector<HTMLElement>("[data-c-title]");
      if (!h) return;
      const split = new SplitText(h, { type: "lines", mask: "lines" });
      gsap
        .timeline({ delay: 0.15, defaults: { ease: "expo.out" } })
        .from(split.lines, { yPercent: 110, duration: 1.2, stagger: 0.09, onComplete: () => split.revert() })
        .from("[data-c-rise]", { y: 22, opacity: 0, duration: 0.9, stagger: 0.06 }, 0.35)
        .from("[data-c-stage-inner]", { opacity: 0, y: 40, duration: 1.4 }, 0.3);
      // The work order stays beside the form while it's being filled in.
      // (CSS sticky can't hold inside the smooth-scroll wrapper.)
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px)", () => {
        const stage = ref.current?.querySelector<HTMLElement>("[data-c-stage]");
        ScrollTrigger.create({
          trigger: stage,
          start: "top 88px",
          // Let go just before the card would reach "What happens next".
          endTrigger: "[data-c-after]",
          end: () => `top ${88 + (stage?.offsetHeight ?? 0) + 32}px`,
          pin: true,
          pinSpacing: false,
          invalidateOnRefresh: true,
        });
      });
      gsap.from("[data-c-after] > *", {
        y: 24,
        opacity: 0,
        duration: 0.9,
        stagger: 0.08,
        ease: "expo.out",
        scrollTrigger: { trigger: "[data-c-after]", start: "top 86%", once: true },
      });
    },
    { scope: ref },
  );

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!valid || sendInFlight.current) return;
    sendInFlight.current = true;
    setStatus("sending");
    setFocus(null);
    setError("");
    const lead: Lead = {
      form: "contact",
      name: form.name.trim(),
      email: form.email.trim(),
      company: form.company.trim(),
      phone: form.phone.trim(),
      service: form.service,
      message: form.message.trim(),
    };
    try {
      const receipt = await sendLead(lead, openedAt.current, trap);
      goToThankYou({ ...lead, ...receipt, dated: dated || datedToday() });
      // If the thank-you page somehow never loads, say so here instead.
      fallback.current = window.setTimeout(() => {
        document.documentElement.classList.remove("dg-leave");
        setSentRef(receipt.reference);
        setStatus("sent");
      }, 5000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "It didn’t go through.");
      setStatus("error");
    } finally {
      sendInFlight.current = false;
    }
  };

  // A slow mail server: say it's still going rather than look stuck.
  useEffect(() => {
    if (!sending) {
      setSlow(false);
      return;
    }
    const t = window.setTimeout(() => setSlow(true), 6000);
    return () => window.clearTimeout(t);
  }, [sending]);

  // A failed send: the note takes focus so it's heard, and seen.
  const errorRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (status === "error") errorRef.current?.focus();
  }, [status]);

  return (
    <section ref={ref} className="relative bg-[#070D16] pb-[clamp(120px,17vh,190px)] pt-[clamp(120px,17vh,180px)] text-white">
      <div className="mx-auto grid max-w-[1400px] gap-x-[5vw] gap-y-16 px-5 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.02fr)] lg:px-[4vw]">
        {/* The brief */}
        <div data-c-brief className="min-w-0">
          <h1
            data-c-title
            className="max-w-[12ch] font-display text-[clamp(2.7rem,5.4vw,5.4rem)] font-medium leading-[0.98] tracking-[-0.035em] !text-white"
          >
            Have something in mind? Let’s talk.
          </h1>
          <p data-c-rise className="mt-6 max-w-[34rem] text-[17px] leading-[1.65]" style={{ color: FOG }}>
            Bring us the challenge, opportunity, or idea. We’ll ask the right questions, explore what makes sense, and
            help turn the conversation into a clear next step.
          </p>

          {status === "sent" ? (
            <div role="status" className="mt-[clamp(40px,7vh,72px)] max-w-[34rem] rounded-[20px] bg-white/[0.04] p-7 ring-1 ring-white/[0.1]">
              <p className="font-display text-[clamp(1.6rem,2.4vw,2.2rem)] font-medium leading-[1.12] tracking-[-0.02em] text-white">
                Your work order is with the team.
              </p>
              <p className="mt-3 text-[15.5px] leading-[1.6]" style={{ color: FOG }}>
                Reference {sentRef}. A human replies within one business day.{" "}
                <a href="/thank-you/" className="text-white underline decoration-[#CEDB58]/60 underline-offset-4">
                  See what happens next
                </a>
                .
              </p>
            </div>
          ) : (
            <form onSubmit={submit} noValidate className="mt-[clamp(40px,7vh,72px)]" aria-describedby="c-status" aria-busy={sending}>
              <fieldset disabled={sending} className="space-y-8">
                <legend className="sr-only">Your work order</legend>
                <div data-c-rise className="grid gap-8 sm:grid-cols-2">
                  <Field id="c-name" label="Your name" hint="Required">
                    <input
                      id="c-name"
                      name="name"
                      className={INPUT}
                      value={form.name}
                      onChange={(e) => set("name")(e.target.value)}
                      onFocus={() => setFocus("name")}
                      onBlur={() => setFocus(null)}
                      placeholder="Jane Doe"
                      autoComplete="name"
                      maxLength={80}
                      required
                    />
                  </Field>
                  <Field id="c-email" label="Email" hint="Required">
                    <input
                      id="c-email"
                      name="email"
                      type="email"
                      inputMode="email"
                      className={INPUT}
                      value={form.email}
                      onChange={(e) => set("email")(e.target.value)}
                      onFocus={() => setFocus("email")}
                      onBlur={() => setFocus(null)}
                      placeholder="jane@company.com"
                      autoComplete="email"
                      maxLength={120}
                      required
                    />
                  </Field>
                </div>
                <div data-c-rise className="grid gap-8 sm:grid-cols-2">
                  <Field id="c-company" label="Company / website" hint="Optional">
                    <input
                      id="c-company"
                      name="organization"
                      className={INPUT}
                      value={form.company}
                      onChange={(e) => set("company")(e.target.value)}
                      onFocus={() => setFocus("company")}
                      onBlur={() => setFocus(null)}
                      placeholder="company.com"
                      autoComplete="organization"
                      maxLength={80}
                    />
                  </Field>
                  <Field id="c-phone" label="Phone" hint="Optional">
                    <input
                      id="c-phone"
                      name="tel"
                      type="tel"
                      inputMode="tel"
                      className={INPUT}
                      value={form.phone}
                      onChange={(e) => set("phone")(e.target.value)}
                      onFocus={() => setFocus("phone")}
                      onBlur={() => setFocus(null)}
                      placeholder="(647) 000-0000"
                      autoComplete="tel"
                      maxLength={30}
                    />
                  </Field>
                </div>

                <fieldset data-c-rise>
                  <legend className="text-[13.5px]" style={{ color: FOG }}>
                    What can we help with?
                  </legend>
                  <div className="mt-3.5 flex flex-wrap gap-2">
                    {SERVICES.map((s) => {
                      const on = form.service === s;
                      return (
                        <button
                          key={s}
                          type="button"
                          aria-pressed={on}
                          onClick={() => set("service")(on ? "" : s)}
                          onFocus={() => setFocus("service")}
                          onBlur={() => setFocus(null)}
                          className={`inline-flex h-10 items-center gap-2 rounded-full px-4 text-[14px] transition-[background-color,color,box-shadow] duration-300 ${
                            on ? "bg-white text-[#0A1528]" : "text-white/85 ring-1 ring-white/15 hover:bg-white/[0.06] hover:ring-white/30"
                          }`}
                        >
                          {on && <span aria-hidden className="h-2 w-2 rounded-full" style={{ background: LIME }} />}
                          {s}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                <div data-c-rise>
                  <Field id="c-message" label="The brief" hint="Optional">
                    <textarea
                      id="c-message"
                      name="message"
                      className={`${INPUT} min-h-[120px] resize-none leading-[1.45]`}
                      value={form.message}
                      onChange={(e) => {
                        set("message")(e.target.value);
                        e.target.style.height = "auto";
                        e.target.style.height = `${Math.min(e.target.scrollHeight, 320)}px`;
                      }}
                      onFocus={() => setFocus("message")}
                      onBlur={() => setFocus(null)}
                      placeholder="What would you like to achieve? Goals, timing, anything we should know."
                      rows={3}
                      maxLength={4000}
                    />
                  </Field>
                </div>

                {/* For bots only: people never see or reach this. */}
                <div aria-hidden className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden">
                  <label htmlFor="c-fax">Leave this empty</label>
                  <input id="c-fax" name="company_fax" tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} />
                </div>

                {status === "error" && (
                  <div
                    ref={errorRef}
                    tabIndex={-1}
                    role="alert"
                    className="flex gap-4 rounded-[16px] bg-[#F7A58A]/[0.08] p-5 outline-none ring-1 ring-[#F7A58A]/30"
                  >
                    <AlertCircle aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-[#F7A58A]" strokeWidth={1.75} />
                    <div>
                      <p className="text-[16px] font-medium text-white">Not sent — your brief is still here.</p>
                      <p className="mt-1 text-[14.5px] leading-[1.55]" style={{ color: FOG }}>
                        {error} Try again, or send the same brief from your own email.
                      </p>
                      <a
                        href={mailto}
                        className="mt-3 inline-flex items-center gap-2 text-[14.5px] text-white underline decoration-[#CEDB58]/60 underline-offset-4"
                      >
                        <Mail aria-hidden className="h-4 w-4" strokeWidth={1.75} />
                        Email it to {CONTACT_EMAIL}
                      </a>
                    </div>
                  </div>
                )}

                <div data-c-rise className="flex flex-wrap items-center gap-x-6 gap-y-4 pt-2">
                  <button
                    type="submit"
                    disabled={!valid || sending}
                    className="group/s inline-flex h-14 items-center gap-3 rounded-full bg-[#CEDB58] pl-7 pr-2 text-[16px] font-medium text-[#0A1528] transition-[background-color,opacity] duration-300 hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {sending ? "Sending…" : status === "error" ? "Try again" : "Send the work order"}
                    <span className="grid h-10 w-10 place-items-center rounded-full bg-[#0A1528] text-white transition-transform duration-300 group-enabled/s:group-hover/s:translate-x-0.5">
                      {status === "error" ? (
                        <RotateCw aria-hidden className="h-4 w-4" strokeWidth={1.75} />
                      ) : (
                        <ArrowRight aria-hidden className="h-4 w-4" strokeWidth={1.75} />
                      )}
                    </span>
                  </button>
                  <p id="c-status" aria-live="polite" className="text-[14px]" style={{ color: FOG }}>
                    {sending
                      ? slow
                        ? "Still sending — this can take a few seconds…"
                        : "Sending your work order…"
                      : valid
                        ? "Ready when you are."
                        : "Your name and email, and it’s ready to send."}
                  </p>
                </div>
              </fieldset>
            </form>
          )}
        </div>

        {/* The work order */}
        <div data-c-stage className="relative min-w-0 lg:-mt-8 lg:h-[min(780px,calc(100svh-150px))] lg:self-start">
          <div data-c-stage-inner className="relative h-full">
            {use3D ? (
              // The canvas bleeds past the column, so the card can be big
              // without its tilt catching the edges. It never takes clicks.
              <div className="pointer-events-none absolute -inset-x-[10%] -inset-y-[5%]">
                <Stage data={order} busy={sending} />
              </div>
            ) : (
              <FlatOrder data={order} still={still} />
            )}
            {use3D && (
              <p
                aria-hidden
                className={`pointer-events-none absolute inset-x-0 top-full mt-3 text-center text-[13px] transition-colors duration-500 ${
                  status === "error" ? "text-[#F7A58A]" : "text-[#A7BCD2]/70"
                }`}
              >
                {sending
                  ? "Sending…"
                  : status === "error"
                    ? "Not sent — your brief is safe."
                    : order.ready
                      ? "Stamped and ready to send"
                      : "Your work order fills in as you type"}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* What happens next, and the direct lines */}
      <div className="mx-auto mt-[clamp(90px,14vh,150px)] max-w-[1400px] px-5 sm:px-8 lg:px-[4vw]">
        <div data-c-after className="grid gap-10 border-t border-white/[0.1] pt-10 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:gap-[5vw]">
          <div>
            <h2 className="font-display text-[clamp(1.5rem,2.2vw,2rem)] font-medium tracking-[-0.02em] !text-white">What happens next</h2>
            <ol className="mt-6 grid gap-6 sm:grid-cols-3">
              {STEPS.map((s, i) => (
                <li key={s.t}>
                  <span className="grid h-8 w-8 place-items-center rounded-full font-mono text-[12.5px] text-[#0A1528]" style={{ background: LIME }}>
                    {i + 1}
                  </span>
                  <p className="mt-3 text-[16px] font-medium text-white">{s.t}</p>
                  <p className="mt-1.5 text-[14.5px] leading-[1.55]" style={{ color: FOG }}>
                    {s.d}
                  </p>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <h2 className="font-display text-[clamp(1.5rem,2.2vw,2rem)] font-medium tracking-[-0.02em] !text-white">Rather talk directly?</h2>
            <address className="not-italic">
              <ul className="mt-6 divide-y divide-white/[0.1] border-y border-white/[0.1]">
                {[
                  { icon: Mail, label: CONTACT_EMAIL, href: `mailto:${CONTACT_EMAIL}` },
                  { icon: Phone, label: CONTACT_PHONE, href: "tel:+16475497017" },
                  {
                    icon: MapPin,
                    label: CONTACT_ADDRESS,
                    href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CONTACT_ADDRESS)}`,
                  },
                ].map(({ icon: Icon, label, href }) => (
                  <li key={label}>
                    <a
                      href={href}
                      {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      className="group/l flex items-center gap-4 py-4 text-[15.5px] text-white/90 transition-colors hover:text-white"
                    >
                      <Icon aria-hidden className="h-[18px] w-[18px] shrink-0" style={{ color: LIME }} strokeWidth={1.75} />
                      <span className="flex-1">{label}</span>
                      <ArrowUpRight
                        aria-hidden
                        className="h-4 w-4 text-white/50 transition-transform duration-300 group-hover/l:-translate-y-0.5 group-hover/l:translate-x-0.5 group-hover/l:text-white"
                        strokeWidth={1.75}
                      />
                    </a>
                  </li>
                ))}
              </ul>
            </address>
          </div>
        </div>
      </div>
    </section>
  );
}
