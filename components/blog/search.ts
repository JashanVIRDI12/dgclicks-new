import { POSTS } from "./posts";
import type { Post } from "./types";
import { richText, stripInline } from "./types";
import { faqId } from "./levers";

/* ————————————————————————————————————————————————————————————————
   The answer engine's index — every question the articles already
   answer (their FAQs), every heading, and every title, searchable in
   the browser with no service behind it.

   Built once from the registry at module load, so a new article's
   questions join the index the moment it is listed in posts/index.ts.
   ———————————————————————————————————————————————————————————————— */

export type Entry = {
  kind: "faq" | "section" | "post";
  /** The question, heading or title as written. */
  text: string;
  /** Plain-text answer (FAQ answer, or the excerpt for a title). */
  answer?: string;
  post: Post;
  href: string;
  /** Normalised tokens, precomputed. */
  tokens: string[];
  /** Normalised full text, for phrase matches. */
  flat: string;
};

/* ——— Normalising ——— */

const STOP = new Set(
  "a an the is are am be been do does did how what why when which who whom to for of in on at by my me i we you your our it its and or can could should would will with vs versus from this that these those there their they them about into than then so if as get got any some more most much many very just really".split(
    " ",
  ),
);

/* Words people type for the same idea, folded onto one key so "ppc"
   finds "paid advertising" and "site" finds "website". */
const FOLD: Record<string, string> = {};
const GROUPS: string[][] = [
  ["ad", "ads", "advert", "adverts", "advertising", "advertisement", "advertisements", "ppc", "paid"],
  ["seo", "search", "rank", "ranking", "rankings", "google", "serp"],
  ["website", "websites", "site", "sites", "web", "webpage"],
  ["lead", "leads", "enquiry", "enquiries", "inquiry", "inquiries", "prospect", "prospects"],
  ["cost", "costs", "price", "prices", "pricing", "budget", "expensive", "cheap", "afford", "spend"],
  ["ai", "artificial", "chatgpt", "llm", "gpt", "gemini", "perplexity"],
  ["social", "instagram", "facebook", "tiktok", "linkedin", "meta"],
  ["convert", "converts", "conversion", "conversions", "converting", "cro"],
  ["agency", "agencies", "partner", "partners", "company", "companies", "firm"],
  ["time", "long", "timeline", "quickly", "soon", "fast", "quick", "take", "takes", "months", "weeks"],
  ["custom", "bespoke"],
  ["template", "templates", "theme", "themes", "wix", "squarespace"],
  ["roi", "return", "roas", "profit", "profitable"],
  ["landing", "landingpage"],
  ["aeo", "answer"],
];
for (const g of GROUPS) for (const w of g) FOLD[w] = g[0];

function stem(w: string): string {
  if (FOLD[w]) return FOLD[w];
  let s = w;
  if (s.length > 5 && s.endsWith("ing")) s = s.slice(0, -3);
  else if (s.length > 4 && s.endsWith("ies")) s = s.slice(0, -3) + "y";
  else if (s.length > 4 && s.endsWith("es") && !s.endsWith("ses")) s = s.slice(0, -2);
  else if (s.length > 3 && s.endsWith("s") && !s.endsWith("ss")) s = s.slice(0, -1);
  return FOLD[s] ?? s;
}

function words(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .split(" ")
    .filter(Boolean);
}

export function tokenize(text: string): string[] {
  return words(text)
    .filter((w) => !STOP.has(w))
    .map(stem);
}

/* ——— The index ——— */

function entry(kind: Entry["kind"], text: string, post: Post, href: string, answer?: string): Entry {
  const plainAnswer = answer ? stripInline(answer) : undefined;
  return {
    kind,
    text,
    answer: plainAnswer,
    post,
    href,
    // Questions and headings carry the match; the answer adds context at a lower weight below.
    tokens: tokenize(text),
    flat: words(text).join(" "),
  };
}

export const ENTRIES: readonly Entry[] = POSTS.flatMap((post) => {
  const base = `/blog/${post.slug}/`;
  const out: Entry[] = [entry("post", post.title, post, base, post.excerpt)];
  for (const s of post.sections) {
    out.push(entry("section", s.title, post, `${base}#${s.id}`));
    for (const sub of s.subsections ?? []) out.push(entry("section", sub.title, post, `${base}#${sub.id}`));
  }
  for (const f of post.faqs ?? []) {
    out.push(entry("faq", stripInline(f.q), post, `${base}#${faqId(f.q)}`, richText(f.a)));
  }
  return out;
});

const ANSWER_TOKENS = new Map(ENTRIES.map((e) => [e, new Set(e.answer ? tokenize(e.answer) : [])]));

/** Every reader question the library answers, interleaved across articles. */
export const QUESTIONS: readonly Entry[] = (() => {
  const byPost = POSTS.map((p) => ENTRIES.filter((e) => e.kind === "faq" && e.post === p));
  const out: Entry[] = [];
  const longest = Math.max(...byPost.map((l) => l.length));
  for (let i = 0; i < longest; i++) for (const l of byPost) if (l[i]) out.push(l[i]);
  return out;
})();

/* ——— Searching ———
   Small and predictable rather than clever: every query word must find
   a home in the question (exactly, or as the start of a word for the
   one still being typed), and ties go to FAQs, because a ready answer
   is what the reader came for. */

export function search(query: string, limit = 5): Entry[] {
  const q = tokenize(query);
  if (!q.length) return [];
  const typing = !/\s$/.test(query);
  const flatQ = words(query).join(" ");

  const scored: { e: Entry; score: number }[] = [];
  for (const e of ENTRIES) {
    const answerTokens = ANSWER_TOKENS.get(e)!;
    let hits = 0;
    let score = 0;
    q.forEach((t, i) => {
      // The word still being typed, or any long word, may match as a prefix.
      const prefixOk = t.length >= 2 && ((i === q.length - 1 && typing) || t.length >= 4);
      if (e.tokens.includes(t)) {
        hits++;
        score += 3;
      } else if (prefixOk && e.tokens.some((w) => w.startsWith(t))) {
        hits++;
        score += 2;
      } else if (answerTokens.has(t)) {
        hits += 0.6;
        score += 1;
      }
    });
    const need = q.length <= 2 ? q.length * 0.6 : q.length * 0.66;
    if (hits < need || score === 0) continue;
    if (flatQ.length > 3 && e.flat.includes(flatQ)) score += 6;
    score += e.kind === "faq" ? 1.2 : e.kind === "post" ? 0.8 : 0;
    score += (hits / q.length) * 4;
    scored.push({ e, score });
  }

  scored.sort((a, b) => b.score - a.score);
  const out: Entry[] = [];
  const seen = new Set<string>();
  for (const { e } of scored) {
    const key = e.flat;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(e);
    if (out.length >= limit) break;
  }
  return out;
}

/** The words of `text` that answer `query`, for highlighting a result. */
export function marks(text: string, query: string): { t: string; hit: boolean }[] {
  const q = tokenize(query);
  if (!q.length) return [{ t: text, hit: false }];
  const typing = !/\s$/.test(query);
  const last = q[q.length - 1];
  return text.split(/(\s+)/).map((part) => {
    const w = words(part)[0];
    if (!w || STOP.has(w)) return { t: part, hit: false };
    const st = stem(w);
    const hit = q.includes(st) || (typing && last.length >= 2 && st.startsWith(last));
    return { t: part, hit };
  });
}

export const COUNTS = {
  posts: POSTS.length,
  questions: QUESTIONS.length,
};
