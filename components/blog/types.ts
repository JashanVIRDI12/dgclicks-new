/* ————————————————————————————————————————————————————————————————
   BLOG — the shared content contract.

   Every article is one `Post` object rendered by one renderer
   (`PostExperience`), the same arrangement the case studies use:
   adding an article means writing a data file and registering it, not
   writing markup. The index picks the newest post up automatically,
   promotes it to the wide lead card, and drops the one it replaces
   into the three-column grid underneath.

   Body copy is modelled as blocks rather than a markdown string so
   the renderer keeps full control of the type scale, and so inline
   links to service pages are typed data instead of raw HTML.
   ———————————————————————————————————————————————————————————————— */

export const ACCENT = "#4D9FFF";
export const LIME = "#CEDB58";

/* ───────────────────────────── Inline copy ─────────────────────────────

   A paragraph is either a plain string or a run of fragments, so a
   sentence can carry an internal link ("an effective SEO strategy…")
   without the data file writing markup. */

export type Frag =
  | string
  | { text: string; href: string; external?: boolean }
  | { text: string; strong: true };

export type Rich = string | readonly Frag[];

/* ─────────────────────────────── Blocks ─────────────────────────────── */

/** One paragraph. */
export type Paragraph = { kind: "p"; text: Rich };

/** An unordered list — the "a strategy typically defines" shape.

    `tone` picks the marker. "check" is the default and reads as a
    checklist; "warn" is for lists of things to avoid, where a row of
    approving ticks would say the opposite of the sentence above it. */
export type List = {
  kind: "list";
  items: readonly Rich[];
  tone?: "check" | "warn";
};

/** A numbered walkthrough. Rendered with its own step rail. */
export type Steps = {
  kind: "steps";
  items: readonly { title: string; copy: Rich }[];
};

/** Term → explanation pairs, for sections that read as a glossary.

    `tone` picks the marker, as on List: "warn" for things to avoid,
    "check" for things to do. Omit it and the rows carry no marker at
    all, which is right for a neutral glossary where a tick or a cross
    would assert something the copy does not. */
export type Definitions = {
  kind: "defs";
  items: readonly { term: string; copy: Rich }[];
  tone?: "check" | "warn";
};

/** A pulled-aside remark. Used sparingly — one per section at most. */
export type Note = { kind: "note"; label: string; text: Rich };

/** An in-article image — banners stay on the post; this is for infographics. */
export type Figure = {
  kind: "figure";
  src: string;
  alt: string;
  caption?: string;
  /** CSS aspect-ratio, e.g. "3 / 2". Defaults to 3 / 2. */
  aspect?: string;
};

/** A small comparison grid — a header row, then rows of the same width.
    For side-by-side contrasts (SEO vs AEO) that read row by row; anything
    longer than a handful of rows probably wants to be prose instead. */
export type Table = {
  kind: "table";
  head: readonly string[];
  rows: readonly (readonly Rich[])[];
};

export type Block = Paragraph | List | Steps | Definitions | Note | Figure | Table;

/* ────────────────────────────── Structure ────────────────────────────── */

/** An H3 inside a section. Appears indented in the contents rail. */
export type SubSection = {
  /** Anchor id. Must be unique across the whole post. */
  id: string;
  title: string;
  blocks: readonly Block[];
};

/** An H2. The contents rail is built from these, in order. */
export type Section = {
  /** Anchor id. Must be unique across the whole post. */
  id: string;
  title: string;
  blocks: readonly Block[];
  subsections?: readonly SubSection[];
};

/** One question and answer. Also feeds the FAQPage schema.
    `a` accepts the same Rich shape body copy does, so an answer can carry
    an internal link; a plain string still works unchanged. */
export type Faq = { q: string; a: Rich };

export type Post = {
  /** URL segment under /blog. */
  slug: string;
  /** H1 and card headline. */
  title: string;
  /** Card copy and, where no separate meta description exists, the lede. */
  excerpt: string;
  /** Single-word-ish label shown on the card chip. */
  category: string;
  tags: readonly string[];
  /** ISO date. Drives sort order on the index — newest leads. */
  date: string;
  /** Optional revision date, shown as "Updated" when present. */
  updated?: string;
  author: { name: string; role: string };
  image: string;
  imageAlt: string;
  /** CSS aspect-ratio for the lead image. Defaults to 16 / 9. */
  imageAspect?: string;
  /** Set false for designed artwork that should not sit under a fade. */
  imageOverlay?: boolean;
  /** Only when the lead image is artwork that crops badly in previews. */
  shareImage?: string;
  seo: {
    title: string;
    description: string;
    keywords: readonly string[];
  };
  /** Paragraphs before the first H2, set a step larger than body copy. */
  intro: readonly string[];
  sections: readonly Section[];
  faqs?: readonly Faq[];
  /** Closing panel. Falls back to the site default when omitted. */
  cta?: { title: string; copy: string; label: string; href: string };
};

/* ──────────────────────────── Derived values ────────────────────────────

   Reading time is measured, not declared, so a post cannot claim a
   length its body does not have and nobody has to re-estimate it after
   an edit. 220 wpm is the usual figure for online prose. */

/* Copy may carry inline <strong> markers (see `Inline` in parts.tsx).
   They are formatting, not words: stripped here so reading time counts
   the prose, and stripped again where copy feeds structured data. */
const STRONG_TAG = /<\/?strong>/gi;

/** The text with its inline markers removed. */
export function stripInline(text: string): string {
  return text.replace(STRONG_TAG, "");
}

/** A Rich value flattened to plain prose — a link's `text` field stands in
    for the link, so structured data (which cannot carry an href) still
    reads as a normal sentence. Run through `stripInline` afterward to also
    drop `<strong>` markers. */
export function richText(value: Rich): string {
  if (typeof value === "string") return value;
  return value.map((f) => (typeof f === "string" ? f : f.text)).join("");
}

function words(text: string): number {
  return stripInline(text).split(/\s+/).filter(Boolean).length;
}

function richWords(text: Rich): number {
  if (typeof text === "string") return words(text);
  return text.reduce(
    (n, f) => n + words(typeof f === "string" ? f : f.text),
    0,
  );
}

function blockWords(b: Block): number {
  switch (b.kind) {
    case "p":
      return richWords(b.text);
    case "list":
      return b.items.reduce((n, i) => n + richWords(i), 0);
    case "steps":
      return b.items.reduce((n, i) => n + richWords(i.title) + richWords(i.copy), 0);
    case "defs":
      return b.items.reduce((n, i) => n + richWords(i.term) + richWords(i.copy), 0);
    case "note":
      return richWords(b.text);
    case "figure":
      return b.caption ? words(b.caption) : 0;
    case "table":
      return b.rows.reduce(
        (n, row) => n + row.reduce((m, cell) => m + richWords(cell), 0),
        b.head.reduce((n, h) => n + words(h), 0),
      );
  }
}

export function wordCount(post: Post): number {
  const intro = post.intro.reduce((n, p) => n + richWords(p), 0);
  const body = post.sections.reduce((n, s) => {
    const own = s.blocks.reduce((m, b) => m + blockWords(b), 0);
    const subs =
      s.subsections?.reduce(
        (m, sub) => m + sub.blocks.reduce((k, b) => k + blockWords(b), 0),
        0,
      ) ?? 0;
    return n + richWords(s.title) + own + subs;
  }, 0);
  const faqs =
    post.faqs?.reduce((n, f) => n + richWords(f.q) + richWords(f.a), 0) ?? 0;
  return intro + body + faqs;
}

/** "9 min read", rounded up, never zero. */
export function readingTime(post: Post): string {
  return `${Math.max(1, Math.round(wordCount(post) / 220))} min read`;
}

/** "25 August 2026" — spelled out, so it reads the same in every locale. */
export function formatDate(iso: string): string {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-CA", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** The contents rail: every H2, with its H3 children nested under it. */
export function tableOfContents(post: Post) {
  return post.sections.map((s) => ({
    id: s.id,
    title: s.title,
    children: s.subsections?.map((sub) => ({ id: sub.id, title: sub.title })) ?? [],
  }));
}
