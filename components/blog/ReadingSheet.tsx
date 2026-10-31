"use client";

import Image from "next/image";
import Link from "next/link";
import { Fragment, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { useGSAP } from "@gsap/react";
import { ArrowDown, ArrowUpRight, Check, Link2, Mail } from "lucide-react";
import { gsap, ScrollSmoother, ScrollTrigger, prefersReducedMotion } from "@/lib/gsap";
import { absoluteUrl } from "@/lib/seo";
import { askDigi, track } from "@/lib/track";
import { POSTS } from "./posts";
import type { Block, Post, Section, SubSection } from "./types";
import { readingTime, tableOfContents, wordCount } from "./types";
import { Cross, Inline, RichText, Tick } from "./parts";
import {
  blockRich,
  faqId,
  leverForHref,
  offerFor,
  offerHref,
  postLabel,
  primaryLever,
  shortAnswer,
  type Lever,
} from "./levers";
import { useCopyLink } from "./PostMasthead";
import { releaseIntro, revealOnScroll } from "./reveal";
import r from "./reader.module.css";

/* ————————————————————————————————————————————————————————————————
   ARTICLE — the reading sheet.

   The cover crosses the seam between the navy masthead and the paper,
   then three columns from 1280px: the contents spine (held while the
   article scrolls, with a live "minutes left"), the prose at ~66
   characters a line, and a margin where notes sit beside the paragraph
   that raised them — the first link to each service page becomes that
   service's note (with the article's audit offer when it is the
   article's own lever), and the first link to another guide becomes a
   "related guide" note. Below 1280px the service notes fall inline
   after their paragraph and the guide notes stay as the links they are.

   Halfway down, one offer card; after the FAQs, the author and the
   share row; then three guides to read next, nearest lever first.

   Every offer is the article's own (levers.ts) and every click on one
   is reported with where it sat, so the container can tell the margin
   from the card from the slide-in.
   ———————————————————————————————————————————————————————————————— */

/* ——— Margin notes: planned once, in reading order ——— */

type NoteData =
  | { kind: "service"; lever: Lever; primary: boolean }
  | { kind: "post"; post: Post };

function planNotes(post: Post): Map<string, NoteData[]> {
  const out = new Map<string, NoteData[]>();
  const seen: string[] = [];
  const primary = primaryLever(post);
  const visit = (key: string, b: Block) => {
    for (const rich of blockRich(b)) {
      if (typeof rich === "string") continue;
      for (const f of rich) {
        if (typeof f === "string" || !("href" in f)) continue;
        const href = f.href.replace(/\/$/, "");
        if (seen.includes(href)) continue;
        const lever = leverForHref(href);
        let note: NoteData | undefined;
        if (lever) note = { kind: "service", lever, primary: lever.id === primary?.id };
        else if (href.startsWith("/blog/")) {
          const target = POSTS.find((p) => `/blog/${p.slug}` === href);
          if (target && target.slug !== post.slug) note = { kind: "post", post: target };
        }
        if (!note) continue;
        seen.push(href);
        const list = out.get(key) ?? [];
        if (list.length < 2) list.push(note);
        out.set(key, list);
      }
    }
  };
  post.sections.forEach((s, si) => {
    s.blocks.forEach((b, bi) => visit(`${si}-b${bi}`, b));
    s.subsections?.forEach((sub, ui) => sub.blocks.forEach((b, bi) => visit(`${si}-u${ui}-b${bi}`, b)));
  });
  return out;
}

function MarginNote({ note, post }: { note: NoteData; post: Post }) {
  if (note.kind === "post") {
    const p = note.post;
    return (
      <aside className={r.marginNote} data-kind="post" data-margin-note>
        <span className={r.noteKind}>Related guide</span>
        <Link
          href={`/blog/${p.slug}/`}
          className={r.noteTitle}
          onClick={() => track("blog_open", { post_slug: p.slug, from: "margin_note", source_post: post.slug })}
        >
          {p.title}
        </Link>
        <span className={r.noteLine}>{readingTime(p)}</span>
      </aside>
    );
  }

  const { lever, primary } = note;
  const offer = lever.offer;
  return (
    <aside className={r.marginNote} data-kind="service" data-primary={primary} data-margin-note>
      <span className={r.noteKind}>
        {lever.verb} · {lever.name}
      </span>
      {primary ? (
        <>
          <span className={r.noteTitle}>{offer.title}</span>
          <span className={r.noteLine}>{offer.line.split(". ")[0].replace(/\.$/, "")}.</span>
          <span className={r.noteActions}>
            <Link
              href={offerHref(offer, post)}
              className={`${r.primaryInk} ${r.small}`}
              onClick={() => track("blog_cta_click", { cta_position: "margin_note", offer: offer.title, post_slug: post.slug })}
            >
              Get it free
              <ArrowUpRight size={15} aria-hidden />
            </Link>
          </span>
        </>
      ) : (
        <>
          <span className={r.noteTitle}>How we do {lever.name.toLowerCase()}</span>
          <span className={r.noteActions}>
            <Link
              href={`${lever.href}/`}
              className={r.textLink}
              onClick={() => track("blog_service_click", { service: lever.id, from: "margin_note", post_slug: post.slug })}
            >
              See the service
              <ArrowUpRight size={14} aria-hidden />
            </Link>
          </span>
        </>
      )}
    </aside>
  );
}

/* ——— Blocks ——— */

function BlockView({ block }: { block: Block }) {
  switch (block.kind) {
    case "p":
      return (
        <p>
          <RichText value={block.text} />
        </p>
      );
    case "list": {
      const warn = block.tone === "warn";
      const Mark = warn ? Cross : Tick;
      return (
        <ul className={r.list}>
          {block.items.map((item, i) => (
            <li key={i}>
              <Mark className={r.mark} />
              <span>
                <RichText value={item} />
              </span>
            </li>
          ))}
        </ul>
      );
    }
    case "steps":
      return (
        <ol className={r.steps}>
          {block.items.map((step, i) => (
            <li key={i}>
              <span className={r.stepNum}>{String(i + 1).padStart(2, "0")}</span>
              <div>
                <h4 className={r.stepTitle}>{step.title}</h4>
                <p style={{ marginTop: 6 }}>
                  <RichText value={step.copy} />
                </p>
              </div>
            </li>
          ))}
        </ol>
      );
    case "defs": {
      const Mark = block.tone === "warn" ? Cross : block.tone === "check" ? Tick : null;
      return (
        <ul className={r.defs}>
          {block.items.map((d, i) => (
            <li key={i}>
              {Mark && <Mark className={r.mark} />}
              <span>
                <span className={r.defTerm}>{d.term}</span>
                <span className={r.defCopy}>
                  <RichText value={d.copy} />
                </span>
              </span>
            </li>
          ))}
        </ul>
      );
    }
    case "note":
      return (
        <aside className={r.note}>
          <p className={r.noteLabel}>{block.label}</p>
          <p>
            <RichText value={block.text} />
          </p>
        </aside>
      );
    case "figure":
      return (
        <figure className={r.figure}>
          <div className={r.figureImg} style={{ aspectRatio: block.aspect ?? "3 / 2" }}>
            <Image src={block.src} alt={block.alt} fill sizes="(max-width: 768px) 92vw, 40rem" className="object-contain" />
          </div>
          {block.caption && <figcaption>{block.caption}</figcaption>}
        </figure>
      );
    case "table":
      return (
        <div className={r.tableWrap}>
          <table className={r.table}>
            <thead>
              <tr>
                {block.head.map((h, i) => (
                  <th key={i} scope="col">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, ri) => (
                <tr key={ri}>
                  {row.map((cell, ci) => (
                    <td key={ci}>
                      <RichText value={cell} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
  }
}

function Blocks({
  blocks,
  keyBase,
  notes,
  post,
}: {
  blocks: readonly Block[];
  keyBase: string;
  notes: Map<string, NoteData[]>;
  post: Post;
}) {
  return (
    <div className={r.blocks}>
      {blocks.map((b, i) => {
        const list = notes.get(`${keyBase}-b${i}`);
        return (
          <div key={i} className={r.blockWrap} data-r>
            <BlockView block={b} />
            {list?.map((n, j) => <MarginNote key={j} note={n} post={post} />)}
          </div>
        );
      })}
    </div>
  );
}

function SectionView({ section, index, notes, post }: { section: Section; index: number; notes: Map<string, NoteData[]>; post: Post }) {
  return (
    <section id={section.id} className={r.section} aria-labelledby={`${section.id}-h`}>
      <h2 id={`${section.id}-h`} className={r.h2} data-r>
        {section.title}
      </h2>
      <Blocks blocks={section.blocks} keyBase={`${index}`} notes={notes} post={post} />
      {section.subsections?.map((sub: SubSection, ui) => (
        <section key={sub.id} id={sub.id} className={r.sub} aria-labelledby={`${sub.id}-h`}>
          <h3 id={`${sub.id}-h`} className={r.h3} data-r>
            {sub.title}
          </h3>
          <Blocks blocks={sub.blocks} keyBase={`${index}-u${ui}`} notes={notes} post={post} />
        </section>
      ))}
    </section>
  );
}

/* ——— The offer card, halfway ——— */

function OfferCard({ post }: { post: Post }) {
  const offer = offerFor(post);
  const lever = primaryLever(post);
  return (
    <aside className={r.offer} data-offer-card data-r aria-label={offer.title}>
      <p className={r.offerKicker}>{lever ? `${lever.verb} · from the team that wrote this` : "From the team that wrote this"}</p>
      <p className={r.offerTitle}>{offer.title}</p>
      <p className={r.offerLine}>{offer.line}</p>
      <div className={r.offerActions}>
        <Link
          href={offerHref(offer, post)}
          className={r.primary}
          onClick={() => track("blog_cta_click", { cta_position: "mid_article", offer: offer.title, post_slug: post.slug })}
        >
          {offer.action}
          <ArrowUpRight size={17} aria-hidden />
        </Link>
        <button
          type="button"
          className={r.ghost}
          onClick={() => {
            track("blog_ask_digi", { position: "mid_article", post_slug: post.slug });
            askDigi(`About “${post.title}”: `);
          }}
        >
          <span className={r.visor} aria-hidden />
          Ask Digi first
        </button>
      </div>
    </aside>
  );
}

/* ——— Contents spine ——— */

function Spine({
  post,
  active,
  minutesLeft,
  fillRef,
  lit,
}: {
  post: Post;
  active: string;
  minutesLeft: number;
  fillRef: RefObject<HTMLSpanElement>;
  /** Past halfway: on desktop the spine's offer lights up (phones get the slide-in). */
  lit: boolean;
}) {
  const toc = tableOfContents(post);
  const offer = offerFor(post);
  const activeTop = toc.find((s) => s.id === active || s.children.some((c) => c.id === active))?.id;
  return (
    <>
      <details className={r.spineMobile}>
        <summary>
          <span>In this guide</span>
          <span>{readingTime(post)}</span>
        </summary>
        <ol>
          {toc.map((s) => (
            <li key={s.id}>
              <a href={`#${s.id}`}>{s.title}</a>
            </li>
          ))}
          {post.faqs?.length ? (
            <li>
              <a href="#faqs">Questions people ask</a>
            </li>
          ) : null}
        </ol>
      </details>

      <nav className={r.spineDesk} aria-label="In this guide">
        <p className={r.spineHead}>
          <span>In this guide</span>
          <span aria-live="off">{minutesLeft > 0 ? `${minutesLeft} min left` : "Finished"}</span>
        </p>
        <div className={r.spineList}>
          <span className={r.spineTrack} aria-hidden>
            <span ref={fillRef} className={r.spineFill} />
          </span>
          <ol>
          {toc.map((s) => (
            <li key={s.id}>
              <a href={`#${s.id}`} aria-current={activeTop === s.id ? "true" : undefined}>
                {s.title}
              </a>
              {activeTop === s.id && s.children.length > 0 && (
                <ol className={r.spineSubs}>
                  {s.children.map((c) => (
                    <li key={c.id}>
                      <a href={`#${c.id}`} aria-current={active === c.id ? "true" : undefined}>
                        {c.title}
                      </a>
                    </li>
                  ))}
                </ol>
              )}
            </li>
          ))}
          {post.faqs?.length ? (
            <li>
              <a href="#faqs" aria-current={active === "faqs" ? "true" : undefined}>
                Questions people ask
              </a>
            </li>
          ) : null}
          </ol>
        </div>
        <div className={r.spineCta} data-lit={lit}>
          <span className={r.spineOffer}>{offer.title}</span>
          <p className={r.spineOfferLine}>A human replies within one business day.</p>
          <div className={r.spineActions}>
            <Link
              href={offerHref(offer, post)}
              className={r.spineGo}
              onClick={() => track("blog_cta_click", { cta_position: "spine", offer: offer.title, post_slug: post.slug })}
            >
              Get it free
              <ArrowUpRight size={14} aria-hidden />
            </Link>
            <button
              type="button"
              className={r.spineAsk}
              onClick={() => {
                track("blog_ask_digi", { position: "spine", post_slug: post.slug });
                askDigi(`About “${post.title}”: `);
              }}
            >
              Ask Digi about this
            </button>
          </div>
        </div>
      </nav>
    </>
  );
}

/* ——— Read next: same lever first, then the registry's neighbours ——— */

function readNext(post: Post, related: readonly Post[]): Post[] {
  const lever = primaryLever(post)?.id;
  const same = POSTS.filter((p) => p.slug !== post.slug && lever && primaryLever(p)?.id === lever);
  const out: Post[] = [];
  for (const p of [...same, ...related, ...POSTS]) {
    if (p.slug === post.slug || out.some((o) => o.slug === p.slug)) continue;
    out.push(p);
    if (out.length === 3) break;
  }
  return out;
}

/* ——— The sheet ——— */

export default function ReadingSheet({ post, related }: { post: Post; related: readonly Post[] }) {
  const ref = useRef<HTMLElement>(null);
  const articleRef = useRef<HTMLElement>(null);
  const spineRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLSpanElement>(null);
  const notes = useMemo(() => planNotes(post), [post]);
  const answer = shortAnswer(post);
  const toc = useMemo(() => tableOfContents(post), [post]);
  const mid = Math.max(1, Math.floor(post.sections.length / 2));
  const totalMinutes = Math.max(1, Math.round(wordCount(post) / 220));
  const [active, setActive] = useState(toc[0]?.id ?? "");
  const [minutesLeft, setMinutesLeft] = useState(totalMinutes);
  const [lit, setLit] = useState(false);
  const { done: copied, copy } = useCopyLink(post.slug, "share_row");
  const url = absoluteUrl(`/blog/${post.slug}`);
  const next = useMemo(() => readNext(post, related), [post, related]);

  /* ——— The section being read ——— */
  useEffect(() => {
    const ids = [...toc.flatMap((s) => [s.id, ...s.children.map((c) => c.id)]), "faqs"];
    const nodes = ids.map((id) => document.getElementById(id)).filter((n): n is HTMLElement => Boolean(n));
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-110px 0px -62% 0px" },
    );
    nodes.forEach((n) => io.observe(n));
    return () => io.disconnect();
  }, [toc]);

  /* ——— In-page links go through the smoother; FAQ links open their answer ——— */
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const go = (id: string, smooth = true) => {
      const el = document.getElementById(id);
      if (!el) return false;
      if (el instanceof HTMLDetailsElement) el.open = true;
      const smoother = ScrollSmoother.get();
      if (smoother && !prefersReducedMotion()) smoother.scrollTo(el, smooth, "top 104px");
      else el.scrollIntoView({ behavior: smooth && !prefersReducedMotion() ? "smooth" : "auto", block: "start" });
      return true;
    };
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest?.("a[href^='#']") as HTMLAnchorElement | null;
      if (!a) return;
      const id = decodeURIComponent(a.getAttribute("href")!.slice(1));
      if (go(id)) {
        e.preventDefault();
        window.history.replaceState(window.history.state, "", `#${id}`);
      }
    };
    root.addEventListener("click", onClick);
    // Arrived from a search result: open and show that answer.
    const hash = decodeURIComponent(window.location.hash.slice(1));
    let t = 0;
    if (hash) {
      const el = document.getElementById(hash);
      if (el instanceof HTMLDetailsElement) el.open = true;
      t = window.setTimeout(() => {
        ScrollTrigger.refresh();
        go(hash, false);
      }, 450);
    }
    return () => {
      root.removeEventListener("click", onClick);
      window.clearTimeout(t);
    };
  }, []);

  /* ——— Margin notes never overlap: each is pushed below the one above ——— */
  useEffect(() => {
    const article = articleRef.current;
    if (!article) return;
    const wide = window.matchMedia("(min-width: 1280px)");
    const layout = () => {
      const els = Array.from(article.querySelectorAll<HTMLElement>("[data-margin-note]"));
      els.forEach((el) => el.style.removeProperty("--shift"));
      if (!wide.matches) return;
      let bottom = -Infinity;
      for (const el of els) {
        const top = el.getBoundingClientRect().top;
        const shift = Math.max(0, bottom + 24 - top);
        if (shift) el.style.setProperty("--shift", `${shift}px`);
        bottom = top + shift + el.offsetHeight;
      }
    };
    layout();
    const ro = new ResizeObserver(() => layout());
    ro.observe(article);
    wide.addEventListener("change", layout);
    document.fonts?.ready.then(layout);
    return () => {
      ro.disconnect();
      wide.removeEventListener("change", layout);
    };
  }, []);

  useGSAP(
    (_, contextSafe) => {
      const article = articleRef.current;
      const spine = spineRef.current;
      if (!article || !ref.current) return;

      // Progress through the article: the spine's fill and the minutes left.
      let lastMin = totalMinutes;
      const progress = ScrollTrigger.create({
        trigger: article,
        start: "top 112px",
        end: "bottom bottom",
        onUpdate: (self) => {
          if (fillRef.current) gsap.set(fillRef.current, { scaleY: self.progress });
          setLit(self.progress > 0.45);
          const m = Math.ceil(totalMinutes * (1 - self.progress));
          if (m !== lastMin) {
            lastMin = m;
            setMinutesLeft(m);
          }
        },
      });

      if (prefersReducedMotion()) {
        releaseIntro();
        if (spine) {
          spine.style.position = "sticky";
          spine.style.top = "112px";
        }
        return () => progress.kill();
      }

      const q = gsap.utils.selector(ref);

      // The cover lands with the masthead's intro (hidden before first paint, see reveal.ts).
      const plate = q("[data-plate]");
      gsap.set(plate, { autoAlpha: 0, y: 50, scale: 0.97 });
      releaseIntro();
      gsap.to(plate, { autoAlpha: 1, y: 0, scale: 1, duration: 1.1, delay: 0.3, ease: "power3.out", clearProps: "transform,opacity,visibility" });

      if (contextSafe) {
        revealOnScroll(q("[data-r]"), { y: 18 }, contextSafe);
        revealOnScroll(q("[data-margin-note]"), { x: 16 }, contextSafe, { start: "top 88%", delay: 0.15, duration: 0.7 });
      }

      // The spine holds beside the article from lg.
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px)", () => {
        if (!spine) return;
        const st = ScrollTrigger.create({
          trigger: spine,
          start: "top 112px",
          endTrigger: article,
          end: () => `bottom ${112 + spine.offsetHeight}px`,
          pin: spine,
          pinSpacing: false,
          invalidateOnRefresh: true,
        });
        return () => st.kill();
      });

      return () => {
        mm.revert();
        progress.kill();
      };
    },
    { scope: ref },
  );

  const share = (method: string) => track("blog_share", { method, post_slug: post.slug, from: "share_row" });

  return (
    <section ref={ref} className={r.sheet} aria-label="Article">
      <div className="wrap">
        <div className={r.plate} data-plate data-intro>
          <div style={{ position: "relative", aspectRatio: "1583 / 712" }}>
            <Image
              src={post.image}
              alt={post.imageAlt}
              fill
              priority
              sizes="(max-width: 1279px) 92vw, 1184px"
              className="object-cover"
            />
          </div>
        </div>

        <div className={r.layout}>
          <div>
            <div ref={spineRef} className={r.spine}>
              <Spine post={post} active={active} minutesLeft={minutesLeft} fillRef={fillRef} lit={lit} />
            </div>
          </div>

          <article ref={articleRef} id="article-body" className={r.prose}>
            {answer && (
              <div className={r.short} data-r>
                <p className={r.shortLabel}>The short answer</p>
                <p className={r.shortQ}>{answer.q}</p>
                <p className={r.shortA}>
                  <RichText value={answer.a} />
                </p>
                <div className={r.shortFoot}>
                  <a href="#faqs" className={r.textLink} onClick={() => track("blog_short_answer", { action: "all_questions", post_slug: post.slug })}>
                    All {post.faqs?.length} questions
                    <ArrowDown size={14} aria-hidden />
                  </a>
                  <button
                    type="button"
                    className={r.textLink}
                    onClick={() => {
                      track("blog_ask_digi", { position: "short_answer", post_slug: post.slug });
                      askDigi(`About “${post.title}”: `);
                    }}
                  >
                    Ask Digi a follow-up
                  </button>
                </div>
              </div>
            )}

            <div className={r.intro}>
              {post.intro.map((p, i) => (
                <p key={i} data-r>
                  <Inline text={p} />
                </p>
              ))}
            </div>

            {post.sections.map((s, i) => (
              <Fragment key={s.id}>
                {i === mid && <OfferCard post={post} />}
                <SectionView section={s} index={i} notes={notes} post={post} />
              </Fragment>
            ))}

            {post.faqs && post.faqs.length > 0 && (
              <section id="faqs" className={r.faqs} aria-labelledby="faqs-h">
                <h2 id="faqs-h" className={r.h2} data-r>
                  Questions people ask
                </h2>
                <div className={r.faqList}>
                  {post.faqs.map((f) => (
                    <details
                      key={f.q}
                      id={faqId(f.q)}
                      className={r.faq}
                      data-r
                      onToggle={(e) => {
                        if ((e.currentTarget as HTMLDetailsElement).open)
                          track("blog_faq_open", { question: f.q.slice(0, 100), post_slug: post.slug });
                      }}
                    >
                      <summary>
                        <h3 className={r.faqQ}>
                          <Inline text={f.q} />
                        </h3>
                        <span className={r.faqPlus} aria-hidden />
                      </summary>
                      <div className={r.faqA}>
                        <p>
                          <RichText value={f.a} />
                        </p>
                      </div>
                    </details>
                  ))}
                </div>
                <p className={r.faqAsk} data-r>
                  <button
                    type="button"
                    className={r.textLink}
                    onClick={() => {
                      track("blog_ask_digi", { position: "faqs", post_slug: post.slug });
                      askDigi(`About “${post.title}”: `);
                    }}
                  >
                    A question this guide doesn’t answer? Ask Digi
                  </button>
                </p>
              </section>
            )}

            <div className={r.author} data-r>
              <span className={r.authorMark} aria-hidden>
                <span style={{ color: "#fff", fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 17, letterSpacing: "-0.04em" }}>DG</span>
              </span>
              <div>
                <p className={r.authorName}>Written by the {post.author.name} team</p>
                <p className={r.authorBio}>
                  A digital agency in Caledon, Ontario: websites, SEO, performance marketing, social media, creative design
                  and AI. The guides come from the work we do for clients.
                </p>
                <p className={r.authorLinks}>
                  <Link href="/about/" className={r.textLink}>
                    About the studio
                  </Link>
                  <Link href="/case-studies/" className={r.textLink}>
                    See the work
                  </Link>
                </p>
              </div>
            </div>

            <div className={r.share} data-r>
              <span>Share this guide</span>
              <button type="button" className={r.shareBtn} data-done={copied} onClick={copy}>
                {copied ? <Check size={15} aria-hidden /> : <Link2 size={15} aria-hidden />}
                {copied ? "Copied" : "Copy link"}
              </button>
              <a
                className={r.shareBtn}
                href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => share("linkedin")}
              >
                LinkedIn
              </a>
              <a
                className={r.shareBtn}
                href={`mailto:?subject=${encodeURIComponent(post.title)}&body=${encodeURIComponent(`${post.excerpt}\n\n${url}`)}`}
                onClick={() => share("email")}
              >
                <Mail size={15} aria-hidden />
                Email
              </a>
            </div>
          </article>

          <div className={r.next}>
            <div className={r.nextHead} data-r>
              <h2 className={r.nextTitle}>
                Read next<span>.</span>
              </h2>
              <Link href="/blog/" className={r.textLink}>
                The whole library
                <ArrowUpRight size={14} aria-hidden />
              </Link>
            </div>
            <div className={r.nextGrid}>
              {next.map((p) => (
                <Link
                  key={p.slug}
                  href={`/blog/${p.slug}/`}
                  className={r.card}
                  data-r
                  onClick={() => track("blog_open", { post_slug: p.slug, from: "read_next", source_post: post.slug })}
                >
                  <span className={r.cardCover}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.image} alt="" loading="lazy" decoding="async" />
                  </span>
                  <span className={r.cardBody}>
                    <span className={r.cardLabel}>{postLabel(p)}</span>
                    <span className={r.cardTitle}>{p.title}</span>
                    <span className={r.cardMeta}>{readingTime(p)}</span>
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
