"use client";

import {
  type FormEvent,
  type PointerEvent,
  type ReactNode,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import { datedToday, goToThankYou, sendLead, type Lead } from "@/lib/lead";

/* ————————————————————————————————————————————————————————————————
   The intake sheet on the service pages: a glass form, a live carbon
   copy of the message, and the three steps that follow. It sends
   through EmailJS (via lib/lead.ts) — the same path as the contact
   page's work order — and
   on success turns the page to /thank-you/, so every enquiry is
   confirmed, and counted, in one place.
   ———————————————————————————————————————————————————————————————— */

export const CONTACT_EMAIL = "info@digiclicks.ca";
export const CONTACT_PHONE = "(647) 549-7017";
export const CONTACT_ADDRESS =
  "12545 Coleraine Drive, Unit 9, Caledon ON L7E 3B5";

/* Shared frosted-panel recipe */
export const GLASS =
  "border border-white/[0.14] bg-white/[0.055] backdrop-blur-2xl " +
  "shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_24px_60px_-24px_rgba(0,0,0,0.7)]";

export type NextStep = { n: string; t: string; d: string };

/**
 * Optional per-page questions, rendered under the standard fields.
 * Callers that pass none get exactly the form every page has always had —
 * the AI Solutions page is currently the only one that asks for more.
 */
export type ExtraField = {
  /** Stable key; also the label used in the email body and the preview. */
  key: string;
  label: string;
  type?: string;
  placeholder?: string;
  autoComplete?: string;
  /** Spans both columns — use for anything longer than a short answer. */
  wide?: boolean;
};

const DEFAULT_STEPS: NextStep[] = [
  { n: "01", t: "Discovery call", d: "We learn about your business, goals, audience, and challenges." },
  { n: "02", t: "Strategy & proposal", d: "A customized roadmap aligned with your objectives." },
  { n: "03", t: "We get to work", d: "Design, development, and execution with full transparency." },
];

export default function ContactForm({
  services,
  companyLabel = "Company / website",
  companyPlaceholder = "company.com",
  extraFields = [],
  ctaLabel = "Send Inquiry",
  subjectPrefix = "New enquiry",
  steps = DEFAULT_STEPS,
}: {
  services: readonly string[];
  companyLabel?: string;
  companyPlaceholder?: string;
  extraFields?: readonly ExtraField[];
  ctaLabel?: string;
  subjectPrefix?: string;
  steps?: NextStep[];
}) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    company: "",
    service: "",
    message: "",
  });

  /* Extra answers live in their own record so the core form shape — and
     every page that does not opt in — stays exactly as it was. */
  const [extras, setExtras] = useState<Record<string, string>>({});
  const setExtra = (k: string) => (v: string) =>
    setExtras((e) => ({ ...e, [k]: v }));

  const set = (k: keyof typeof form) => (v: string) =>
    setForm((f) => ({ ...f, [k]: v }));

  const orderId = useMemo(() => {
    const d = new Date();
    return `DGC-${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(
      d.getDate(),
    ).padStart(2, "0")}`;
  }, []);

  const valid =
    Boolean(form.name.trim()) &&
    /^\S+@\S+\.\S+$/.test(form.email.trim()) &&
    Boolean(form.message.trim());

  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");
  const [trap, setTrap] = useState("");
  const openedAt = useRef(0);
  const sendInFlight = useRef(false);
  useEffect(() => {
    openedAt.current = Date.now();
    // Back from the thank-you page (restored from memory): a fresh form.
    const onShow = (e: PageTransitionEvent) => {
      if (!e.persisted) return;
      sendInFlight.current = false;
      setStatus("idle");
      setForm({ name: "", email: "", phone: "", company: "", service: "", message: "" });
      setExtras({});
      openedAt.current = Date.now();
    };
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, []);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!valid || sendInFlight.current) return;
    sendInFlight.current = true;
    setStatus("sending");
    setError("");
    const lead: Lead = {
      form: `service:${window.location.pathname}`,
      topic: subjectPrefix,
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      company: form.company.trim(),
      service: form.service,
      message: form.message.trim(),
      extras: extraFields
        .map((f) => ({ label: f.label, value: extras[f.key]?.trim() ?? "" }))
        .filter((x) => x.value),
    };
    try {
      const receipt = await sendLead(lead, openedAt.current, trap);
      setStatus("sent");
      goToThankYou({ ...lead, ...receipt, dated: datedToday() });
    } catch (err) {
      setError(err instanceof Error ? err.message : "It didn’t go through.");
      setStatus("error");
    } finally {
      sendInFlight.current = false;
    }
  };

  return (
    <div data-c-grid className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr] lg:gap-6">
      {/* form */}
      <form
        data-c-panel
        onSubmit={handleSubmit}
        className={`relative overflow-hidden rounded-3xl p-6 sm:p-8 ${GLASS}`}
      >
        {/* top sheen */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[#4D9FFF]/15 blur-[80px]"
        />
        <div className="relative grid gap-5 sm:grid-cols-2">
          <Field label="Name" required value={form.name} onChange={set("name")} placeholder="Jane Doe" autoComplete="name" />
          <Field label="Email" required type="email" value={form.email} onChange={set("email")} placeholder="jane@company.com" autoComplete="email" />
        </div>
        <div className="relative mt-5 grid gap-5 sm:grid-cols-2">
          <Field label="Phone number" optional type="tel" value={form.phone} onChange={set("phone")} placeholder="(647) 000-0000" autoComplete="tel" />
          <Field label={companyLabel} optional value={form.company} onChange={set("company")} placeholder={companyPlaceholder} autoComplete="organization" />
        </div>

        {/* per-page questions — nothing renders when a page passes none */}
        {extraFields.length > 0 && (
          <div className="relative mt-5 grid gap-5 sm:grid-cols-2">
            {extraFields.map((f) => (
              <div key={f.key} className={f.wide ? "sm:col-span-2" : undefined}>
                <Field
                  label={f.label}
                  type={f.type}
                  value={extras[f.key] ?? ""}
                  onChange={setExtra(f.key)}
                  placeholder={f.placeholder}
                  autoComplete={f.autoComplete}
                />
              </div>
            ))}
          </div>
        )}

        <fieldset className="relative mt-7">
          <legend className="font-mono text-[10px] uppercase tracking-[0.22em] text-white/45">
            Service
          </legend>
          <div className="mt-3 flex flex-wrap gap-2">
            {services.map((s) => (
              <Chip key={s} active={form.service === s} onClick={() => set("service")(form.service === s ? "" : s)}>
                {s}
              </Chip>
            ))}
          </div>
        </fieldset>

        <div className="relative mt-7">
          <label className="font-mono text-[10px] uppercase tracking-[0.22em] text-white/45">
            Tell us about your project <span className="text-[#4D9FFF]">*</span>
          </label>
          <textarea
            value={form.message}
            onChange={(e) => set("message")(e.target.value)}
            rows={4}
            placeholder="Your goals, timeline, and what success looks like…"
            className="mt-3 w-full resize-none rounded-xl border border-white/[0.14] bg-white/[0.05] px-4 py-3 text-sm text-white placeholder:text-white/30 outline-none backdrop-blur-xl transition-all duration-300 focus:border-[#4D9FFF]/70 focus:bg-white/[0.08] focus:shadow-[0_0_0_3px_rgba(77,159,255,0.16)]"
          />
        </div>

        {/* For bots only: people never see or reach this. */}
        <div aria-hidden className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden">
          <label>
            Leave this empty
            <input name="company_fax" tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} />
          </label>
        </div>

        <div className="relative mt-8 flex flex-wrap items-center gap-5">
          <MagneticSubmit
            disabled={!valid || status === "sending"}
            label={status === "sending" ? "Sending…" : ctaLabel}
          />
          <p
            role={status === "error" ? "alert" : "status"}
            className={`font-mono text-[10px] uppercase tracking-[0.18em] ${
              status === "sent"
                ? "text-[#CEDB58]"
                : status === "error"
                  ? "text-[#ff8a8a]"
                  : "text-white/40"
            }`}
          >
            {status === "sending"
              ? "Sending…"
              : status === "sent"
                ? "Sent — one moment…"
                : status === "error"
                  ? `Not sent. ${error}`
                  : valid
                    ? "Ready to send"
                    : "Name, email & project details to send"}
          </p>
          {status === "error" && (
            <a
              href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subjectPrefix || "New Digi Clicks enquiry")}&body=${encodeURIComponent([
                form.message.trim(),
                "",
                `Name: ${form.name.trim()}`,
                `Email: ${form.email.trim()}`,
                form.phone.trim() && `Phone: ${form.phone.trim()}`,
                form.company.trim() && `Company: ${form.company.trim()}`,
                form.service && `Service: ${form.service}`,
                ...extraFields.map((f) => (extras[f.key] ?? "").trim() && `${f.label}: ${(extras[f.key] ?? "").trim()}`),
              ].filter(Boolean).join("\n"))}`}
              className="text-sm text-white underline decoration-[#CEDB58]/60 underline-offset-4"
            >
              Email the same details to {CONTACT_EMAIL}
            </a>
          )}
        </div>
      </form>

      {/* live carbon copy */}
      <div data-c-panel className="flex flex-col gap-4">
        <div className={`relative overflow-hidden rounded-3xl p-6 sm:p-7 ${GLASS}`}>
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-50"
            style={{ background: "radial-gradient(80% 60% at 100% 0%, rgba(77,159,255,0.16), transparent 60%)" }}
          />
          <div className="relative flex items-center justify-between border-b border-dashed border-white/15 pb-4">
            <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-white/50">
              Message preview
            </span>
            <span className="rounded-full border border-[#4D9FFF]/30 bg-[#4D9FFF]/10 px-2.5 py-1 font-mono text-[10px] tracking-widest text-[#7cbaff] backdrop-blur-md">
              {orderId}
            </span>
          </div>
          <dl className="relative mt-5 space-y-3.5 font-mono text-[12px]">
            <Row k="Name" v={form.name} />
            <Row k="Contact" v={form.email} />
            <Row k="Phone" v={form.phone} />
            <Row k="Company" v={form.company} />
            {extraFields.map((f) => (
              <Row key={f.key} k={f.label} v={extras[f.key] ?? ""} />
            ))}
            <Row k="Service" v={form.service} />
            <div className="pt-1">
              <dt className="text-white/45">Message</dt>
              <dd className="mt-1.5 min-h-[3.5rem] whitespace-pre-wrap rounded-xl border border-white/10 bg-black/25 p-3 leading-relaxed text-white/80 backdrop-blur-md">
                {form.message || <span className="text-white/25">Your message…</span>}
              </dd>
            </div>
          </dl>
          <div className="relative mt-5 flex items-center gap-2 border-t border-dashed border-white/15 pt-4">
            <span
              className={`h-2 w-2 rounded-full ${
                valid ? "bg-[#CEDB58] shadow-[0_0_12px_rgba(206,219,88,0.9)]" : "bg-white/20"
              }`}
            />
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/50">
              {valid ? "Ready to send" : "Draft"}
            </span>
          </div>
        </div>

        {/* what happens next */}
        <div className={`relative overflow-hidden rounded-3xl p-6 sm:p-7 ${GLASS}`}>
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent"
          />
          <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-white/50">
            What happens next
          </p>
          <ol className="mt-5 space-y-5">
            {steps.map((s) => (
              <li key={s.n} className="flex gap-4">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-[#4D9FFF]/30 bg-[#4D9FFF]/10 font-mono text-[10px] tracking-widest text-[#7cbaff] backdrop-blur-md">
                  {s.n}
                </span>
                <div>
                  <p className="text-sm font-medium text-white">{s.t}</p>
                  <p className="mt-1 text-xs leading-relaxed text-white/50">{s.d}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/10 pt-5 font-mono text-[10px] uppercase tracking-[0.16em] text-white/50">
            <a href={`mailto:${CONTACT_EMAIL}`} className="transition-colors hover:text-[#7cbaff]">
              {CONTACT_EMAIL}
            </a>
            <a href={`tel:${CONTACT_PHONE.replace(/[^\d+]/g, "")}`} className="transition-colors hover:text-[#7cbaff]">
              {CONTACT_PHONE}
            </a>
            <span>Caledon, Ontario</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ————————————————————————————— inputs ————————————————————————————— */
function Field({
  label,
  required,
  optional,
  type = "text",
  value,
  onChange,
  placeholder,
  autoComplete,
}: {
  label: string;
  required?: boolean;
  optional?: boolean;
  type?: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  autoComplete?: string;
}) {
  return (
    <label className="block">
      <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-white/45">
        {label} {required && <span className="text-[#4D9FFF]">*</span>}
        {optional && (
          <span className="normal-case tracking-normal text-white/30">(optional)</span>
        )}
      </span>
      <input
        type={type}
        value={value}
        required={required}
        autoComplete={autoComplete}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="mt-2.5 w-full rounded-xl border border-white/[0.14] bg-white/[0.05] px-4 py-3 text-sm text-white placeholder:text-white/30 outline-none backdrop-blur-xl transition-all duration-300 focus:border-[#4D9FFF]/70 focus:bg-white/[0.08] focus:shadow-[0_0_0_3px_rgba(77,159,255,0.16)]"
      />
    </label>
  );
}

function Chip({
  children,
  active,
  onClick,
}: {
  children: ReactNode;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`rounded-full border px-3.5 py-2 text-xs backdrop-blur-xl transition-all duration-300 ${
        active
          ? "border-[#4D9FFF]/60 bg-[#4D9FFF]/25 font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_0_20px_-4px_rgba(77,159,255,0.6)]"
          : "border-white/[0.14] bg-white/[0.04] text-white/60 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] hover:border-white/30 hover:bg-white/[0.08] hover:text-white"
      }`}
    >
      {children}
    </button>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <dt className="shrink-0 text-white/45">{k}</dt>
      <dd className={`truncate text-right ${v ? "text-white/85" : "text-white/25"}`}>
        {v || "—"}
      </dd>
    </div>
  );
}

function MagneticSubmit({
  disabled,
  label,
}: {
  disabled?: boolean;
  label: string;
}) {
  const reduce = useReducedMotion();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, { stiffness: 240, damping: 18, mass: 0.5 });
  const y = useSpring(my, { stiffness: 240, damping: 18, mass: 0.5 });

  const onMove = (e: PointerEvent<HTMLButtonElement>) => {
    if (reduce || disabled || e.pointerType === "touch") return;
    const b = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - (b.left + b.width / 2)) * 0.3);
    my.set((e.clientY - (b.top + b.height / 2)) * 0.4);
  };
  const reset = () => {
    mx.set(0);
    my.set(0);
  };

  if (disabled) {
    return (
      <span className="inline-flex cursor-not-allowed items-center gap-3 rounded-full border border-white/[0.14] bg-white/[0.06] py-4 pl-7 pr-4 text-sm font-semibold text-white/40 backdrop-blur-xl">
        {label}
        <span className="grid h-9 w-9 place-items-center rounded-full bg-white/10 text-white/40">→</span>
      </span>
    );
  }

  return (
    <motion.button
      type="submit"
      onPointerMove={onMove}
      onPointerLeave={reset}
      style={{ x, y }}
      className="group inline-flex items-center gap-3 rounded-full bg-gradient-to-r from-[#4D9FFF] to-[#2A5FD9] py-4 pl-7 pr-4 text-sm font-semibold text-white shadow-[0_0_28px_-6px_rgba(77,159,255,0.7)] ring-1 ring-inset ring-white/25 transition-shadow duration-300 hover:shadow-[0_0_34px_-2px_rgba(77,159,255,0.9)]"
    >
      {label}
      <span className="grid h-9 w-9 place-items-center rounded-full bg-white text-[#0b2a52] transition-transform duration-300 group-hover:translate-x-1">
        →
      </span>
    </motion.button>
  );
}
