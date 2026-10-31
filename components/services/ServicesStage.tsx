"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { ArrowDown, ArrowRight, ArrowUpRight } from "lucide-react";
import { useGSAP } from "@gsap/react";
import { gsap, ScrollSmoother, ScrollTrigger, SplitText, prefersReducedMotion } from "@/lib/gsap";
import { CAPABILITIES, CONNECTIONS } from "./assembly-data";
import { BEATS, COUNT, HERO_OUT, PIN_VH, chapterRest, chapterStart, clamp01 } from "./stage-motion";
import type { StageDriver, StageFonts } from "./PlateStage";
import s from "./stage.module.css";

const Stage = dynamic(() => import("./PlateStage"), { ssr: false });

/* ————————————————————————————————————————————————————————————————
   SERVICES — "the growth assembly".

   Six etched plates around one light core, one plate per capability.
   The hero shows the stack: drag it to turn it, hover a plate to pull
   it out, click it to read about it, or connect the parts. Then the
   stage pins: chapter by chapter a plate slides out like a drawer,
   comes forward beside its copy and slides home, and at the end the
   stack closes up and the core lights through it. The copy is all
   server-rendered DOM in reading order; one ScrollTrigger pins the
   stage and writes its progress into a ref the scene reads every
   frame, and the same clock decides which beat shows. A beat holds
   still while it is on screen and only moves as it hands over.

   Then the goals (pick one, its plates slide out and light), the
   Active Coach proof and the close.

   Phones, short screens, reduced motion, data saver and no-WebGL keep
   the flow layout: the same beats in reading order, each chapter with
   a still of its plate rendered from the scene.
   ———————————————————————————————————————————————————————————————— */

const STAGE_QUERY = "(min-width: 1024px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)";
const FADE = 0.12;

function canRunWebGL() {
  try {
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (saveData) return false;
    const probe = document.createElement("canvas");
    const gl = probe.getContext("webgl2") ?? probe.getContext("webgl");
    if (!gl) return false;
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}

/** The page's own faces, read inside the route (next/font renames them). */
async function readFonts(scope: HTMLElement): Promise<StageFonts> {
  const probe = (cls: string) => {
    const el = document.createElement("span");
    el.className = cls;
    el.style.position = "absolute";
    el.style.visibility = "hidden";
    scope.appendChild(el);
    const f = getComputedStyle(el).fontFamily;
    el.remove();
    return f;
  };
  const fonts = { display: probe("font-display"), body: probe("font-sans") };
  try {
    await Promise.all([document.fonts.load(`700 76px ${fonts.display}`), document.fonts.load(`500 22px ${fonts.body}`)]);
  } catch {
    /* draw with whatever is there */
  }
  return fonts;
}

function smoothScrollTo(y: number) {
  const smoother = ScrollSmoother.get();
  if (smoother && !prefersReducedMotion()) smoother.scrollTo(y, true);
  else window.scrollTo({ top: y, behavior: prefersReducedMotion() ? "auto" : "smooth" });
}

/** A stationary hit area whose label and arrow lean toward the pointer. */
function Magnetic({ children, className, href, onClick, pressed }: {
  children: ReactNode;
  className: string;
  href?: string;
  onClick?: () => void;
  pressed?: boolean;
}) {
  const ref = useRef<HTMLElement | null>(null);
  const move = useRef<{ x: (v: number) => void; y: (v: number) => void } | null>(null);
  useGSAP(() => {
    if (prefersReducedMotion()) return;
    const inner = ref.current?.querySelector("[data-magnetic]");
    if (!inner) return;
    move.current = {
      x: gsap.quickTo(inner, "x", { duration: 0.5, ease: "power3.out" }),
      y: gsap.quickTo(inner, "y", { duration: 0.5, ease: "power3.out" }),
    };
    return () => { move.current = null; };
  }, { scope: ref });
  const handlers = {
    onPointerMove: (e: React.PointerEvent<HTMLElement>) => {
      if (e.pointerType !== "mouse" || !move.current) return;
      const b = e.currentTarget.getBoundingClientRect();
      move.current.x((e.clientX - b.left - b.width / 2) * 0.12);
      move.current.y((e.clientY - b.top - b.height / 2) * 0.2);
    },
    onPointerLeave: () => { move.current?.x(0); move.current?.y(0); },
  };
  const inner = <span data-magnetic className={s.magneticInner}>{children}</span>;
  if (href) {
    return <Link ref={el => { ref.current = el; }} href={href} className={className} {...handlers}>{inner}</Link>;
  }
  return (
    <button ref={el => { ref.current = el; }} type="button" className={className} aria-pressed={pressed} onClick={onClick} {...handlers}>
      {inner}
    </button>
  );
}

/** The plate under the pointer, named beside the pointer. */
function useTip() {
  const tip = useRef<HTMLDivElement>(null);
  const [plate, setPlate] = useState(-1);
  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (tip.current) tip.current.style.transform = `translate3d(${e.clientX + 18}px, ${e.clientY + 16}px, 0)`;
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);
  return { tip, plate, setPlate };
}

/** Rendered into <body>: inside the smoothed, pinned page a fixed
 *  element would be placed against the moving content, not the window. */
function Tip({ tip, plate, hint }: { tip: React.RefObject<HTMLDivElement>; plate: number; hint: string }) {
  const [host, setHost] = useState<HTMLElement | null>(null);
  useEffect(() => setHost(document.body), []);
  const c = plate >= 0 ? CAPABILITIES[plate] : null;
  if (!host) return null;
  return createPortal(
    <div ref={tip} className={s.tip} data-on={c ? "true" : "false"} aria-hidden="true">
      {c && (<><strong>{c.verb}</strong><span>{c.name}</span><em>{hint}</em></>)}
    </div>,
    host,
  );
}

/* ——— The goal selector: the plates a goal needs slide out and light ——— */
function Goals({ fonts, live }: { fonts: StageFonts | null; live: boolean }) {
  const root = useRef<HTMLElement>(null);
  const driver = useRef<StageDriver>({ vh: 0, connected: 0, hover: -1, goal: Array(COUNT).fill(0) });
  const [goal, setGoal] = useState(0);
  const [ready, setReady] = useState(false);
  const [entered, setEntered] = useState(false);
  const { tip, plate, setPlate } = useTip();

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const st = ScrollTrigger.create({ trigger: el, start: "top 70%", once: true, onEnter: () => setEntered(true) });
    return () => st.kill();
  }, []);
  useEffect(() => {
    if (!entered) return;
    const on = CONNECTIONS[goal].services as readonly number[];
    const reduced = prefersReducedMotion();
    const tl = gsap.timeline();
    for (let n = 0; n < COUNT; n++) {
      const want = on.includes(n) ? 1 : 0;
      tl.to(driver.current.goal, { [n]: want, duration: reduced ? 0 : 0.7, ease: "power3.inOut" }, reduced ? 0 : on.indexOf(n) >= 0 ? 0.12 + on.indexOf(n) * 0.1 : 0);
    }
    return () => { tl.kill(); };
  }, [entered, goal]);

  const c = CONNECTIONS[goal];
  return (
    <section ref={root} className={s.goals} aria-labelledby="goals-heading" data-reveal>
      <div className={`${s.goalsInner} wrap`}>
        <div className={s.goalsCopy}>
          <h2 id="goals-heading" className={s.goalsTitle} data-rise>Start with the goal.<br /><span>Connect the right pieces.</span></h2>
          <p className={s.goalsLede} data-rise>A few ways the capabilities come together. We shape the combination around your business.</p>
          <div className={s.goalList} role="group" aria-label="Choose a business goal" data-rise>
            {CONNECTIONS.map((g, i) => (
              <button key={g.label} type="button" aria-pressed={goal === i} onClick={() => setGoal(i)}>
                <span className={s.goalMark} aria-hidden="true" />
                <span>{g.label}</span>
                <span className={s.goalParts}>{g.services.map(n => CAPABILITIES[n].verb).join(" · ")}</span>
              </button>
            ))}
          </div>
          <div className={s.goalResult} aria-live="polite" data-rise>
            <p>{c.copy}</p>
            <Link href="/contact" className={s.textLink}>Find the right combination<ArrowRight size={17} aria-hidden="true" /></Link>
          </div>
        </div>
        <div className={s.goalsStage} data-goals-live={live && ready ? "true" : "false"}>
          {CONNECTIONS.map((g, i) => (
            // eslint-disable-next-line @next/next/no-img-element -- stills under the canvas, one per goal
            <img key={g.label} src={`/images/services/plates-goal-${i + 1}.webp`} alt="" aria-hidden="true" loading="lazy" decoding="async"
              className={s.goalStill} data-on={goal === i ? "true" : "false"} />
          ))}
          {live && fonts && entered && (
            <div className={s.goalsCanvas}>
              <Stage mode="goals" driver={driver} fonts={fonts} onReady={() => setReady(true)} onHover={setPlate} />
            </div>
          )}
          <ul className={s.goalLegend} aria-hidden="true">
            {c.services.map(n => <li key={n}>{CAPABILITIES[n].verb}</li>)}
          </ul>
        </div>
      </div>
      {live && <Tip tip={tip} plate={plate} hint={(c.services as readonly number[]).includes(plate) ? "Part of this goal" : "Drag to turn"} />}
    </section>
  );
}

export default function ServicesStage() {
  const root = useRef<HTMLDivElement>(null);
  const story = useRef<HTMLElement>(null);
  const pin = useRef<ScrollTrigger | null>(null);
  const driver = useRef<StageDriver>({ vh: 0, connected: 0, hover: -1, goal: Array(COUNT).fill(0) });
  const [fonts, setFonts] = useState<StageFonts | null>(null);
  const [staged, setStaged] = useState(false);
  const [flow, setFlow] = useState(false);
  const [live, setLive] = useState(false);
  const [active, setActive] = useState(-1);
  const [connected, setConnected] = useState(false);
  const connectTween = useRef<gsap.core.Tween | null>(null);
  const { tip, plate, setPlate } = useTip();

  const connectTo = useCallback((v: boolean) => {
    setConnected(v);
    connectTween.current?.kill();
    connectTween.current = gsap.to(driver.current, { connected: v ? 1 : 0, duration: 1.1, ease: "power3.inOut" });
  }, []);

  useGSAP(() => {
    const el = root.current;
    const st0 = story.current;
    if (!el || !st0) return;
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      el.querySelectorAll<HTMLElement>("[data-reveal]").forEach(section => {
        gsap.from(section.querySelectorAll("[data-rise]"), {
          y: 26, autoAlpha: 0, duration: 0.95, stagger: 0.08, ease: "power3.out",
          scrollTrigger: { trigger: section, start: "top 80%", once: true },
        });
      });
      gsap.fromTo("[data-proof-image]", { scale: 1.12 }, {
        scale: 1, ease: "none",
        scrollTrigger: { trigger: "[data-proof]", start: "top bottom", end: "bottom top", scrub: true },
      });
    });

    mm.add(STAGE_QUERY, () => {
      if (!canRunWebGL()) {
        setFlow(true);
        return () => setFlow(false);
      }
      setStaged(true);
      const beats = gsap.utils.toArray<HTMLElement>("[data-beat]", st0);
      const fill = st0.querySelector<HTMLElement>("[data-rail-fill]");
      const cue = st0.querySelector<HTMLElement>("[data-cue]");
      const windows = beats.map(b => {
        const key = b.dataset.beat!;
        if (key === "hero") return BEATS.hero;
        if (key === "intro") return BEATS.intro;
        if (key === "close") return BEATS.close;
        return BEATS.chapters[Number(key)];
      });

      // The hero's title rises out of its lines once, on arrival.
      const title = st0.querySelector<HTMLElement>("[data-title]");
      const split = title ? new SplitText(title, { type: "lines", mask: "lines" }) : null;
      const intro = gsap.timeline({ defaults: { ease: "expo.out" }, delay: 0.15 });
      if (split) intro.from(split.lines, { yPercent: 110, duration: 1.2, stagger: 0.1, onComplete: () => split.revert() });
      intro.from("[data-hero-rise]", { y: 18, autoAlpha: 0, duration: 0.9, stagger: 0.07 }, 0.25);

      let last = -2;
      const render = (p: number) => {
        const vh = p * PIN_VH;
        driver.current.vh = vh;
        beats.forEach((beat, i) => {
          const [a, b] = windows[i];
          const first = i === 0, end = i === beats.length - 1;
          const fadeIn = first ? 1 : clamp01((vh - a) / FADE);
          const fadeOut = end ? 1 : clamp01((b - vh) / FADE);
          const v = Math.min(fadeIn, fadeOut);
          const dir = vh < a + FADE ? 1 : -1;
          beat.style.opacity = v.toFixed(3);
          beat.style.visibility = v <= 0.001 ? "hidden" : "visible";
          beat.style.transform = v < 1 ? `translate3d(0, ${((1 - v) * 22 * dir).toFixed(2)}px, 0)` : "";
          beat.style.filter = v < 1 ? `blur(${((1 - v) * 5).toFixed(2)}px)` : "";
        });
        if (fill) fill.style.transform = `scaleX(${clamp01((vh - chapterStart(0)) / (chapterStart(COUNT) - chapterStart(0))).toFixed(4)})`;
        if (cue) cue.style.opacity = (1 - clamp01(vh / 0.3)).toFixed(3);
        let now = -1;
        for (let n = 0; n < COUNT; n++) if (vh >= chapterStart(n) - 0.05 && vh < chapterStart(n + 1) - 0.05) now = n;
        if (vh >= chapterStart(COUNT) - 0.05) now = COUNT;
        if (now !== last) { last = now; setActive(now); }
        if (vh > HERO_OUT[0] && driver.current.connected > 0 && !connectTween.current?.isActive()) connectTo(false);
      };

      pin.current = ScrollTrigger.create({
        trigger: st0,
        start: "top top",
        end: () => "+=" + window.innerHeight * PIN_VH,
        pin: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: self => render(self.progress),
        onRefresh: self => render(self.progress),
      });
      render(pin.current.progress);

      // Fetch the scene once the page has painted and the faces are in.
      let cancelled = false;
      const start = () => readFonts(el).then(f => { if (!cancelled) setFonts(f); });
      const idle = typeof window.requestIdleCallback === "function" ? window.requestIdleCallback(start, { timeout: 1200 }) : window.setTimeout(start, 300);

      return () => {
        cancelled = true;
        if (typeof window.cancelIdleCallback === "function") window.cancelIdleCallback(idle as number);
        else window.clearTimeout(idle as number);
        split?.revert();
        pin.current?.kill();
        pin.current = null;
        beats.forEach(b => { b.style.opacity = ""; b.style.visibility = ""; b.style.transform = ""; b.style.filter = ""; });
        setStaged(false);
        setLive(false);
        setActive(-1);
      };
    });

    return () => mm.revert();
  }, { scope: root });

  /** Scroll the pinned stage to a moment (in pinned viewport heights). */
  const go = useCallback((vh: number) => {
    const st = pin.current;
    if (!st) return false;
    smoothScrollTo(st.start + (vh / PIN_VH) * (st.end - st.start));
    return true;
  }, []);

  const jump = (e: React.MouseEvent, n: number) => {
    if (go(chapterRest(n))) e.preventDefault();
  };
  const pick = useCallback((n: number) => { setPlate(-1); go(chapterRest(n)); }, [go, setPlate]);

  // Keyboard users: tabbing into a beat brings it on screen.
  const onFocusBeat = (vh: number) => () => {
    const st = pin.current;
    if (!st) return;
    const now = ((window.scrollY - st.start) / (st.end - st.start)) * PIN_VH;
    if (Math.abs(now - vh) > 0.3) window.scrollTo({ top: st.start + (vh / PIN_VH) * (st.end - st.start) });
  };

  const handleReady = useCallback(() => setLive(true), []);
  const stageOn = staged && !flow;

  return (
    <div ref={root} className={s.root}>
      <section ref={story} className={s.story} aria-labelledby="services-heading" data-staged={stageOn ? "true" : "false"}
        data-flow={flow ? "true" : undefined} data-live={live ? "true" : "false"}>
        <div className={s.media} aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element -- a full-bleed still under the canvas */}
          <img src="/images/services/plates-hero.webp" alt="" className={s.poster} fetchPriority="high" decoding="async" />
          <div className={s.canvas}>
            {stageOn && fonts && <Stage mode="story" driver={driver} fonts={fonts} onReady={handleReady} onHover={setPlate} onPick={pick} />}
          </div>
        </div>

        <div className={`${s.beats} wrap`}>
          <div data-beat="hero" className={`${s.beat} ${s.heroBeat}`}>
            <p className={s.kicker} data-hero-rise>Services</p>
            <h1 id="services-heading" className={s.heroTitle} data-title>Built to work <span>together.</span></h1>
            <p className={s.heroLede} data-hero-rise>Websites, search, campaigns, content, design, and AI. One team connecting every piece to the next.</p>
            <div className={s.heroActions} data-hero-rise>
              <Magnetic href="/contact" className={s.primary}>Let’s build your next chapter<ArrowUpRight size={18} aria-hidden="true" /></Magnetic>
              {stageOn && (
                <Magnetic className={s.ghost} pressed={connected} onClick={() => connectTo(!connected)}>
                  <span className={s.ghostGlyph} aria-hidden="true" data-open={connected ? "false" : "true"}><span /><span /></span>
                  {connected ? "Explore the parts" : "Connect the parts"}
                </Magnetic>
              )}
            </div>
            {stageOn && <p className={s.hint} data-hero-rise>Drag the assembly to turn it. Hover a plate to pull it out, click it to read more.</p>}
            {/* eslint-disable-next-line @next/next/no-img-element -- flow layout only */}
            <img src="/images/services/plates-whole.webp" alt="Six etched navy plates stacked around a glowing core on a machined plinth, one plate for each capability: web, search, ads, social, design and AI." className={s.heroStill} loading="eager" decoding="async" />
          </div>

          <div data-beat="intro" className={`${s.beat} ${s.introBeat}`} onFocus={onFocusBeat(1.3)}>
            <h2 className={s.introTitle}>The right parts. <span>In the right order.</span></h2>
            <p className={s.introLede}>You don’t need every service. You need the right ones, working toward the same goal. Here’s what each one brings.</p>
          </div>

          {CAPABILITIES.map((c, n) => (
            <article key={c.id} id={`capability-${c.id}`} data-beat={n} className={`${s.beat} ${s.chapter}`}
              aria-labelledby={`heading-${c.id}`} onFocus={onFocusBeat(chapterRest(n))}>
              {/* eslint-disable-next-line @next/next/no-img-element -- flow layout only */}
              <img src={`/images/services/plates-0${n + 1}.webp`} alt="" aria-hidden="true" className={s.chapterStill} loading="lazy" decoding="async" />
              <p className={s.chapterKicker}><span>{c.verb}</span>{c.name}</p>
              <h3 id={`heading-${c.id}`} className={s.chapterTitle}>{c.headline}</h3>
              <p className={s.chapterCopy}>{c.copy}</p>
              <ul className={s.deliverables} aria-label={`What ${c.name.toLowerCase()} includes`}>
                {c.deliverables.map(d => <li key={d}>{d}</li>)}
              </ul>
              <p className={s.outcome}>{c.outcome}</p>
              <Link href={c.href} className={s.textLink}>Explore {c.name.toLowerCase()}<ArrowUpRight size={17} aria-hidden="true" /></Link>
            </article>
          ))}

          <div data-beat="close" className={`${s.beat} ${s.closeBeat}`}>
            <h2 className={s.introTitle}>Six parts. <span>One system.</span></h2>
            <p className={s.introLede}>Each part does its own job, and each is stronger for the five beside it. That’s the difference between buying services and building a system.</p>
          </div>
        </div>

        <nav className={`${s.rail} wrap`} aria-label="The six capabilities">
          <div className={s.railTrack} aria-hidden="true"><div data-rail-fill className={s.railFill} /></div>
          <ol>
            {CAPABILITIES.map((c, n) => (
              <li key={c.id}>
                <a href={`#capability-${c.id}`} aria-current={active === n ? "step" : undefined} data-done={active > n ? "true" : undefined}
                  onClick={e => jump(e, n)}
                  onPointerEnter={() => { driver.current.hover = n; }} onPointerLeave={() => { driver.current.hover = -1; }}
                  onFocus={() => { driver.current.hover = n; }} onBlur={() => { driver.current.hover = -1; }}>
                  <span>{c.verb}</span><span className={s.railName}>{c.name}</span>
                </a>
              </li>
            ))}
          </ol>
          <p className={s.cue} data-cue aria-hidden="true">Scroll to explore<ArrowDown size={14} /></p>
        </nav>
        {stageOn && <Tip tip={tip} plate={active < 0 ? plate : -1} hint="Click to read" />}
      </section>

      <Goals fonts={fonts} live={stageOn} />

      <section className={s.proof} data-proof aria-labelledby="proof-heading" data-reveal>
        <div className="wrap">
          <div className={s.proofGrid}>
            <Link href="/case-studies/active-coach" className={s.proofVisual} aria-label="Read the Active Coach case study">
              <div className={s.proofCover}>
                <Image src="/activecoach.webp" alt="Active Coach luxury motor coach on a mountain road" fill sizes="(max-width: 767px) 90vw, 48vw" className={s.proofPhoto} data-proof-image />
                <span className={s.proofClient}>Active Coach<ArrowUpRight size={20} aria-hidden="true" /></span>
              </div>
              <div className={s.proofBrowser}>
                <div className={s.browserBar}><span /><span /><span /><span>activecoach.ca</span></div>
                <Image src="/gallery/home/active-coach-desktop.webp" alt="Active Coach website designed by DigiClicks" width={800} height={500} sizes="(max-width: 767px) 60vw, 30vw" />
              </div>
            </Link>
            <div className={s.proofCopy}>
              <p className={s.proofKicker} data-rise>Connected in practice</p>
              <h2 id="proof-heading" className={s.proofTitle} data-rise>One business.<br />A connected <span>growth story.</span></h2>
              <p className={s.proofLede} data-rise>For Active Coach, we brought the website, search, advertising, social content, and sales materials together around one clear brand and customer journey.</p>
              <p className={s.proofParts} data-rise>{["Website", "SEO", "Paid media", "Social", "Design"].map(v => <span key={v}>{v}</span>)}</p>
              <dl className={s.metrics} data-rise>
                <div><dt>82%</dt><dd>Increase in organic website traffic</dd></div>
                <div><dt>386+</dt><dd>Qualified leads from Google Ads campaigns</dd></div>
              </dl>
              <Link href="/case-studies/active-coach" className={s.textLinkInk} data-rise>Read the full story<ArrowUpRight size={17} aria-hidden="true" /></Link>
            </div>
          </div>
        </div>
      </section>

      <section className={s.close} aria-labelledby="services-close-heading" data-reveal>
        <div className="wrap">
          <h2 id="services-close-heading" className={s.closeTitle} data-rise>What do you<br />want to <span>build?</span></h2>
          <div className={s.closeBottom}>
            <p data-rise>A better website. More relevant enquiries. A brand that feels like you. Let’s start with where you want to go.</p>
            <div data-rise><Magnetic href="/contact" className={s.primaryInk}>Tell us what’s next<ArrowUpRight size={18} aria-hidden="true" /></Magnetic></div>
          </div>
          <p className={s.closeNote} data-rise>Based in Caledon, Ontario. Built for your next move.</p>
        </div>
      </section>
    </div>
  );
}
