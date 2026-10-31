"use client";

import Link from "next/link";
import { useRef, type CSSProperties, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import { ArrowUpRight } from "lucide-react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { releaseIntro, revealOnScroll, riseLines, whenFonts } from "@/components/blog/reveal";
import CoverImage from "./CoverImage";
import type { Fact, HeroData } from "./shown";
import { INTRO_QUERY, later } from "./motion";
import f from "./file.module.css";

/* ————————————————————————————————————————————————————————————————
   A study — the masthead. Breadcrumb, client, the study's own title
   (the client's name in it takes the sky) and its first line of
   overview; then the project photograph, which opens from a thin
   cinema letterbox to the full frame while it settles from 1.3×, and
   drifts against the scroll after. Under it, the project strip: the
   client and the study's own spec rail — industry, services, duration,
   the live site — plus the year, once a brief supplies one.
   ———————————————————————————————————————————————————————————————— */

function titleWithClient(title: string, client: string): ReactNode {
  const i = title.indexOf(client);
  if (i < 0) return title;
  return (
    <>
      {title.slice(0, i)}
      <span className={f.tail}>{client}</span>
      {title.slice(i + client.length)}
    </>
  );
}

const isWide = (fact: Fact) => fact.value.length > 48;

export default function FileHero({ hero }: { hero: HeroData }) {
  const ref = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const { facts } = hero;
  const spans = facts.reduce((n, x) => n + (isWide(x) ? 2 : 1), 0);
  const cols = spans <= 6 ? spans : Math.ceil(spans / 2);

  useGSAP(
    (_, contextSafe) => {
      const root = ref.current;
      if (!root || !contextSafe || prefersReducedMotion()) {
        releaseIntro();
        return;
      }
      const q = gsap.utils.selector(root);
      const frame = q<HTMLElement>("[data-frame]")[0];
      const photo = q<HTMLElement>("[data-photo]")[0];
      const mm = gsap.matchMedia();

      mm.add(INTRO_QUERY, () => {
        const rise = q("[data-rise]");
        const facts = q("[data-fact]");
        const title = titleRef.current;
        gsap.set(rise, { autoAlpha: 0, y: 20 });
        gsap.set(facts, { autoAlpha: 0, y: 16 });
        if (title) gsap.set(title, { autoAlpha: 0 });
        gsap.set(frame, { clipPath: "inset(46% 0% 46% 0%)" });
        gsap.set(photo, { scale: 1.3 });
        releaseIntro();

        let dead = false;
        whenFonts(
          contextSafe(() => {
            if (dead) return;
            const tl = gsap.timeline({ delay: 0.06 });
            tl.to(rise, { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.07, ease: "power3.out", clearProps: "transform,opacity,visibility" }, 0);
            if (title) riseLines(tl, title, 0.08, { duration: 1.1, stagger: 0.09 });
            tl.to(frame, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.6, ease: "expo.inOut" }, 0.35);
            tl.to(photo, { scale: 1.06, duration: 2.2, ease: "expo.out" }, 0.45);
            tl.to(facts, { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.06, ease: "power3.out", clearProps: "transform,opacity,visibility" }, 1.1);
            tl.set(frame, { clearProps: "clipPath" });
          }),
        );
        return () => {
          dead = true;
        };
      });

      // Phones: nothing waits; only the strip rises if it starts below the fold.
      mm.add("(max-width: 1023px)", () => {
        later(1, contextSafe(() => revealOnScroll(q("[data-fact]"), { y: 14 }, contextSafe, { duration: 0.6 })));
      });

      // The photograph drifts against the scroll.
      mm.add("(min-width: 1024px)", () => {
        gsap.fromTo(
          q("[data-drift]")[0],
          { yPercent: -5 },
          {
            yPercent: 6,
            ease: "none",
            scrollTrigger: { trigger: frame, start: "top bottom", end: "bottom top", scrub: true },
          },
        );
      });

      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <section ref={ref} className={f.hero} aria-labelledby="study-title">
      <div className="wrap">
        <nav aria-label="Breadcrumb" className={f.crumbs} data-rise data-intro>
          <Link href="/case-studies/">Case studies</Link>
          <span aria-hidden>/</span>
          <span aria-current="page">{hero.client}</span>
        </nav>
        <div className={f.heroHead}>
          <div>
            <p className={f.client} data-rise data-intro>
              {hero.client} · {hero.sector}
            </p>
            <h1 id="study-title" ref={titleRef} className={f.title} data-intro>
              {titleWithClient(hero.title, hero.client)}
            </h1>
          </div>
          <p className={f.lede} data-rise data-intro>
            {hero.lede}
          </p>
        </div>
      </div>

      <div className={f.media}>
        <div className={f.frame} data-frame data-intro>
          <div className={f.photo} data-drift>
            <div className="absolute inset-0" data-photo>
              <CoverImage cover={hero.cover} sizes="100vw" eager />
            </div>
          </div>
        </div>
      </div>

      <div className="wrap">
        <dl className={f.facts} style={{ "--cols": cols } as CSSProperties}>
          {facts.map((x) => (
            <div key={x.label} className={`${f.fact} ${isWide(x) ? f.factWide : ""}`} data-fact data-intro>
              <dt>{x.label}</dt>
              <dd>
                {x.href ? (
                  <a href={x.href} target="_blank" rel="noopener noreferrer">
                    {x.value}
                    <ArrowUpRight size={15} aria-hidden />
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                ) : (
                  x.value
                )}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
