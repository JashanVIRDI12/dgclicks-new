/* ————————————————————————————————————————————————————————————————
   Digi's catalog: everything the assistant can put on screen.

   The server (public/api/chat.php) only ever returns ids from these
   lists, so every card, link and "show me" target the visitor sees is
   a real service, a real case study or a real part of the site. The
   copy is the site's own approved wording.
   ———————————————————————————————————————————————————————————————— */

export type ServiceId = "web" | "seo" | "social" | "ads" | "design" | "ai";
export type CaseId =
  | "active-coach"
  | "active-truck-center"
  | "harrier-transport"
  | "hk-united"
  | "label-bros"
  | "payless-towing"
  | "phantom-logistics"
  | "prince-george-towing"
  | "bridge-for-freight"
  | "dee-gee-graphics";
export type ShowId = "services" | "approach" | "work" | "industries" | "case-studies" | "stack" | "contact";
export type Cta = "book" | "plan" | null;

export const SERVICES: Record<ServiceId, { name: string; line: string; href: string; img: string }> = {
  web: {
    name: "Website Development",
    line: "Fast, conversion-focused builds.",
    href: "/services/website-development",
    img: "/images/generated/home-web-4k.webp",
  },
  seo: {
    name: "SEO",
    line: "Get found where customers look.",
    href: "/services/seo-services",
    img: "/images/generated/home-seo-4k.webp",
  },
  social: {
    name: "Social Media",
    line: "Content with a commercial job.",
    href: "/services/social-media-management",
    img: "/images/generated/home-social-4k.webp",
  },
  ads: {
    name: "Performance Marketing",
    line: "Google & Meta, measured.",
    href: "/services/performance-marketing",
    img: "/images/generated/home-ads-4k.webp",
  },
  design: {
    name: "Creative Design",
    line: "One visual system, every touchpoint.",
    href: "/services/creative-design-services",
    img: "/images/generated/home-design-4k.webp",
  },
  ai: {
    name: "AI Solutions",
    line: "Assistants and automation that save time.",
    href: "/services/ai-solutions",
    img: "/images/generated/home-ai-4k.webp",
  },
};

export const CASES: Record<CaseId, { client: string; sector: string; proof: string; href: string; img?: string }> = {
  "active-coach": {
    client: "Active Coach",
    sector: "Charter transportation",
    proof: "386+ qualified leads · 82% more organic traffic",
    href: "/case-studies/active-coach",
    img: "/activecoach.webp",
  },
  "active-truck-center": {
    client: "Active Truck Center",
    sector: "Freight & Transportation",
    proof: "Website Content, Website Design & Development",
    href: "/case-studies/active-truck-center",
  },
  "harrier-transport": {
    client: "Harrier Transport",
    sector: "Transportation & logistics",
    proof: "Website · booklet · social media",
    href: "/case-studies/harrier-transport",
    img: "/images/case-harrier-1920.webp",
  },
  "hk-united": {
    client: "HK United",
    sector: "Fleet & logistics",
    proof: "Website · content structuring",
    href: "/case-studies/hk-united",
    img: "/images/case-studies/hk-united-sm.webp",
  },
  "label-bros": {
    client: "LabelBros",
    sector: "Our in-house label & sticker business",
    proof: "Brand · website · SEO · social · paid ads",
    href: "/case-studies/label-bros",
    img: "/images/case-studies/label-bros-sm.webp",
  },
  "payless-towing": {
    client: "Payless Towing",
    sector: "Towing & recovery",
    proof: "Website · 16-page company booklet",
    href: "/case-studies/payless-towing",
    img: "/images/case-studies/payless-towing-sm.webp",
  },
  "phantom-logistics": {
    client: "Phantom Logistics",
    sector: "Trucking & freight",
    proof: "Website · content structuring · booklet",
    href: "/case-studies/phantom-logistics",
    img: "/phantom.webp",
  },
  "prince-george-towing": {
    client: "Prince George Towing",
    sector: "Towing & roadside services",
    proof: "Website · Google Ads",
    href: "/case-studies/prince-george-towing",
    img: "/images/case-studies/prince-george-towing-sm.webp",
  },
  "bridge-for-freight": {
    client: "Bridge for Freight",
    sector: "Freight & supply chain",
    proof: "Website · content structuring · booklet",
    href: "/case-studies/bridge-for-freight",
    img: "/images/case-bridge.webp",
  },
  "dee-gee-graphics": {
    client: "Dee Gee Graphics",
    sector: "Our parent company",
    proof: "999+ projects · 100+ customers",
    href: "/case-studies/dee-gee-graphics",
    img: "/gallery/deegeegraphics/lookbook-02-storefront.webp",
  },
};

/** "Show me": a section on the home page, or the page that covers it elsewhere. */
export const SHOW: Record<ShowId, { label: string; section?: string; href: string }> = {
  services: { label: "Show me the services", section: "services", href: "/services" },
  approach: { label: "Show me how you work", section: "process", href: "/about" },
  work: { label: "Show me the work", section: "showcase", href: "/case-studies" },
  industries: { label: "Show me who you serve", section: "who-we-serve", href: "/#who-we-serve" },
  "case-studies": { label: "Show me case studies", section: "results", href: "/case-studies" },
  stack: { label: "Show me the tools", section: "stack", href: "/#stack" },
  contact: { label: "Take me to contact", href: "/contact" },
};

/* ——— The growth plan: four taps ——— */
export type PlanKey = "business" | "goal" | "stage" | "timeline";
export const PLAN_STEPS: { key: PlanKey; question: string; options: string[] }[] = [
  {
    key: "business",
    question: "What kind of business do you run?",
    options: [
      "Transport & logistics",
      "Restaurant or hospitality",
      "Home services & trades",
      "Retail or e-commerce",
      "Professional services",
      "Something else",
    ],
  },
  {
    key: "goal",
    question: "What would move the needle most?",
    options: [
      "More qualified leads",
      "A website that converts",
      "Getting found on Google",
      "Growing on social",
      "Automating with AI",
      "A stronger brand",
    ],
  },
  {
    key: "stage",
    question: "Where are you today?",
    options: [
      "No website yet",
      "Website, but it isn’t working",
      "Good site, not enough traffic",
      "Already running ads",
    ],
  },
  {
    key: "timeline",
    question: "When do you want to start?",
    options: ["As soon as possible", "In the next 1–3 months", "Just exploring"],
  },
];

/* ——— Page-aware openers ——— */
export function opener(path: string): { text: string; chips: string[] } {
  const p = path.replace(/\/+$/, "") || "/";
  const svc: Record<string, [string, string[]]> = {
    "/services/seo-services": ["Looking at SEO? Ask me how search would work for your business.", ["How does your SEO work?", "Do you do local SEO?", "Show me an SEO result"]],
    "/services/website-development": ["Thinking about a new website? Ask me anything about builds.", ["What makes a site convert?", "Can you redesign my site?", "Show me websites you built"]],
    "/services/performance-marketing": ["Planning ads? Ask me how we’d run Google or Meta for you.", ["How do you track ad results?", "Google or Meta first?", "Show me an ads result"]],
    "/services/social-media-management": ["Social on your mind? Ask me how we’d run it.", ["Which platforms should I use?", "Do you create the content?", "How do you measure social?"]],
    "/services/creative-design-services": ["Need design work? Ask me about brand, print or campaign creative.", ["Do you design booklets?", "Can you refresh my brand?", "Show me design work"]],
    "/services/ai-solutions": ["Curious about AI? Ask me where it could save you time.", ["What could AI automate for me?", "Can you build a chatbot like you?", "Is AI worth it for small business?"]],
  };
  if (svc[p]) return { text: svc[p][0], chips: svc[p][1] };
  if (p.startsWith("/case-studies")) {
    return { text: "Browsing the work? Ask me what we did for any client, or how it could apply to you.", chips: ["Which result is the strongest?", "Have you worked with trucking?", "Could you do this for me?"] };
  }
  if (p.startsWith("/contact")) {
    return { text: "Before you book, I can answer quick questions or sketch a growth plan with you.", chips: ["What happens on the call?", "Is the audit really free?", "What should I prepare?"] };
  }
  if (p.startsWith("/blog")) {
    return { text: "Reading up? Ask me how any of this applies to your business.", chips: ["What should I focus on first?", "SEO or ads — which first?", "What do you actually do?"] };
  }
  return {
    text: "Hi, I’m Digi. Ask me anything about growing your business online — or let’s build your growth plan together.",
    chips: ["What do you actually do?", "Show me real results", "How much does it cost?"],
  };
}

/* ——— When the live assistant is unreachable ——— */
export type QuickAnswer = { reply: string; chips: string[]; cards: string[]; show: ShowId | null; cta: Cta };

export function quickAnswer(question: string): QuickAnswer {
  const q = question.toLowerCase();
  const has = (...words: string[]) => words.some((w) => q.includes(w));
  if (has("price", "cost", "budget", "quote", "how much", "expensive"))
    return { reply: "Pricing depends on scope. After a **free discovery call** the team gives you a clear, written quote — no packages to squeeze into.", chips: ["What happens on the call?", "Build my growth plan"], cards: [], show: null, cta: "book" };
  if (has("seo", "google", "rank", "search"))
    return { reply: "We handle keyword and intent strategy, technical and on-page SEO, content and local search. See [SEO](/services/seo-services).", chips: ["Show me an SEO result", "Do you do local SEO?"], cards: ["svc:seo", "case:active-coach"], show: null, cta: null };
  if (has("website", "site", "web", "redesign"))
    return { reply: "We design and build fast, conversion-focused websites around your brand. See [Website Development](/services/website-development).", chips: ["Show me websites you built", "Can you redesign my site?"], cards: ["svc:web"], show: "work", cta: null };
  if (has("ads", "ppc", "meta", "facebook ads", "campaign", "leads"))
    return { reply: "We run Google and Meta campaigns with proper conversion tracking. For Active Coach that meant **386+ qualified leads**.", chips: ["How do you track results?", "Build my growth plan"], cards: ["svc:ads", "case:active-coach"], show: null, cta: null };
  if (has("social", "instagram", "tiktok", "linkedin"))
    return { reply: "We plan, create, publish and manage social content — measured against enquiries, not applause.", chips: ["Which platforms should I use?"], cards: ["svc:social"], show: null, cta: null };
  if (has("ai", "automat", "chatbot", "bot"))
    return { reply: "We build AI assistants trained on your business, plus automations for repetitive work. I’m one of them.", chips: ["What could AI automate for me?"], cards: ["svc:ai"], show: null, cta: null };
  if (has("design", "brand", "logo", "booklet", "print"))
    return { reply: "We create campaign creative, brand systems and print pieces like corporate booklets — one look across every touchpoint.", chips: ["Show me design work"], cards: ["svc:design"], show: "work", cta: null };
  if (has("result", "case", "work", "portfolio", "client", "example", "proof"))
    return { reply: "For Active Coach: **386+ qualified leads** from Google Ads and **82% more organic traffic**. We’ve also built for Harrier, Phantom and Bridge for Freight.", chips: ["Have you worked with trucking?", "Could you do this for me?"], cards: ["case:active-coach", "case:harrier-transport"], show: "case-studies", cta: null };
  if (has("where", "location", "address", "office", "visit", "phone", "email", "contact", "call"))
    return { reply: "Our studio is at **12545 Coleraine Drive, Unit 9, Caledon, ON**. Email info@digiclicks.ca or call (647) 549-7017 — or book a call on the [contact page](/contact).", chips: ["What happens on the call?"], cards: [], show: "contact", cta: "book" };
  return {
    reply: "We’re a digital growth studio: websites, SEO, performance marketing, social, creative design and AI solutions — built as one system around your goals.",
    chips: ["Show me real results", "Build my growth plan", "How much does it cost?"],
    cards: ["svc:web", "svc:seo"],
    show: "services",
    cta: null,
  };
}

/** A plan built from the answers alone, for when the live assistant is unreachable. */
export function fallbackPlan(a: Record<PlanKey, string>) {
  const goalMap: Record<string, ServiceId[]> = {
    "More qualified leads": ["web", "ads", "seo"],
    "A website that converts": ["web", "seo", "ads"],
    "Getting found on Google": ["seo", "web", "ads"],
    "Growing on social": ["social", "design", "ads"],
    "Automating with AI": ["ai", "web", "social"],
    "A stronger brand": ["design", "web", "social"],
  };
  const trio = goalMap[a.goal] ?? ["web", "seo", "ads"];
  const detail: Record<ServiceId, string> = {
    web: "Shape the site around the next useful action: clear services, proof, and a quote path that works on mobile.",
    seo: "Own the searches your customers already make, with the technical, content and local foundations to hold them.",
    ads: "Put budget where intent is, with conversion tracking on every step so spend follows results.",
    social: "A steady rhythm of useful content, planned around what your customers ask before they buy.",
    design: "One visual system across web, social and print, so every touchpoint is recognisably yours.",
    ai: "Automate the repetitive questions and tasks, so your team spends time where it counts.",
  };
  return {
    headline: `A growth plan for ${a.business.toLowerCase()}`,
    summary: `Built around your goal — ${a.goal.toLowerCase()} — starting from where you are today.`,
    steps: trio.map((id) => ({ title: SERVICES[id].name, detail: detail[id], service: id })),
    case: (a.business.startsWith("Transport") ? "active-coach" : null) as CaseId | null,
  };
}
