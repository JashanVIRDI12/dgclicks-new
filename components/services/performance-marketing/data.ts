/* ————————————————————————————————————————————————————————————————
   PERFORMANCE MARKETING — service page content.
   Copy is the client-approved brief; structure follows the supplied
   layout guide (hero → trust → why performance marketing → services
   → platforms → process → mid CTA → what's included → industries
   → why us → results → packages → FAQ → close → intake).

   Target keywords are already woven into the approved copy —
   Performance Marketing Agency, Performance Marketing Services, PPC
   Management Services, Google Ads Management, Meta Ads Management,
   Paid Media Services, Conversion Rate Optimization, Lead Generation
   Services, Paid Search Marketing, Performance Marketing Strategy —
   so nothing here should be reworded without re-checking the keyword
   plan.

   The brief writes the company as "DigiClicks"; the live site brand is
   DigiClicks, so the rendered copy uses DigiClicks throughout.
   ———————————————————————————————————————————————————————————————— */

/* Lime is the accent the services showcase already gives paid media, and
   it separates this page from the blue of Website Development, the sky
   of SEO, and the violet of Social Media. Sky takes the secondary-mark
   role that lime plays on the other three pages. */
export const ACCENT = "#CEDB58";
export const SECOND = "#6FB8F2";

/* §1 — Hero */
export const HERO = {
  eyebrow: "Performance marketing",
  headline: "Performance Marketing That Turns Ad Spend into Growth",
  sub: "Clicks and impressions only matter when they contribute to a business objective. As a <strong>Performance Marketing Agency</strong>, DigiClicks plans, manages, and optimizes paid campaigns around the outcomes that matter, from qualified leads and purchases to revenue and customer acquisition.",
  primary: { label: "Book a call", href: "/contact" },
  secondary: { label: "Explore our services", href: "/services" },
} as const;

/* The brief's own discipline rail, used in place of the ratings and
   statistics the layout guide asks for — the client supplied no figures,
   and an invented rating on a live page is a claim, not a placeholder. */
export const TRUST_BADGES = [
  "Paid search",
  "Paid social",
  "Lead generation",
  "CRO",
  "Analytics",
] as const;

/* The illustrative campaign readout shown in the hero. Deliberately
   value-free — it is a diagram of how a paid funnel narrows, not a
   screenshot of a real account. */
export type FunnelStage = { name: string; width: string; win?: boolean };

export const HERO_FUNNEL: {
  objective: string;
  channels: string[];
  stages: FunnelStage[];
  note: string;
} = {
  objective: "Objective — qualified leads",
  channels: ["Google", "Meta", "LinkedIn"],
  stages: [
    { name: "Impressions", width: "100%" },
    { name: "Clicks", width: "74%" },
    { name: "Leads", width: "46%" },
    { name: "Customers", width: "27%", win: true },
  ],
  note: "Illustrative structure — not a client report",
};

/* §2 — Trusted to turn ad spend into opportunity.
   The brief gives no sector rail for this band, so it borrows six
   entries from the client's own industries list rather than inventing
   markets — the same shape the SEO page uses. */
export const TRUSTED = {
  label: "Trusted to turn ad spend into opportunity",
  title: "Trusted to Turn Ad Spend Into Opportunity",
  copy: "Businesses work with DigiClicks to bring greater structure, accountability, and commercial thinking to their paid acquisition efforts.",
  sectors: [
    "E-commerce",
    "Healthcare",
    "Real Estate",
    "SaaS",
    "Home Services",
    "Finance",
  ],
} as const;

/* §3 — Why performance marketing */
export type IconName =
  | "leads"
  | "revenue"
  | "roas"
  | "audience"
  | "scale"
  | "track";

export type ValueCard = { icon: IconName; title: string; copy: string };

export const WHY_INTRO =
  "Paid marketing gives businesses something traditional advertising often cannot: visibility into what happens after the investment is made. The right <strong>Performance Marketing Strategy</strong> connects targeting, creative, conversion journeys, and measurement so decisions can be based on evidence rather than assumptions.";

export const WHY_PM: ValueCard[] = [
  {
    icon: "leads",
    title: "Drive qualified leads",
    copy: "Build campaigns around people who match your customer profile and demonstrate meaningful intent.",
  },
  {
    icon: "revenue",
    title: "Increase sales & revenue",
    copy: "Connect campaigns to actions that matter, from purchases and bookings to calls, enquiries, and sales opportunities.",
  },
  {
    icon: "roas",
    title: "Maximize return on ad spend",
    copy: "Understand which campaigns, audiences, keywords, and creatives are producing value and allocate budget accordingly.",
  },
  {
    icon: "audience",
    title: "Reach the right audience",
    copy: "Use search intent, demographics, interests, behaviours, remarketing, and first-party information to improve targeting.",
  },
  {
    icon: "scale",
    title: "Scale campaign performance",
    copy: "Increase investment where performance supports it rather than simply increasing budgets across every campaign.",
  },
  {
    icon: "track",
    title: "Track every marketing dollar",
    copy: "Build measurement into the campaign so you can understand where budget is going and what it is producing.",
  },
];

/* §4 — Our performance marketing services */
export type ServiceCard = { num: string; title: string; copy: string };

export const SERVICE_CARDS: ServiceCard[] = [
  {
    num: "01",
    title: "Google advertising",
    copy: "Our <strong>Google Ads Management</strong> covers Search, Display, Shopping, Performance Max, YouTube, and other relevant campaign formats based on your objectives.",
  },
  {
    num: "02",
    title: "Meta advertising",
    copy: "Through <strong>Meta Ads Management</strong>, we build Facebook and Instagram campaigns for awareness, lead generation, website traffic, remarketing, and conversions.",
  },
  {
    num: "03",
    title: "LinkedIn advertising",
    copy: "Reach professionals and organizational decision-makers using targeting based on roles, industries, companies, seniority, and professional attributes.",
  },
  {
    num: "04",
    title: "Performance Max campaigns",
    copy: "Use Google's automated inventory across multiple channels with carefully structured assets, audience signals, conversion goals, and measurement.",
  },
  {
    num: "05",
    title: "Google Shopping ads",
    copy: "Put relevant products in front of high-intent shoppers with optimized product feeds and commerce-focused campaign structures.",
  },
  {
    num: "06",
    title: "Display & video advertising",
    copy: "Use visual and video campaigns for awareness, consideration, remarketing, and audience re-engagement across relevant digital environments.",
  },
  {
    num: "07",
    title: "Conversion optimization",
    copy: "Our <strong>Conversion Rate Optimization</strong> work identifies friction across landing pages and conversion journeys to help more visitors complete meaningful actions.",
  },
  {
    num: "08",
    title: "Landing page optimization",
    copy: "Improve messaging, hierarchy, forms, calls to action, mobile usability, and page experience around specific campaign objectives.",
  },
  {
    num: "09",
    title: "Analytics & tracking",
    copy: "Build a stronger measurement foundation using conversion events, analytics, pixels, tags, and attribution signals wherever technically appropriate.",
  },
];

/* §5 — Advertising platforms we manage */
export type PlatformName =
  | "googleads"
  | "metaads"
  | "linkedinads"
  | "tiktokads"
  | "youtubeads"
  | "pinterestads"
  | "ga4";

export type Platform = { name: string; logo: PlatformName; copy: string };

export const PLATFORMS: Platform[] = [
  {
    name: "Google Ads",
    logo: "googleads",
    copy: "Capture active demand across search, shopping, display, video, and Google's wider advertising ecosystem.",
  },
  {
    name: "Meta Ads",
    logo: "metaads",
    copy: "Reach and re-engage audiences across Facebook and Instagram using diverse targeting and creative formats.",
  },
  {
    name: "LinkedIn Ads",
    logo: "linkedinads",
    copy: "Build B2B campaigns designed to reach professionals and organizational decision-makers.",
  },
  {
    name: "TikTok Ads",
    logo: "tiktokads",
    copy: "Use short-form creative and platform-native advertising to reach relevant consumer audiences.",
  },
  {
    name: "YouTube Ads",
    logo: "youtubeads",
    copy: "Combine video storytelling with Google's targeting capabilities across different stages of consideration.",
  },
  {
    name: "Pinterest Ads",
    logo: "pinterestads",
    copy: "Reach audiences actively discovering, researching, and planning products, ideas, and purchases.",
  },
  {
    name: "Google Analytics 4",
    logo: "ga4",
    copy: "Understand website behaviour, traffic quality, key events, and conversion activity beyond the advertising dashboard.",
  },
];

/* §6 — Our performance marketing process */
export type ProcessStep = { num: string; title: string; copy: string };

export const PROCESS: ProcessStep[] = [
  {
    num: "01",
    title: "Business & competitor analysis",
    copy: "We understand your offer, economics, customer journey, competitive environment, existing campaigns, and commercial objectives.",
  },
  {
    num: "02",
    title: "Audience research",
    copy: "We identify customer segments, search behaviour, intent signals, interests, pain points, and targeting opportunities.",
  },
  {
    num: "03",
    title: "Campaign strategy",
    copy: "We determine channels, campaign structures, objectives, budgets, targeting, messaging, conversion paths, and measurement requirements.",
  },
  {
    num: "04",
    title: "Campaign setup",
    copy: "Accounts and campaigns are structured carefully so budgets, audiences, advertisements, and objectives remain organized and measurable.",
  },
  {
    num: "05",
    title: "Ad creative development",
    copy: "Messaging and creative directions are developed around the audience, offer, platform, and stage of the buying journey.",
  },
  {
    num: "06",
    title: "Conversion tracking setup",
    copy: "Relevant events are configured to provide better visibility into leads, purchases, calls, forms, or other meaningful actions.",
  },
  {
    num: "07",
    title: "Campaign optimization",
    copy: "We review search terms, audiences, bids, placements, budgets, creatives, conversion behaviour, and other performance signals.",
  },
  {
    num: "08",
    title: "Reporting & scaling",
    copy: "Insights are translated into decisions about what to refine, stop, test further, or scale.",
  },
];

/* Mid-page CTA. Copy is the brief's own closing argument, moved here so
   the page does not say the same thing twice at the bottom. */
export const MID_CTA = {
  title: "Every campaign should be teaching you something",
  copy: "If you're already investing in advertising, make sure every campaign is generating useful information about what your customers respond to and where your next opportunity lies.",
  primary: { label: "Get a free strategy call", href: "/contact" },
  secondary: { label: "Review my existing campaigns", href: "/contact" },
} as const;

/* §7 — What's included in every campaign */
export type Included = { num: string; title: string; copy: string };

export const INCLUDED: Included[] = [
  {
    num: "01",
    title: "Campaign setup",
    copy: "Structured campaigns aligned with defined objectives, audiences, budgets, and conversion actions.",
  },
  {
    num: "02",
    title: "Keyword research",
    copy: "For <strong>Paid Search Marketing</strong>, we research relevant queries, search intent, competition, and negative keyword opportunities.",
  },
  {
    num: "03",
    title: "Audience targeting",
    copy: "Audience structures developed using relevant demographic, behavioural, interest, intent, remarketing, or business criteria.",
  },
  {
    num: "04",
    title: "Ad copy creation",
    copy: "Clear, persuasive messaging developed around the audience, offer, platform, and desired action.",
  },
  {
    num: "05",
    title: "Creative recommendations",
    copy: "Guidance on visual formats, messaging angles, offers, and assets required to support campaign performance.",
  },
  {
    num: "06",
    title: "Conversion tracking",
    copy: "Tracking configuration for agreed business actions so campaign decisions have stronger performance signals.",
  },
  {
    num: "07",
    title: "Bid management",
    copy: "Bid strategies and budgets are reviewed according to campaign objectives and available performance data.",
  },
  {
    num: "08",
    title: "Weekly optimization",
    copy: "Campaign activity is reviewed regularly to identify waste, opportunities, anomalies, and potential improvements.",
  },
  {
    num: "09",
    title: "Monthly reporting",
    copy: "Clear reporting on performance, spend, conversions, key learnings, and priorities for the next period.",
  },
  {
    num: "10",
    title: "Dedicated account manager",
    copy: "A consistent point of contact keeps campaign communication, approvals, priorities, and reporting organized.",
  },
];

/* §8 — Industries we serve */
export type IndustryIconName =
  | "health"
  | "ecommerce"
  | "realestate"
  | "education"
  | "saas"
  | "finance"
  | "manufacturing"
  | "retail"
  | "hospitality"
  | "homeservices";

export const INDUSTRIES: Array<{ name: string; icon: IndustryIconName }> = [
  { name: "Healthcare", icon: "health" },
  { name: "E-commerce", icon: "ecommerce" },
  { name: "Real Estate", icon: "realestate" },
  { name: "Education", icon: "education" },
  { name: "SaaS", icon: "saas" },
  { name: "Finance", icon: "finance" },
  { name: "Manufacturing", icon: "manufacturing" },
  { name: "Retail", icon: "retail" },
  { name: "Hospitality", icon: "hospitality" },
  { name: "Home Services", icon: "homeservices" },
];

/* §9 — Why choose DigiClicks */
export type Reason = { title: string; copy: string };

export const WHY_US: Reason[] = [
  {
    title: "Commercial thinking first",
    copy: "We connect campaign decisions to the economics and objectives of the business rather than optimizing vanity metrics in isolation.",
  },
  {
    title: "Full-funnel perspective",
    copy: "We look beyond the advertisement itself at targeting, messaging, landing pages, conversion paths, and what happens after the lead arrives.",
  },
  {
    title: "Decisions based on evidence",
    copy: "Budget allocation, targeting changes, and campaign adjustments are guided by meaningful performance signals rather than assumptions.",
  },
  {
    title: "Transparent reporting",
    copy: "You can see where money was spent, what happened, what we learned, and what we plan to do next.",
  },
  {
    title: "Multi-platform capability",
    copy: "We manage campaigns across major advertising ecosystems and select channels according to the customer journey rather than platform preference.",
  },
  {
    title: "Creative meets performance",
    copy: "Our wider creative capabilities allow campaign insights to influence messaging and visual execution instead of separating media and creative into disconnected functions.",
  },
  {
    title: "Continuous experimentation",
    copy: "Audiences, messages, landing pages, campaign structures, and offers can be tested systematically to uncover stronger combinations.",
  },
  {
    title: "Built to scale responsibly",
    copy: "We scale when the evidence supports it, protecting efficiency rather than chasing bigger spend for its own sake.",
  },
];

/* §10 — Results. The brief supplies no case-study figures, so this
   section publishes the measures the work is judged on — taken from the
   brief's own answer to "How do you measure campaign success?" — rather
   than inventing percentages. */
export const RESULTS = {
  title: "Success is defined before launch, not after it",
  copy: "We agree the measures that matter to your business up front, then optimize toward them. What counts as a result depends on the offer and the buying journey, so the scoreboard is set with you rather than handed to you.",
  metrics: [
    "Qualified leads",
    "Purchases and bookings",
    "Cost per acquisition",
    "Conversion rate",
    "Revenue and ROAS",
    "Pipeline contribution",
  ],
  cta: { label: "View our case studies", href: "/case-studies" },
} as const;

/* §11 — Packages. Deliberately quoted, not priced: media budget, channel
   count, and campaign complexity all move the number, and the brief
   supplies no price list. */
export type Package = {
  name: string;
  fit: string;
  bestFor: string[];
  featured?: boolean;
};

export const PACKAGES: Package[] = [
  {
    name: "Starter",
    fit: "For businesses beginning paid acquisition or running a focused campaign with limited channels and complexity.",
    bestFor: ["Single-platform campaigns", "Focused objectives", "Smaller media budgets"],
  },
  {
    name: "Growth",
    fit: "For businesses ready to test more audiences, campaigns, and opportunities while increasing optimization depth.",
    featured: true,
    bestFor: ["Growing acquisition programs", "Multiple campaigns", "Regular testing"],
  },
  {
    name: "Business",
    fit: "For established businesses requiring coordinated campaign management across multiple channels and conversion journeys.",
    bestFor: ["Multi-platform advertising", "Larger budgets", "Advanced measurement"],
  },
  {
    name: "Enterprise",
    fit: "For organizations with complex account structures, multiple markets, products, locations, or high-volume advertising requirements.",
    bestFor: [
      "Complex campaigns",
      "Multiple stakeholders",
      "Advanced reporting and strategy",
    ],
  },
];

/* §12 — FAQ (rendered and emitted as FAQPage schema) */
export type Faq = { q: string; a: string };

export const FAQS: Faq[] = [
  {
    q: "What is performance marketing?",
    a: "Performance marketing is an approach where digital campaigns are planned, measured, and optimized around defined actions such as leads, sales, bookings, sign-ups, or other measurable business outcomes.",
  },
  {
    q: "How is performance marketing different from traditional advertising?",
    a: "Traditional advertising can prioritize exposure and reach. Performance marketing places greater emphasis on measurable user actions and ongoing optimization based on campaign data.",
  },
  {
    q: "Which advertising platforms does DigiClicks manage?",
    a: "We work across platforms including Google, Meta, LinkedIn, YouTube, TikTok, and Pinterest depending on your audience, objectives, and campaign requirements.",
  },
  {
    q: "How much should I spend on paid advertising?",
    a: "There is no useful universal minimum. The appropriate budget depends on your industry, competition, geography, average customer value, platform, objectives, and the amount of data required to evaluate performance.",
  },
  {
    q: "How quickly can paid campaigns generate results?",
    a: "Paid campaigns can begin generating traffic immediately after launch, but meaningful optimization takes data and time. Results vary significantly based on the offer, market, budget, targeting, creative, landing experience, and sales process.",
  },
  {
    q: "Do you provide lead generation campaigns?",
    a: "Yes. Our <strong>Lead Generation Services</strong> can include campaign strategy, audience targeting, advertising, landing-page recommendations, conversion tracking, and ongoing optimization around qualified enquiries.",
  },
  {
    q: "Do you manage PPC campaigns?",
    a: "Yes. Our <strong>PPC Management Services</strong> cover campaign planning, setup, keyword and audience research, bidding, tracking, optimization, and reporting across relevant paid advertising platforms.",
  },
  {
    q: "Can you improve campaigns that are already running?",
    a: "Yes. We can review existing account structures, targeting, search terms, creative, conversion tracking, budgets, landing journeys, and historical performance to identify potential improvements.",
  },
  {
    q: "Do you guarantee a specific ROAS or number of leads?",
    a: "No credible agency can guarantee a fixed outcome without controlling your market, offer, pricing, competition, sales process, and customer behaviour. We set measurable objectives and optimize toward them, but we do not fabricate guarantees.",
  },
  {
    q: "How do you measure campaign success?",
    a: "Success is defined before launch and can include qualified leads, purchases, cost per acquisition, conversion rate, revenue, ROAS, pipeline contribution, or other metrics relevant to the business.",
  },
];

/* §13 — Closing CTA */
export const CLOSING = {
  title: "Stop Paying for Traffic. Start Building an Acquisition System.",
  copy: "Work with a <strong>Performance Marketing Agency</strong> that connects media, creative, conversion, and measurement around your business objectives.",
} as const;

/* §15 — Intake form options */
export const FORM_SERVICES = [
  "Google Ads management",
  "Meta Ads management",
  "LinkedIn Ads management",
  "Performance Max / Shopping",
  "Display & video advertising",
  "Lead generation campaigns",
  "Conversion rate optimization",
  "Analytics & tracking setup",
  "Audit of existing campaigns",
  "Not sure yet",
] as const;

export const FORM_BUDGETS = [
  "Under $2k / month",
  "$2k – $5k / month",
  "$5k – $15k / month",
  "$15k+ / month",
  "Not sure yet",
] as const;

/* Contact details live with the shared intake form — see
   components/contact/ContactForm.tsx. */
