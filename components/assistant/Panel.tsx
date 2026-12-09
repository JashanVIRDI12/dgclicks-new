"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  ArrowDownRight,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Mail,
  RotateCcw,
  Sparkles,
  WifiOff,
  X,
} from "lucide-react";
import RobotFace from "./RobotFace";
import RichText from "./RichText";
import styles from "./assistant.module.css";
import {
  CASES,
  PLAN_STEPS,
  SERVICES,
  SHOW,
  fallbackPlan,
  opener,
  quickAnswer,
  type CaseId,
  type Cta,
  type PlanKey,
  type ServiceId,
  type ShowId,
} from "./catalog";

/* ————————————————————————————————————————————————————————————————
   Digi's panel. Loaded on first open (see Assistant.tsx).

   A conversation is a list of messages; an assistant message can carry
   follow-up chips, cards (services / case studies), a "show me" target
   and a call to action, all validated by the server against the
   catalog. The growth plan is a four-tap flow inside the same thread
   that ends in a plan card. The thread survives page changes (the panel
   lives in the root layout) and reloads (sessionStorage).
   ———————————————————————————————————————————————————————————————— */

type Plan = {
  headline: string;
  summary: string;
  steps: { title: string; detail: string; service: ServiceId | null }[];
  case: CaseId | null;
};
type Msg = {
  id: string;
  role: "user" | "assistant";
  content: string;
  chips?: string[];
  cards?: string[];
  show?: ShowId | null;
  cta?: Cta;
  plan?: Plan;
  fresh?: boolean;
};
type PlanState = { step: number; answers: Partial<Record<PlanKey, string>>; note: string } | null;

const STORE = "digi-thread-v1";
const LIME = "#CEDB58";
const FOG = "#A7BCD2";
const uid = () => Math.random().toString(36).slice(2, 10);
const endpoint = process.env.NODE_ENV === "development" ? "/api/chat-dev/" : "/api/chat.php";

function track(event: string, detail: Record<string, unknown> = {}) {
  try {
    (window as unknown as { dataLayer?: unknown[] }).dataLayer?.push({ event, ...detail });
  } catch {
    /* analytics is optional */
  }
}

async function call(body: unknown, timeout: number) {
  const ctrl = new AbortController();
  const t = window.setTimeout(() => ctrl.abort(), timeout);
  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: ctrl.signal,
    });
    if (!res.headers.get("content-type")?.includes("application/json")) throw new Error("not json");
    const json = await res.json();
    if (!res.ok) throw new Error(json?.error || "unavailable");
    return json;
  } finally {
    window.clearTimeout(t);
  }
}

/** Delay before a reply's extras appear: after its words have arrived. */
const afterWords = (text: string) => Math.min(text.split(/\s+/).length * 24, 1400) + 120;

/* ———————————————————————————————————————————————————————— cards ———— */

function Card({ id, onNavigate }: { id: string; onNavigate: () => void }) {
  const [kind, key] = id.split(":");
  if (kind === "svc" && key in SERVICES) {
    const s = SERVICES[key as ServiceId];
    return (
      <Link
        href={s.href}
        onClick={onNavigate}
        className="group/card relative block w-[196px] shrink-0 overflow-hidden rounded-[14px] bg-[#0F1D33] ring-1 ring-white/[0.08] transition-[box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:ring-white/25"
      >
        <div className="relative h-[92px] overflow-hidden">
          <Image src={s.img} alt="" fill sizes="196px" className="object-cover transition-transform duration-700 group-hover/card:scale-[1.06]" />
          <span className="absolute inset-0 bg-gradient-to-t from-[#0F1D33] via-[#0F1D33]/10 to-transparent" />
        </div>
        <div className="px-3.5 pb-3.5 pt-1">
          <p className="text-[11.5px]" style={{ color: FOG }}>
            Service
          </p>
          <p className="mt-0.5 text-[14px] font-medium leading-snug text-white">{s.name}</p>
          <p className="mt-1 text-[12.5px] leading-snug" style={{ color: FOG }}>
            {s.line}
          </p>
        </div>
        <ArrowUpRight aria-hidden className="absolute right-2.5 top-2.5 h-4 w-4 text-white/80" strokeWidth={1.75} />
      </Link>
    );
  }
  if (kind === "case" && key in CASES) {
    const c = CASES[key as CaseId];
    return (
      <Link
        href={c.href}
        onClick={onNavigate}
        className="group/card relative block w-[196px] shrink-0 overflow-hidden rounded-[14px] bg-[#0F1D33] ring-1 ring-white/[0.08] transition-[box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:ring-white/25"
      >
        {c.img && <div className="relative h-[92px] overflow-hidden">
          <Image src={c.img} alt="" fill sizes="196px" className="object-cover transition-transform duration-700 group-hover/card:scale-[1.06]" />
          <span className="absolute inset-0 bg-gradient-to-t from-[#0F1D33] via-[#0F1D33]/10 to-transparent" />
        </div>}
        <div className={`px-3.5 pb-3.5 ${c.img ? "pt-1" : "pt-3.5"}`}>
          <p className="text-[11.5px]" style={{ color: FOG }}>
            Case study · {c.sector}
          </p>
          <p className="mt-0.5 text-[14px] font-medium leading-snug text-white">{c.client}</p>
          <p className="mt-1 flex items-start gap-1.5 text-[12.5px] leading-snug text-white/85">
            <span className="mt-[0.45em] h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: LIME }} />
            {c.proof}
          </p>
        </div>
        <ArrowUpRight aria-hidden className="absolute right-2.5 top-2.5 h-4 w-4 text-white/80" strokeWidth={1.75} />
      </Link>
    );
  }
  return null;
}

/* ————————————————————————————————————————————————————————— plan card ———— */

function planText(p: Plan) {
  const lines = [p.headline, "", p.summary, ""];
  p.steps.forEach((s, i) => lines.push(`${i + 1}. ${s.title} — ${s.detail}`));
  return lines.join("\n");
}

function PlanCard({ plan, onNavigate, onRefine }: { plan: Plan; onNavigate: () => void; onRefine: () => void }) {
  const mail = `mailto:info@digiclicks.ca?subject=${encodeURIComponent("My growth plan from Digi")}&body=${encodeURIComponent(
    `Hi DG Clicks team,\n\nDigi put this plan together with me. I'd like to talk it through.\n\n${planText(plan)}\n\nThanks,`,
  )}`;
  return (
    <div className="overflow-hidden rounded-[18px] bg-[linear-gradient(160deg,#13264A_0%,#0D1B33_55%,#0B1629_100%)] ring-1 ring-[#CEDB58]/25">
      <div className="px-4 pb-4 pt-4">
        <p className="flex items-center gap-2 font-mono text-[11px] tracking-[0.14em]" style={{ color: LIME }}>
          <Sparkles aria-hidden className="h-3.5 w-3.5" strokeWidth={2} />
          YOUR GROWTH PLAN
        </p>
        <p className="mt-2.5 font-display text-[20px] font-medium leading-[1.15] tracking-[-0.015em] text-white">{plan.headline}</p>
        {plan.summary && (
          <p className="mt-2 text-[13.5px] leading-[1.55]" style={{ color: FOG }}>
            {plan.summary}
          </p>
        )}
        <ol className="mt-4 space-y-3">
          {plan.steps.map((s, i) => (
            <li
              key={i}
              className={`${styles.word} grid grid-cols-[26px_minmax(0,1fr)] gap-3`}
              style={{ animationDelay: `${180 + i * 160}ms` }}
            >
              <span className="grid h-[26px] w-[26px] place-items-center rounded-full font-mono text-[12px] text-[#0A1528]" style={{ background: LIME }}>
                {i + 1}
              </span>
              <div>
                <p className="text-[14.5px] font-medium leading-snug text-white">{s.title}</p>
                <p className="mt-1 text-[13px] leading-[1.55]" style={{ color: FOG }}>
                  {s.detail}
                </p>
                {s.service && (
                  <Link
                    href={SERVICES[s.service].href}
                    onClick={onNavigate}
                    className="mt-1.5 inline-flex items-center gap-1 text-[12.5px] font-medium text-white/90 underline decoration-white/25 underline-offset-[3px] hover:decoration-[#CEDB58]"
                  >
                    {SERVICES[s.service].name}
                    <ArrowUpRight aria-hidden className="h-3.5 w-3.5" strokeWidth={1.75} />
                  </Link>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>
      {plan.case && (
        <div className="border-t border-white/[0.08] px-4 py-3.5">
          <p className="text-[12px]" style={{ color: FOG }}>
            Closest to your situation
          </p>
          <div className="mt-2">
            <Card id={`case:${plan.case}`} onNavigate={onNavigate} />
          </div>
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2 border-t border-white/[0.08] px-4 py-3.5">
        <Link
          href="/contact"
          onClick={() => {
            track("digi_book_click", { from: "plan" });
            onNavigate();
          }}
          className="inline-flex h-10 items-center gap-2 rounded-full px-4 text-[13.5px] font-medium text-[#0A1528] transition-colors hover:bg-white"
          style={{ background: LIME }}
        >
          Book a call about this plan
          <ArrowRight aria-hidden className="h-4 w-4" strokeWidth={1.75} />
        </Link>
        <a
          href={mail}
          onClick={() => track("digi_plan_email")}
          className="inline-flex h-10 items-center gap-2 rounded-full px-3.5 text-[13px] text-white/90 ring-1 ring-white/15 transition-colors hover:bg-white/[0.06]"
        >
          <Mail aria-hidden className="h-4 w-4" strokeWidth={1.75} />
          Email it to the team
        </a>
        <button type="button" onClick={onRefine} className="px-1 text-[13px] text-white/70 underline-offset-4 hover:text-white hover:underline">
          Refine it
        </button>
      </div>
    </div>
  );
}

/* ————————————————————————————————————————————————————————— panel ———— */

export default function Panel({
  open,
  onClose,
  path,
  seed,
}: {
  open: boolean;
  onClose: () => void;
  path: string;
  seed?: { text: string; n: number } | null;
}) {
  const router = useRouter();
  const [thread, setThread] = useState<Msg[]>([]);
  const [plan, setPlan] = useState<PlanState>(null);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState<false | "chat" | "plan">(false);
  const [offline, setOffline] = useState(false);
  const offlineAt = useRef(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const planAnchor = useRef<HTMLDivElement>(null);
  const hydrated = useRef(false);

  // Restore the thread from this browser session.
  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(STORE) || "null");
      if (Array.isArray(saved?.thread)) setThread(saved.thread.map((m: Msg) => ({ ...m, fresh: false })));
    } catch {
      /* private mode: start fresh */
    }
    hydrated.current = true;
  }, []);
  useEffect(() => {
    if (!hydrated.current) return;
    try {
      sessionStorage.setItem(STORE, JSON.stringify({ thread: thread.slice(-30) }));
    } catch {
      /* storage unavailable */
    }
  }, [thread]);

  // A started question lands in the composer, caret at its end, unsent.
  useEffect(() => {
    if (!seed) return;
    setDraft(seed.text);
    const t = window.setTimeout(() => {
      const el = inputRef.current;
      if (!el) return;
      el.style.height = "auto";
      el.style.height = `${Math.min(el.scrollHeight, 110)}px`;
      el.focus({ preventScroll: true });
      el.setSelectionRange(el.value.length, el.value.length);
    }, 240);
    return () => window.clearTimeout(t);
  }, [seed]);

  // Focus the composer on open; Escape closes.
  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 220);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", esc);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("keydown", esc);
    };
  }, [open, onClose]);

  // Keep the newest turn in view; a fresh plan card is read from its top.
  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    // While the plan flow runs, keep its question and choices in view.
    if (plan) {
      el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
      return;
    }
    const last = thread[thread.length - 1];
    if (last?.role === "assistant" && last.fresh) {
      const msg = el.querySelector<HTMLElement>(`[data-msg="${last.id}"]`);
      // Short replies just join the bottom; long ones are read from the top.
      if (msg && msg.offsetHeight > el.clientHeight * 0.6) {
        const prev = msg.previousElementSibling as HTMLElement | null;
        el.scrollTo({ top: (prev ?? msg).offsetTop - 12, behavior: "smooth" });
        return;
      }
      el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
      return;
    }
    el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [thread, busy, plan]);

  const push = (m: Omit<Msg, "id">) => setThread((t) => [...t, { ...m, id: uid() }]);

  const leave = useCallback(() => {
    if (window.matchMedia("(max-width: 639px)").matches) onClose();
  }, [onClose]);

  /* ——— "Show me": scroll the page there, or go to the page that covers it ——— */
  const showMe = (id: ShowId) => {
    const target = SHOW[id];
    track("digi_show_me", { target: id });
    const el = target.section ? document.getElementById(target.section) : null;
    if (el) {
      onClose();
      window.setTimeout(async () => {
        const { ScrollSmoother } = await import("@/lib/gsap");
        const smoother = ScrollSmoother.get();
        if (smoother) smoother.scrollTo(el, true, "top top");
        else el.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 260);
    } else {
      router.push(target.href);
      leave();
    }
  };

  /* ——— Chat ——— */
  const ask = async (text: string) => {
    const content = text.trim();
    if (!content || busy) return;
    setDraft("");
    setPlan(null);
    const history = [...thread, { id: "", role: "user" as const, content }]
      .filter((m) => !m.plan)
      .slice(-14)
      .map(({ role, content }) => ({ role, content }));
    push({ role: "user", content });
    track("digi_message");
    if (offline && Date.now() - offlineAt.current < 15000) {
      const q = quickAnswer(content);
      push({ role: "assistant", content: q.reply, chips: q.chips, cards: q.cards, show: q.show, cta: q.cta, fresh: true });
      return;
    }
    setBusy("chat");
    try {
      const r = await call({ mode: "chat", page: path, messages: history }, 22000);
      setOffline(false);
      push({ role: "assistant", content: r.reply, chips: r.chips, cards: r.cards, show: r.show, cta: r.cta, fresh: true });
    } catch {
      setOffline(true);
      offlineAt.current = Date.now();
      const q = quickAnswer(content);
      push({ role: "assistant", content: q.reply, chips: q.chips, cards: q.cards, show: q.show, cta: q.cta, fresh: true });
    } finally {
      setBusy(false);
    }
  };

  /* ——— Growth plan ——— */
  const startPlan = () => {
    track("digi_plan_start");
    setPlan({ step: 0, answers: {}, note: "" });
    window.setTimeout(() => planAnchor.current?.scrollIntoView({ behavior: "smooth", block: "end" }), 60);
  };
  const choose = (option: string) => {
    if (!plan) return;
    const key = PLAN_STEPS[plan.step].key;
    setPlan({ ...plan, step: plan.step + 1, answers: { ...plan.answers, [key]: option } });
  };
  const makePlan = async () => {
    if (!plan || busy) return;
    const answers = plan.answers as Record<PlanKey, string>;
    const note = plan.note.trim();
    setPlan(null);
    push({
      role: "user",
      content: `Build my growth plan: ${answers.business} · ${answers.goal} · ${answers.stage} · ${answers.timeline}${note ? ` · “${note}”` : ""}`,
    });
    setBusy("plan");
    try {
      const r = await call({ mode: "plan", page: path, answers: { ...answers, note } }, 30000);
      setOffline(false);
      push({ role: "assistant", content: `Here’s your growth plan: ${r.headline}`, plan: r, fresh: true });
    } catch {
      setOffline(true);
      offlineAt.current = Date.now();
      const p = fallbackPlan(answers);
      push({ role: "assistant", content: `Here’s your growth plan: ${p.headline}`, plan: p, fresh: true });
    } finally {
      setBusy(false);
      track("digi_plan_complete");
    }
  };

  const reset = () => {
    setThread([]);
    setPlan(null);
    setDraft("");
    setOffline(false);
    inputRef.current?.focus();
  };

  const open0 = opener(path);
  const lastAssistant = [...thread].reverse().find((m) => m.role === "assistant");

  return (
    <section
      role="dialog"
      aria-modal="false"
      aria-labelledby="digi-title"
      aria-hidden={!open}
      inert={open ? undefined : ("" as unknown as boolean)}
      className={`fixed z-[91] flex flex-col overflow-hidden bg-[#0A1528] text-[14.5px] text-[#D5E0EC] shadow-[0_40px_90px_-30px_rgba(2,6,14,0.85),0_0_0_1px_rgba(255,255,255,0.07)] transition-[opacity,transform,visibility] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] max-sm:inset-x-2 max-sm:bottom-2 max-sm:top-[max(12px,env(safe-area-inset-top))] max-sm:rounded-[22px] sm:bottom-6 sm:right-6 sm:h-[min(700px,calc(100svh-48px))] sm:w-[412px] sm:rounded-[24px] ${
        open ? "visible translate-y-0 scale-100 opacity-100" : "invisible translate-y-4 scale-[0.96] opacity-0"
      }`}
      style={{ transformOrigin: "100% 100%" }}
    >
      {/* Header */}
      <header className="flex items-center gap-3 border-b border-white/[0.07] px-4 py-3.5">
        <RobotFace size={40} thinking={Boolean(busy)} />
        <div className="min-w-0 flex-1">
          <p id="digi-title" className="font-display text-[16px] font-medium leading-tight text-white">
            Digi
          </p>
          <p className="mt-0.5 flex items-center gap-1.5 text-[12.5px]" style={{ color: FOG }}>
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ background: offline ? "#F2996F" : LIME, boxShadow: offline ? "none" : `0 0 8px ${LIME}` }}
            />
            {busy === "plan" ? "Drafting your plan…" : busy ? "Thinking…" : offline ? "Quick answers mode" : "Growth co-pilot · online"}
          </p>
        </div>
        {thread.length > 0 && (
          <button
            type="button"
            onClick={reset}
            aria-label="Start a new conversation"
            className="grid h-9 w-9 place-items-center rounded-full text-white/70 transition-colors hover:bg-white/[0.07] hover:text-white"
          >
            <RotateCcw className="h-[17px] w-[17px]" strokeWidth={1.75} />
          </button>
        )}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close Digi"
          className="grid h-9 w-9 place-items-center rounded-full text-white/70 transition-colors hover:bg-white/[0.07] hover:text-white"
        >
          <X className="h-5 w-5" strokeWidth={1.75} />
        </button>
      </header>

      {/* Thread */}
      <div ref={scrollRef} className={`${styles.scroll} flex-1 overflow-y-auto overscroll-contain px-4 pb-4 pt-4`} aria-live="polite">
        {offline && (
          <div className="mb-3 flex items-center gap-2.5 rounded-[12px] bg-[#F2996F]/10 px-3 py-2.5 text-[12.5px] text-[#F7C4A8] ring-1 ring-[#F2996F]/20">
            <WifiOff aria-hidden className="h-4 w-4 shrink-0" strokeWidth={1.75} />
            <span className="flex-1">Live answers are paused — I’ll cover the essentials.</span>
            <button
              type="button"
              className="font-medium text-white underline-offset-4 hover:underline"
              onClick={() => {
                offlineAt.current = 0;
                setOffline(false);
              }}
            >
              Retry
            </button>
          </div>
        )}

        {/* Opening: page-aware, with the plan front and centre */}
        <div className="flex gap-2.5">
          <RobotFace size={28} className="mt-0.5" />
          <div className="min-w-0 flex-1">
            <p className="leading-[1.6] text-[#D5E0EC]">{open0.text}</p>
          </div>
        </div>
        {thread.length === 0 && !plan && (
          <div className="mt-4 space-y-3 pl-[38px]">
            <button
              type="button"
              onClick={startPlan}
              className="group/plan relative w-full overflow-hidden rounded-[16px] p-4 text-left text-[#0A1528] transition-transform duration-300 hover:-translate-y-0.5"
              style={{ background: `linear-gradient(135deg, ${LIME} 0%, #B8D86A 55%, #9FD0B0 100%)` }}
            >
              <span className="flex items-center gap-2 font-mono text-[11px] tracking-[0.14em]">
                <Sparkles aria-hidden className="h-3.5 w-3.5" strokeWidth={2} />
                4 QUICK TAPS
              </span>
              <span className="mt-1.5 block font-display text-[19px] font-medium leading-tight tracking-[-0.01em]">
                Build my growth plan
              </span>
              <span className="mt-1 block text-[13px] leading-snug text-[#0A1528]/75">
                A three-step plan made for your business, with the work that matches it.
              </span>
              <ArrowRight
                aria-hidden
                className="absolute right-4 top-4 h-5 w-5 transition-transform duration-300 group-hover/plan:translate-x-1"
                strokeWidth={1.75}
              />
            </button>
            <div className="flex flex-wrap gap-2">
              {open0.chips.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => ask(c)}
                  className="rounded-full px-3.5 py-2 text-[13px] text-white/90 ring-1 ring-white/15 transition-colors hover:bg-white/[0.07] hover:ring-white/30"
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* The conversation */}
        <div className="mt-4 space-y-4">
          {thread.map((m) =>
            m.role === "user" ? (
              <div key={m.id} data-msg={m.id} className="flex justify-end">
                <p className="max-w-[82%] rounded-[16px_16px_5px_16px] bg-[#2A5FD9] px-3.5 py-2.5 leading-[1.5] text-white">
                  {m.content}
                </p>
              </div>
            ) : (
              <div key={m.id} data-msg={m.id} className="flex gap-2.5">
                <RobotFace size={28} className="mt-0.5" />
                <div className="min-w-0 flex-1 space-y-3">
                  {m.plan ? (
                    <PlanCard plan={m.plan} onNavigate={leave} onRefine={startPlan} />
                  ) : (
                    <div className="leading-[1.6]">
                      <RichText text={m.content} reveal={m.fresh} onLink={leave} />
                    </div>
                  )}
                  {!m.plan && (m.cards?.length || m.show || m.cta) ? (
                    <div
                      className={`space-y-3 ${m.fresh ? styles.word : ""}`}
                      style={m.fresh ? { animationDelay: `${afterWords(m.content)}ms` } : undefined}
                    >
                      {m.cards && m.cards.length > 0 && (
                        <div className={`${styles.rail} -mr-4 flex gap-2.5 overflow-x-auto pb-1 pr-4`}>
                          {m.cards.map((id) => (
                            <Card key={id} id={id} onNavigate={leave} />
                          ))}
                        </div>
                      )}
                      {m.show && (
                        <button
                          type="button"
                          onClick={() => showMe(m.show as ShowId)}
                          className="inline-flex items-center gap-1.5 rounded-full bg-white/[0.06] px-3.5 py-2 text-[13px] font-medium text-white ring-1 ring-white/12 transition-colors hover:bg-white/[0.1]"
                        >
                          {SHOW[m.show].label}
                          <ArrowDownRight aria-hidden className="h-4 w-4" strokeWidth={1.75} />
                        </button>
                      )}
                      {m.cta === "book" && (
                        <div className="rounded-[14px] bg-white/[0.04] p-3.5 ring-1 ring-white/[0.08]">
                          <p className="text-[13.5px] text-white">Want the team to look at your situation?</p>
                          <div className="mt-2.5 flex flex-wrap items-center gap-2">
                            <Link
                              href="/contact"
                              onClick={() => {
                                track("digi_book_click", { from: "chat" });
                                leave();
                              }}
                              className="inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-medium text-[#0A1528] transition-colors hover:bg-white"
                              style={{ background: LIME }}
                            >
                              Book a free discovery call
                              <ArrowRight aria-hidden className="h-4 w-4" strokeWidth={1.75} />
                            </Link>
                            <button type="button" onClick={startPlan} className="px-1 text-[13px] text-white/75 underline-offset-4 hover:text-white hover:underline">
                              or build a plan first
                            </button>
                          </div>
                        </div>
                      )}
                      {m.cta === "plan" && (
                        <button
                          type="button"
                          onClick={startPlan}
                          className="inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-[13px] font-medium text-[#0A1528]"
                          style={{ background: LIME }}
                        >
                          <Sparkles aria-hidden className="h-4 w-4" strokeWidth={1.75} />
                          Build my growth plan
                        </button>
                      )}
                    </div>
                  ) : null}
                  {m === lastAssistant && !busy && !plan && m.chips && m.chips.length > 0 && (
                    <div
                      className={`flex flex-wrap gap-2 ${m.fresh ? styles.word : ""}`}
                      style={m.fresh ? { animationDelay: `${afterWords(m.content) + 140}ms` } : undefined}
                    >
                      {m.chips.map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => ask(c)}
                          className="rounded-full px-3.5 py-2 text-[13px] text-white/90 ring-1 ring-white/15 transition-colors hover:bg-white/[0.07] hover:ring-white/30"
                        >
                          {c}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ),
          )}

          {busy && (
            <div className="flex gap-2.5">
              <RobotFace size={28} thinking className="mt-0.5" />
              <div className="flex items-center gap-2 rounded-[14px] bg-white/[0.04] px-3.5 py-3 ring-1 ring-white/[0.06]">
                <span className={styles.dots}>
                  <span />
                  <span />
                  <span />
                </span>
                {busy === "plan" && <span className="text-[12.5px]" style={{ color: FOG }}>Drafting your plan…</span>}
              </div>
            </div>
          )}
        </div>

        {/* The plan flow */}
        {plan && (
          <div ref={planAnchor} className="mt-5 rounded-[18px] bg-white/[0.035] p-4 ring-1 ring-white/[0.08]">
            <div className="flex items-center gap-1.5" aria-hidden>
              {PLAN_STEPS.map((_, i) => (
                <span
                  key={i}
                  className="h-[3px] flex-1 rounded-full transition-colors duration-500"
                  style={{ background: i < plan.step ? LIME : i === plan.step ? "rgba(206,219,88,0.45)" : "rgba(255,255,255,0.1)" }}
                />
              ))}
            </div>
            {plan.step < PLAN_STEPS.length ? (
              <div key={plan.step}>
                <p className="mt-4 font-mono text-[11px] tracking-[0.14em]" style={{ color: FOG }}>
                  STEP {plan.step + 1} OF {PLAN_STEPS.length}
                </p>
                <p className={`${styles.word} mt-1.5 font-display text-[19px] font-medium leading-tight text-white`}>
                  {PLAN_STEPS[plan.step].question}
                </p>
                <div className="mt-3.5 grid grid-cols-2 gap-2">
                  {PLAN_STEPS[plan.step].options.map((o, i) => (
                    <button
                      key={o}
                      type="button"
                      onClick={() => choose(o)}
                      className={`${styles.word} rounded-[12px] bg-[#0F1D33] px-3 py-3 text-left text-[13.5px] leading-snug text-white ring-1 ring-white/[0.1] transition-[background-color,box-shadow] hover:bg-[#15284A] hover:ring-[#CEDB58]/60`}
                      style={{ animationDelay: `${80 + i * 45}ms` }}
                    >
                      {o}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div>
                <p className="mt-4 font-mono text-[11px] tracking-[0.14em]" style={{ color: FOG }}>
                  LAST THING — OPTIONAL
                </p>
                <label htmlFor="digi-note" className={`${styles.word} mt-1.5 block font-display text-[19px] font-medium leading-tight text-white`}>
                  Anything we should know?
                </label>
                <textarea
                  id="digi-note"
                  value={plan.note}
                  onChange={(e) => setPlan({ ...plan, note: e.target.value })}
                  rows={3}
                  maxLength={400}
                  placeholder="e.g. We haul refrigerated freight across Ontario"
                  className="mt-3 w-full resize-none rounded-[12px] bg-[#0F1D33] px-3.5 py-3 text-[16px] sm:text-[14px] text-white ring-1 ring-white/[0.1] placeholder:text-white/35 focus:outline-none focus:ring-[#CEDB58]/60"
                />
                <button
                  type="button"
                  onClick={makePlan}
                  disabled={Boolean(busy)}
                  className="mt-3 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full text-[14px] font-medium text-[#0A1528] transition-colors hover:bg-white disabled:opacity-60"
                  style={{ background: LIME }}
                >
                  <Sparkles aria-hidden className="h-4 w-4" strokeWidth={1.75} />
                  Create my plan
                </button>
              </div>
            )}
            <div className="mt-3.5 flex items-center justify-between text-[13px]">
              <button
                type="button"
                onClick={() => (plan.step === 0 ? setPlan(null) : setPlan({ ...plan, step: plan.step - 1 }))}
                className="inline-flex items-center gap-1.5 text-white/70 hover:text-white"
              >
                <ArrowLeft aria-hidden className="h-4 w-4" strokeWidth={1.75} />
                {plan.step === 0 ? "Cancel" : "Back"}
              </button>
              {plan.step > 0 && (
                <span className="truncate pl-3 text-right" style={{ color: FOG }}>
                  {Object.values(plan.answers).slice(0, plan.step).join(" · ")}
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Composer */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask(draft);
        }}
        className="border-t border-white/[0.07] px-3 pb-3 pt-2.5"
      >
        {thread.length > 0 && !plan && (
          <div className="mb-2.5 flex items-center gap-2 px-0.5">
            <button
              type="button"
              onClick={startPlan}
              disabled={Boolean(busy)}
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12.5px] font-medium text-[#0A1528] transition-colors hover:bg-white disabled:opacity-50"
              style={{ background: LIME }}
            >
              <Sparkles aria-hidden className="h-3.5 w-3.5" strokeWidth={2} />
              Growth plan
            </button>
            <Link
              href="/contact"
              onClick={() => {
                track("digi_book_click", { from: "composer" });
                leave();
              }}
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12.5px] text-white/85 ring-1 ring-white/15 transition-colors hover:bg-white/[0.07]"
            >
              Book a call
              <ArrowUpRight aria-hidden className="h-3.5 w-3.5" strokeWidth={1.75} />
            </Link>
          </div>
        )}
        <div className="flex items-end gap-2 rounded-[18px] bg-[#0F1D33] py-1.5 pl-3.5 pr-1.5 ring-1 ring-white/[0.08] focus-within:ring-white/25">
          <label htmlFor="digi-input" className="sr-only">
            Message Digi
          </label>
          <textarea
            id="digi-input"
            ref={inputRef}
            value={draft}
            rows={1}
            maxLength={1400}
            onChange={(e) => {
              setDraft(e.target.value);
              e.target.style.height = "auto";
              e.target.style.height = `${Math.min(e.target.scrollHeight, 110)}px`;
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                ask(draft);
              }
            }}
            placeholder="Ask Digi anything…"
            className="max-h-[110px] flex-1 resize-none bg-transparent py-2 text-[16px] leading-[1.45] sm:text-[14.5px] text-white placeholder:text-white/40 focus:outline-none"
          />
          <button
            type="submit"
            disabled={!draft.trim() || Boolean(busy)}
            aria-label="Send"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#CEDB58] text-[#0A1528] transition-[background-color,color,transform] enabled:hover:scale-105 disabled:bg-white/[0.08] disabled:text-white/35"
          >
            <ArrowUp className="h-[18px] w-[18px]" strokeWidth={2} />
          </button>
        </div>
        <p className="mt-2 text-center text-[11.5px]" style={{ color: "rgba(167,188,210,0.7)" }}>
          AI answers can be imperfect — the team confirms every detail.
        </p>
      </form>
    </section>
  );
}
