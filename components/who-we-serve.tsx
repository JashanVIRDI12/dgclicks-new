"use client";

import Image from "next/image";
import Link from "next/link";
import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { ArrowRight } from "lucide-react";
import { useGSAP } from "@gsap/react";
import { gsap, ScrollTrigger } from "@/lib/gsap";

/* ————————————————————————————————————————————————————————————————
   WHO WE SERVE — "the index".

   Six industries, set as a giant index over full-screen photography.
   Native scroll throughout, with no sideways travel and no hijacked
   pace: the photograph holds while the index scrolls over it.
   Whichever name crosses the middle of the screen takes the light:
   it goes to full white, its promise rises beneath it, and the
   photograph behind wipes to that industry in the direction of travel
   — a window sliding over a still picture, so the move reads as a cut
   rather than a slide. The frame is graded toward the navy on the
   left, where the type sits, and left clear on the right, where the
   subject is (two photographs are mirrored to put their subject
   there). Hovering a name previews it; scrolling takes over again.

   It opens on "We don't specialize in industries…" over the first
   photograph held dark, which lifts as the first name arrives.

   No figures: none of these industries has approved numbers behind
   it. Narrow screens, short screens and reduced motion get the same
   six as a run of full-width photographs with the name set on them.
   ———————————————————————————————————————————————————————————————— */

type Industry = {
  id: string;
  name: string;
  note: string;
  headline: string;
  copy: string;
  img: string;
  alt: string;
  /** object-position in the original photograph's coordinates. */
  focus: string;
  /** Mirror the photograph so its subject sits clear of the type. */
  flip?: boolean;
};

const INDUSTRIES: Industry[] = [
  {
    id: "freight",
    name: "Truck logistics",
    note: "Lanes, filled",
    headline: "Keep your trucks moving. Keep your pipeline moving too.",
    copy: "Build a stronger presence with shippers, manufacturers, distributors, and businesses actively looking for reliable transportation partners.",
    img: "/images/generated/serve-freight-4k.webp",
    alt: "A white semi-truck at a lit loading dock on a wet evening",
    focus: "64% 55%",
  },
  {
    id: "furniture",
    name: "Furniture & décor",
    note: "Showrooms that sell",
    headline: "Turn inspiration into enquiries.",
    copy: "We help furniture and décor brands showcase their products beautifully, reach the right buyers, and create a smoother path from discovery to purchase.",
    img: "/images/generated/serve-furniture-4k.webp",
    alt: "A couple looking through samples at an oak table in a bright furniture showroom",
    focus: "44% 50%",
    flip: true,
  },
  {
    id: "dining",
    name: "Dining & cafés",
    note: "Tables, booked",
    headline: "From first craving to first booking.",
    copy: "We help restaurants and cafés get discovered, look irresistible online, and turn local attention into reservations, visits, and repeat customers.",
    img: "/images/generated/serve-restaurant-4k.webp",
    alt: "A chef plating a dish at the pass of a busy restaurant",
    focus: "36% 45%",
    flip: true,
  },
  {
    id: "estate",
    name: "Real estate",
    note: "Showings on repeat",
    headline: "Turn property views into real conversations.",
    copy: "We help real estate professionals showcase properties, build local visibility, and connect with buyers and sellers who are ready to make their next move.",
    img: "/images/generated/serve-realestate-4k.webp",
    alt: "An agent reviewing a property listing on a tablet in a bright modern kitchen",
    focus: "70% 50%",
  },
  {
    id: "printing",
    name: "Printing & signage",
    note: "Quotes off the press",
    headline: "Get seen online. Get chosen offline.",
    copy: "From local search and service pages to campaign creative and lead generation, we help print and signage businesses attract customers who are ready to buy.",
    img: "/images/generated/serve-printing-4k.webp",
    alt: "A printer checking a vivid large-format print as it comes off the press",
    focus: "58% 50%",
  },
  {
    id: "trades",
    name: "Home services & trades",
    note: "Season-proof jobs",
    headline: "Stay booked. Season after season.",
    copy: "We help contractors and home service businesses capture local demand, generate qualified enquiries, and build a steady pipeline throughout the year.",
    img: "/images/generated/serve-trades-4k.webp",
    alt: "A contractor in a hard hat checking plans on a tablet inside a building under construction",
    focus: "74% 42%",
  },
];

const ALSO = [
  "healthcare clinics",
  "automotive dealers",
  "landscaping & snow",
  "e-commerce",
];

const INTRO =
  "Every engagement starts with learning how your market works, what your customers care about, and where the opportunity lies.";

const pad = (n: number) => String(n).padStart(2, "0");
const FOG = "#A7BCD2";
const LIME = "#CEDB58";

function Heading({ className = "" }: { className?: string }) {
  return (
    <h2
      id="serve-heading"
      className={`font-display text-[clamp(2.3rem,4.4vw,4.6rem)] font-medium leading-[1] tracking-[-0.035em] !text-white ${className}`}
    >
      We don’t specialize
      <br className="hidden lg:block" /> in industries.
      <br />
      We specialize in
      <br className="hidden lg:block" /> understanding them.
    </h2>
  );
}

/* ———————————————————————————————————————————————— the index (wide) ———— */

function Index() {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [preview, setPreview] = useState<number | null>(null);
  const shown = preview ?? active;
  const prevShown = useRef(0);
  const layer = useRef(10);
  const lastScroll = useRef(0);
  const lastPointer = useRef({ x: -1, y: -1 });
  const leaving = useRef<number>();

  useEffect(() => () => window.clearTimeout(leaving.current), []);

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      const stage = root.querySelector<HTMLElement>("[data-stage]")!;
      const flow = root.querySelector<HTMLElement>("[data-flow]")!;
      const intro = root.querySelector<HTMLElement>("[data-intro]")!;
      const rows = Array.from(root.querySelectorAll<HTMLElement>("[data-row]"));

      // The photograph holds while the index scrolls over it.
      ScrollTrigger.create({
        trigger: stage,
        start: "top top",
        endTrigger: flow,
        end: "bottom bottom",
        pin: true,
        pinSpacing: false,
        invalidateOnRefresh: true,
      });

      // Held dark under the opening line, lifting as the index arrives.
      gsap.fromTo(
        "[data-intro-dim]",
        { opacity: 1 },
        {
          opacity: 0,
          ease: "none",
          scrollTrigger: {
            trigger: intro,
            start: "top top",
            end: "bottom 38%",
            scrub: true,
          },
        },
      );
      gsap.fromTo(
        intro.children,
        { yPercent: 0 },
        {
          yPercent: -18,
          ease: "none",
          scrollTrigger: {
            trigger: intro,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        },
      );
      // A slow drift across the whole passage, so a held frame still breathes.
      gsap.fromTo(
        "[data-drift]",
        { yPercent: 2.2 },
        {
          yPercent: -2.2,
          ease: "none",
          scrollTrigger: {
            trigger: flow,
            start: "top top",
            end: "bottom bottom",
            scrub: true,
          },
        },
      );

      rows.forEach((row, i) =>
        ScrollTrigger.create({
          trigger: row,
          start: "top 62%",
          end: "bottom 62%",
          onToggle: (self) => {
            if (self.isActive) setActive(i);
          },
        }),
      );

      // Fetch and decode every photograph before the index reaches it.
      ScrollTrigger.create({
        trigger: root,
        start: "top bottom+=1400",
        once: true,
        onEnter: () =>
          stage.querySelectorAll("img").forEach((img) => {
            img.loading = "eager";
            img.decode?.().catch(() => {});
          }),
      });

      const onScroll = () => {
        lastScroll.current = performance.now();
        setPreview(null);
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      return () => window.removeEventListener("scroll", onScroll);
    },
    { scope: ref },
  );

  // The cut: a window slides over the frame in the direction of travel
  // while the picture inside it holds still, then settles its scale.
  useEffect(() => {
    const root = ref.current;
    const from = prevShown.current;
    const to = shown;
    if (!root || from === to) return;
    prevShown.current = to;

    const photos = Array.from(
      root.querySelectorAll<HTMLElement>("[data-photo]"),
    );
    const inners = photos.map((p) =>
      p.querySelector<HTMLElement>("[data-photo-inner]")!,
    );
    const scales = photos.map((p) =>
      p.querySelector<HTMLElement>("[data-photo-scale]")!,
    );
    const down = to > from;

    layer.current += 1;
    gsap.killTweensOf([photos[to], inners[to], scales[to]]);
    gsap.set(photos[to], { zIndex: layer.current, visibility: "visible" });
    gsap.fromTo(
      photos[to],
      { yPercent: down ? 100 : -100 },
      {
        yPercent: 0,
        duration: 1.15,
        ease: "expo.out",
        onComplete: () => {
          if (prevShown.current !== to) return;
          photos.forEach((p, i) => {
            if (i !== to) gsap.set(p, { visibility: "hidden" });
          });
        },
      },
    );
    gsap.fromTo(
      inners[to],
      { yPercent: down ? -100 : 100 },
      { yPercent: 0, duration: 1.15, ease: "expo.out" },
    );
    gsap.fromTo(
      scales[to],
      { scale: 1.14 },
      { scale: 1, duration: 1.7, ease: "expo.out" },
    );
    // The frame being covered sinks back a touch.
    gsap.to(scales[from], { scale: 1.05, duration: 1.15, ease: "expo.out" });

    const caption = root.querySelectorAll<HTMLElement>(
      "[data-caption] [data-swap]",
    );
    const note = root.querySelector<HTMLElement>("[data-caption-note]")!;
    const index = root.querySelector<HTMLElement>("[data-caption-index]")!;
    note.textContent = `${INDUSTRIES[to].note}.`;
    index.textContent = pad(to + 1);
    gsap.fromTo(
      caption,
      { yPercent: down ? 70 : -70, opacity: 0 },
      {
        yPercent: 0,
        opacity: 1,
        duration: 0.7,
        ease: "expo.out",
        stagger: 0.05,
        overwrite: true,
      },
    );
  }, [shown]);

  // Previews follow real pointer movement only: a page scrolling under
  // a resting pointer is not a hover.
  const hover = (e: ReactPointerEvent, i: number) => {
    if (e.pointerType !== "mouse") return;
    const moved =
      e.clientX !== lastPointer.current.x ||
      e.clientY !== lastPointer.current.y;
    lastPointer.current = { x: e.clientX, y: e.clientY };
    if (!moved || performance.now() - lastScroll.current < 200) return;
    window.clearTimeout(leaving.current);
    setPreview((p) => (p === i ? p : i));
  };
  // Leaving one name for the next shouldn't flash the scrolled frame between.
  const unhover = () => {
    window.clearTimeout(leaving.current);
    leaving.current = window.setTimeout(() => setPreview(null), 140);
  };

  return (
    <div ref={ref} className="relative">
      {/* The frame */}
      <div
        data-stage
        aria-hidden
        className="relative h-svh min-h-[600px] overflow-hidden bg-[#0A1528]"
      >
        <div
          data-drift
          className="absolute inset-0 scale-[1.06] will-change-transform"
        >
          {INDUSTRIES.map((ind, i) => (
            <div
              key={ind.id}
              data-photo
              className="absolute inset-0 overflow-hidden"
              style={{
                zIndex: i === 0 ? 10 : 0,
                visibility: i === 0 ? "visible" : "hidden",
              }}
            >
              <div
                data-photo-inner
                className="absolute inset-0 will-change-transform"
              >
                <div
                  data-photo-scale
                  className="absolute inset-0 will-change-transform"
                >
                  <Image
                    src={ind.img}
                    alt=""
                    fill
                    sizes="100vw"
                    className="object-cover"
                    style={{
                      objectPosition: ind.focus,
                      transform: ind.flip ? "scaleX(-1)" : undefined,
                    }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* The grade: one navy cast over every frame, deepest where the type sits */}
        <div className="absolute inset-0 bg-[#081224]/[0.22]" />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(7,13,26,0.94)_0%,rgba(7,13,26,0.84)_26%,rgba(7,13,26,0.5)_46%,rgba(7,13,26,0.12)_66%,rgba(7,13,26,0)_84%)]" />
        <div className="absolute inset-x-0 top-0 h-[26%] bg-[linear-gradient(180deg,rgba(7,13,26,0.62),rgba(7,13,26,0))]" />
        <div className="absolute inset-x-0 bottom-0 h-[30%] bg-[linear-gradient(0deg,rgba(7,13,26,0.66),rgba(7,13,26,0))]" />
        <div data-intro-dim className="absolute inset-0 bg-[#071022]/[0.62]" />

        {/* The caption, like a credit in the corner of the frame */}
        <div
          data-caption
          className="absolute bottom-[clamp(26px,5.4vh,52px)] right-[4vw] z-20 text-right"
        >
          <p className="overflow-hidden">
            <span
              data-swap
              data-caption-note
              className="block font-display text-[clamp(1.15rem,1.45vw,1.45rem)] font-medium tracking-[-0.01em] text-white"
            >
              {INDUSTRIES[0].note}.
            </span>
          </p>
          <p
            className="mt-1.5 flex items-center justify-end gap-2.5 overflow-hidden font-mono text-[12px] tracking-[0.14em]"
            style={{ color: FOG }}
          >
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ background: LIME, boxShadow: `0 0 10px ${LIME}` }}
            />
            <span data-swap className="block">
              <span data-caption-index className="text-white">
                01
              </span>{" "}
              / {pad(INDUSTRIES.length)}
            </span>
          </p>
        </div>
      </div>

      {/* The index, scrolling over the frame */}
      <div data-flow className="relative z-10 -mt-[max(100svh,600px)]">
        <div
          data-intro
          className="mx-auto flex min-h-[max(100svh,600px)] max-w-[1400px] flex-col justify-center px-[4vw] pb-[8vh] pt-[clamp(96px,13vh,140px)]"
        >
          <Heading />
          <p
            className="mt-7 max-w-[30rem] text-[17px] leading-[1.65]"
            style={{ color: FOG }}
          >
            {INTRO}
          </p>
        </div>

        <ol
          className="mx-auto max-w-[1400px] px-[4vw]"
        >
          {INDUSTRIES.map((ind, i) => (
            <li
              key={ind.id}
              data-row
              data-active={String(i === shown)}
              className="group py-[clamp(26px,4.6vh,46px)]"
            >
              {/* Only the words preview: the frame beside them stays still under a moving pointer. */}
              <article
                aria-labelledby={`serve-${ind.id}`}
                onPointerMove={(e) => hover(e, i)}
                onPointerLeave={unhover}
                className="w-fit max-w-full"
              >
                <h3
                  id={`serve-${ind.id}`}
                  className="max-w-[10.5em] font-display text-[clamp(2.7rem,5.6vw,6.2rem)] font-medium leading-[0.96] tracking-[-0.035em] !text-white/[0.2] transition-colors duration-700 ease-out group-data-[active=true]:!text-white"
                >
                  {ind.name}
                </h3>
                <div className="mt-[clamp(14px,2.2vh,22px)] max-w-[31rem] translate-y-3 opacity-0 transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-data-[active=true]:translate-y-0 group-data-[active=true]:opacity-100 group-data-[active=true]:delay-100">
                  <p className="font-display text-[clamp(1.15rem,1.45vw,1.45rem)] font-medium leading-snug tracking-[-0.01em] text-white">
                    {ind.headline}
                  </p>
                  <p
                    className="mt-2.5 text-[15.5px] leading-[1.62]"
                    style={{ color: FOG }}
                  >
                    {ind.copy}
                  </p>
                </div>
              </article>
            </li>
          ))}
        </ol>

        {/* Room for the last name to reach the middle before the frame lets go */}
        <div aria-hidden className="h-[42svh]" />
      </div>
    </div>
  );
}

/* ——————————————————————————— the run (narrow, short, reduced motion) ———— */

function Run({ motion }: { motion: boolean }) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!motion) return;
      gsap.utils.toArray<HTMLElement>("[data-card]").forEach((card) => {
        const q = gsap.utils.selector(card);
        gsap
          .timeline({
            defaults: { ease: "expo.out" },
            scrollTrigger: { trigger: card, start: "top 84%", once: true },
          })
          .fromTo(
            q("[data-card-photo]"),
            { clipPath: "inset(100% 0% 0% 0% round 18px)" },
            { clipPath: "inset(0% 0% 0% 0% round 18px)", duration: 1.25 },
          )
          .from(q("[data-card-img]"), { scale: 1.18, duration: 1.6 }, 0)
          .from(
            q("[data-card-name]"),
            { yPercent: 40, autoAlpha: 0, duration: 1 },
            0.3,
          )
          .from(
            q("[data-card-text] > *"),
            { y: 16, autoAlpha: 0, duration: 0.8, stagger: 0.06 },
            0.35,
          );
      });
    },
    { scope: ref, dependencies: [motion] },
  );

  return (
    <div ref={ref}>
      <div className="mx-auto max-w-[1400px] px-5 pt-[clamp(120px,17vh,190px)] sm:px-8 lg:px-[4vw]">
        <Heading />
        <p
          className="mt-6 max-w-[30rem] text-[16px] leading-[1.65]"
          style={{ color: FOG }}
        >
          {INTRO}
        </p>
      </div>
      <ol className="mx-auto max-w-[1400px] space-y-[clamp(56px,9vh,96px)] px-4 pt-[clamp(48px,8vh,80px)] sm:px-8 lg:px-[4vw]">
        {INDUSTRIES.map((ind) => (
          <li key={ind.id} data-card>
            <article aria-labelledby={`serve-run-${ind.id}`}>
              <div
                data-card-photo
                className="relative aspect-[4/5] overflow-hidden rounded-[18px] bg-[#0B1627] sm:aspect-[16/10] lg:aspect-[2.3/1]"
              >
                <div data-card-img className="absolute inset-0">
                  <Image
                    src={ind.img}
                    alt={ind.alt}
                    fill
                    sizes="(min-width: 1400px) 1400px, 100vw"
                    className="object-cover"
                    style={{
                      objectPosition: ind.focus,
                      transform: ind.flip ? "scaleX(-1)" : undefined,
                    }}
                  />
                </div>
                <span
                  aria-hidden
                  className="absolute inset-0 bg-[linear-gradient(180deg,rgba(7,13,26,0.1)_0%,rgba(7,13,26,0)_38%,rgba(7,13,26,0.86)_100%)]"
                />
                <div
                  data-card-name
                  className="absolute inset-x-5 bottom-5 sm:inset-x-8 sm:bottom-7"
                >
                  <h3
                    id={`serve-run-${ind.id}`}
                    className="font-display text-[clamp(2.2rem,8.5vw,4.6rem)] font-medium leading-[0.98] tracking-[-0.035em] !text-white"
                  >
                    {ind.name}
                  </h3>
                  <p className="mt-2 text-[14.5px] text-white/80">
                    {ind.note}.
                  </p>
                </div>
              </div>
              <div
                data-card-text
                className="mt-5 sm:mt-7 sm:grid sm:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] sm:gap-10"
              >
                <p className="font-display text-[clamp(1.2rem,4.6vw,1.5rem)] font-medium leading-snug tracking-[-0.01em] text-white">
                  {ind.headline}
                </p>
                <p
                  className="mt-2.5 text-[15.5px] leading-[1.62] sm:mt-0"
                  style={{ color: FOG }}
                >
                  {ind.copy}
                </p>
              </div>
            </article>
          </li>
        ))}
      </ol>
    </div>
  );
}

/* ——————————————————————————————————————————————————————— section ———— */

export default function WhoWeServe() {
  const ref = useRef<HTMLElement>(null);
  // Server render and first paint are the run; wide, tall, motion-friendly
  // screens swap to the index once mounted.
  const [env, setEnv] = useState({ index: false, motion: false });

  useEffect(() => {
    const room = window.matchMedia(
      "(min-width: 1024px) and (min-height: 600px)",
    );
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () =>
      setEnv({
        index: room.matches && !reduced.matches,
        motion: !reduced.matches,
      });
    update();
    room.addEventListener("change", update);
    reduced.addEventListener("change", update);
    return () => {
      room.removeEventListener("change", update);
      reduced.removeEventListener("change", update);
    };
  }, []);

  useGSAP(
    () => {
      if (!env.motion) return;
      gsap.from("[data-serve-close] > *", {
        y: 22,
        opacity: 0,
        duration: 0.9,
        stagger: 0.1,
        ease: "expo.out",
        scrollTrigger: {
          trigger: "[data-serve-close]",
          start: "top 88%",
          once: true,
        },
      });
    },
    { scope: ref, dependencies: [env.motion] },
  );

  return (
    <section
      ref={ref}
      id="who-we-serve"
      aria-labelledby="serve-heading"
      className="relative z-0 bg-[#0A1528] text-white"
    >
      {env.index ? <Index /> : <Run motion={env.motion} />}

      <div
        className={
          env.index
            ? "relative z-20 -mt-[clamp(28px,3.4vw,52px)] rounded-t-[clamp(28px,3.4vw,52px)] bg-[#0A1528]"
            : "relative"
        }
      >
        <div className="mx-auto max-w-[1400px] px-5 pb-[clamp(130px,19vh,210px)] pt-[clamp(56px,9vh,100px)] sm:px-8 lg:px-[4vw]">
          <div
            data-serve-close
            className={`flex flex-col gap-8 pt-10 lg:flex-row lg:items-center lg:justify-between ${
              env.index ? "" : "border-t border-white/[0.12]"
            }`}
          >
            <p
              className="max-w-[38rem] text-[17px] leading-[1.6]"
              style={{ color: FOG }}
            >
              Also serving{" "}
              {ALSO.map((name, i) => (
                <span key={name}>
                  <span className="text-white">{name}</span>
                  {i < ALSO.length - 2
                    ? ", "
                    : i === ALSO.length - 2
                      ? ", and "
                      : "."}
                </span>
              ))}
            </p>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
              <Link
                href="/contact"
                className="inline-flex h-12 items-center gap-2.5 rounded-full bg-[#F3F6FB] px-7 text-[15px] font-medium text-[#0A1528] transition-colors duration-300 hover:bg-[#CEDB58]"
              >
                Your industry is next
                <ArrowRight
                  aria-hidden
                  className="h-4 w-4"
                  strokeWidth={1.75}
                />
              </Link>
              <p className="text-[14px]" style={{ color: FOG }}>
                Free audit · replies in 1 business day
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
