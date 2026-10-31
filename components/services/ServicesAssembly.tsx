"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { Component, useCallback, useEffect, useRef, useState, type MutableRefObject, type ReactNode } from "react";
import { ArrowDown, ArrowRight, ArrowUpRight, Check, Plus } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { useGSAP } from "@gsap/react";
import { gsap, ScrollTrigger, SplitText, prefersReducedMotion, scrollToSection } from "@/lib/gsap";
import { CAPABILITIES, CONNECTIONS, type AssemblyState } from "./assembly-data";
import AssemblyPoster from "./AssemblyPoster";
import s from "./assembly.module.css";

const Stage = dynamic(() => import("./GrowthAssembly"), { ssr: false });
const DESKTOP = "(min-width: 1024px) and (min-height: 680px) and (prefers-reduced-motion: no-preference)";

class SceneBoundary extends Component<{ children: ReactNode; onFailure: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onFailure(); }
  render() { return this.state.failed ? null : this.props.children; }
}

function AssemblyView({ state, mode, active = -1, compact = false }: { state: MutableRefObject<AssemblyState>; mode: "hero" | "chapters"; active?: number; compact?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [near, setNear] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const onReady = useCallback(() => setReady(true), []);
  const onFailure = useCallback(() => { setFailed(true); setReady(false); }, []);
  useEffect(() => {
    const query = window.matchMedia(DESKTOP);
    let available = false;
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (!connection?.saveData) {
      try {
        const probe = document.createElement("canvas");
        const gl = probe.getContext("webgl2");
        available = Boolean(gl);
        gl?.getExtension("WEBGL_lose_context")?.loseContext();
      } catch { available = false; }
    }
    const update = () => { setEnabled(query.matches && available); if (!query.matches) setReady(false); };
    update(); query.addEventListener("change", update);
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setNear(true); io.disconnect();
    }, { rootMargin: "350px" });
    if (ref.current) io.observe(ref.current);
    return () => { query.removeEventListener("change", update); io.disconnect(); };
  }, []);
  return (
    <div ref={ref} className={s.scene} data-scene-live={ready && !failed ? "true" : "false"}>
      <div className={s.poster}><AssemblyPoster active={active} compact={compact} /></div>
      {enabled && near && !failed && (
        <div className={s.webgl}>
          <SceneBoundary onFailure={onFailure}>
            <Stage state={state} mode={mode} onReady={onReady} onFailure={onFailure} />
          </SceneBoundary>
        </div>
      )}
    </div>
  );
}

/** A stationary hit area with a magnetic inner label and arrow. */
function Action({ href, children, light = false }: { href: string; children: ReactNode; light?: boolean }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const move = useRef<{ x: (v: number) => void; y: (v: number) => void } | null>(null);
  useGSAP(() => {
    if (prefersReducedMotion()) return;
    const inner = ref.current?.querySelector("[data-action-inner]");
    if (!inner) return;
    move.current = { x: gsap.quickTo(inner, "x", { duration: 0.45, ease: "power3.out" }), y: gsap.quickTo(inner, "y", { duration: 0.45, ease: "power3.out" }) };
    return () => { move.current = null; };
  }, { scope: ref });
  return (
    <Link ref={ref} href={href} className={`${s.action} ${light ? s.actionLight : ""}`}
      onPointerMove={e => {
        if (e.pointerType !== "mouse" || !move.current) return;
        const b = e.currentTarget.getBoundingClientRect();
        move.current.x((e.clientX - b.left - b.width / 2) * 0.08);
        move.current.y((e.clientY - b.top - b.height / 2) * 0.14);
      }}
      onPointerLeave={() => { move.current?.x(0); move.current?.y(0); }}>
      <span data-action-inner>{children}<ArrowUpRight size={18} aria-hidden="true" /></span>
    </Link>
  );
}

export default function ServicesAssembly() {
  const root = useRef<HTMLDivElement>(null);
  const heroState = useRef<AssemblyState>({ focus: -1, spread: 0.58, turn: 0 });
  const chapterState = useRef<AssemblyState>({ focus: 0, spread: 0.92, turn: 0 });
  const [active, setActive] = useState(0);
  const [connected, setConnected] = useState(false);
  const [connection, setConnection] = useState(0);
  const reduced = useReducedMotion();

  useGSAP(() => {
    const el = root.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const title = el.querySelector<HTMLElement>("[data-assembly-title]");
      const split = title ? new SplitText(title, { type: "lines", mask: "lines" }) : null;
      const entrance = gsap.timeline({ defaults: { ease: "expo.out" }, delay: 0.1 });
      if (split) entrance.from(split.lines, { yPercent: 110, duration: 1.15, stagger: 0.1, onComplete: () => split.revert() });
      entrance.from("[data-hero-rise]", { y: 20, opacity: 0, duration: 0.9, stagger: 0.07 }, 0.2);
      entrance.from("[data-hero-object]", { y: 42, opacity: 0, duration: 1.4 }, 0.15);
      gsap.to(heroState.current, {
        turn: 0.6, ease: "none",
        scrollTrigger: { trigger: "[data-assembly-hero]", start: "top top", end: "bottom top", scrub: 0.7 },
      });
      el.querySelectorAll<HTMLElement>("[data-reveal]").forEach(section => {
        gsap.from(section.querySelectorAll("[data-rise]"), {
          y: 28, opacity: 0, duration: 0.9, stagger: 0.075, ease: "power3.out",
          scrollTrigger: { trigger: section, start: "top 84%", once: true },
        });
      });
      gsap.from("[data-proof-image]", {
        scale: 1.10, ease: "none",
        scrollTrigger: { trigger: "[data-proof]", start: "top bottom", end: "bottom top", scrub: true },
      });
      return () => split?.revert();
    });

    // All copy remains in ordinary reading order. Only its companion object pins.
    mm.add(DESKTOP, () => {
      const stage = el.querySelector<HTMLElement>("[data-capability-stage]")!;
      const chapters = el.querySelector<HTMLElement>("[data-chapters]")!;
      ScrollTrigger.create({
        trigger: stage, start: "top 104px", endTrigger: chapters, end: "bottom bottom-=30px",
        pin: true, pinSpacing: false, anticipatePin: 1, invalidateOnRefresh: true,
      });
      const panels = gsap.utils.toArray<HTMLElement>("[data-capability]", el);
      panels.forEach((panel, index) => {
        ScrollTrigger.create({
          trigger: panel, start: "top 55%", end: "bottom 55%",
          onToggle: st => {
            if (!st.isActive) return;
            chapterState.current.focus = index;
            chapterState.current.turn = index * 0.34;
            setActive(index);
          },
          onRefresh: st => {
            if (st.isActive) { chapterState.current.focus = index; chapterState.current.turn = index * 0.34; setActive(index); }
          },
        });
      });
    });
    return () => mm.revert();
  }, { scope: root });

  const jump = (e: React.MouseEvent<HTMLAnchorElement>, index: number) => {
    e.preventDefault();
    setActive(index); chapterState.current.focus = index;
    scrollToSection(`#capability-${CAPABILITIES[index].id}`, -120);
  };

  return (
    <div ref={root} className={s.root}>
      <section className={s.hero} data-assembly-hero aria-labelledby="services-heading">
        <div className={`${s.heroLayout} wrap`}>
          <div className={s.heroCopy}>
            <p className={s.eyebrow} data-hero-rise><span className={s.statusDot} />Our services<span className={s.eyebrowEnd}>01 — 06</span></p>
            <h1 id="services-heading" className={s.heroTitle} data-assembly-title>Built to work<br /> <span>together.</span></h1>
            <p className={s.heroIntro} data-hero-rise>Websites, search, campaigns, content, design, and AI. One team connecting every piece to the next.</p>
            <div className={s.heroActions} data-hero-rise>
              <Action href="/contact">Let’s build your next chapter</Action>
              <a href="#capabilities" className={s.textAction} onClick={e => { e.preventDefault(); scrollToSection("#capabilities", -100); }}>Explore the services<ArrowDown size={16} aria-hidden="true" /></a>
            </div>
          </div>
          <div className={s.heroObject} data-hero-object>
            <div className={s.objectCaption}><span>THE GROWTH ASSEMBLY</span><span>DG—06</span></div>
            <AssemblyView state={heroState} mode="hero" compact={connected} />
            <button type="button" className={s.assemblyToggle} aria-pressed={connected} onClick={() => {
              setConnected(v => !v); heroState.current.spread = connected ? 0.58 : 0;
            }}>
              <span className={s.toggleGlyph} aria-hidden="true">{connected ? <Plus size={15} /> : <Check size={15} />}</span>
              {connected ? "Explore the parts" : "Connect the parts"}
            </button>
            <span className={s.objectFootnote}>SIX CAPABILITIES / ONE CONNECTED SYSTEM</span>
          </div>
        </div>
        <nav className={`${s.heroIndex} wrap`} aria-label="Explore a service">
          {CAPABILITIES.map((c, i) => (
            <a key={c.id} href={`#capability-${c.id}`} onClick={e => jump(e, i)}
              onPointerEnter={() => { heroState.current.focus = i; }} onPointerLeave={() => { heroState.current.focus = -1; }}
              onFocus={() => { heroState.current.focus = i; }} onBlur={() => { heroState.current.focus = -1; }}>
              <span>0{i + 1}</span><span>{c.verb}</span><ArrowDown size={14} aria-hidden="true" />
            </a>
          ))}
        </nav>
      </section>

      <section id="capabilities" className={s.capabilities} aria-labelledby="capabilities-heading">
        <div className="wrap">
          <header className={s.sectionHeader} data-reveal>
            <div><p className={`${s.eyebrow} ${s.eyebrowInk}`} data-rise>01 / Inside the assembly</p><h2 id="capabilities-heading" className={s.sectionTitle} data-rise>The right parts.<br />In the right order.</h2></div>
            <p className={s.headerCopy} data-rise>You don’t need every service. You need the right ones, working toward the same goal. Here’s what each one brings.</p>
          </header>
          <div className={s.capabilityGrid}>
            <aside className={s.capabilityStage} data-capability-stage aria-label="Capability visual and navigation">
              <div className={s.stageHeader}><span className={s.statusDot} />CAPABILITY IN FOCUS<span>0{active + 1} / 06</span></div>
              <AssemblyView state={chapterState} mode="chapters" active={active} />
              <div className={s.stageCaption}><span className={s.stageVerb}>{CAPABILITIES[active].verb}.</span><span>{CAPABILITIES[active].name}</span></div>
              <nav className={s.stageNav} aria-label="Jump to a capability">
                {CAPABILITIES.map((c, i) => <a key={c.id} href={`#capability-${c.id}`} aria-current={active === i ? "location" : undefined} aria-label={`${String(i + 1).padStart(2, "0")} — ${c.name}`} onClick={e => jump(e, i)}><span>0{i + 1}</span><span>{c.verb}</span></a>)}
              </nav>
            </aside>
            <div className={s.chapters} data-chapters>
              {CAPABILITIES.map((c, i) => (
                <article id={`capability-${c.id}`} key={c.id} className={s.capability} data-capability data-reveal aria-labelledby={`heading-${c.id}`}>
                  <div className={s.capabilityNumber} aria-hidden="true">0{i + 1}</div>
                  <p className={s.capabilityLabel} data-rise><span>0{i + 1} / {c.verb}</span>{c.name}</p>
                  <h3 id={`heading-${c.id}`} className={s.capabilityHeading} data-rise>{c.headline}</h3>
                  <p className={s.capabilityCopy} data-rise>{c.copy}</p>
                  <div className={s.deliverables} data-rise><p className={s.smallLabel}>What we bring</p><ul>{c.deliverables.map(item => <li key={item}><Plus size={13} aria-hidden="true" />{item}</li>)}</ul></div>
                  <p className={s.outcome} data-rise><span className={s.outcomeDot} />{c.outcome}</p>
                  <Link href={c.href} className={s.serviceLink} data-rise>Explore {c.name.toLowerCase()}<ArrowUpRight size={19} aria-hidden="true" /></Link>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className={s.connections} aria-labelledby="connections-heading" data-reveal>
        <div className="wrap">
          <header className={s.connectionHeader}><div><p className={s.eyebrow} data-rise>02 / Better connected</p><h2 id="connections-heading" className={s.connectionTitle} data-rise>Start with the goal.<br /><span>Connect the right pieces.</span></h2></div><p data-rise>A few ways the capabilities come together. We shape the combination around your business.</p></header>
          <div className={s.connectionLayout}>
            <div className={s.goalButtons} data-rise aria-label="Choose a business goal">
              {CONNECTIONS.map((c, i) => <button key={c.label} type="button" aria-pressed={connection === i} onClick={() => setConnection(i)}><span className={s.goalRadio} aria-hidden="true" />{c.label}<ArrowUpRight size={17} aria-hidden="true" /></button>)}
            </div>
            <div className={s.connectionResult} aria-live="polite" aria-atomic="true">
              <div className={s.connectionChain}>
                {CONNECTIONS[connection].services.map((i, position) => <div key={i} className={s.chainItem}>{position > 0 && <span className={s.chainJoin} aria-hidden="true"><Plus size={16} /></span>}<motion.div className={s.chainModule} initial={reduced ? false : { y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} layout={!reduced} layoutId={reduced ? undefined : `goal-module-${i}`} transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 200, damping: 26 }}><span>0{i + 1}</span><span>{CAPABILITIES[i].verb}</span><span>{CAPABILITIES[i].mark}</span></motion.div></div>)}
              </div>
              <p>{CONNECTIONS[connection].copy}</p>
              <Link href="/contact" className={s.connectionLink}>Find the right combination<ArrowRight size={18} aria-hidden="true" /></Link>
            </div>
          </div>
        </div>
      </section>

      <section className={s.proof} data-proof aria-labelledby="proof-heading" data-reveal>
        <div className="wrap">
          <div className={s.proofTop}><p className={`${s.eyebrow} ${s.eyebrowInk}`} data-rise>03 / Connected in practice</p><Link href="/case-studies" className={s.proofAll} data-rise>More of our work<ArrowUpRight size={16} aria-hidden="true" /></Link></div>
          <div className={s.proofGrid}>
            <Link href="/case-studies/active-coach" className={s.proofVisual} aria-label="Read the Active Coach case study">
              <div className={s.proofCover}><Image src="/activecoach.webp" alt="Active Coach luxury motor coach on a mountain road" fill sizes="(max-width: 767px) 90vw, 48vw" className={s.proofPhoto} data-proof-image /><span className={s.proofClient}>ACTIVE COACH<ArrowUpRight size={22} aria-hidden="true" /></span></div>
              <div className={s.proofBrowser}><div className={s.browserBar}><span /><span /><span /><span>activecoach.ca</span></div><Image src="/gallery/home/active-coach-desktop.webp" alt="Active Coach website designed by DigiClicks" width={800} height={500} sizes="(max-width: 767px) 55vw, 30vw" /></div>
            </Link>
            <div className={s.proofCopy}>
              <p className={s.proofServiceLine} data-rise>Website · SEO · Paid media · Social · Design</p>
              <h2 id="proof-heading" className={s.proofHeading} data-rise>One business.<br />A connected<br /><span>growth story.</span></h2>
              <p className={s.proofDescription} data-rise>For Active Coach, we brought the website, search, advertising, social content, and sales materials together around one clear brand and customer journey.</p>
              <dl className={s.metrics} data-rise><div><dt>82%</dt><dd>Increase in organic<br />website traffic</dd></div><div><dt>386+</dt><dd>Qualified leads from<br />Google Ads campaigns</dd></div></dl>
              <Link href="/case-studies/active-coach" className={s.serviceLink} data-rise>Read the full story<ArrowUpRight size={19} aria-hidden="true" /></Link>
            </div>
          </div>
        </div>
      </section>

      <section className={s.close} aria-labelledby="services-close-heading" data-reveal>
        <div className={`${s.closeInner} wrap`}>
          <p className={`${s.eyebrow} ${s.eyebrowInk}`} data-rise>Your next chapter</p>
          <h2 id="services-close-heading" data-rise>What do you<br />want to <span>build?</span></h2>
          <div className={s.closeBottom}><p data-rise>A better website. More relevant enquiries. A brand that feels like you. Let’s start with where you want to go.</p><div data-rise><Action href="/contact" light>Tell us what’s next</Action></div></div>
          <div className={s.closeNote} data-rise><span className={s.outcomeDot} />Based in Caledon, Ontario. Built for your next move.</div>
        </div>
      </section>
    </div>
  );
}
