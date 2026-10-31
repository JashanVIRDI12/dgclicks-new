"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import { Check, Link2 } from "lucide-react";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { absoluteUrl } from "@/lib/seo";
import { askDigi, track } from "@/lib/track";
import type { Post } from "./types";
import { formatDate, readingTime } from "./types";
import { Inline } from "./parts";
import { primaryLever } from "./levers";
import { releaseIntro, riseLines, whenFonts } from "./reveal";
import r from "./reader.module.css";

/* ————————————————————————————————————————————————————————————————
   ARTICLE — the masthead, on the navy stage.

   A title with a colon splits there, and the answer half takes the
   sky, the way the services route sets "Built to work / together." —
   so "Performance Marketing:" stands over "Turning Ad Spend Into
   Business Growth". The accessible name is still the whole title.
   ———————————————————————————————————————————————————————————————— */

export function splitTitle(title: string): [string, string] {
  const i = title.indexOf(":");
  if (i < 4 || i > title.length - 8) return [title, ""];
  return [title.slice(0, i + 1), title.slice(i + 1).trim()];
}

export function useCopyLink(slug: string, from: string) {
  const [done, setDone] = useState(false);
  const copy = async () => {
    const url = absoluteUrl(`/blog/${slug}`);
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      window.prompt("Copy this link", url);
    }
    track("blog_share", { method: "copy_link", post_slug: slug, from });
    setDone(true);
    window.setTimeout(() => setDone(false), 1800);
  };
  return { done, copy };
}

export default function PostMasthead({ post }: { post: Post }) {
  const ref = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [head, tail] = splitTitle(post.title);
  const lever = primaryLever(post);
  const { done, copy } = useCopyLink(post.slug, "masthead");

  useGSAP(
    (_, contextSafe) => {
      if (prefersReducedMotion() || !ref.current || !contextSafe) {
        releaseIntro();
        return;
      }
      const q = gsap.utils.selector(ref);

      /* The intro: hidden before first paint by the route's guard, start
         state set inline, guard lifted, then played (see reveal.ts). */
      const rise = q("[data-mast-rise]");
      const title = titleRef.current;
      gsap.set(rise, { autoAlpha: 0, y: 20 });
      if (title) gsap.set(title, { autoAlpha: 0 });
      releaseIntro();

      let dead = false;
      whenFonts(
        contextSafe(() => {
          if (dead) return;
          const tl = gsap.timeline({ delay: 0.06 });
          if (title) riseLines(tl, title, 0, { duration: 1, stagger: 0.08 });
          tl.to(
            rise,
            { autoAlpha: 1, y: 0, duration: 0.75, stagger: 0.07, ease: "power3.out", clearProps: "transform,opacity,visibility" },
            0.3,
          );
        }),
      );

      // The copy drifts up a touch slower than the page as the sheet arrives.
      gsap.to(q("[data-mast-inner]"), {
        y: -60,
        autoAlpha: 0.35,
        ease: "none",
        scrollTrigger: { trigger: ref.current, start: "top top", end: "bottom top", scrub: true },
      });
      return () => {
        dead = true;
      };
    },
    { scope: ref },
  );

  return (
    <header ref={ref} className={r.masthead}>
      <div className={`${r.mastInner} wrap`} data-mast-inner>
        <nav aria-label="Breadcrumb" className={r.crumbs} data-mast-rise data-intro>
          <ol>
            <li>
              <Link href="/blog/">Library</Link>
            </li>
            <li aria-hidden className={r.crumbSep} />
            <li>
              {lever ? (
                <Link href={`/blog/?lever=${lever.id}#library`} aria-current="page">
                  {lever.verb}
                </Link>
              ) : (
                <span aria-current="page">{post.category}</span>
              )}
            </li>
          </ol>
        </nav>

        <h1 ref={titleRef} className={r.title} data-intro>
          {head}
          {tail && (
            <>
              <br />
              <span className={r.tail}>{tail}</span>
            </>
          )}
        </h1>

        <p className={r.standfirst} data-mast-rise data-intro>
          <Inline text={post.excerpt} />
        </p>

        <div className={r.byline} data-mast-rise data-intro>
          <p className={r.bylineFacts}>
            <span>
              By <b>the {post.author.name} team</b>
            </span>
            <span>
              {post.updated ? "Updated " : ""}
              <time dateTime={post.updated ?? post.date}>{formatDate(post.updated ?? post.date)}</time>
            </span>
            <span>{readingTime(post)}</span>
          </p>
          <div className={r.bylineActions}>
            <button
              type="button"
              className={`${r.ghost} ${r.small}`}
              onClick={() => {
                track("blog_ask_digi", { position: "masthead", post_slug: post.slug });
                askDigi(`About “${post.title}”: `);
              }}
            >
              <span className={r.visor} aria-hidden />
              Ask Digi about this
            </button>
            <button
              type="button"
              className={r.iconBtn}
              data-done={done}
              onClick={copy}
              aria-label={done ? "Link copied" : "Copy a link to this guide"}
            >
              {done ? <Check size={17} aria-hidden /> : <Link2 size={17} aria-hidden />}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
