"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, SplitText, prefersReducedMotion } from "@/lib/gsap";
import type { Post } from "./types";
import { formatDate, readingTime } from "./types";
import { Inline } from "./parts";

/* ————————————————————————————————————————————————————————————————
   ARTICLE — the masthead. Breadcrumb, category, headline, standfirst,
   byline rail, then the lead image full width beneath it.
   ———————————————————————————————————————————————————————————————— */

export default function PostHero({ post }: { post: Post }) {
  const ref = useRef<HTMLElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const tl = gsap.timeline({ delay: 0.1 });

      if (headlineRef.current) {
        const split = new SplitText(headlineRef.current, {
          type: "words,lines",
          linesClass: "block overflow-hidden",
        });
        tl.from(split.words, {
          yPercent: 110,
          opacity: 0,
          duration: 0.95,
          ease: "power4.out",
          stagger: 0.035,
        });
      }

      tl.from(
        "[data-post-fade]",
        { y: 22, opacity: 0, duration: 0.7, stagger: 0.07, ease: "power3.out" },
        "-=0.65",
      ).from(
        "[data-post-image]",
        { y: 40, opacity: 0, duration: 0.9, ease: "power3.out" },
        "-=0.45",
      );
    },
    { scope: ref },
  );

  return (
    <section
      ref={ref}
      aria-label={post.title}
      className="relative isolate overflow-hidden pb-14 pt-32 md:pb-16 md:pt-40"
    >
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden>
        <div className="absolute -left-40 -top-56 h-[38rem] w-[38rem] rounded-full bg-[#2A5FD9]/28 blur-[150px]" />
        <div className="absolute right-[-8rem] top-0 h-[28rem] w-[28rem] rounded-full bg-[#4D9FFF]/16 blur-[140px]" />
        <div
          className="absolute inset-0 opacity-[0.05]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.6) 1px, transparent 1px)",
            backgroundSize: "72px 72px",
            maskImage:
              "radial-gradient(ellipse 70% 55% at 50% 0%, black, transparent 75%)",
          }}
        />
      </div>

      <div className="wrap">
        <nav
          data-post-fade
          aria-label="Breadcrumb"
          className="font-mono text-[10px] uppercase tracking-[0.22em] text-white/40"
        >
          <ol className="flex flex-wrap items-center gap-2.5">
            <li>
              <Link href="/blog" className="transition-colors hover:text-white/75">
                Blog
              </Link>
            </li>
            <li aria-hidden className="text-white/25">
              /
            </li>
            <li className="text-[#CEDB58]">{post.category}</li>
          </ol>
        </nav>

        <h1
          ref={headlineRef}
          className="mt-7 max-w-[20ch] font-display text-[clamp(2.1rem,4.6vw,3.9rem)] font-semibold leading-[1.06] tracking-[-0.04em] text-white"
        >
          {post.title}
        </h1>

        <p
          data-post-fade
          className="mt-6 max-w-2xl text-base leading-relaxed text-white/60 md:text-lg"
        >
          <Inline text={post.excerpt} />
        </p>

        {/* byline rail */}
        <dl
          data-post-fade
          className="mt-10 grid max-w-3xl grid-cols-2 gap-x-8 gap-y-6 border-t border-white/10 pt-7 sm:grid-cols-4"
        >
          <div>
            <dt className="font-mono text-[9px] uppercase tracking-[0.22em] text-white/35">
              Written by
            </dt>
            <dd className="mt-2 text-sm text-white/75">{post.author.name}</dd>
          </div>
          <div>
            <dt className="font-mono text-[9px] uppercase tracking-[0.22em] text-white/35">
              {post.updated ? "Updated" : "Published"}
            </dt>
            <dd className="mt-2 text-sm text-white/75">
              <time dateTime={post.updated ?? post.date}>
                {formatDate(post.updated ?? post.date)}
              </time>
            </dd>
          </div>
          <div>
            <dt className="font-mono text-[9px] uppercase tracking-[0.22em] text-white/35">
              Reading time
            </dt>
            <dd className="mt-2 text-sm text-white/75">{readingTime(post)}</dd>
          </div>
          <div>
            <dt className="font-mono text-[9px] uppercase tracking-[0.22em] text-white/35">
              Topic
            </dt>
            <dd className="mt-2 text-sm text-white/75">{post.category}</dd>
          </div>
        </dl>
      </div>

      {/* lead image */}
      <div data-post-image className="wrap mt-12 md:mt-14">
        <div
          className="relative overflow-hidden rounded-3xl border border-white/[0.1] bg-[#080b10]"
          style={{ aspectRatio: post.imageAspect ?? "16 / 9" }}
        >
          <Image
            src={post.image}
            alt={post.imageAlt}
            fill
            sizes="(max-width: 1279px) 92vw, 1280px"
            priority
            className="object-cover"
          />
          {post.imageOverlay !== false && (
            <div
              aria-hidden
              className="absolute inset-0 bg-[linear-gradient(200deg,transparent_55%,rgba(7,7,7,0.5)_100%)]"
            />
          )}
        </div>
      </div>
    </section>
  );
}
