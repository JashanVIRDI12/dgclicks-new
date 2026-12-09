import type { Post, Rich } from "./types";
import { richText } from "./types";

/* ————————————————————————————————————————————————————————————————
   The six levers — how the library is filed, and what each article
   offers the reader who wants help rather than more reading.

   The verbs and names are the services route's own (Build · Find ·
   Convert · Connect · Create · Automate), so the blog files its guides
   by the same parts of growth the services page sells.

   Presentation only. Nothing here changes an article: a post's lever
   is derived from the service pages its copy already links to, plus
   the primary lever set below, and its "short answer" is one of its
   own FAQs.
   ———————————————————————————————————————————————————————————————— */

export type LeverId = "build" | "find" | "convert" | "connect" | "create" | "automate";

export type Offer = {
  /** The audit, named for the topic: "Free paid-media audit". */
  title: string;
  /** What the reader gets. Ends on the reply promise the site makes everywhere. */
  line: string;
  /** Button label. */
  action: string;
  /** The contact form's service chip this offer selects. */
  service: string;
};

export type Lever = {
  id: LeverId;
  verb: string;
  name: string;
  href: string;
  offer: Offer;
};

const REPLY = "A human replies within one business day.";

export const LEVERS: readonly Lever[] = [
  {
    id: "build",
    verb: "Build",
    name: "Website development",
    href: "/services/website-development",
    offer: {
      title: "Free website audit",
      line: `Speed, structure, messaging and the path to an enquiry: what’s working, what’s leaking, and what we’d fix first. ${REPLY}`,
      action: "Get my free website audit",
      service: "Website Development",
    },
  },
  {
    id: "find",
    verb: "Find",
    name: "SEO & search visibility",
    href: "/services/seo-services",
    offer: {
      title: "Free search visibility audit",
      line: `Where you show up, where you don’t (AI answers included), and what we’d fix first. ${REPLY}`,
      action: "Get my free search audit",
      service: "SEO",
    },
  },
  {
    id: "convert",
    verb: "Convert",
    name: "Performance marketing",
    href: "/services/performance-marketing",
    offer: {
      title: "Free paid-media audit",
      line: `Campaigns, tracking and landing pages: what’s working, what’s leaking, and what we’d fix first. ${REPLY}`,
      action: "Get my free paid-media audit",
      service: "Performance Marketing",
    },
  },
  {
    id: "connect",
    verb: "Connect",
    name: "Social media management",
    href: "/services/social-media-management",
    offer: {
      title: "Free social audit",
      line: `Your channels, content and community: what’s working, what’s leaking, and what we’d fix first. ${REPLY}`,
      action: "Get my free social audit",
      service: "Social Media",
    },
  },
  {
    id: "create",
    verb: "Create",
    name: "Creative design",
    href: "/services/creative-design-services",
    offer: {
      title: "Free creative review",
      line: `Your brand, ads and pages read the way a customer reads them, and what we’d change first. ${REPLY}`,
      action: "Get my free creative review",
      service: "Creative Design",
    },
  },
  {
    id: "automate",
    verb: "Automate",
    name: "AI-powered solutions",
    href: "/services/ai-solutions",
    offer: {
      title: "Free AI opportunity review",
      line: `The repeatable work in your business that AI could take on, and where it would pay off first. ${REPLY}`,
      action: "Get my free AI review",
      service: "AI Solutions",
    },
  },
];

/** The site-wide offer, worded as the About page words it. */
export const GROWTH_AUDIT: Offer = {
  title: "Free growth audit",
  line: `Tell us where you are now. We’ll come back with what’s working, what’s leaking, and what we’d fix first. ${REPLY}`,
  action: "Get my free growth audit",
  service: "Not sure yet",
};

const BY_ID = Object.fromEntries(LEVERS.map((l) => [l.id, l])) as Record<LeverId, Lever>;
const BY_HREF = Object.fromEntries(LEVERS.map((l) => [l.href, l])) as Record<string, Lever>;

export function lever(id: LeverId): Lever {
  return BY_ID[id];
}

export function leverForHref(href: string): Lever | undefined {
  return BY_HREF[href.replace(/\/$/, "")];
}

/* What each article is chiefly about. Strategy pieces span every lever
   and carry the general growth audit instead (null). */
const PRIMARY: Record<string, LeverId | null> = {
  "b2b-lead-generation-strategies": "convert",
  "choose-best-seo-company": "find",
  "google-ads-vs-meta-ads-b2b-roi": "convert",
  "web-design-tips": "build",
  "creative-design-agency": "create",
  "performance-marketing": "convert",
  "landing-page-optimization": "convert",
  "digital-marketing-lead-generation": "convert",
  "aeo-vs-seo-ai-search": "find",
  "custom-website-development-vs-templates": "build",
  "website-development-company": "build",
  "high-converting-website": "build",
  "digital-marketing-strategy": null,
  "how-to-choose-digital-marketing-agency": null,
};

export function primaryLever(post: Post): Lever | undefined {
  const id = PRIMARY[post.slug];
  return id ? BY_ID[id] : undefined;
}

/** Row label: the lever's verb, or the article's own category for strategy pieces. */
export function postLabel(post: Post): string {
  return primaryLever(post)?.verb ?? post.category;
}

export function offerFor(post: Post): Offer {
  return primaryLever(post)?.offer ?? GROWTH_AUDIT;
}

/* ——— Links the copy already makes ——— */

export type Block = Post["sections"][number]["blocks"][number];

export function blockRich(b: Block): Rich[] {
  switch (b.kind) {
    case "p":
    case "note":
      return [b.text];
    case "list":
      return [...b.items];
    case "steps":
    case "defs":
      return b.items.map((i) => i.copy);
    case "table":
      return b.rows.flatMap((r) => [...r]);
    default:
      return [];
  }
}

function allRich(post: Post): Rich[] {
  const out: Rich[] = [];
  for (const sec of post.sections) {
    for (const b of sec.blocks) out.push(...blockRich(b));
    for (const sub of sec.subsections ?? []) for (const b of sub.blocks) out.push(...blockRich(b));
  }
  for (const f of post.faqs ?? []) out.push(f.a);
  return out;
}

/** Every href an article links to, in reading order, without repeats. */
export function linkedHrefs(post: Post): string[] {
  const out: string[] = [];
  for (const r of allRich(post)) {
    if (typeof r === "string") continue;
    for (const f of r) {
      if (typeof f === "string" || !("href" in f)) continue;
      const href = f.href.replace(/\/$/, "");
      if (!out.includes(href)) out.push(href);
    }
  }
  return out;
}

/** The levers a guide touches: its primary lever, then every service page it links to. */
export function leversOf(post: Post): LeverId[] {
  const out: LeverId[] = [];
  const p = PRIMARY[post.slug];
  if (p) out.push(p);
  for (const href of linkedHrefs(post)) {
    const l = leverForHref(href);
    if (l && !out.includes(l.id)) out.push(l.id);
  }
  return out;
}

/* ——— The short answer ———
   One of the article's own FAQs, set at the top of the page and in the
   library's viewer. The first FAQ unless it answers a side question
   (two articles open their FAQs on timelines). */
const SHORT_ANSWER: Record<string, number> = {
  "landing-page-optimization": 1,
  "digital-marketing-strategy": 1,
};

export function shortAnswer(post: Post) {
  const faqs = post.faqs ?? [];
  const f = faqs[SHORT_ANSWER[post.slug] ?? 0] ?? faqs[0];
  return f ? { q: f.q, a: f.a, plain: richText(f.a).replace(/<\/?strong>/gi, "") } : undefined;
}

/* ——— Where an offer goes ———
   The contact page reads `service` and `brief` and pre-fills its work
   order, so the reader arrives with the topic already chosen. */
export function offerHref(offer: Offer, post?: Post): string {
  const q = new URLSearchParams({ service: offer.service });
  if (post) q.set("brief", `I read “${post.title}” and I’d like the ${offer.title.toLowerCase()}.`);
  return `/contact/?${q.toString()}`;
}

/** Stable anchor id for an FAQ, so a search result can open it in place. */
export function faqId(q: string): string {
  return (
    "faq-" +
    q
      .toLowerCase()
      .replace(/<\/?strong>/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 64)
  );
}
