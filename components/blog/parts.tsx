"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import type { Frag, Rich } from "./types";

/* ————————————————————————————————————————————————————————————————
   Inline copy for the /blog routes.

   Copy is authored with <strong> written straight into the sentence,
   which is how the articles are drafted. React escapes strings, so the
   tags would otherwise appear on the page as literal text.

   The markers are parsed into real elements rather than handed to
   dangerouslySetInnerHTML: this recognises exactly one tag and leaves
   every other character as a text node, so no data file can inject
   markup into a page — an <img onerror> typed into an article would
   render as the characters an author typed, which is the point.

   Nothing here carries colour: the reading sheet styles <strong> and
   <a> from its own stylesheet, so the same copy can sit on paper or on
   navy without a second renderer.
   ———————————————————————————————————————————————————————————————— */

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
    out.push(<strong key={key++}>{m[1]}</strong>);
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));

  return <>{out}</>;
}

/** A Rich value: plain copy, or a run of fragments carrying links. Internal
    links go through next/link so a reader moving to a service page gets a
    client-side navigation. `onLink` reports which link was followed. */
export function RichText({ value, onLink }: { value: Rich; onLink?: (href: string) => void }) {
  if (typeof value === "string") return <Inline text={value} />;
  return (
    <>
      {value.map((f: Frag, i) => {
        if (typeof f === "string") return <Inline key={i} text={f} />;
        if ("strong" in f) return <strong key={i}>{f.text}</strong>;
        return f.external ? (
          <a key={i} href={f.href} target="_blank" rel="noopener noreferrer" onClick={() => onLink?.(f.href)}>
            {f.text}
          </a>
        ) : (
          <Link key={i} href={f.href} onClick={() => onLink?.(f.href)}>
            {f.text}
          </Link>
        );
      })}
    </>
  );
}

/** A check, for lists of things to do. */
export function Tick({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 18 18" aria-hidden className={className} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 9.4l3.2 3.1L14 5.6" />
    </svg>
  );
}

/** A cross, for lists of things to avoid. */
export function Cross({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 18 18" aria-hidden className={className} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 5l8 8M13 5l-8 8" />
    </svg>
  );
}
