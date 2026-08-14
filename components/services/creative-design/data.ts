/* ————————————————————————————————————————————————————————————————
   CREATIVE DESIGN SERVICES — service page content.
   Copy is the client-approved brief; structure follows the supplied
   layout guide (hero → trust → why design matters → services → process
   → mid CTA → tools → industries → why us → portfolio → packages
   → FAQ → close → intake).

   Target keywords are already woven into the approved copy — Creative
   Design Services, Creative Design Solutions, Graphic Design Services,
   Creative Design Agency, Logo Design Services, UI/UX Design Services,
   Website Graphic Design, Business Branding Services, Packaging Design
   Services, Visual Identity Design, Brochure Design Services — so
   nothing here should be reworded without re-checking the keyword plan.

   The brief writes the company as "DigiClicks"; the live site brand is
   DigiClicks, so the rendered copy uses DigiClicks throughout.
   ———————————————————————————————————————————————————————————————— */

/* Amber is the accent the services showcase already gives creative, and
   it separates this page from the blue of Website Development, the sky
   of SEO, the violet of Social Media, and the lime of Performance
   Marketing. Lime takes the secondary-mark role it holds elsewhere. */
export const ACCENT = "#F2996F";
export const SECOND = "#CEDB58";

/* §1 — Hero */
export const HERO = {
  eyebrow: "Creative design",
  headline: "Creative Design Services Built to Make Your Brand Visible",
  sub: "Good design does more than make your business look professional. DigiClicks creates purposeful visual communication that captures attention, expresses your brand clearly, and stays consistent wherever your customers see you.",
  primary: { label: "Get a free quote", href: "/contact" },
  secondary: { label: "View our portfolio", href: "/case-studies" },
} as const;

/* The brief's own discipline rail, used in place of the star rating and
   project counts the layout guide asks for — the client supplied no
   figures, and an invented statistic on a live page is a claim, not a
   placeholder. */
export const TRUST_BADGES = [
  "Branding",
  "Digital",
  "Print",
  "Marketing",
  "Web",
  "Packaging",
] as const;

/* The illustrative asset board shown in the hero. Deliberately generic —
   it is a diagram of how one identity carries across formats, not a
   screenshot of a real client's brand kit. */
export type SwatchName = "ink" | "amber" | "lime" | "sand" | "slate";

export const HERO_BOARD: {
  label: string;
  mark: string;
  swatches: Array<{ name: SwatchName; hex: string }>;
  typeSpecimen: { label: string; sample: string };
  assets: Array<{ name: string; shape: "square" | "wide" | "tall" }>;
  note: string;
} = {
  label: "Brand kit",
  mark: "DG",
  swatches: [
    { name: "ink", hex: "#0E0F12" },
    { name: "amber", hex: "#F2996F" },
    { name: "lime", hex: "#CEDB58" },
    { name: "sand", hex: "#E8DCCB" },
    { name: "slate", hex: "#5B6472" },
  ],
  typeSpecimen: { label: "Display / Semibold", sample: "Aa" },
  assets: [
    { name: "Social", shape: "square" },
    { name: "Banner", shape: "wide" },
    { name: "Brochure", shape: "tall" },
    { name: "Packaging", shape: "square" },
  ],
  note: "Illustrative system — not a client brand kit",
};

/* §2 — Trusted by businesses.
   The brief gives no sector rail for this band, so it borrows six
   entries from the client's own industries list rather than inventing
   markets — the same shape the other service pages use. */
export const TRUSTED = {
  label: "Trusted by businesses",
  title: "Creative Work for Brands That Care How They Show Up",
  copy: "From growing businesses to established organizations, we help brands communicate with greater clarity and consistency across the touchpoints their customers see every day.",
  sectors: [
    "Healthcare",
    "Real Estate",
    "E-commerce",
    "Hospitality",
    "Retail",
    "Technology",
  ],
} as const;

/* §3 — Why creative design matters */
export type IconName =
  | "identity"
  | "engagement"
  | "impression"
  | "performance"
  | "recognition"
  | "growth";

export type ValueCard = { icon: IconName; title: string; copy: string };

export const WHY_INTRO =
  "Customers form opinions quickly. Strong design helps ensure that every visual interaction reinforces who you are, what you offer, and why your business deserves their attention.";

export const WHY_DESIGN: ValueCard[] = [
  {
    icon: "identity",
    title: "Build a strong brand identity",
    copy: "Create a distinctive visual language that gives your business a recognizable and consistent presence.",
  },
  {
    icon: "engagement",
    title: "Increase customer engagement",
    copy: "Thoughtful visuals make information easier to consume and give audiences a reason to stop, look, and interact.",
  },
  {
    icon: "impression",
    title: "Create a lasting first impression",
    copy: "Professional design establishes credibility before a customer ever speaks with your team.",
  },
  {
    icon: "performance",
    title: "Improve marketing performance",
    copy: "Clear visual hierarchy and stronger creative help marketing messages communicate faster and more effectively.",
  },
  {
    icon: "recognition",
    title: "Strengthen brand recognition",
    copy: "Consistent use of typography, imagery, layouts, and brand elements makes your business easier to recognize over time.",
  },
  {
    icon: "growth",
    title: "Support business growth",
    copy: "A well-designed brand gives your marketing, sales, and communication efforts a stronger foundation as the business expands.",
  },
];

/* §4 — Our creative design services */
export type ServiceCard = { num: string; title: string; copy: string };

export const SERVICE_CARDS: ServiceCard[] = [
  {
    num: "01",
    title: "Brand identity design",
    copy: "Build the visual foundation of your brand through <strong>Visual Identity Design</strong>, including typography, colour systems, visual direction, and supporting brand elements.",
  },
  {
    num: "02",
    title: "Graphic design",
    copy: "Our <strong>Graphic Design Services</strong> cover campaign creatives, advertisements, corporate materials, promotional assets, presentations, and everyday brand communication.",
  },
  {
    num: "03",
    title: "Logo & brand marks",
    copy: "Our <strong>Logo Design Services</strong> create distinctive brand marks designed to remain recognizable and functional across different applications and sizes.",
  },
  {
    num: "04",
    title: "Website & digital graphics",
    copy: "Through <strong>Website Graphic Design</strong>, we create banners, illustrations, icons, graphics, visual sections, and supporting assets that strengthen your online experience.",
  },
  {
    num: "05",
    title: "UI/UX design",
    copy: "Our <strong>UI/UX Design Services</strong> combine interface design with usability thinking to create clear, intuitive digital experiences for websites, applications, and platforms.",
  },
  {
    num: "06",
    title: "Marketing & advertising creatives",
    copy: "Campaign graphics, digital advertisements, social creatives, promotional visuals, and other assets designed around specific marketing objectives.",
  },
  {
    num: "07",
    title: "Social media design",
    copy: "Build a consistent visual presence across social platforms with branded posts, carousels, campaign graphics, covers, templates, and promotional assets.",
  },
  {
    num: "08",
    title: "Brochures & corporate collateral",
    copy: "Our <strong>Brochure Design Services</strong> turn business information into polished brochures, company profiles, sales collateral, catalogues, and presentation materials.",
  },
  {
    num: "09",
    title: "Packaging design",
    copy: "Our <strong>Packaging Design Services</strong> combine brand expression, visual hierarchy, and practical considerations to create packaging that stands out while communicating clearly.",
  },
  {
    num: "10",
    title: "Business branding",
    copy: "Our <strong>Business Branding Services</strong> help bring your identity together across the materials customers, employees, partners, and prospects interact with.",
  },
];

/* §5 — Our creative design process */
export type ProcessStep = { num: string; title: string; copy: string };

export const PROCESS: ProcessStep[] = [
  {
    num: "01",
    title: "Discovery & brand understanding",
    copy: "We learn about your business, audience, personality, existing brand, objectives, and project requirements.",
  },
  {
    num: "02",
    title: "Research & creative strategy",
    copy: "We study your category, competitors, audience, and visual landscape to establish a relevant creative direction.",
  },
  {
    num: "03",
    title: "Concept development",
    copy: "Different ideas and visual approaches are explored before narrowing the project toward its strongest direction.",
  },
  {
    num: "04",
    title: "Design & visual creation",
    copy: "The selected concept is developed into polished assets with careful attention to hierarchy, typography, imagery, composition, and consistency.",
  },
  {
    num: "05",
    title: "Client feedback & revisions",
    copy: "Your feedback becomes part of a structured refinement process rather than endless subjective changes.",
  },
  {
    num: "06",
    title: "Final delivery",
    copy: "Approved assets are prepared and supplied in the formats required for their intended digital or print applications.",
  },
  {
    num: "07",
    title: "Ongoing creative support",
    copy: "For businesses with recurring requirements, our team can continue producing brand-aligned creative as new needs arise.",
  },
];

/* Mid-page CTA. Copy is drawn from the brief's own framing of the
   problem rather than a new sales claim. */
export const MID_CTA = {
  title: "Your brand is already saying something",
  copy: "Customers form opinions quickly, and every asset they see is part of that judgement. Let's make sure the visuals are working for the business rather than against it.",
  primary: { label: "Get a free quote", href: "/contact" },
  secondary: { label: "Talk to a designer", href: "/contact" },
} as const;

/* §6 — Design tools we use */
export type ToolLogoName =
  | "photoshop"
  | "illustrator"
  | "indesign"
  | "figma"
  | "aftereffects"
  | "canva";

export type Tool = { name: string; logo: ToolLogoName; copy: string };

export const TOOLS: Tool[] = [
  {
    name: "Adobe Photoshop",
    logo: "photoshop",
    copy: "Image editing, compositing, digital artwork, campaign creatives, and visual asset production.",
  },
  {
    name: "Adobe Illustrator",
    logo: "illustrator",
    copy: "Vector graphics, illustrations, brand assets, logos, icons, and scalable artwork.",
  },
  {
    name: "Adobe InDesign",
    logo: "indesign",
    copy: "Professional layouts for brochures, catalogues, reports, publications, and print collateral.",
  },
  {
    name: "Figma",
    logo: "figma",
    copy: "Interface design, web layouts, prototypes, collaborative design systems, and digital experiences.",
  },
  {
    name: "Adobe After Effects",
    logo: "aftereffects",
    copy: "Motion graphics and animated visual assets when static creative needs to move.",
  },
  {
    name: "Canva",
    logo: "canva",
    copy: "Efficient production of controlled, brand-aligned templates and recurring marketing assets where appropriate.",
  },
];

/* §7 — Industries we serve.
   The content doc names nine; the layout guide adds Professional
   Services, so the wall carries all ten. */
export type IndustryIconName =
  | "health"
  | "realestate"
  | "ecommerce"
  | "education"
  | "hospitality"
  | "manufacturing"
  | "finance"
  | "retail"
  | "technology"
  | "professional";

export const INDUSTRIES: Array<{ name: string; icon: IndustryIconName }> = [
  { name: "Healthcare", icon: "health" },
  { name: "Real Estate", icon: "realestate" },
  { name: "E-commerce", icon: "ecommerce" },
  { name: "Education", icon: "education" },
  { name: "Hospitality", icon: "hospitality" },
  { name: "Manufacturing", icon: "manufacturing" },
  { name: "Finance", icon: "finance" },
  { name: "Retail", icon: "retail" },
  { name: "Technology", icon: "technology" },
  { name: "Professional Services", icon: "professional" },
];

/* §8 — Why choose DigiClicks */
export type Reason = { title: string; copy: string };

export const WHY_US: Reason[] = [
  {
    title: "Business context before design",
    copy: "We understand the objective and audience before deciding what the creative should look like.",
  },
  {
    title: "Brand consistency across formats",
    copy: "From a social post to a presentation or brochure, every asset should still feel unmistakably like the same business.",
  },
  {
    title: "Digital and print expertise",
    copy: "We understand that something designed for a screen cannot always be treated the same way when it goes to print.",
  },
  {
    title: "Specialists across disciplines",
    copy: "Branding, digital, UI/UX, marketing creative, layouts, and production require different skills. We bring the appropriate expertise into the project.",
  },
  {
    title: "Built for real-world use",
    copy: "We consider where designs will actually appear, how they will scale, and how your team will continue using them.",
  },
  {
    title: "Collaborative creative process",
    copy: "Feedback is structured into the process so decisions remain productive and projects keep moving.",
  },
  {
    title: "Detail-oriented execution",
    copy: "Typography, spacing, hierarchy, consistency, file preparation, and production details receive the same attention as the overall concept.",
  },
  {
    title: "Connected to your wider marketing",
    copy: "Because our team also works across web, social, SEO, performance marketing, and digital strategy, creative can be developed with the wider customer journey in mind.",
  },
];

/* §9 — Portfolio & success stories. The brief supplies no project
   figures, so this section names what the case studies actually show
   and sends readers to the real work rather than inventing numbers. */
export const PORTFOLIO = {
  title: "See the Thinking in the Work",
  copy: "Explore how we have translated different business objectives into brand identities, digital experiences, campaign creative, marketing collateral, and visual systems.",
  /* Second paragraph, rendered under the section copy. */
  sub: "Rather than showing attractive mockups alone, use this section to explain <strong>the brief, creative thinking, and final application</strong> behind selected projects.",
  facets: [
    "Brand identities",
    "Digital experiences",
    "Campaign creative",
    "Marketing collateral",
    "Packaging & print",
    "Visual systems",
  ],
  cta: { label: "Explore our creative work", href: "/case-studies" },
} as const;

/* §10 — Packages. Deliberately quoted, not priced: deliverable count,
   complexity, and revision depth all move the number, and the brief
   supplies no price list. */
export type Package = {
  name: string;
  fit: string;
  idealFor: string[];
  featured?: boolean;
};

export const PACKAGES: Package[] = [
  {
    name: "Starter",
    fit: "For businesses needing a focused set of professional assets for a specific requirement or campaign.",
    idealFor: [
      "Individual creative requirements",
      "Small campaigns",
      "Essential marketing assets",
    ],
  },
  {
    name: "Business",
    fit: "For organizations that need a broader collection of coordinated creative across multiple customer touchpoints.",
    featured: true,
    idealFor: [
      "Growing businesses",
      "Ongoing campaigns",
      "Multi-format communication",
    ],
  },
  {
    name: "Premium",
    fit: "Comprehensive creative support for businesses with larger, recurring, or multi-channel design requirements.",
    idealFor: [
      "Established brands",
      "Launches and integrated campaigns",
      "Ongoing creative production",
    ],
  },
  {
    name: "Custom",
    fit: "When predefined packages do not fit the scope, we create an engagement around the actual deliverables, complexity, and support required.",
    idealFor: [
      "Non-standard scopes",
      "Mixed digital and print programs",
      "Retained creative support",
    ],
  },
];

/* §11 — FAQ (rendered and emitted as FAQPage schema) */
export type Faq = { q: string; a: string };

export const FAQS: Faq[] = [
  {
    q: "What are creative design solutions?",
    a: "They bring visual strategy and execution together to help businesses communicate consistently across branding, digital channels, marketing materials, packaging, print, and other customer touchpoints.",
  },
  {
    q: "What design services does DigiClicks offer?",
    a: "Our <strong>Creative Design Services</strong> span brand identity, graphics, logos, websites, UI/UX, social media, advertising creative, brochures, presentations, packaging, and corporate collateral.",
  },
  {
    q: "Do you provide branding services?",
    a: "Yes. We can develop new visual identities or strengthen existing brands through identity systems, guidelines, typography, colour direction, and supporting visual assets.",
  },
  {
    q: "Can you design for both print and digital platforms?",
    a: "Yes. Our team works across both environments and prepares creative according to the technical and visual requirements of its intended application.",
  },
  {
    q: "How many revisions are included?",
    a: "Revision rounds depend on the project scope and engagement. The number of included rounds is established before the project begins so expectations are clear.",
  },
  {
    q: "What file formats will I receive?",
    a: "That depends on the asset. Deliverables can include appropriate web, print, vector, image, presentation, or production-ready formats based on the project requirements.",
  },
  {
    q: "How long does a design project take?",
    a: "Timelines depend on complexity, number of deliverables, feedback cycles, and project scope. We establish a clear delivery schedule once requirements have been reviewed.",
  },
  {
    q: "Can you redesign my existing brand assets?",
    a: "Yes. We can refresh individual assets or develop a broader visual evolution while retaining the recognizable elements that still serve the brand.",
  },
  {
    q: "Do you offer ongoing design support?",
    a: "Yes. Businesses with recurring creative requirements can work with DigiClicks on an ongoing basis for campaigns, social content, sales materials, digital assets, and other design needs.",
  },
  {
    q: "Why choose DigiClicks for creative design?",
    a: "We combine creative expertise with an understanding of websites, marketing, content, and digital performance. That means the work is considered within the wider context in which your customers will actually experience it.",
  },
];

/* §12 — Closing CTA */
export const CLOSING = {
  title: "Your Brand is Already Saying Something. Make Sure it Says the Right Thing.",
  copy: "From a single campaign to an entire visual identity, let's create work that gives your business a clearer, stronger, and more recognizable presence.",
} as const;

/* §13 — Intake form options */
export const FORM_SERVICES = [
  "Brand identity design",
  "Logo & brand marks",
  "Graphic design",
  "Website & digital graphics",
  "UI/UX design",
  "Marketing & advertising creative",
  "Social media design",
  "Brochures & corporate collateral",
  "Packaging design",
  "Ongoing creative support",
  "Not sure yet",
] as const;

export const FORM_BUDGETS = [
  "Under $1k",
  "$1k – $3k",
  "$3k – $8k",
  "$8k+",
  "Not sure yet",
] as const;

/* Contact details live with the shared intake form — see
   components/contact/ContactForm.tsx. */
