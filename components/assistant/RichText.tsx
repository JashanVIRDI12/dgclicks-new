import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import styles from "./assistant.module.css";

/* A small, safe Markdown subset for Digi's replies: **bold**,
   [label](/internal-path) links (plus mailto: / tel:), and "- " bullet
   lines. Anything else renders as plain text. With `reveal`, each word
   fades up in turn — CSS animation delays only, no timers. */

type Inline = { text: string; bold?: boolean; href?: string };

function parseInline(line: string): Inline[] {
  const out: Inline[] = [];
  const re = /\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(line))) {
    if (m.index > last) out.push({ text: line.slice(last, m.index) });
    if (m[1] !== undefined) out.push({ text: m[1], bold: true });
    else {
      const href = m[3];
      const safe = href.startsWith("/") || href.startsWith("mailto:") || href.startsWith("tel:");
      out.push(safe ? { text: m[2], href } : { text: m[2] });
    }
    last = m.index + m[0].length;
  }
  if (last < line.length) out.push({ text: line.slice(last) });
  return out;
}

export default function RichText({
  text,
  reveal = false,
  onLink,
}: {
  text: string;
  reveal?: boolean;
  onLink?: () => void;
}) {
  let n = 0;
  const words = (s: string): ReactNode =>
    reveal
      ? s.split(/(\s+)/).map((w, i) =>
          /^\s+$/.test(w) || w === "" ? (
            <Fragment key={i}>{w}</Fragment>
          ) : (
            <span key={i} className={`${styles.word} inline-block`} style={{ animationDelay: `${Math.min(n++ * 24, 1400)}ms` }}>
              {w}
            </span>
          ),
        )
      : s;

  const inline = (line: string) =>
    parseInline(line).map((seg, i) => {
      if (seg.href) {
        // A link arrives as one piece, so its underline stays whole.
        const label = (
          <span
            className={`${reveal ? `${styles.word} inline-block` : ""} underline decoration-[#CEDB58]/60 decoration-2 underline-offset-[3px] transition-colors group-hover/link:decoration-[#CEDB58]`}
            style={reveal ? { animationDelay: `${Math.min(n++ * 24, 1400)}ms` } : undefined}
          >
            {seg.text}
          </span>
        );
        return seg.href.startsWith("/") ? (
          <Link key={i} href={seg.href} onClick={onLink} className="group/link font-medium text-white">
            {label}
          </Link>
        ) : (
          <a key={i} href={seg.href} className="group/link font-medium text-white">
            {label}
          </a>
        );
      }
      return seg.bold ? (
        <strong key={i} className="font-semibold text-white">
          {words(seg.text)}
        </strong>
      ) : (
        <Fragment key={i}>{words(seg.text)}</Fragment>
      );
    });

  // Group consecutive bullet lines into one list.
  const blocks: { list: boolean; lines: string[] }[] = [];
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (!line) continue;
    const bullet = /^[-*•]\s+/.test(line);
    const body = line.replace(/^[-*•]\s+/, "");
    const prev = blocks[blocks.length - 1];
    if (bullet && prev?.list) prev.lines.push(body);
    else blocks.push({ list: bullet, lines: [body] });
  }

  return (
    <div className="space-y-2">
      {blocks.map((b, i) =>
        b.list ? (
          <ul key={i} className="space-y-1.5">
            {b.lines.map((l, j) => (
              <li key={j} className="grid grid-cols-[12px_minmax(0,1fr)] gap-2">
                <span aria-hidden className="mt-[0.62em] h-1.5 w-1.5 rounded-full bg-[#CEDB58]" />
                <span>{inline(l)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p key={i}>{inline(b.lines[0])}</p>
        ),
      )}
    </div>
  );
}
