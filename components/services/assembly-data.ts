export type Capability = {
  id: string;
  verb: string;
  name: string;
  headline: string;
  copy: string;
  href: string;
  deliverables: readonly string[];
  outcome: string;
  mark: string;
};

export const CAPABILITIES: readonly Capability[] = [
  {
    id: "website-development",
    verb: "Build",
    name: "Website development",
    headline: "A better first impression. A clearer next step.",
    copy: "Your website is where interest becomes intent. We design and build a place that feels like your business, answers the right questions, and makes taking the next step easy.",
    href: "/services/website-development",
    deliverables: ["Website strategy & UX", "Custom design & development", "Landing pages & ecommerce", "Speed, accessibility & tracking"],
    outcome: "A website built around your customers.",
    mark: "WEB",
  },
  {
    id: "seo-services",
    verb: "Find",
    name: "SEO & search visibility",
    headline: "Be there when the right people are looking.",
    copy: "Search starts with a question. We connect your expertise to the questions your customers actually ask, with a technically sound website and content that deserves to be found.",
    href: "/services/seo-services",
    deliverables: ["Technical & on-page SEO", "Local search & Google Business", "Content & keyword strategy", "AEO & AI search visibility"],
    outcome: "Visibility that supports relevant enquiries.",
    mark: "SEO",
  },
  {
    id: "performance-marketing",
    verb: "Convert",
    name: "Performance marketing",
    headline: "Put your budget behind a business outcome.",
    copy: "The ad is only the beginning. We connect the audience, creative, landing page, and measurement so your campaigns can be judged by the opportunities they create.",
    href: "/services/performance-marketing",
    deliverables: ["Google & Meta advertising", "LinkedIn & paid social", "Campaign creative & testing", "Conversion tracking & optimisation"],
    outcome: "Clearer decisions about your ad spend.",
    mark: "ADS",
  },
  {
    id: "social-media-management",
    verb: "Connect",
    name: "Social media management",
    headline: "Give people a reason to keep coming back.",
    copy: "A brand is built through the things it says and does, consistently. We bring strategy, content, publishing, and community together so your social presence sounds and feels like you.",
    href: "/services/social-media-management",
    deliverables: ["Platform & content strategy", "Photography, video & creative", "Publishing & community management", "Reporting & content refinement"],
    outcome: "A consistent presence with something to say.",
    mark: "SOC",
  },
  {
    id: "creative-design-services",
    verb: "Create",
    name: "Creative design",
    headline: "Recognisable before they read your name.",
    copy: "From a first impression to a familiar favourite, good design makes a business easier to recognise. We create a visual language that carries across your website, campaigns, and everyday materials.",
    href: "/services/creative-design-services",
    deliverables: ["Brand identity & visual systems", "Campaign & social creative", "Print, booklets & presentations", "Art direction & motion design"],
    outcome: "One clear identity across every touchpoint.",
    mark: "ART",
  },
  {
    id: "ai-solutions",
    verb: "Automate",
    name: "AI-powered solutions",
    headline: "Make room for the work that needs you.",
    copy: "Useful AI starts with a real task. We help you find the repetitive work, connect the right tools, and build practical workflows that keep your team in control.",
    href: "/services/ai-solutions",
    deliverables: ["AI strategy & workflow discovery", "Business knowledge assistants", "Custom integrations & automation", "AI-assisted content workflows"],
    outcome: "Less repetitive work. More useful time.",
    mark: "AI",
  },
];

export const CONNECTIONS = [
  { label: "A stronger digital foundation", services: [0, 4, 1], copy: "Create a recognisable brand, give it a well-built home, and make that home easier to find." },
  { label: "More qualified enquiries", services: [1, 2, 0], copy: "Connect search and paid campaigns to a website that explains the offer and captures interest." },
  { label: "A more consistent presence", services: [4, 3, 5], copy: "Bring design and social content together, with practical workflows that keep the work moving." },
] as const;

export type AssemblyState = { focus: number; spread: number; turn: number };
