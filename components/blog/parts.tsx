"use client";

import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import type { Frag, Post, Rich } from "./types";
import { formatDate, readingTime } from "./types";

/* ————————————————————————————————————————————————————————————————
   Shared primitives for the /blog routes.

   RevealSection, SectionHead, MagneticCta and Tick already exist as
   route-agnostic primitives under components/case-studies/parts, and
   the blog uses the same scroll-reveal contract and the same CTA, so
   they are re-exported here rather than reimplemented. Blog files
   import everything from this one module; if those primitives ever
   move to a neutral home, only this file changes.
   ———————————————————————————————————————————————————————————————— */

export {
  MagneticCta,
  RegistrationMark,
  RevealSection,
  SectionHead,
  Tick,
} from "@/components/case-studies/parts";

/* ——————————————————————— Inline emphasis in copy ———————————————————————
   Copy is authored with <strong> written straight into the sentence,
   which is how the articles are drafted. React escapes strings, so the
   tags would otherwise appear on the page as literal text.

   The markers are parsed into real elements rather than handed to
   dangerouslySetInnerHTML: this recognises exactly one tag and leaves
   every other character as a text node, so no data file can inject
   markup into a page — an <img onerror> typed into an article would
   render as the characters an author typed, which is the point.

   Anything needing more than emphasis (a link) uses the typed Frag
   form instead, where the href is a field rather than parsed markup. */

export function Inline({ text }: { text: string }) {
  if (!text.includes("<strong>")) return <>{text}</>;

  /* Built per call rather than shared at module scope: a global regex
     carries `lastIndex` between uses, and one instance walked by two
     renders would drop matches. */
  const re = /<strong>([\s\S]*?)<\/strong>/gi;
  const out: ReactNode[] = [];
  let last = 0;
  let key = 0;
  let m: RegExpExecArray | null;

  while ((m = re.exec(text)) !== null) {
    if (m.index > last) out.push(text.slice(last, m.index));
    out.push(
      <strong key={key++} className="font-semibold text-white/85">
        {m[1]}
      </strong>,
    );
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));

  return <>{out}</>;
}

/* ————————————————————————— Inline rich text —————————————————————————
   A `Rich` value is either a plain string or a run of fragments. Links
   render through next/link for internal routes so a reader moving from
   the article to a service page gets a client-side navigation. Plain
   text on either path goes through `Inline`, so emphasis works the
   same whether or not a sentence also carries a link. */

export function RichText({ value }: { value: Rich }) {
  if (typeof value === "string") return <Inline text={value} />;
  return (
    <>
      {value.map((f: Frag, i) => {
        if (typeof f === "string")
          return (
            <span key={i}>
              <Inline text={f} />
            </span>
          );

        if ("strong" in f) {
          return (
            <strong key={i} className="font-semibold text-white/85">
              {f.text}
            </strong>
          );
        }

        const cls =
          "font-medium text-[#6FB8F2] underline decoration-[#6FB8F2]/35 underline-offset-4 transition-colors duration-200 hover:text-white hover:decoration-white/60";

        return f.external ? (
          <a
            key={i}
            href={f.href}
            target="_blank"
            rel="noopener noreferrer"
            className={cls}
          >
            {f.text}
          </a>
        ) : (
          <Link key={i} href={f.href} className={cls}>
            {f.text}
          </Link>
        );
      })}
    </>
  );
}

/* ————————————————————————————— Post meta —————————————————————————————
   Category · date · reading time, in one line. Reading time is measured
   from the body, so it cannot drift from what is actually on the page. */

export function PostMeta({
  post,
  className = "",
}: {
  post: Post;
  className?: string;
}) {
  return (
    <p
      className={`flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-[10px] uppercase tracking-[0.2em] text-white/40 ${className}`}
    >
      <span className="text-[#CEDB58]">{post.category}</span>
      <span aria-hidden className="h-px w-4 bg-white/20" />
      <time dateTime={post.date}>{formatDate(post.date)}</time>
      <span aria-hidden className="h-px w-4 bg-white/20" />
      <span>{readingTime(post)}</span>
    </p>
  );
}

/* ———————————————————————————— Category chip ———————————————————————————— */

export function CategoryChip({ children }: { children: ReactNode }) {
  return (
    <span className="rounded-full border border-white/25 bg-black/40 px-3.5 py-1.5 font-mono text-[9px] uppercase tracking-[0.2em] text-white/90 backdrop-blur-md">
      {children}
    </span>
  );
}

/* ————————————————————————————— Cross mark —————————————————————————————
   The counterpart to Tick, for lists of things to avoid. Callers set
   the colour; every current one passes the warning red below. It is
   the only red on the site, reserved for don't-do-this rows so it
   keeps meaning something. */

export function Cross({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      aria-hidden
      className={`h-4 w-4 shrink-0 ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4.5 4.5l7 7M11.5 4.5l-7 7" />
    </svg>
  );
}

/* ———————————————————————— Arrow used by every card ———————————————————————— */

export function ReadArrow({ label = "Read the article" }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-3 text-sm font-medium text-white">
      {label}
      <span
        aria-hidden
        className="grid h-9 w-9 place-items-center rounded-full border border-white/15 text-white/60 transition-all duration-300 group-hover:border-transparent group-hover:bg-[#4D9FFF] group-hover:text-[#070707]"
      >
        →
      </span>
    </span>
  );
}

/* ————————————————————————————— Post cards —————————————————————————————

   Two cards, one grammar. `FeaturedCard` is the wide lead — image on
   one side, the article's opening on the other. `PostCard` is the
   compact form used everywhere else: the grid under the lead, and the
   "keep reading" rail at the foot of an article. */

export function FeaturedCard({ post }: { post: Post }) {
  /* Designed artwork (a banner with its own title baked in) must not be
     cropped by the split layout — show it whole across the top instead,
     with the copy stacked beneath. `imageOverlay: false` is that signal. */
  const artwork = post.imageOverlay === false;

  const latestBadge = (
    <span className="absolute left-5 top-5 flex items-center gap-2.5 rounded-full border border-white/25 bg-black/45 px-4 py-2 font-mono text-[9px] uppercase tracking-[0.22em] text-white/90 backdrop-blur-md">
      <span className="h-1.5 w-1.5 rounded-full bg-[#CEDB58] shadow-[0_0_10px_rgba(206,219,88,0.9)]" />
      Latest article
    </span>
  );

  if (artwork) {
    return (
      <Link
        href={`/blog/${post.slug}`}
        className="group relative flex flex-col overflow-hidden rounded-3xl border border-white/[0.1] bg-[#080b10] transition-all duration-500 hover:border-[#4D9FFF]/40 hover:bg-[#0b1119]"
      >
        <div
          className="relative overflow-hidden"
          style={{ aspectRatio: post.imageAspect ?? "16 / 9" }}
        >
          <Image
            src={post.image}
            alt={post.imageAlt}
            fill
            sizes="(max-width: 1023px) 92vw, 74vw"
            priority
            className="object-contain transition-transform duration-700 ease-out group-hover:scale-[1.02]"
          />
          {latestBadge}
        </div>

        <div className="flex flex-col gap-8 p-7 md:p-10 lg:p-12">
          <div>
            <PostMeta post={post} />
            <h3 className="mt-5 font-display text-[clamp(1.6rem,2.9vw,2.5rem)] font-semibold leading-[1.08] tracking-[-0.035em] text-white">
              {post.title}
            </h3>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/55">
              <Inline text={post.excerpt} />
            </p>

            <ul className="mt-7 flex flex-wrap gap-2">
              {post.tags.map((t) => (
                <li
                  key={t}
                  className="rounded-full border border-white/12 px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-white/45"
                >
                  {t}
                </li>
              ))}
            </ul>
          </div>

          <ReadArrow />
        </div>
      </Link>
    );
  }

  return (
    <Link
      href={`/blog/${post.slug}`}
      className="group relative grid overflow-hidden rounded-3xl border border-white/[0.1] bg-[#080b10] transition-all duration-500 hover:border-[#4D9FFF]/40 hover:bg-[#0b1119] lg:grid-cols-[1.05fr_1fr]"
    >
      <div className="relative min-h-[16rem] overflow-hidden sm:min-h-[20rem] lg:min-h-[27rem]">
        <Image
          src={post.image}
          alt={post.imageAlt}
          fill
          sizes="(max-width: 1023px) 92vw, 52vw"
          priority
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-[linear-gradient(200deg,transparent_40%,rgba(7,7,7,0.72)_100%)]"
        />
        {latestBadge}
      </div>

      <div className="flex flex-col justify-between gap-8 p-7 md:p-10 lg:p-12">
        <div>
          <PostMeta post={post} />
          <h3 className="mt-5 font-display text-[clamp(1.6rem,2.9vw,2.5rem)] font-semibold leading-[1.08] tracking-[-0.035em] text-white">
            {post.title}
          </h3>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-white/55">
            <Inline text={post.excerpt} />
          </p>

          <ul className="mt-7 flex flex-wrap gap-2">
            {post.tags.map((t) => (
              <li
                key={t}
                className="rounded-full border border-white/12 px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-white/45"
              >
                {t}
              </li>
            ))}
          </ul>
        </div>

        <ReadArrow />
      </div>
    </Link>
  );
}

export function PostCard({ post }: { post: Post }) {
  /* Designed artwork (a banner with its own title baked in) must not be
     cropped by the fixed 16:10 card slot. The card's image block takes the
     artwork's own aspect ratio instead, so the slot is exactly the image's
     height — no crop, no letterboxed bars — the same signal FeaturedCard
     reads. A photo cover (no baked-in title) keeps the fixed 16:10 crop. */
  const artwork = post.imageOverlay === false;

  return (
    <Link
      href={`/blog/${post.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-white/[0.1] bg-[#080b10] transition-all duration-500 hover:border-[#4D9FFF]/40 hover:bg-[#0b1119]"
    >
      <div
        className={`relative overflow-hidden ${artwork ? "" : "aspect-[16/10]"}`}
        style={artwork ? { aspectRatio: post.imageAspect ?? "3 / 2" } : undefined}
      >
        <Image
          src={post.image}
          alt={post.imageAlt}
          fill
          sizes="(max-width: 639px) 92vw, (max-width: 1023px) 46vw, 31vw"
          className={`transition-transform duration-700 ease-out group-hover:scale-[1.05] ${
            artwork ? "object-contain" : "object-cover"
          }`}
        />
        {!artwork && (
          <div
            aria-hidden
            className="absolute inset-0 bg-[linear-gradient(200deg,transparent_45%,rgba(7,7,7,0.7)_100%)]"
          />
        )}
        <span className="absolute left-4 top-4">
          <CategoryChip>{post.category}</CategoryChip>
        </span>
      </div>

      <div className="flex flex-1 flex-col justify-between gap-6 p-6 md:p-7">
        <div>
          <p className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.2em] text-white/40">
            <time dateTime={post.date}>{formatDate(post.date)}</time>
            <span aria-hidden className="h-px w-4 bg-white/20" />
            <span>{readingTime(post)}</span>
          </p>
          <h3 className="mt-4 font-display text-xl font-semibold leading-[1.18] tracking-[-0.03em] text-white">
            {post.title}
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-white/50">
            <Inline text={post.excerpt} />
          </p>
        </div>

        <ReadArrow />
      </div>
    </Link>
  );
}
