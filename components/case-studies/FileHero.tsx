"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight } from "lucide-react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { releaseIntro, riseLines, whenFonts } from "@/components/blog/reveal";
import CoverImage from "./CoverImage";
import type { HeroData } from "./shown";
import { FINE_POINTER, INTRO_QUERY } from "./motion";
import f from "./file.module.css";

/* ————————————————————————————————————————————————————————————————
   A study — the masthead, in the client's own brand world.

   Breadcrumb, client · sector, the study's title (the client's name in
   the world's ink) and its first line of overview, with the live site
   as a lit chip. Then the client's photograph, which opens from a thin
   cinema letterbox while it settles from 1.3× — and over its lower
   right corner, the thing we built: the live home page as a desktop
   browser with the phone beside it. The devices arrive a
   beat after the photograph, lean toward the pointer, and rise a little
   faster than the photograph drifts, so the two read as separate planes.
   ———————————————————————————————————————————————————————————————— */

/** The title with its accent phrase (the client's name, by default) in the world's ink. */
function titleWithAccent(title: string, accent: string): ReactNode {
  const i = title.indexOf(accent);
  if (i < 0) return title;
  return (
    <>
      {title.slice(0, i)}
      <span className={f.tail}>{accent}</span>
      {title.slice(i + accent.length)}
    </>
  );
}

export default function FileHero({ hero }: { hero: HeroData }) {
  const ref = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const { site, live } = hero;

  useGSAP(
    (_, contextSafe) => {
      const root = ref.current;
      if (!root || !contextSafe || !hero.cover || prefersReducedMotion()) {
        releaseIntro();
        return;
      }
      const q = gsap.utils.selector(root);
      const frame = q<HTMLElement>("[data-frame]")[0];
      const photo = q<HTMLElement>("[data-photo]")[0];
      const devices = q<HTMLElement>("[data-devices]")[0];
      const mm = gsap.matchMedia();

      // The intro's own contextSafe, not the outer one: when the fonts are
      // already in, whenFonts calls back synchronously — inside this
      // matchMedia context — and the outer wrapper would nest each context
      // in the other (GSAP then recurses forever on revert).
      mm.add(INTRO_QUERY, (_ctx, safe) => {
        const rise = q("[data-rise]");
        const title = titleRef.current;
        gsap.set(rise, { autoAlpha: 0, y: 20 });
        if (title) gsap.set(title, { autoAlpha: 0 });
        gsap.set(frame, { clipPath: "inset(46% 0% 46% 0%)" });
        gsap.set(photo, { scale: 1.3 });
        if (devices) gsap.set(devices, { autoAlpha: 0, y: 20 });
        releaseIntro();

        let dead = false;
        whenFonts(
          safe!(() => {
            if (dead) return;
            const tl = gsap.timeline({ delay: 0.06 });
            tl.to(rise, { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.07, ease: "power3.out", clearProps: "transform,opacity,visibility" }, 0);
            if (title) riseLines(tl, title, 0.08, { duration: 1.1, stagger: 0.09 });
            tl.to(frame, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.6, ease: "expo.inOut" }, 0.35);
            tl.to(photo, { scale: 1.06, duration: 2.2, ease: "expo.out" }, 0.45);
            if (devices) tl.to(devices, { autoAlpha: 1, y: 0, duration: 1.3, ease: "expo.out", clearProps: "opacity,visibility" }, 1.15);
            tl.set(frame, { clearProps: "clipPath" });
          }) as () => void,
        );
        return () => {
          dead = true;
        };
      });

      // Two planes: the photograph drifts against the scroll, the devices rise past it.
      mm.add("(min-width: 1024px)", () => {
        const st = { trigger: frame, start: "top bottom", end: "bottom top", scrub: true };
        gsap.fromTo(q("[data-drift]")[0], { yPercent: -5 }, { yPercent: 6, ease: "none", scrollTrigger: st });
        if (devices) gsap.fromTo(q("[data-dev-lift]")[0], { y: 0 }, { y: -110, ease: "none", scrollTrigger: { ...st, start: "top top" } });
      });

      // The devices lean toward the pointer.
      mm.add(`${FINE_POINTER} and (min-width: 1024px)`, () => {
        const tilt = q<HTMLElement>("[data-dev-tilt]")[0];
        if (!tilt) return;
        const rx = gsap.quickTo(tilt, "rotationX", { duration: 0.9, ease: "power3.out" });
        const ry = gsap.quickTo(tilt, "rotationY", { duration: 0.9, ease: "power3.out" });
        const move = (e: PointerEvent) => {
          const r = root.getBoundingClientRect();
          const x = (e.clientX - r.left) / r.width - 0.5;
          const y = (e.clientY - r.top) / r.height - 0.5;
          ry(x * 7);
          rx(-y * 5);
        };
        const leave = () => {
          rx(0);
          ry(0);
        };
        root.addEventListener("pointermove", move);
        root.addEventListener("pointerleave", leave);
        return () => {
          root.removeEventListener("pointermove", move);
          root.removeEventListener("pointerleave", leave);
        };
      });

      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <section ref={ref} className={f.hero} data-has-media={Boolean(hero.cover)} aria-labelledby="study-title">
      <div className="wrap">
        <nav aria-label="Breadcrumb" className={f.crumbs} data-rise data-intro>
          <Link href="/case-studies/">Case studies</Link>
          <span aria-hidden>/</span>
          <span aria-current="page">{hero.client}</span>
        </nav>
        <div className={f.heroHead}>
          <div>
            {!hero.documentCopy && (
              <p className={f.client} data-rise data-intro>
                {hero.client} · {hero.sector}
              </p>
            )}
            <h1 id="study-title" ref={titleRef} className={f.title} data-intro>
              {titleWithAccent(hero.title, hero.accent)}
            </h1>
          </div>
          <div className={f.ledeCol} data-rise data-intro>
            {hero.lede && <p className={f.lede}>{hero.lede}</p>}
            {live?.href && (
              <a className={f.liveChip} href={live.href} target="_blank" rel="noopener noreferrer">
                <span className={f.liveDot} aria-hidden />
                <span className={f.liveLabel}>{live.preview ? "Preview" : "Live"}</span>
                {live.preview ? "Open website" : live.value}
                <ArrowUpRight size={15} aria-hidden />
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            )}
          </div>
        </div>
      </div>

      {hero.cover && <div className={f.media} data-has-site={Boolean(site)}>
        <div className={f.frame} data-frame data-intro>
          <div className={f.photo} data-drift>
            <div className="absolute inset-0" data-photo>
              <CoverImage cover={hero.cover} sizes="100vw" eager />
            </div>
          </div>
          <div className={f.frameShade} aria-hidden />
        </div>

        {site && (
          <div className={f.devices} data-devices data-intro>
            <div className={f.devLift} data-dev-lift>
              <div className={f.devTilt} data-dev-tilt>
                <figure className={f.devBrowser}>
                  <div className={f.devBar} aria-hidden>
                    <i />
                    <i />
                    <i />
                    {live && <span>{live.value}</span>}
                  </div>
                  <Image
                    src={site.desktop.src}
                    alt={site.alt}
                    width={site.desktop.width}
                    height={site.desktop.height}
                    sizes="(min-width: 1024px) 44vw, 80vw"
                    loading="eager"
                  />
                </figure>
                <figure className={f.devPhone}>
                  <Image
                    src={site.phone.src}
                    alt="The same page on a phone"
                    width={site.phone.width}
                    height={site.phone.height}
                    sizes="(min-width: 1024px) 11vw, 20vw"
                  />
                </figure>
              </div>
            </div>
          </div>
        )}
      </div>}
    </section>
  );
}
