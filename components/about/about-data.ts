/* ————————————————————————————————————————————————————————————————
   ABOUT — content for a light-forward, rhythmic studio story. Real
   photography, brand tokens (cobalt / sky), short dark beats
   for punctuation instead of a wall-to-wall black page.
   ———————————————————————————————————————————————————————————————— */

import { bigNumbers } from "@/lib/data";

export const IMG = {
  aboutTeam: "/images/generated/about-studio-team.webp",
  aboutWorkshop: "/images/generated/about-workshop.webp",
  aboutResearch: "/images/generated/approach-research-v2.webp",
  aboutCollab: "/images/generated/about-collaboration.webp",
  aboutRemote: "/images/generated/about-remote.webp",
  activeCoach: "/activecoach.webp",
  phantom: "/phantom.webp",
  smartxUpload: "/smartx.webp",
  dashboard: "/images/hero-webgl/dashboard-1280.webp",
  webdev: "/images/hero-webgl/webdev-1280.webp",
  workDesign: "/images/hero-webgl/work-design-1280.webp",
  harrier: "/images/hero-webgl/case-harrier-1280.webp",
  smartx: "/images/webgl/case-smartx.webp",
  workCode: "/images/work-code.webp",
  workSketch: "/images/work-sketch.webp",
  workspace: "/images/workspace.webp",
  officeTeam: "/images/office-team.webp",
  officeCollab: "/images/office-collab.webp",
  officeWorkshop: "/images/office-workshop.webp",
  officeRemote: "/images/office-remote.webp",
} as const;

export const ACCENT = {
  cobalt: "#2A5FD9",
  sky: "#6FB8F2",
} as const;

export { bigNumbers as LEDGER };

/* — Origin story (light) — */
export const ORIGIN = {
  eyebrow: "Who we are",
  heading: "We ask before we answer",
  paragraphs: [
    "DigiClicks was built around a simple idea: good digital work starts with asking better questions. Before recommending a direction, we want to understand how the business works, what customers expect, and where the real opportunity lies.",
    "That mindset shapes the way we work. We stay curious, challenge easy assumptions, and bring different perspectives to the table. It allows us to create work that feels considered rather than formulaic, and relevant to the business rather than simply following what everyone else is doing.",
  ],
  quote: "We don’t want to be the team that simply takes the brief. We want to understand what should be done, and why.",
  image: IMG.aboutWorkshop,
  alt: "Roadmap and funnel sketches on the studio wall",
};

/* — Studio & bench diptych (image-dark, section frame stays light) — */
export type StudioPanel = {
  key: string;
  heading: string;
  kicker: string;
  image: string;
  alt: string;
  roles: string;
  note: string;
};

export const STUDIO_PANELS: StudioPanel[] = [
  {
    key: "studio",
    heading: "Caledon, Ontario",
    kicker: "The studio",
    image: IMG.aboutTeam,
    alt: "Team gathered around laptops in the Caledon studio",
    roles: "Strategy · client calls · growth reviews",
    note: "This is where ideas get challenged, priorities get aligned, and projects take shape before they move into execution. ",
  },
  {
    key: "bench",
    heading: "Everywhere else",
    kicker: "The remote bench",
    image: IMG.aboutRemote,
    alt: "Remote teammate reviewing a build over a laptop",
    roles: "Design · build · tracking · creative",
    note: "Our distributed specialists collaborate across locations, bringing the right expertise to each project while staying connected to one shared workflow. ",
  },
];

/* — Process chapters (light cards) — */
export type ProcessChapter = {
  num: string;
  title: string;
  line: string;
  accent: string;
  deliverable: string;
  meta: string;
  image: string;
};

export const PROCESS: ProcessChapter[] = [
  {
    num: "01",
    title: "Discovery",
    line: "We learn about your business, goals, audience, challenges, and opportunities.",
    accent: ACCENT.cobalt,
    deliverable: "Business & goals discovery",
    meta: "Kickoff",
    image: IMG.aboutWorkshop,
  },
  {
    num: "02",
    title: "Research",
    line: "We analyze your industry, competitors, and market position to uncover strategic advantages.",
    accent: ACCENT.sky,
    deliverable: "Industry & competitor analysis",
    meta: "Analysis",
    image: IMG.aboutResearch,
  },
  {
    num: "03",
    title: "Strategy",
    line: "A customized roadmap is developed to align every creative and digital decision with your objectives.",
    accent: ACCENT.cobalt,
    deliverable: "Customized growth roadmap",
    meta: "Planning",
    image: IMG.aboutTeam,
  },
  {
    num: "04",
    title: "Execution",
    line: "Our team designs, develops, creates, and launches with precision and transparency.",
    accent: ACCENT.sky,
    deliverable: "Design, build & launch",
    meta: "Build",
    image: IMG.webdev,
  },
  {
    num: "05",
    title: "Optimization",
    line: "We continuously refine and improve performance through data-driven adjustments.",
    accent: ACCENT.cobalt,
    deliverable: "Data-driven refinement",
    meta: "Refine",
    image: IMG.workDesign,
  },
  {
    num: "06",
    title: "Growth",
    line: "With strong foundations in place, we help businesses scale confidently into new opportunities.",
    accent: ACCENT.sky,
    deliverable: "Confident, ongoing scaling",
    meta: "Scale",
    image: "/images/generated/approach-growth-v2.webp",
  },
];

/* — Proof photography (light section) — */
export type ProofShot = {
  image: string;
  label: string;
  meta: string;
  accent: string;
  span: string;
  ratio: string;
};

/* — What sets us apart — */
export type ApartPoint = { title: string; note: string };

export const WHAT_SETS_APART: ApartPoint[] = [
  {
    title: "10+ years of industry experience",
    note: "Over a decade of experience across branding, website development, digital marketing, and creative design, delivering solutions backed by proven expertise.",
  },
  {
    title: "Market research & competitive analysis",
    note: "Every project begins with understanding your industry, competitors, and target audience, allowing us to build strategies based on insights rather than assumptions.",
  },
  {
    title: "Complete transparency",
    note: "From project timelines and milestones to reporting and communication, we keep you informed at every stage with complete clarity and accountability.",
  },
  {
    title: "Faster turnaround time",
    note: "Efficient workflows and streamlined project management enable us to deliver high-quality work without unnecessary delays.",
  },
  {
    title: "Tailored solutions, never templates",
    note: "Every business is different — we create customized strategies and designs that align with your goals instead of one-size-fits-all solutions.",
  },
  {
    title: "End-to-end digital expertise",
    note: "From branding and websites to SEO, performance marketing, social media, and creative design — every aspect of your digital presence, under one experienced team.",
  },
];

/* — Industries we serve — */
export const INDUSTRIES: string[] = [
  "Construction",
  "Real Estate",
  "Healthcare",
  "Legal Firms",
  "Restaurants & Cafés",
  "Automotive",
  "Manufacturing",
  "Retail & E-commerce",
  "Professional Services",
  "Home Services",
  "Education",
];

export const PROOF: ProofShot[] = [
  { image: IMG.aboutTeam, label: "The bench", meta: "Caledon, Ontario", accent: ACCENT.cobalt, span: "md:col-span-7", ratio: "16 / 10" },
  { image: IMG.aboutWorkshop, label: "Funnel sketches", meta: "Roadmap wall", accent: ACCENT.sky, span: "md:col-span-5", ratio: "16 / 10" },
  { image: IMG.activeCoach, label: "Active Coachlines", meta: "8 → 140+ enquiries", accent: ACCENT.cobalt, span: "md:col-span-4", ratio: "4 / 5" },
  { image: IMG.phantom, label: "Phantom Logistics", meta: "Search to quote", accent: ACCENT.sky, span: "md:col-span-4", ratio: "4 / 5" },
  { image: IMG.aboutCollab, label: "Two-up review", meta: "Weekly loop", accent: ACCENT.cobalt, span: "md:col-span-4", ratio: "4 / 5" },
  { image: IMG.smartxUpload, label: "SmartX Logistics", meta: "Brand-led enquiry path", accent: ACCENT.cobalt, span: "md:col-span-12", ratio: "21 / 9" },
];

/* — Systems / capability artifacts (light section) — */
export type SystemArtifact = {
  image: string;
  title: string;
  spec: string;
  note: string;
  accent: string;
};

export const SYSTEMS: SystemArtifact[] = [
  { image: IMG.workCode, title: "Engineering", spec: "Next.js 14 · TypeScript", note: "Component-driven builds, shipped from a real branch, not a page builder.", accent: ACCENT.sky },
  { image: IMG.workSketch, title: "Wireframes", spec: "Figma · low → high fidelity", note: "Every screen argued on paper before a line of code is written.", accent: ACCENT.cobalt },
  { image: IMG.dashboard, title: "Measurement", spec: "0.8s load · Lighthouse 98", note: "Speed and events wired at launch — every number has a source.", accent: ACCENT.cobalt },
  { image: IMG.workDesign, title: "Design system", spec: "Brand kit · one source of truth", note: "One kit across ad, deck, and page so the brand never looks improvised.", accent: ACCENT.sky },
];
