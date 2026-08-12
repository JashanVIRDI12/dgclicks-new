/* ————————————————————————————————————————————————————————————————
   SEO SERVICES — service page content.
   Copy is the client-approved SEO brief; structure follows the
   supplied layout guide (hero → trust → why SEO → services → AI search
   → process → mid CTA → why us → industries → tools → results → FAQ
   → close → related → intake).

   Target keywords are already woven into the approved copy — SEO
   Services, SEO Agency, SEO Company, Local SEO Services, Search Engine
   Optimization Services, Professional SEO Services, Content Marketing
   Services, Link Building Services, Technical SEO Services, SEO
   Consulting Services, Organic SEO Services — so nothing here should
   be reworded without re-checking the keyword plan.
   ———————————————————————————————————————————————————————————————— */

/* Sky accent separates this page from the blue of Website Development
   while staying inside the brand's showcase palette. */
export const ACCENT = "#6FB8F2";
export const LIME = "#CEDB58";

/* §1 — Hero */
export const HERO = {
  eyebrow: "SEO services",
  headline: "SEO services That Drive Traffic, Leads & Business Growth",
  sub: "Our <strong>SEO Services</strong> help businesses improve search visibility, attract qualified traffic, and generate sustainable growth through strategic optimization and data-driven execution.",
  primary: { label: "Get a quote", href: "/contact" },
  secondary: { label: "Book a call", href: "/contact" },
} as const;

/* Claims drawn from the brief's own commitments — nothing invented. */
export const TRUST_BADGES = [
  "White-hat methods only",
  "Transparent reporting",
  "Data-driven decisions",
  "Canada-wide delivery",
] as const;

/* The illustrative SERP shown in the hero. Deliberately generic — it is a
   diagram of how search results stack, not a screenshot of a real ranking. */
export type SerpResult = { label: string; url: string; mine?: boolean };

export const HERO_SERP: {
  query: string;
  aiOverview: string;
  results: SerpResult[];
} = {
  query: "seo services near me",
  aiOverview: "AI Overview",
  results: [
    { label: "Your business", url: "yourbusiness.ca", mine: true },
    { label: "Competitor", url: "competitor-a.ca" },
    { label: "Competitor", url: "competitor-b.ca" },
  ],
};

/* §2 — Trusted across industries.
   The brief gives no sector rail for this section, so it borrows six
   entries from the client's own §8 industry list rather than inventing
   markets — the same shape the Website Development page uses. */
export const TRUSTED = {
  label: "Trusted across industries",
  title: "Uplifting Businesses with the Right Strategy",
  copy: "From startups to established enterprises, we help businesses improve their online visibility and build a stronger presence through proven search engine optimization strategies.",
  sectors: [
    "Healthcare",
    "Real Estate",
    "eCommerce",
    "SaaS",
    "Home Services",
    "Construction",
  ],
} as const;

/* §3 — Why SEO matters */
export type IconName =
  | "traffic"
  | "ranking"
  | "leads"
  | "roi"
  | "compete"
  | "authority";

export type ValueCard = { icon: IconName; title: string; copy: string };

/* Both of the brief's §3 paragraphs, run together into the single copy
   block the section head carries — the same shape Website Development uses. */
export const WHY_SEO_INTRO =
  "Every day, potential customers search online for businesses like yours. A strategic SEO approach helps your website rank higher, attract qualified visitors, and generate sustainable growth without relying solely on paid advertising. ";

export const WHY_SEO: ValueCard[] = [
  {
    icon: "traffic",
    title: "Increase organic traffic",
    copy: "Reach more potential customers by improving your visibility for relevant searches across Google and other search engines.",
  },
  {
    icon: "ranking",
    title: "Improve Google rankings",
    copy: "Strengthen your website's relevance, authority, and technical performance to compete for valuable search positions.",
  },
  {
    icon: "leads",
    title: "Generate qualified leads",
    copy: "Attract visitors who are actively searching for your services and are more likely to become customers.",
  },
  {
    icon: "roi",
    title: "Create long-term ROI",
    copy: "Unlike short-term advertising, <strong>Organic SEO Services</strong> can continue generating visibility and opportunities over an extended period.",
  },
  {
    icon: "compete",
    title: "Stay ahead of competitors",
    copy: "Understand where competitors are performing well and uncover opportunities to strengthen your own search presence.",
  },
  {
    // Listed in the layout guide but left without copy in the content doc.
    // Written here to fill the six-card grid — replace if the client
    // supplies their own line.
    icon: "authority",
    title: "Build brand authority",
    copy: "Strategic search optimization helps your business appear at the right moment, attract people with genuine intent, and build a dependable source of organic traffic over time.",
  },
];

/* §4 — Our SEO services */
export type ServiceCard = { num: string; title: string; copy: string };

export const SERVICE_CARDS: ServiceCard[] = [
  {
    num: "01",
    title: "Technical SEO",
    copy: "We identify and resolve crawlability, indexing, speed, mobile usability, structured data, and site architecture issues that may limit search performance.",
  },
  {
    num: "02",
    title: "On-page SEO",
    copy: "We optimize page titles, headings, internal links, content structure, metadata, and keyword relevance across important website pages.",
  },
  {
    num: "03",
    title: "Off-page SEO",
    copy: "We strengthen your website's credibility through ethical authority-building strategies, brand mentions, and relevant external signals.",
  },
  {
    num: "04",
    title: "Local SEO",
    copy: "Our <strong>Local SEO Services</strong> help businesses improve visibility in location-based searches, Google Maps, and local search results.",
  },
  {
    num: "05",
    title: "eCommerce SEO",
    copy: "We optimize product pages, category structures, filters, internal linking, and shopping journeys to attract purchase-ready customers.",
  },
  {
    num: "06",
    title: "Enterprise SEO",
    copy: "We develop scalable strategies for large websites with complex structures, multiple locations, extensive content, or broad product inventories.",
  },
  {
    num: "07",
    title: "SEO audit",
    copy: "We conduct a detailed review of your website's technical health, content quality, backlinks, usability, and current search performance.",
  },
  {
    num: "08",
    title: "Keyword research",
    copy: "We identify relevant commercial and informational search terms based on intent, competition, opportunity, and business value.",
  },
  {
    num: "09",
    title: "Competitor analysis",
    copy: "We examine competitor rankings, content, keywords, links, and search strategies to identify gaps and growth opportunities.",
  },
  {
    num: "10",
    title: "Content optimization",
    copy: "Existing pages are improved for search intent, topical relevance, readability, internal linking, and conversion potential.",
  },
  {
    num: "11",
    title: "Link building",
    copy: "Our ethical <strong>Link Building Services</strong> focus on earning relevant, credible links that strengthen website authority without risky tactics.",
  },
  {
    num: "12",
    title: "SEO consultation",
    copy: "Our <strong>SEO Consulting Services</strong> provide strategic guidance, audits, roadmaps, and expert recommendations for internal marketing teams.",
  },
  {
    num: "13",
    title: "Conversion rate optimization",
    copy: "We improve page structure, calls to action, user journeys, and conversion points so organic traffic creates more business value.",
  },
  {
    num: "14",
    title: "International SEO",
    copy: "We help businesses target multiple countries or languages through appropriate site structures, regional targeting, and localized optimization.",
  },
];

/* §5 — AI search optimization */
export type AiLayer = { abbr: string; title: string; copy: string };

export const AI_SEARCH: AiLayer[] = [
  {
    abbr: "AEO",
    title: "Answer engine optimization",
    copy: "Structure content around clear questions, accurate answers, and user intent to improve visibility across answer-driven search experiences.",
  },
  {
    abbr: "GEO",
    title: "Generative engine optimization",
    copy: "Strengthen content quality, context, credibility, and topical depth so AI platforms can better understand and reference your business.",
  },
  {
    abbr: "AIO",
    title: "AI overview optimization",
    copy: "Create well-structured, authoritative content that can support visibility within Google's AI-generated search summaries.",
  },
  {
    abbr: "FS",
    title: "Featured snippet optimization",
    copy: "Format selected content to answer common questions clearly and compete for prominent positions above standard organic results.",
  },
  {
    abbr: "VS",
    title: "Voice search optimization",
    copy: "Optimize conversational queries, local intent, and direct answers for people searching through voice-enabled devices.",
  },
];

/* §6 — Our SEO process */
export type ProcessStep = { num: string; title: string; copy: string };

export const PROCESS: ProcessStep[] = [
  {
    num: "01",
    title: "Website audit",
    copy: "We evaluate your website's technical health, content, backlink profile, usability, rankings, and current search visibility.",
  },
  {
    num: "02",
    title: "Keyword research",
    copy: "We identify valuable search opportunities based on customer intent, relevance, competition, and conversion potential.",
  },
  {
    num: "03",
    title: "Competitor analysis",
    copy: "We study competing websites to understand their strengths, weaknesses, rankings, content strategies, and authority signals.",
  },
  {
    num: "04",
    title: "Technical optimization",
    copy: "Our Technical SEO Services resolve issues affecting crawling, indexing, page speed, mobile performance, and website architecture.",
  },
  {
    num: "05",
    title: "On-page optimization",
    copy: "We improve individual pages through better content structure, metadata, internal linking, keyword alignment, and search intent coverage.",
  },
  {
    num: "06",
    title: "Content strategy",
    copy: "Our approach connects SEO with Content Marketing Services to create useful pages, articles, and resources that support topical authority.",
  },
  {
    num: "07",
    title: "Authority building",
    copy: "We develop ethical off-page strategies focused on relevance, credibility, brand visibility, and sustainable domain authority.",
  },
  {
    num: "08",
    title: "Performance tracking",
    copy: "Rankings, traffic, conversions, engagement, and technical health are monitored through transparent reports and regular optimization.",
  },
];

/* Mid-page CTA */
export const MID_CTA = {
  title: "Your customers are searching. Make sure they find you.",
  copy: "Let DigiClicks build a search strategy that improves visibility, attracts qualified traffic, and creates sustainable opportunities for your business.",
  primary: { label: "Get a free SEO audit", href: "/contact" },
  secondary: { label: "Speak with an SEO specialist", href: "/contact" },
} as const;

/* §7 — Why choose DigiClicks */
export type Reason = { title: string; copy: string };

export const WHY_US: Reason[] = [
  {
    title: "Strategies tailored to your business",
    copy: "Every campaign is developed around your current position, industry competition, target market, and specific commercial objectives.",
  },
  {
    title: "Experienced SEO specialists",
    copy: "Your campaign is managed by professionals who understand technical SEO, content, analytics, search intent, and evolving algorithm requirements.",
  },
  {
    title: "Transparent reporting",
    copy: "You receive clear updates on completed work, performance changes, priorities, challenges, and upcoming actions.",
  },
  {
    title: "Ethical SEO practices",
    copy: "We follow sustainable, white-hat methods designed to protect your website and support long-term search visibility.",
  },
  {
    title: "Dedicated account management",
    copy: "A consistent point of contact keeps communication organized, answers questions, and ensures the campaign stays aligned with your goals.",
  },
  {
    title: "Decisions backed by data",
    copy: "Strategies are guided by search performance, user behaviour, competitor insights, keyword opportunities, and conversion data.",
  },
  {
    title: "Monthly performance reports",
    copy: "Reports focus on rankings, qualified traffic, leads, conversions, and business impact instead of presenting unnecessary metrics.",
  },
  {
    title: "Continuous optimization",
    copy: "SEO is not a one-time task. We regularly refine technical elements, content, targeting, and authority-building efforts.",
  },
];

/* §8 — Industries we serve */
export type IndustryIconName =
  | "health"
  | "realestate"
  | "ecommerce"
  | "manufacturing"
  | "saas"
  | "education"
  | "finance"
  | "homeservices"
  | "construction"
  | "hospitality"
  | "automotive";

export const INDUSTRIES: Array<{ name: string; icon: IndustryIconName }> = [
  { name: "Healthcare", icon: "health" },
  { name: "Real Estate", icon: "realestate" },
  { name: "eCommerce", icon: "ecommerce" },
  { name: "Manufacturing", icon: "manufacturing" },
  { name: "SaaS", icon: "saas" },
  { name: "Education", icon: "education" },
  { name: "Finance", icon: "finance" },
  { name: "Home Services", icon: "homeservices" },
  { name: "Construction", icon: "construction" },
  { name: "Hospitality", icon: "hospitality" },
  { name: "Automotive", icon: "automotive" },
];

/* §9 — SEO tools we use.
   Rendered as a logo wall (mark + name), the same treatment the Website
   Development page gives its stack. Each tool keeps the brief's
   description alongside it so the copy is on hand if the section ever
   needs the longer form. */
export type ToolLogoName =
  | "ga4"
  | "searchconsole"
  | "tagmanager"
  | "lookerstudio"
  | "ahrefs"
  | "semrush"
  | "screamingfrog"
  | "clarity"
  | "hotjar";

export type Tool = { name: string; logo: ToolLogoName; copy: string };

export const TOOLS: Tool[] = [
  {
    name: "Google Analytics 4",
    logo: "ga4",
    copy: "Tracks website traffic, user behaviour, engagement, events, and conversions.",
  },
  {
    name: "Google Search Console",
    logo: "searchconsole",
    copy: "Provides insight into search visibility, keyword performance, indexing, crawling, and technical issues.",
  },
  {
    name: "Google Tag Manager",
    logo: "tagmanager",
    copy: "Supports accurate tracking implementation without unnecessary changes to website code.",
  },
  {
    name: "Google Looker Studio",
    logo: "lookerstudio",
    copy: "Transforms campaign data into clear, customized, and accessible performance dashboards.",
  },
  {
    name: "Ahrefs",
    logo: "ahrefs",
    copy: "Used for keyword research, competitor analysis, backlink evaluation, and organic visibility insights.",
  },
  {
    name: "Semrush",
    logo: "semrush",
    copy: "Supports search research, content planning, competitor monitoring, and performance analysis.",
  },
  {
    name: "Screaming Frog",
    logo: "screamingfrog",
    copy: "Crawls websites to uncover technical issues involving metadata, redirects, broken links, indexing, and architecture.",
  },
  {
    name: "Microsoft Clarity",
    logo: "clarity",
    copy: "Helps us understand how visitors interact with pages through recordings, heatmaps, and behavioural insights.",
  },
  {
    name: "Hotjar",
    logo: "hotjar",
    copy: "Provides visual user-experience data that supports usability and conversion improvements.",
  },
];

/* §10 — Results. The brief supplies no case-study figures, so this section
   names the metrics the work is judged on rather than inventing numbers. */
export const RESULTS = {
  title: "Strategy is important. Measurable progress matters more.",
  copy: "Our SEO work is focused on improving the metrics that contribute to business growth, including qualified organic traffic, priority keyword visibility, enquiries, calls, purchases, and conversion performance.",
  metrics: [
    "Qualified organic traffic",
    "Priority keyword visibility",
    "Enquiries and form fills",
    "Inbound calls",
    "Purchases and revenue",
    "Conversion performance",
  ],
  cta: { label: "View our case studies", href: "/case-studies" },
} as const;

/* §11 — FAQ (rendered and emitted as FAQPage schema) */
export type Faq = { q: string; a: string };

export const FAQS: Faq[] = [
  {
    q: "What is SEO?",
    a: "Search engine optimization is the process of improving a website's technical structure, content, relevance, authority, and user experience so it can earn greater visibility in organic search results.",
  },
  {
    q: "How long does SEO take to show results?",
    a: "Timelines depend on competition, website condition, market authority, content quality, and campaign scope. Some improvements may appear within a few months, but meaningful and sustainable growth usually requires consistent work over a longer period.",
  },
  {
    q: "Do you guarantee first-page rankings?",
    a: "No credible provider can guarantee a specific organic position because search engines control rankings and update their systems continuously. We commit to ethical execution, transparent reporting, and strategies designed to improve relevant search performance.",
  },
  {
    q: "What is included in your SEO campaign?",
    a: "Our <strong>Search Engine Optimization Services</strong> may include audits, keyword research, technical optimization, content strategy, on-page improvements, local optimization, authority building, tracking, reporting, and ongoing refinement.",
  },
  {
    q: "Do you provide monthly reports?",
    a: "Yes. Reports explain completed activities, keyword changes, organic traffic, conversions, technical progress, and upcoming priorities in a clear and understandable format.",
  },
  {
    q: "Can you help a website recover from a Google penalty?",
    a: "We can investigate traffic losses, manual actions, technical problems, content quality concerns, and backlink risks. Recovery depends on the cause and cannot be guaranteed, but we can create and implement an appropriate remediation plan.",
  },
  {
    q: "Can SEO generate more leads?",
    a: "Yes, when the strategy targets relevant commercial searches and the website provides a strong user experience. Visibility alone is not enough, so we also evaluate landing pages, calls to action, tracking, and conversion journeys.",
  },
];

/* §12 — Closing CTA */
export const CLOSING = {
  title: "Build a search presence that keeps working for your business",
  copy: "Invest in <strong>SEO Services</strong> designed to improve visibility, attract the right audience, and create sustainable growth beyond short-term advertising campaigns.",
} as const;

/* §13 — Related services */
export const RELATED = [
  {
    title: "Google Ads",
    copy: "Capture immediate search demand through targeted, measurable paid campaigns.",
    href: "/services#service-performance-marketing",
  },
  {
    title: "Website Design and Development",
    copy: "Build a fast, user-focused website with the technical foundations required for stronger search performance.",
    href: "/services/website-development",
  },
  {
    title: "Social Media Marketing",
    copy: "Increase visibility, engagement, and brand recognition across relevant social platforms.",
    href: "/services/social-media-management",
  },
  {
    title: "Content Marketing",
    copy: "Create useful, audience-focused content that supports awareness, authority, and organic discovery.",
    href: "/services#service-content-strategy",
  },
  {
    title: "Local SEO",
    copy: "Improve visibility for location-based searches and customers in your service areas.",
    href: "/services#service-local-seo",
  },
  {
    title: "Technical SEO Audit",
    copy: "Identify structural, crawling, indexing, speed, and performance issues affecting search visibility.",
    href: "#seo-quote",
  },
  {
    title: "Conversion Rate Optimization",
    copy: "Improve website journeys, messaging, and calls to action to generate more value from existing traffic.",
    href: "/services#service-cro",
  },
  {
    title: "Website Maintenance",
    copy: "Keep your website secure, updated, functional, and technically reliable.",
    href: "/contact",
  },
] as const;

/* §14 — Intake form options */
export const FORM_SERVICES = [
  "Technical SEO",
  "Local SEO",
  "eCommerce SEO",
  "Enterprise SEO",
  "SEO audit",
  "Link building",
  "Content marketing",
  "AI search optimization",
  "SEO consulting",
  "Not sure yet",
] as const;

export const FORM_BUDGETS = [
  "Under $1k / month",
  "$1k – $3k / month",
  "$3k – $7k / month",
  "$7k+ / month",
  "Not sure yet",
] as const;

/* Contact details live with the shared intake form — see
   components/contact/ContactForm.tsx. */
