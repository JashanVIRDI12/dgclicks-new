"use client";

import { useEffect, useState } from "react";
import type { Post } from "./types";
import { tableOfContents } from "./types";

/* ————————————————————————————————————————————————————————————————
   CONTENTS RAIL — the article's table of contents, sticky beside the
   body on desktop and a plain collapsible list on mobile.

   The active entry is tracked with one IntersectionObserver watching
   every heading anchor at once, rather than a scroll handler: it costs
   nothing per frame, and it keeps working under Lenis, which drives
   smooth scrolling on this site and does not fire native scroll events
   at a useful rate.

   The rail is built from the post data, so it can never list a section
   the body does not render.

   It carries a height cap and `no-scrollbar`: a contents list longer
   than the viewport still scrolls, so no entry is ever stranded out of
   reach, but the scrollbar chrome is hidden — the rail is a quiet
   margin element and a track running down the middle of the page read
   as a second, competing scroll.
   ———————————————————————————————————————————————————————————————— */

export default function PostContents({ post }: { post: Post }) {
  const toc = tableOfContents(post);
  const [active, setActive] = useState<string>(toc[0]?.id ?? "");

  useEffect(() => {
    const ids = toc.flatMap((s) => [s.id, ...s.children.map((c) => c.id)]);
    const nodes = ids
      .map((id) => document.getElementById(id))
      .filter((n): n is HTMLElement => Boolean(n));
    if (!nodes.length) return;

    /* The band sits just under the sticky navbar and stops well short of
       the fold, so the entry that lights up is the one being read rather
       than the one about to enter from the bottom. */
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-96px 0px -68% 0px", threshold: 0 },
    );

    nodes.forEach((n) => observer.observe(n));
    return () => observer.disconnect();
    // `post` is the whole content source; toc is derived from it.
  }, [post]);

  return (
    <nav aria-label="Table of contents">
      <p className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.24em] text-white/40">
        <span className="h-px w-6 bg-white/25" />
        Contents
      </p>

      <ol className="no-scrollbar mt-6 space-y-1.5 border-l border-white/[0.09] lg:max-h-[calc(100vh-11rem)] lg:overflow-y-auto">
        {toc.map((s, i) => {
          const on = active === s.id;
          return (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                aria-current={on ? "true" : undefined}
                className={`-ml-px flex gap-3 border-l py-1.5 pl-4 text-sm leading-snug transition-colors duration-200 ${
                  on
                    ? "border-[#4D9FFF] text-white"
                    : "border-transparent text-white/45 hover:text-white/80"
                }`}
              >
                <span className="font-mono text-[10px] tabular-nums text-white/30">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span>{s.title}</span>
              </a>

              {s.children.length > 0 && (
                <ol className="mb-1 ml-4 space-y-1">
                  {s.children.map((c) => {
                    const childOn = active === c.id;
                    return (
                      <li key={c.id}>
                        <a
                          href={`#${c.id}`}
                          aria-current={childOn ? "true" : undefined}
                          className={`-ml-px block border-l py-1 pl-4 text-[13px] leading-snug transition-colors duration-200 ${
                            childOn
                              ? "border-[#CEDB58] text-white/90"
                              : "border-transparent text-white/35 hover:text-white/70"
                          }`}
                        >
                          {c.title}
                        </a>
                      </li>
                    );
                  })}
                </ol>
              )}
            </li>
          );
        })}

        {post.faqs && post.faqs.length > 0 && (
          <li>
            <a
              href="#faqs"
              className="-ml-px flex gap-3 border-l border-transparent py-1.5 pl-4 text-sm leading-snug text-white/45 transition-colors duration-200 hover:text-white/80"
            >
              <span className="font-mono text-[10px] tabular-nums text-white/30">
                {String(toc.length + 1).padStart(2, "0")}
              </span>
              <span>FAQs</span>
            </a>
          </li>
        )}
      </ol>
    </nav>
  );
}
