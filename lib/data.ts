import { img } from "./images";
import { homeImg, type HomeImage } from "./home-images";

export const heroStats = [
  "8 → 140+ qualified enquiries a month for Active Coachlines",
  "5.2× blended ROAS across managed ad accounts",
  "38 conversion-first websites shipped",
  "93% of clients stay past year one",
  "Bolton studio · remote bench · one pipeline",
];

export type Service = {
  id: string;
  title: string;
  outcome: string;
  headline: string;
  copy: string;
  proof: string;
  deliverables: string[];
  image: HomeImage;
  alt: string;
  visual: "seo" | "web" | "ads" | "smm" | "graphic" | "ai";
};

export const services: Service[] = [
  {
    id: "seo",
    title: "SEO",
    outcome: "Get found first.",
    headline: "Search that keeps paying rent.",
    copy: "Our team builds search visibility where your customers are already looking. We combine research, technical optimization, content, and authority-building to turn organic search into a long-term growth channel.",
    proof: "63 page-one keywords — freight search outcome",
    deliverables: [
      "Keyword & search intent strategy",
      "Technical and on-page optimization",
      "Content & authority building",
    ],
    image: homeImg.seo,
    alt: "Analytics dashboard glowing on a laptop screen",
    visual: "seo",
  },
  {
    id: "web",
    title: "Website Development",
    outcome: "BUILD YOUR DIGITAL FOUNDATION",
    headline: "Build the site around the next useful action.",
    copy: "Turn your website into a digital asset built for credibility, performance, and conversion. We combine thoughtful design, intuitive user journeys, and reliable development to create experiences that work for your business.",
    proof: "0.8s median load — Digi Clicks build standard",
    deliverables: [
      "Custom UI/UX designed around your brand",
      "Responsive, fast & SEO-ready development",
      " Conversion-focused journeys built to generate action",
    ],
    image: homeImg.web,
    alt: "Code editor open on a laptop in a studio",
    visual: "web",
  },
  
  {
    id: "social-media-management",
    title: "Social Media Management",
    outcome: "STAY RELEVANT",
    headline: "Give useful content a commercial job.",
    copy: "Build a social presence people recognize, trust, and want to engage with. We bring strategy, content, creative execution, and community management together to keep your brand consistently relevant.",
    proof: "Measured against enquiries, not applause",
    deliverables: [
      "Platform-specific content & campaign strategy",
      "Creative production, publishing & community management",
      "Performance insights that sharpen what comes next",
    ],
    image: homeImg.social,
    alt: "A designer laying out campaign content on a desk",
    visual: "smm",
  },
  {
    id: "ads",
    title: "Performance Marketing",
    outcome: "TURN ATTENTION INTO ACTION",
    headline: "Cut the spend that only looks busy.",
    copy: "Put your marketing budget where it can create measurable impact. We build targeted, data-led campaigns designed to reach high-intent audiences and turn clicks into meaningful business opportunities.",
    proof: "−41% cost per lead, Harrier Transport",
    deliverables: [
      "Google & Meta campaigns built around clear objectives",
      "Audience targeting, retargeting & conversion tracking",
      "Continuous testing and optimization for better returns",
    ],
    image: homeImg.ads,
    alt: "Ads manager dashboard showing cost per lead trending down",
    visual: "ads",
  },
  {
    id: "graphic-design",
    title: "Creative Design Solutions",
    outcome: " MAKE YOUR BRAND IMPOSSIBLE TO IGNORE.",
    headline: "Make the business easier to recognize.",
    copy: "Strong design does more than look good. We create visual communication that makes your brand recognizable, keeps every touchpoint consistent, and helps your message land with greater impact.",
    proof: "One visual system across every channel",
    deliverables: [
      "Marketing collateral & campaign creatives",
      "Social, digital & print-ready design assets",
      "Consistent visual systems across every touchpoint",
    ],
    image: homeImg.design,
    alt: "Website designs displayed across desktop, tablet, and mobile screens",
    visual: "graphic",
  },
  {
    id: "AI-solutions",
    title: "AI-Powered Solutions",
    outcome: " WORK SMARTER WITH AI.",
    headline: "Harness the power of artificial intelligence.",
    copy: "Bring AI into the parts of your business where it can make a practical difference. We build intelligent workflows and solutions around your data, processes, and business needs to reduce repetitive work and improve efficiency.",
    proof: "Practical automation built around your workflow",
    deliverables: [
      "AI assistants trained around your business knowledge",
      "Custom workflows for repetitive tasks and processes",
      "AI integrations built around real business use cases",
    ],
    image: homeImg.ai,
    alt: "AI-powered analytics dashboard",
    visual: "ai",
  },
];

export type CaseMetric = { value: string; label: string };

export type CaseStudy = {
  client: string;
  sector: string;
  story: string;
  services: string[];
  metrics: [CaseMetric, ...CaseMetric[]];
  image: (typeof img)[keyof typeof img];
  webglImage: {
    src: string;
    mobileSrc: string;
    focal: [number, number];
  };
  alt: string;
};

export const caseStudies: CaseStudy[] = [
  {
    client: "Harrier Transport",
    sector: "Freight & logistics · Canada",
    story:
      "Referrals kept the trucks half-full. Paid search plus rebuilt landing pages turned demand into a dial they control.",
    services: ["Paid Ads", "Landing Pages", "Automation"],
    metrics: [
      { value: "−41%", label: "cost per lead" },
      { value: "Paid", label: "search demand" },
      { value: "Weekly", label: "optimization" },
    ],
    image: img.caseHarrier,
    webglImage: {
      src: "/images/hero-webgl/case-harrier-1280.webp",
      mobileSrc: "/images/hero-webgl/case-harrier-720.webp",
      focal: [0.64, 0.5],
    },
    alt: "Semi truck on an open highway at dusk",
  },
  {
    client: "Active Coachlines",
    sector: "Charter bus company · Canada",
    story:
      "A clearer charter-booking journey brings fleet options, trip details, and quote requests into one focused path.",
    services: ["Website", "Local Search", "Lead Generation"],
    metrics: [
      { value: "8 → 140+", label: "enquiries / month" },
      { value: "Charter", label: "service focus" },
      { value: "Quote", label: "primary action" },
    ],
    image: img.workspace,
    webglImage: {
      src: "/images/hero-webgl/webdev-1280.webp",
      mobileSrc: "/images/hero-webgl/webdev-720.webp",
      focal: [0.53, 0.5],
    },
    alt: "Active Coachlines charter service campaign visual",
  },
  {
    client: "Phantom Logistics",
    sector: "Freight & logistics · Canada",
    story:
      "Freight services are organized around buyer intent so shippers can understand the offer and request capacity faster.",
    services: ["SEO", "Web Development", "Content"],
    metrics: [
      { value: "Freight", label: "market" },
      { value: "SEO", label: "acquisition channel" },
      { value: "Quote", label: "conversion path" },
    ],
    image: img.caseSmartx,
    webglImage: {
      src: "/images/hero-webgl/case-smartx-1280.webp",
      mobileSrc: "/images/hero-webgl/case-smartx-720.webp",
      focal: [0.54, 0.5],
    },
    alt: "Warehouse and freight operations for Phantom Logistics",
  },
  {
    client: "Indian Bistro Barrie",
    sector: "Restaurant · Barrie, Ontario",
    story:
      "A local restaurant presence built to move diners from discovery to menu, directions, and ordering without friction.",
    services: ["Local SEO", "Website", "Social Content"],
    metrics: [
      { value: "Barrie", label: "local market" },
      { value: "Menu", label: "buyer priority" },
      { value: "Order", label: "primary action" },
    ],
    image: img.workDesign,
    webglImage: {
      src: "/images/hero-webgl/work-design-1280.webp",
      mobileSrc: "/images/hero-webgl/work-design-720.webp",
      focal: [0.5, 0.48],
    },
    alt: "Indian Bistro Barrie restaurant campaign visual",
  },
  {
    client: "Bridge for Freight",
    sector: "Freight services · Canada",
    story:
      "A practical digital system that connects freight capabilities, route enquiries, and shipper trust in one consistent experience.",
    services: ["Website", "SEO", "Brand System"],
    metrics: [
      { value: "Freight", label: "market" },
      { value: "Routes", label: "content focus" },
      { value: "Enquire", label: "primary action" },
    ],
    image: img.workspace,
    webglImage: {
      src: "/images/hero-webgl/webdev-1280.webp",
      mobileSrc: "/images/hero-webgl/webdev-720.webp",
      focal: [0.5, 0.5],
    },
    alt: "Freight route planning for Bridge for Freight",
  },
  {
    client: "Sunrise Blinds",
    sector: "Window coverings · Canada",
    story:
      "A local-service journey that makes products easier to compare and guides homeowners toward a consultation or quote.",
    services: ["Website", "Local SEO", "Paid Ads"],
    metrics: [
      { value: "Blinds", label: "product focus" },
      { value: "Local", label: "service area" },
      { value: "Quote", label: "primary action" },
    ],
    image: img.officeCollab,
    webglImage: {
      src: "/images/hero-webgl/office-team-1280.webp",
      mobileSrc: "/images/hero-webgl/office-team-720.webp",
      focal: [0.5, 0.5],
    },
    alt: "Window-covering consultation for Sunrise Blinds",
  },
];

// Flagship growth curve: Active Coachlines monthly enquiries
export const flagshipCurve = [8, 11, 17, 26, 38, 55, 78, 96, 118, 132, 140];

export type ProcessStep = {
  number: string;
  title: string;
  hook: string;
  copy: string;
  deliverable: string;
};

export const processSteps: ProcessStep[] = [
  {
    number: "01",
    title: "Audit",
    hook: "We find the leaks.",
    copy: "Week one: accounts, analytics, and funnel — torn down and mapped. You get a plainspoken list of what's quietly costing you money, whether or not you hire us to fix it.",
    deliverable: "Growth audit + leak map",
  },
  {
    number: "02",
    title: "Roadmap",
    hook: "Bets, ranked.",
    copy: "A 90-day plan ordered by expected revenue impact — not by what's fashionable to build. Every line has a number attached and a date it gets judged on.",
    deliverable: "90-day roadmap with targets",
  },
  {
    number: "03",
    title: "Launch",
    hook: "Ship in sprints.",
    copy: "Campaigns, pages, and tracking go live in weekly sprints. Every change is measured against the baseline we set in week one, so 'it feels better' never counts as a result.",
    deliverable: "Live campaigns + tracking",
  },
  {
    number: "04",
    title: "Scale",
    hook: "Double what works.",
    copy: "Budget flows to winners; losers are retired without ceremony. You get a Friday report in plain English: what moved, why, and what we're doing about it next week.",
    deliverable: "Weekly optimization loop",
  },
];

export type Testimonial = {
  id: string;
  quote: string;
  name: string;
  role: string;
  result: string;
};

export const testimonials: Testimonial[] = [
  {
    id: "harrier-transport",
    quote:
      "Digi Clicks took us from praying for referrals to turning ad spend up and down like a tap.",
    name: "Owner",
    role: "Harrier Transport",
    result: "Paid-search demand system",
  },
  {
    id: "active-coachlines",
    quote:
      "Charter options, trip details, and quote requests now follow one clear booking path.",
    name: "Project record",
    role: "Active Coachlines",
    result: "8 → 140+ qualified enquiries/month",
  },
  {
    id: "phantom-logistics",
    quote:
      "Freight capabilities were rebuilt around the searches and questions shippers actually use.",
    name: "Project record",
    role: "Phantom Logistics",
    result: "SEO and freight enquiry system",
  },
  {
    id: "indian-bistro-barrie",
    quote: "Menu, location, and ordering are now easier to reach from local search and social traffic.",
    name: "Project record",
    role: "Indian Bistro Barrie",
    result: "Local restaurant discovery path",
  },
  {
    id: "bridge-for-freight",
    quote: "The digital presence now connects services, routes, and shipper enquiries in one consistent system.",
    name: "Project record",
    role: "Bridge for Freight",
    result: "Freight website and brand system",
  },
  {
    id: "sunrise-blinds",
    quote: "Product discovery now leads homeowners toward a consultation without unnecessary steps.",
    name: "Project record",
    role: "Sunrise Blinds",
    result: "Local quote-generation journey",
  },
];

export type BigNumber = {
  value: number;
  decimals?: number;
  suffix: string;
  label: string;
  note: string;
};

/** The ledger — one line per number the studio is judged on. */
export const bigNumbers: BigNumber[] = [
  {
    value: 5.2,
    decimals: 1,
    suffix: "×",
    label: "blended ROAS",
    note: "across every ad account we manage. Spend in, revenue out, documented in clear reporting.",
  },
  {
    value: 140,
    suffix: "+",
    label: "enquiries a month",
    note: "for Active Coachlines, growing charter enquiries from eight through a clearer acquisition and booking path.",
  },
  {
    value: 93,
    suffix: "%",
    label: "stay past year one",
    note: "because the weekly loop keeps finding upside worth paying for.",
  },
  {
    value: 0.8,
    decimals: 1,
    suffix: "s",
    label: "median load time",
    note: "on every build we ship. Speed is a ranking factor and a closing factor.",
  },
];

export const clientLogos: Array<{
  name: string;
  src: string;
  /** Logos with white/light artwork need a dark tile to stay legible. */
  dark?: boolean;
}> = [
  { name: "Harrier Transport", src: "/logos/harrier-transport.webp" },
  { name: "Bridge for Freight", src: "/logos/bridge-for-freight.webp", dark: true },
  { name: "Phantom Logistics", src: "/logos/phantom-logistics.webp" },
  { name: "Active Coach", src: "/logos/active-coach.webp" },
  { name: "Next Level Transport", src: "/logos/next-level-transport.webp" },
  { name: "Dee Gee Graphics", src: "/logos/dee-gee-graphics.webp", dark: true },
];

/* ————————————————————————————————————————————————————————————————
   The home page's operator deck. Sectors are lifted from each case
   study's `sector`; Next Level Transport has no study, so it has no
   link. Dee Gee Graphics is the parent company behind DigiClicks — its
   own study says it is not a client engagement — so it is captioned as
   such and never counted as a retainer.

   `mark` is a trimmed copy of the logo in /logos/wall. Its size (in
   em) is set by eye for equal visual weight: the logos differ too much
   in shape and ink density for one height to suit them all. `dark`
   logos have light artwork and sit on a navy card.
   ———————————————————————————————————————————————————————————————— */
export type Operator = {
  name: string;
  sector: string;
  status: "retainer" | "parent";
  /** Case study, where one exists. */
  href?: string;
  mark: { src: string; w: number; h: number };
  dark?: boolean;
};

export const operators: readonly Operator[] = [
  {
    name: "Harrier Transport",
    sector: "Transportation & logistics",
    status: "retainer",
    href: "/case-studies/harrier-transport",
    mark: { src: "/logos/wall/harrier-transport.webp", w: 4.56, h: 3.12 },
  },
  {
    name: "Bridge for Freight",
    sector: "Freight & supply chain",
    status: "retainer",
    href: "/case-studies/bridge-for-freight",
    mark: { src: "/logos/wall/bridge-for-freight.webp", w: 7.2, h: 1.9 },
    dark: true,
  },
  {
    name: "Phantom Logistics",
    sector: "Trucking & freight",
    status: "retainer",
    href: "/case-studies/phantom-logistics",
    mark: { src: "/logos/wall/phantom-logistics.webp", w: 4.62, h: 3.15 },
  },
  {
    name: "Active Coach",
    sector: "Charter transportation",
    status: "retainer",
    href: "/case-studies/active-coach",
    mark: { src: "/logos/wall/active-coach.webp", w: 5, h: 2.12 },
  },
  {
    name: "Next Level Transport",
    sector: "Transportation",
    status: "retainer",
    mark: { src: "/logos/wall/next-level-transport.webp", w: 3.38, h: 3.34 },
  },
  {
    name: "Dee Gee Graphics",
    sector: "Our parent company",
    status: "parent",
    href: "/case-studies/dee-gee-graphics",
    mark: { src: "/logos/wall/dee-gee-graphics.webp", w: 8.8, h: 1.12 },
    dark: true,
  },
];

export const aboutShots = [
  {
    image: img.officeTeam,
    alt: "Team gathered around laptops in a bright studio",
    caption: "Growth reviews, every Friday",
    speed: 1.06,
  },
  {
    image: img.officeCollab,
    alt: "Two strategists working through a client plan",
    caption: "The Bolton studio",
    speed: 0.94,
  },
  {
    image: img.officeWorkshop,
    alt: "Campaign planning wall covered in notes",
    caption: "Roadmaps, argued out loud",
    speed: 1.08,
  },
  {
    image: img.officeRemote,
    alt: "Team reviewing a build over a laptop",
    caption: "The remote bench",
    speed: 0.92,
  },
];

/** Work grid for the HeroParallax hero — 3 rows of 5. */
export const portfolioItems = [
  { title: "Harrier Transport · Paid Ads", link: "#results", thumbnail: "/images/case-harrier.webp" },
  { title: "Growth Dashboard · Reporting", link: "#results", thumbnail: "/images/dashboard.webp" },
  { title: "Active Coachlines · Charter Leads", link: "#results", thumbnail: "/images/workspace.webp" },
  { title: "Build Pipeline · Web Dev", link: "#services", thumbnail: "/images/webdev.webp" },
  { title: "Phantom Logistics · SEO", link: "#results", thumbnail: "/images/case-smartx.webp" },
  { title: "Indian Bistro Barrie · Local", link: "#results", thumbnail: "/images/work-design.webp" },
  { title: "Conversion Lab · Experiments", link: "#services", thumbnail: "/images/work-code.webp" },
  { title: "Campaign Studio · Ad Creative", link: "#services", thumbnail: "/images/work-design.webp" },
  { title: "Brand Sprint · Identity", link: "#services", thumbnail: "/images/work-sketch.webp" },
  { title: "Bridge for Freight · Web", link: "#results", thumbnail: "/images/workspace.webp" },
  { title: "Bolton Studio", link: "/about", thumbnail: "/images/office-team.webp" },
  { title: "Roadmap Sessions · Strategy", link: "#process", thumbnail: "/images/office-workshop.webp" },
  { title: "Liquid Light · Design System", link: "#services", thumbnail: "/images/hero-texture.webp" },
  { title: "Remote Bench", link: "/about", thumbnail: "/images/office-remote.webp" },
  { title: "Sunrise Blinds · Local SEO", link: "#results", thumbnail: "/images/office-collab.webp" },
];

export const navLinks = [
  { label: "Services", href: "/services" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];
