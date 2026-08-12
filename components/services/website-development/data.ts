/* ————————————————————————————————————————————————————————————————
   WEBSITE DESIGN & DEVELOPMENT — service page content.
   Copy is the client-approved SEO brief; structure follows the
   supplied layout guide (hero → proof → value → services → industries
   → process → why us → features → portfolio → testimonials → stack
   → packages → FAQ → CTA → intake).
   ———————————————————————————————————————————————————————————————— */

export const ACCENT = "#4D9FFF";
export const LIME = "#CEDB58";

/* §1 — Hero */
export const HERO = {
  eyebrow: "Website design & development",
  // H1 carries the primary keyword + region per the SEO plan, while keeping
  // the approved "drives business growth" promise.
  headline: "Custom Website Development That Drives Business Growth",
  sub: "As an experienced <strong>website design company</strong>, we develop custom websites that combine exceptional design, seamless functionality, and measurable business results.",
  primary: { label: "Get a Quote", href: "/contact" },
  secondary: { label: "View our portfolio", href: "/contact" },
} as const;

/* Recent-build thumbnails that sit under the laptop in the hero stack. */
export const HERO_SHOTS = [
  { src: "/images/generated/serve-realestate-4k.webp", label: "Real estate", alt: "Real estate website build" },
  { src: "/images/generated/serve-trades-4k.webp", label: "Trades", alt: "Trades company website build" },
  { src: "/images/generated/serve-restaurant-4k.webp", label: "Hospitality", alt: "Restaurant website build" },
] as const;

export const TRUST_BADGES = [
  "10+ years experience",
  "Canada-wide delivery",
  "Core Web Vitals ready",
  "WCAG-conscious builds",
] as const;

/* §2 — Trusted by */
export const TRUSTED = {
  title: "Trusted by Businesses Across Canada",
  copy: "From small businesses to growing enterprises, we have helped organizations with <strong>Custom Website Design</strong> across diverse industries build modern, high-performing websites that support long-term growth.",
  sectors: [
    "Construction",
    "Healthcare",
    "Real Estate",
    "Manufacturing",
    "Retail",
    "Small Businesses",
  ],
} as const;

/* §3 — Why your business needs a professional website */
export type ValueCard = { icon: IconName; title: string; copy: string };

export type IconName =
  | "shield"
  | "leads"
  | "device"
  | "search"
  | "bolt"
  | "cms";

export const WHY_PROFESSIONAL: ValueCard[] = [
  {
    icon: "shield",
    title: "Builds trust",
    copy: "A professional website establishes credibility and gives customers confidence in your brand from the very first visit.",
  },
  {
    icon: "leads",
    title: "Generates more leads",
    copy: "Strategic layouts and clear calls to action encourage visitors to take the next step and become potential customers.",
  },
  {
    icon: "device",
    title: "Mobile friendly",
    copy: "Responsive designs ensure your website delivers a seamless experience across desktops, tablets, and smartphones.",
  },
  {
    icon: "search",
    title: "SEO optimized",
    copy: "A search-friendly website improves your online visibility and helps potential customers discover your business more easily.",
  },
  {
    icon: "bolt",
    title: "Faster loading",
    copy: "Optimized performance reduces load times, enhances user experience, and keeps visitors engaged.",
  },
  {
    icon: "cms",
    title: "Easy to manage",
    copy: "A user-friendly content management system makes updating your website simple, keeping your content fresh and relevant.",
  },
];

/* §4 — Our website design & development services */
export type ServiceCard = { num: string; title: string; copy: string };

export const SERVICE_CARDS: ServiceCard[] = [
  {
    num: "01",
    title: "Custom Website Design",
    copy: "Our <strong>Website Design Services</strong> are tailored to your brand, helping you create a distinctive online presence without relying on generic templates.",
  },
  {
    num: "02",
    title: "Responsive Web Design",
    copy: "Deliver a seamless browsing experience across desktops, tablets, and smartphones with fully responsive layouts that adapt to every screen size.",
  },
  {
    num: "03",
    title: "WordPress Development",
    copy: "As a professional <strong>Website Design Company</strong>, we help build flexible and scalable websites, making it easy to manage content, expand functionality, and keep your website up to date.",
  },
  {
    num: "04",
    title: "eCommerce Website Development",
    copy: "Launch an online store designed to provide secure transactions, intuitive navigation, and a smooth shopping experience that encourages more sales.",
  },
  {
    num: "05",
    title: "Landing Page Design",
    copy: "Create focused landing pages that capture attention, communicate your message clearly, and encourage visitors to take action.",
  },
  {
    num: "06",
    title: "Website Redesign",
    copy: "Refresh your existing website with modern design, improved usability, and enhanced functionality to better represent your business and meet evolving customer expectations.",
  },
  {
    num: "07",
    title: "Website Maintenance",
    copy: "Keep your website secure, updated, and performing at its best with ongoing maintenance, regular updates, and proactive technical support.",
  },
  {
    num: "08",
    title: "Website Speed Optimization",
    copy: "Improve website performance through speed optimization techniques that reduce loading times, enhance user experience, and support better search engine performance.",
  },
  {
    num: "09",
    title: "SEO-Friendly Website Development",
    copy: "Every website is developed using clean code, structured content, and technical best practices that help improve search visibility and provide a strong foundation for long-term SEO success.",
  },
];

/* §5 — Industries we serve */
export type IndustryIconName =
  | "health"
  | "construction"
  | "restaurant"
  | "realestate"
  | "manufacturing"
  | "retail"
  | "education"
  | "law"
  | "finance"
  | "homeservices"
  | "beauty"
  | "automotive";

export const INDUSTRIES: Array<{ name: string; icon: IndustryIconName }> = [
  { name: "Healthcare", icon: "health" },
  { name: "Construction", icon: "construction" },
  { name: "Restaurants", icon: "restaurant" },
  { name: "Real Estate", icon: "realestate" },
  { name: "Manufacturing", icon: "manufacturing" },
  { name: "Retail", icon: "retail" },
  { name: "Education", icon: "education" },
  { name: "Law Firms", icon: "law" },
  { name: "Finance", icon: "finance" },
  { name: "Home Services", icon: "homeservices" },
  { name: "Beauty", icon: "beauty" },
  { name: "Automotive", icon: "automotive" },
];

/* §6 — Our website development process */
export type ProcessStep = { num: string; title: string; copy: string };

export const PROCESS: ProcessStep[] = [
  {
    num: "01",
    title: "Discovery",
    copy: "Understanding your business, audience, and long-term objectives to build the right digital foundation.",
  },
  {
    num: "02",
    title: "Planning",
    copy: "Creating a strategic sitemap, user journey, and project roadmap before development begins.",
  },
  {
    num: "03",
    title: "Design",
    copy: "Designing intuitive UI/UX mockups that align with your brand and enhance user experience.",
  },
  {
    num: "04",
    title: "Development",
    copy: "As a trusted <strong>Website Development Company</strong>, we transform approved designs into secure, scalable, and high-performing websites.",
  },
  {
    num: "05",
    title: "Testing",
    copy: "Every feature is thoroughly tested for functionality, responsiveness, speed, and cross-browser compatibility.",
  },
  {
    num: "06",
    title: "Launch",
    copy: "Your website goes live after final approvals, ensuring a seamless and successful deployment, including <strong>eCommerce Website Development Projects</strong>.",
  },
  {
    num: "07",
    title: "Support",
    copy: "We provide ongoing maintenance, updates, and technical support to keep your website performing at its best.",
  },
];

/* §7 — Why choose DigiClicks */
export type Reason = { title: string; copy: string };

export const WHY_US: Reason[] = [
  {
    title: "Strategy-led website planning",
    copy: "Every project begins with a clear understanding of your goals, audience, competitors, and customer journey. This ensures the website is built with purpose and visual appeal.",
  },
  {
    title: "Tailored digital experiences",
    copy: "We create websites around your brand, services, and customer expectations. Our <strong>Small Business Website Design solutions</strong> are structured to help growing businesses establish credibility and compete with confidence.",
  },
  {
    title: "User-focused design decisions",
    copy: "Every layout, section, and interaction is planned to make the website easy to navigate. We focus on helping visitors find information quickly and move naturally toward taking action.",
  },
  {
    title: "Built for every screen",
    copy: "Our <strong>Responsive website design</strong> approach ensures your website performs consistently across desktops, tablets, and mobile devices without compromising usability or presentation.",
  },
  {
    title: "Performance from the ground up",
    copy: "We consider speed, structure, functionality, and technical stability throughout development. This helps reduce loading issues and creates a smoother experience for every visitor.",
  },
  {
    title: "Search-ready foundations",
    copy: "Your website is developed with organized page structures, clean coding practices, and essential on-page SEO elements that support long-term search visibility.",
  },
  {
    title: "Easy content management",
    copy: "We build user-friendly content management systems and provide clear guidance, allowing your team to update text, images, products, and pages without technical dependence.",
  },
  {
    title: "Continued support after launch",
    copy: "Our involvement does not end when the website goes live. We remain available for maintenance, updates, technical assistance, and future improvements as your business evolves.",
  },
];

/* §8 — Website features included */
export const FEATURE_GROUPS: Array<{ group: string; items: string[] }> = [
  {
    group: "Design & experience",
    items: [
      "Custom page designs",
      "Mobile-first responsive layouts",
      "Brand-aligned typography & colour",
      "Accessible contrast & focus states",
      "Clear calls to action on every page",
    ],
  },
  {
    group: "Build & performance",
    items: [
      "Clean, semantic, standards-based code",
      "Compressed & correctly sized images",
      "Core Web Vitals tuning",
      "Cross-browser & device testing",
      "SSL and security hardening",
    ],
  },
  {
    group: "Search & content",
    items: [
      "On-page SEO structure & metadata",
      "XML sitemap and robots setup",
      "Schema markup where relevant",
      "Blog or news section ready",
      "Google Analytics & Search Console",
    ],
  },
  {
    group: "Handover & support",
    items: [
      "CMS training for your team",
      "Contact forms with spam protection",
      "Hosting & domain assistance",
      "Post-launch maintenance options",
      "Documented handover pack",
    ],
  },
];

/* §9 — Portfolio. `slug` points at the full case study under
   /case-studies/<slug>; every entry here must match a study in
   components/case-studies/studies. */
export const PORTFOLIO = [
  {
    client: "Harrier Transport",
    sector: "Freight & logistics",
    note: "Rebuilt landing pages behind a paid-search demand system.",
    image: "/images/case-harrier.webp",
    slug: "harrier-transport",
  },
  {
    client: "Active Coachlines",
    sector: "Charter bus company",
    note: "One clear charter-booking path: fleet, trip details, quote.",
    image: "/activecoach.webp",
    slug: "active-coach",
  },
  {
    client: "Phantom Logistics",
    sector: "Freight & logistics",
    note: "Freight services organized around real shipper intent.",
    image: "/phantom.webp",
    slug: "phantom-logistics",
  },
  {
    client: "Bridge for Freight",
    sector: "Freight & brand system",
    note: "Services, routes, and enquiries in one consistent system.",
    image: "/images/generated/serve-freight-4k.webp",
    slug: "bridge-for-freight",
  },
] as const;

/* §10 — Testimonials */
export type Quote = {
  quote: string;
  name: string;
  role: string;
  company: string;
  logo?: string;
  /** PLACEHOLDER portraits — swap for real client photos before launch. */
  photo: string;
};

export const QUOTES: Quote[] = [
  {
    quote:
      "DigiClicks completely transformed our online presence. Their team understood our business, delivered a modern website that reflected our brand, and made the entire process smooth from start to finish. We've received great feedback from both existing and potential clients.",
    name: "Operations Lead",
    role: "Operations Lead",
    company: "Active Coach",
    logo: "/logos/active-coach.webp",
    photo: "/images/generated/serve-printing-4k.webp",
  },
  {
    quote:
      "Working with DigiClicks was a fantastic experience. Their attention to detail, responsive communication, and ability to turn our ideas into a professional website exceeded our expectations. The final result has helped us present our business with greater confidence.",
    name: "Director",
    role: "Director",
    company: "Via Bus",
    photo: "/images/generated/serve-furniture-4k.webp",
  },
  {
    quote:
      "From planning and design to launch and support, the DigiClicks team delivered exactly what they promised. The website is fast, user-friendly, and easy for our team to manage. We appreciated their professionalism and transparent approach throughout the project.",
    name: "Owner",
    role: "Owner",
    company: "Harrier Transport",
    logo: "/logos/harrier-transport.webp",
    photo: "/images/generated/serve-trades-4k.webp",
  },
];

/* §11 — Technologies */
export type TechName =
  | "wordpress"
  | "shopify"
  | "woocommerce"
  | "html5"
  | "css3"
  | "javascript"
  | "php"
  | "react"
  | "laravel"
  | "mysql"
  | "figma"
  | "xd";

export const TECHNOLOGIES: Array<{ name: string; logo: TechName }> = [
  { name: "WordPress", logo: "wordpress" },
  { name: "Shopify", logo: "shopify" },
  { name: "WooCommerce", logo: "woocommerce" },
  { name: "HTML5", logo: "html5" },
  { name: "CSS3", logo: "css3" },
  { name: "JavaScript", logo: "javascript" },
  { name: "PHP", logo: "php" },
  { name: "React", logo: "react" },
  { name: "Laravel", logo: "laravel" },
  { name: "MySQL", logo: "mysql" },
  { name: "Figma", logo: "figma" },
  { name: "Adobe XD", logo: "xd" },
];

/* §12 — Packages. Deliberately quoted, not priced: every scope is
   costed against pages, functionality, and integrations. */
export type Package = {
  name: string;
  fit: string;
  includes: string[];
  featured?: boolean;
};

export const PACKAGES: Package[] = [
  {
    name: "Starter",
    fit: "New and small businesses that need a credible presence online, fast.",
    includes: [
      "Up to 5 custom-designed pages",
      "Mobile-responsive build",
      "Contact form & Google Maps",
      "On-page SEO basics",
      "Analytics & Search Console setup",
      "CMS training session",
    ],
  },
  {
    name: "Professional",
    fit: "Established businesses that need the website to generate qualified enquiries.",
    featured: true,
    includes: [
      "Up to 15 custom-designed pages",
      "Blog / news section",
      "Advanced on-page SEO & schema",
      "Speed & Core Web Vitals optimization",
      "Lead-capture forms & tracking events",
      "Copy support and content structuring",
      "30 days post-launch support",
    ],
  },
  {
    name: "Enterprise",
    fit: "eCommerce, multi-location, and custom web application requirements.",
    includes: [
      "Unlimited page architecture",
      "eCommerce or custom web app build",
      "Third-party & CRM integrations",
      "Multi-location or multilingual setup",
      "Performance & security hardening",
      "Ongoing maintenance retainer",
    ],
  },
];

/* §13 — FAQ (rendered and emitted as FAQPage schema) */
export type Faq = { q: string; a: string };

export const FAQS: Faq[] = [
  {
    q: "How much does website design cost in Canada?",
    a: "The cost of a website depends on factors such as the number of pages, design complexity, functionality, and business requirements. We provide customized quotes to ensure you receive the right solution for your budget and long-term goals.",
  },
  {
    q: "How long does a website development project take?",
    a: "Project timelines vary depending on the scope and features required. Most business websites are completed within 4 to 8 weeks, while larger or more complex <strong>eCommerce Website Development Services</strong> may require additional planning, development, and testing.",
  },
  {
    q: "Will my website be SEO-friendly?",
    a: "Yes. Every website we build follows SEO best practices, including clean coding, optimized page structures, responsive layouts, fast loading speeds, and search engine-friendly architecture to help improve your online visibility.",
  },
  {
    q: "Can you redesign my existing website?",
    a: "Absolutely. Whether your website needs a visual refresh, improved performance, or additional functionality, our <strong>Custom Web Development</strong> solutions help transform outdated websites into modern, user-focused digital experiences.",
  },
  {
    q: "Do you build eCommerce and custom web applications?",
    a: "Yes. In addition to business websites and online stores, we also work as a <strong>Web App Development Company</strong>, developing secure and scalable web applications tailored to unique business processes and operational requirements.",
  },
  {
    q: "Can I update the website myself after it's launched?",
    a: "Yes. We develop websites using user-friendly content management systems, allowing you to easily update text, images, blogs, products, and other content. We also provide CMS training and guidance after launch.",
  },
  {
    q: "Do you offer support after my website goes live?",
    a: "Yes. We provide ongoing maintenance, security updates, performance monitoring, and technical support. If your business requires additional features or functionality in the future, our <strong>Custom Web App Development Service</strong> can help expand your digital platform as your business grows.",
  },
];

/* §15 — Intake form options */
export const FORM_SERVICES = [
  "Custom website design",
  "Website redesign",
  "eCommerce website",
  "WordPress development",
  "Landing pages",
  "Website maintenance",
  "Custom web app",
  "Not sure yet",
] as const;

export const FORM_BUDGETS = [
  "Under $3k",
  "$3k – $7k",
  "$7k – $15k",
  "$15k+",
  "Not sure yet",
] as const;

/* Contact details live with the shared intake form — see
   components/contact/ContactForm.tsx. */
