/* ————————————————————————————————————————————————————————————————
   SOCIAL MEDIA MANAGEMENT — service page content.
   Copy is the client-approved brief; structure follows the supplied
   layout guide (hero → trust → why it matters → services → platforms
   → mid CTA → what's included → industries → tools → why us
   → results → FAQ → close → intake).

   Target keywords are already woven into the approved copy — Social
   Media Marketing, Social Media Management, Social Media Marketing
   Agency, Social Media Agency, Online Reputation Management, Social
   Media Advertising, Social Media Strategy, Facebook Marketing,
   Social Media Management Services, Instagram Marketing, LinkedIn
   Marketing, Community Management, Content Creation Services — so
   nothing here should be reworded without re-checking the keyword plan.
   ———————————————————————————————————————————————————————————————— */

/* Violet separates this page from the blue of Website Development and
   the sky of SEO, and matches the channel accent the services showcase
   already gives social. */
export const ACCENT = "#9B8CFF";
export const LIME = "#CEDB58";

/* §1 — Hero */
export const HERO = {
  eyebrow: "Social media management",
  headline: "Social media management & marketing services in Canada",
  sub: "Turning social media into a powerful business growth channel. As a results-focused <strong>Social Media Marketing Agency</strong>, DigiClicks helps Canadian businesses create engaging content, reach the right audience, and turn online engagement into measurable opportunities.",
  primary: { label: "Get a free consultation", href: "/contact" },
  secondary: { label: "Book a call", href: "/contact" },
} as const;

/* Claims drawn from the brief's own commitments — nothing invented. */
export const TRUST_BADGES = [
  "Dedicated account manager",
  "Transparent monthly reporting",
  "Data-driven decisions",
  "Canada-wide delivery",
] as const;

/* Client-supplied performance figures. Do not adjust these without the
   client confirming the new numbers — they are published claims. */
export type Stat = { value: string; label: string };

export const STATS: Stat[] = [
  { value: "4.8/5", label: "Average client rating" },
  { value: "37+", label: "Accounts managed" },
  { value: "78.9%", label: "Average engagement growth" },
  { value: "28+", label: "Campaigns delivered" },
];

/* The illustrative content calendar shown in the hero. Deliberately
   generic — it is a diagram of how a managed month is planned, not a
   screenshot of a real client account. */
export type CalendarPost = {
  day: string;
  platform: "Instagram" | "LinkedIn" | "Facebook";
  format: string;
  live?: boolean;
};

export const HERO_CALENDAR: { month: string; posts: CalendarPost[] } = {
  month: "Content calendar",
  posts: [
    { day: "Mon", platform: "Instagram", format: "Reel — behind the scenes" },
    { day: "Wed", platform: "LinkedIn", format: "Carousel — client result" },
    { day: "Fri", platform: "Facebook", format: "Offer post — local reach", live: true },
  ],
};

/* §2 — Trusted by businesses across Canada.
   The brief gives no sector rail for this band, so it borrows six
   entries from the client's own industry list rather than inventing
   markets — the same shape the SEO page uses. */
export const TRUSTED = {
  label: "Trusted by businesses across Canada",
  title: "Trusted by businesses across Canada",
  copy: "Growing local companies and established brands trust DigiClicks to build consistent, engaging, and professionally managed social media presences using the right <strong>Social Media Strategy</strong>.",
  sectors: [
    "Healthcare",
    "Real Estate",
    "eCommerce",
    "Restaurants",
    "Home Services",
    "Beauty & Wellness",
  ],
} as const;

/* Testimonials, exactly as supplied. Attribution is role + company only —
   the brief names no individuals, and inventing one would be a fabricated
   endorsement on a live page. */
export type Quote = { quote: string; role: string; company: string };

export const QUOTES: Quote[] = [
  {
    quote:
      "DigiClicks completely transformed our social media presence. We started seeing consistent engagement and real customer inquiries within the first month.",
    role: "Account Manager",
    company: "Active Coach",
  },
  {
    quote:
      "Their content strategy and posting consistency helped us build trust with our audience and significantly improve our brand visibility online.",
    role: "CEO",
    company: "Dee Gee Graphics",
  },
  {
    quote:
      "We finally have a social media team that understands our business goals. The results in both reach and lead generation have been outstanding.",
    role: "Marketing Director",
    company: "Harrier Transport",
  },
];

/* §3 — Why social media management matters */
export type IconName =
  | "awareness"
  | "trust"
  | "leads"
  | "engagement"
  | "traffic"
  | "community";

export type ValueCard = { icon: IconName; title: string; copy: string };

export const WHY_INTRO =
  "Customers use social platforms to discover brands, compare services, read reviews, and decide which businesses they trust. Strategic <strong>Social Media Marketing</strong> helps your business stay visible, communicate consistently, and build meaningful relationships with the people most likely to become customers.";

export const WHY_SOCIAL: ValueCard[] = [
  {
    icon: "awareness",
    title: "Increase brand awareness",
    copy: "Consistent and recognizable content helps more people discover your business and remember your brand.",
  },
  {
    icon: "trust",
    title: "Build customer trust",
    copy: "Professional communication, useful content, and active engagement show customers that your business is credible and dependable.",
  },
  {
    icon: "leads",
    title: "Generate quality leads",
    copy: "Targeted content and campaigns help connect your business with people who are genuinely interested in your products or services.",
  },
  {
    icon: "engagement",
    title: "Boost engagement",
    copy: "Relevant posts encourage conversations, reactions, shares, and direct interactions with your audience.",
  },
  {
    icon: "traffic",
    title: "Drive website traffic",
    copy: "Strategic calls to action guide social media users toward your website, landing pages, products, and service enquiries.",
  },
  {
    icon: "community",
    title: "Grow your online community",
    copy: "Regular interaction helps turn passive followers into an active audience that supports, recommends, and returns to your brand.",
  },
];

/* §4 — Our social media management services */
export type ServiceCard = { num: string; title: string; copy: string };

export const SERVICE_CARDS: ServiceCard[] = [
  {
    num: "01",
    title: "Account setup and optimization",
    copy: "We create or improve your profiles with accurate business details, consistent branding, optimized descriptions, and clear calls to action.",
  },
  {
    num: "02",
    title: "Strategic content planning",
    copy: "We develop monthly themes, content pillars, campaign ideas, and publishing schedules based on your audience and business priorities.",
  },
  {
    num: "03",
    title: "Content creation",
    copy: "Our <strong>Content Creation Services</strong> include branded graphics, captions, carousels, short-form videos, promotional posts, and platform-specific creative assets.",
  },
  {
    num: "04",
    title: "Paid social campaigns",
    copy: "Our <strong>Social Media Advertising</strong> services help businesses reach targeted audiences, generate leads, promote offers, and improve campaign visibility.",
  },
  {
    num: "05",
    title: "Community engagement",
    copy: "Our <strong>Community Management</strong> support includes responding to comments, monitoring conversations, encouraging interaction, and maintaining a professional brand presence.",
  },
  {
    num: "06",
    title: "Reputation monitoring",
    copy: "Our <strong>Online Reputation Management</strong> approach helps monitor reviews, mentions, feedback, and customer conversations that influence brand perception.",
  },
  {
    num: "07",
    title: "Campaign planning",
    copy: "We create focused campaigns around launches, events, seasonal opportunities, promotions, awareness goals, and lead generation.",
  },
  {
    num: "08",
    title: "Performance analysis",
    copy: "We track reach, engagement, traffic, enquiries, audience growth, and campaign performance to identify what is working and what needs improvement.",
  },
];

/* §5 — Platforms we manage */
export type PlatformName =
  | "facebook"
  | "instagram"
  | "linkedin"
  | "youtube"
  | "tiktok"
  | "pinterest"
  | "x";

export type Platform = { name: string; logo: PlatformName; copy: string };

export const PLATFORMS: Platform[] = [
  {
    name: "Facebook",
    logo: "facebook",
    copy: "Our <strong>Facebook Marketing</strong> approach combines local visibility, community-focused content, lead generation, remarketing, and targeted campaigns.",
  },
  {
    name: "Instagram",
    logo: "instagram",
    copy: "Our <strong>Instagram Marketing</strong> solutions focus on visual storytelling, reels, carousels, consistent branding, product discovery, and audience engagement.",
  },
  {
    name: "LinkedIn",
    logo: "linkedin",
    copy: "Our <strong>LinkedIn Marketing</strong> strategies help companies build professional authority, communicate expertise, reach decision-makers, and strengthen B2B visibility.",
  },
  {
    name: "YouTube",
    logo: "youtube",
    copy: "We help businesses plan and publish educational, promotional, testimonial, and long-form video content that supports deeper audience engagement.",
  },
  {
    name: "TikTok",
    logo: "tiktok",
    copy: "We create platform-native short-form content designed around trends, entertainment, education, and audience behaviour.",
  },
  {
    name: "Pinterest",
    logo: "pinterest",
    copy: "We help suitable brands improve product discovery, website traffic, and visual search visibility through organized, high-quality content.",
  },
  {
    name: "X",
    logo: "x",
    copy: "We support timely brand communication, industry commentary, updates, customer interaction, and topical participation.",
  },
];

/* Mid-page CTA */
export const MID_CTA = {
  title: "Ready to build a stronger social media presence?",
  copy: "Let DigiClicks create a consistent content and engagement system that helps your business stay visible, credible, and connected with the right audience.",
  primary: { label: "Get a free quote", href: "/contact" },
  secondary: { label: "Book a call", href: "/contact" },
} as const;

/* §7 — What is included in every package */
export type Inclusion = { num: string; title: string; copy: string };

export const INCLUDED: Inclusion[] = [
  {
    num: "01",
    title: "Monthly content calendar",
    copy: "A structured schedule showing planned topics, formats, publishing dates, and campaign priorities.",
  },
  {
    num: "02",
    title: "Branded creative assets",
    copy: "Professionally designed graphics, carousels, stories, covers, promotional posts, and other selected formats.",
  },
  {
    num: "03",
    title: "Caption and copywriting",
    copy: "Platform-ready captions written to communicate clearly, encourage interaction, and support business objectives.",
  },
  {
    num: "04",
    title: "Hashtag and topic research",
    copy: "Relevant hashtags, keywords, trends, and content themes are researched to improve discoverability.",
  },
  {
    num: "05",
    title: "Scheduling and publishing",
    copy: "Content is posted consistently using appropriate formatting, timing, tags, links, and platform settings.",
  },
  {
    num: "06",
    title: "Profile optimization",
    copy: "Business information, bios, contact details, links, visual branding, and calls to action are kept accurate and aligned.",
  },
  {
    num: "07",
    title: "Audience engagement",
    copy: "Comments, messages, mentions, and community interactions are monitored according to the agreed scope.",
  },
  {
    num: "08",
    title: "Monthly performance report",
    copy: "Clear reporting summarizes content performance, audience activity, campaign progress, and future recommendations.",
  },
];

/* §8 — Industries we serve */
export type IndustryIconName =
  | "health"
  | "realestate"
  | "ecommerce"
  | "restaurants"
  | "manufacturing"
  | "education"
  | "finance"
  | "homeservices"
  | "beauty"
  | "hospitality"
  | "automotive";

export const INDUSTRIES: Array<{ name: string; icon: IndustryIconName }> = [
  { name: "Healthcare", icon: "health" },
  { name: "Real Estate", icon: "realestate" },
  { name: "eCommerce", icon: "ecommerce" },
  { name: "Restaurants", icon: "restaurants" },
  { name: "Manufacturing", icon: "manufacturing" },
  { name: "Education", icon: "education" },
  { name: "Finance", icon: "finance" },
  { name: "Home Services", icon: "homeservices" },
  { name: "Beauty & Wellness", icon: "beauty" },
  { name: "Hospitality", icon: "hospitality" },
  { name: "Automotive", icon: "automotive" },
];

/* §9 — Tools we use.
   Rendered as a logo wall (mark + name), the same treatment the SEO and
   Website Development pages give their stacks. */
export type ToolLogoName =
  | "metasuite"
  | "canva"
  | "adobe"
  | "hootsuite"
  | "buffer"
  | "later"
  | "metricool"
  | "ga4"
  | "metaads";

export type Tool = { name: string; logo: ToolLogoName; copy: string };

export const TOOLS: Tool[] = [
  {
    name: "Meta Business Suite",
    logo: "metasuite",
    copy: "Used to manage Facebook and Instagram publishing, messages, comments, insights, and account activity.",
  },
  {
    name: "Canva",
    logo: "canva",
    copy: "Supports efficient production of branded social media graphics, presentations, and adaptable creative formats.",
  },
  {
    name: "Adobe Creative Suite",
    logo: "adobe",
    copy: "Used for advanced graphic design, video editing, image enhancement, animation, and professional creative production.",
  },
  {
    name: "Hootsuite",
    logo: "hootsuite",
    copy: "Helps organize content scheduling, monitoring, publishing, and selected reporting workflows.",
  },
  {
    name: "Buffer",
    logo: "buffer",
    copy: "Supports streamlined content planning and scheduling across multiple accounts.",
  },
  {
    name: "Later",
    logo: "later",
    copy: "Used for visual planning, scheduling, link management, and content organization.",
  },
  {
    name: "Metricool",
    logo: "metricool",
    copy: "Provides publishing, competitor tracking, analytics, campaign monitoring, and performance insights.",
  },
  {
    name: "Google Analytics 4",
    logo: "ga4",
    copy: "Tracks website visits, user behaviour, conversions, and traffic generated through social platforms.",
  },
  {
    name: "Meta Ads Manager",
    logo: "metaads",
    copy: "Used to build, manage, test, and optimize Facebook and Instagram advertising campaigns.",
  },
];

/* §10 — Why choose DigiClicks */
export type Reason = { title: string; copy: string };

export const WHY_US: Reason[] = [
  {
    title: "Customized strategies",
    copy: "Every plan is built around your audience, industry, objectives, platforms, and internal capabilities.",
  },
  {
    title: "Dedicated creative team",
    copy: "Designers, writers, editors, and strategists work together to produce content that remains consistent across formats.",
  },
  {
    title: "Experienced specialists",
    copy: "Our team understands platform behaviour, content planning, brand communication, paid campaigns, and performance analysis.",
  },
  {
    title: "Data-guided decisions",
    copy: "Content and campaigns are refined using engagement trends, audience insights, traffic data, and measurable outcomes.",
  },
  {
    title: "Transparent reporting",
    copy: "You receive clear updates on completed work, content performance, campaign progress, and future priorities.",
  },
  {
    title: "Dedicated account manager",
    copy: "A consistent point of contact keeps communication organized and ensures your requirements remain aligned with execution.",
  },
  {
    title: "Consistent brand messaging",
    copy: "We maintain alignment in tone, visuals, positioning, and communication across every managed platform.",
  },
  {
    title: "ROI-focused campaigns",
    copy: "Paid and organic activities are connected to practical objectives such as awareness, website traffic, enquiries, and lead generation.",
  },
];

/* §11 — Results. The brief supplies no per-client case-study figures, so
   this section names the outcomes the work is judged on and sends readers
   to the real case studies rather than inventing numbers. */
export const RESULTS = {
  title: "Real strategies. Measurable progress.",
  copy: "Our work is evaluated through meaningful outcomes such as improved visibility, stronger engagement, qualified enquiries, website activity, and audience growth.",
  metrics: [
    "Follower growth",
    "Engagement rate improvements",
    "Lead generation results",
    "Brand awareness campaigns",
    "Website traffic from social",
    "Client success stories",
  ],
  cta: { label: "View our case studies", href: "/case-studies" },
} as const;

/* §12 — FAQ (rendered and emitted as FAQPage schema) */
export type Faq = { q: string; a: string };

export const FAQS: Faq[] = [
  {
    q: "What is social media management?",
    a: "It is the ongoing process of planning, creating, publishing, monitoring, and analyzing content across a business's social media accounts.",
  },
  {
    q: "Which platforms do you manage?",
    a: "We support leading platforms such as Facebook, Instagram, LinkedIn, YouTube, TikTok, Pinterest, and X, depending on your audience and objectives.",
  },
  {
    q: "How often will you post content?",
    a: "Posting frequency depends on the selected package, platforms, available content, industry, and business goals. The schedule is confirmed before execution begins.",
  },
  {
    q: "Do you create graphics and videos?",
    a: "Yes. Depending on the package, we can create branded graphics, carousels, stories, reels, short videos, captions, and other platform-specific assets.",
  },
  {
    q: "Do you run paid social media ads?",
    a: "Yes. We plan, launch, monitor, and optimize paid campaigns for objectives such as awareness, traffic, lead generation, remarketing, and conversions.",
  },
  {
    q: "Will I receive monthly reports?",
    a: "Yes. Monthly reports cover publishing activity, audience performance, engagement, traffic, campaign insights, and recommended improvements.",
  },
  {
    q: "How long does it take to see results?",
    a: "Some engagement changes may appear quickly, but meaningful brand growth requires consistency. Timelines depend on your current presence, market competition, content quality, budget, and goals.",
  },
  {
    q: "Can you manage multiple social media accounts?",
    a: "Yes. We can manage multiple platforms under one coordinated plan while adapting the content and execution to suit each channel.",
  },
  {
    q: "How much do social media management services cost?",
    a: "The cost of <strong>Social Media Management Services</strong> depends on the number of platforms, posting frequency, creative requirements, video production, engagement scope, and paid advertising needs.",
  },
  {
    q: "Why should I choose DigiClicks?",
    a: "DigiClicks combines planning, creative production, account management, analytics, and continuous improvement within one organized service.",
  },
];

/* §13 — Closing CTA */
export const CLOSING = {
  title: "Build a social presence that supports real business growth",
  copy: "Our <strong>Social Media Marketing</strong> solutions help businesses stay consistent, communicate professionally, and turn digital attention into meaningful customer relationships.",
} as const;

/* §14 — Intake form options */
export const FORM_SERVICES = [
  "Social media management",
  "Content creation",
  "Paid social advertising",
  "Community management",
  "Online reputation management",
  "Video & reels production",
  "Social media audit",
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
