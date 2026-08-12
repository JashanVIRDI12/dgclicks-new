import type { CaseStudy } from "../types";

/* ————————————————————————————————————————————————————————————————
   HARRIER TRANSPORT — website, corporate booklet, social media.
   Copy is the client-approved case study brief. No duration, team
   size, or performance figure was supplied, so none is stated.
   ———————————————————————————————————————————————————————————————— */

export const harrierTransport: CaseStudy = {
  slug: "harrier-transport",
  client: "Harrier Transport",
  title: "Driving a stronger digital presence for Harrier Transport",
  overview: [
    "Harrier Transport approached DGClicks with a clear ambition: to create a modern and cohesive brand presence that reflected the professionalism, reach and operational capabilities of its transportation business.",
    "Our role extended across three core areas. We designed and developed a contemporary website, created a polished corporate booklet and established a consistent social media presence across Facebook, LinkedIn and Instagram.",
    "The result is a connected brand ecosystem that helps Harrier Transport present its services clearly, communicate with confidence and create a stronger first impression across every customer touchpoint.",
  ],
  meta: [
    { label: "Industry", value: "Transportation & logistics" },
    { label: "Duration", value: "Ongoing" },
    {
      label: "Services delivered",
      value: "Website design & development, corporate booklet, social media management",
    },
    {
      label: "Project live link",
      value: "harriertransport.ca",
      href: "https://harriertransport.ca/",
    },
  ],

  image: "/images/case-harrier.jpg",
  imageAlt: "Harrier Transport tractor trailer on an open highway at dusk",
  logo: "/logos/harrier-transport.png",

  excerpt:
    "A website, corporate booklet and three social channels built as one connected brand ecosystem for a Canadian freight operator.",
  tags: ["Website design & development", "Corporate booklet", "Social media"],
  sector: "Transportation & logistics",

  /* What the client sells, as enumerated in their own brief. */
  clientServices: [
    "Full truckload",
    "Less-than-truckload",
    "Temperature-controlled",
    "Cross-border shipping",
    "Warehousing",
    "Distribution",
    "Final-mile delivery",
  ],

  about: {
    intro: [
      "Harrier Transport is a Canada-based transportation and logistics company supporting businesses with dependable freight movement across regional, national, and cross-border routes.",
      "The company works with customers who value organized coordination, timely communication, and transportation solutions tailored to their shipping requirements.",
    ],
    businessOverview: [
      "Harrier Transport provides a broad portfolio of freight and logistics services, including full truckload, less-than-truckload, temperature-controlled transportation, cross-border shipping, warehousing, distribution and final-mile delivery.",
      "Its operations are supported by experienced transportation professionals, a versatile fleet and a customer-focused approach to freight coordination.",
    ],
    projectSummary: [
      "Harrier Transport already possessed the operational experience and service capabilities required to support a wide range of transportation needs. The next step was to translate that strength into a digital and visual identity that felt equally established.",
      "DGClicks developed a unified communication system across the website, corporate booklet and social media channels. Each platform was given a distinct purpose while remaining aligned with the same brand positioning, design language and professional tone.",
    ],
  },

  /* Same facing-ledger treatment as Active Coach. The pairs below are
     unchanged — only the layout differs. */
  challengeSolutionLayout: "merged",

  /* Full-width category bands, matching Active Coach. Harrier's brief
     names no products, so the bands carry capabilities only. */
  stackLayout: "bands",

  challenges: {
    lead: [
      "The project required us to organize a detailed transportation offering into a brand experience that felt clear, credible and easy to navigate.",
    ],
    pairs: [
      {
        title: "Presenting a diverse service portfolio",
        challenge:
          "Harrier Transport offers multiple freight, transportation and logistics solutions, each serving different shipping requirements.",
        solution:
          "We created a structured service architecture that separates each offering clearly while maintaining a connected customer journey across the website.",
      },
      {
        title: "Communicating operational capabilities",
        challenge:
          "Customers need to understand service coverage, equipment availability, freight suitability and the overall transportation process before initiating an enquiry.",
        solution:
          "We developed focused sections for services, fleet capabilities, coverage and shipment coordination, allowing visitors to access relevant information efficiently.",
      },
      {
        title: "Serving multiple audiences",
        challenge:
          "The Harrier Transport brand communicates with shippers, business partners, drivers, owner-operators and prospective team members.",
        solution:
          "We organized the content journey around audience intent, creating clear pathways for service enquiries, quote requests, partnerships and career opportunities.",
      },
      {
        title: "Establishing brand consistency",
        challenge:
          "The company required a recognizable and professional presence across its website, sales materials and social media channels.",
        solution:
          "We created a unified visual and verbal identity that carries consistently across the website, corporate booklet, Facebook, LinkedIn and Instagram.",
      },
      {
        title: "Supporting sales conversations",
        challenge:
          "The Harrier Transport team needed a professional resource that could communicate the company's capabilities during meetings, introductions and business development conversations.",
        solution:
          "We designed a corporate booklet that presents the company, services, fleet and value proposition in a clear and presentation-ready format.",
      },
    ],
  },

  solution: {
    overview: [
      "DGClicks approached the project as a complete brand communication assignment rather than three separate deliverables.",
      "The website became the central digital platform. The booklet supported direct business development, while social media created regular opportunities for visibility and engagement.",
      "Together, these elements gave Harrier Transport a cohesive presence that reflects the scale, coordination, and reliability of its transportation services.",
    ],
    approach: {
      copy: [
        "We began by understanding how customers evaluate transportation providers. The website structure was then developed around the information most relevant to their decision-making process.",
      ],
      points: [
        "Services available",
        "Transportation coverage",
        "Fleet and equipment capabilities",
        "Freight coordination process",
        "Quote and contact options",
        "Career and partnership opportunities",
      ],
    },
    implementation: [
      "The final website combines engaging content, modern design and responsive development.",
      "Each page was structured to guide users naturally from service discovery to enquiry. Calls to action were placed at relevant decision points, while mobile responsiveness ensured that customers could explore the company's capabilities across devices.",
      "The corporate booklet followed the same visual direction, creating continuity between digital and offline presentations. For social media, we established a consistent framework across Facebook, LinkedIn and Instagram, giving the brand an active and professional voice within the transportation sector.",
    ],
  },

  features: [
    {
      title: "Clear service navigation",
      copy: "Individual transportation and logistics services are organized into dedicated sections, helping users identify the right solution for their freight requirements.",
    },
    {
      title: "Modern brand presentation",
      copy: "The design combines strong typography, purposeful imagery and structured layouts to communicate professionalism and operational confidence.",
    },
    {
      title: "Fleet and capability showcase",
      copy: "Dedicated content presents Harrier Transport's equipment and transportation capabilities in a format that is easy to understand.",
    },
    {
      title: "Quote-focused customer journey",
      copy: "Strategically placed calls to action guide prospective customers towards quote requests and direct communication.",
    },
    {
      title: "Responsive website experience",
      copy: "The website adapts seamlessly across desktop, tablet and mobile devices.",
    },
    {
      title: "Recruitment and partnership pathways",
      copy: "Dedicated enquiry routes support conversations with drivers, owner-operators, customers and business partners.",
    },
    {
      title: "Integrated corporate booklet",
      copy: "The booklet translates the digital brand into a professional sales and presentation tool.",
    },
    {
      title: "Cross-platform social presence",
      copy: "Facebook, LinkedIn and Instagram follow one consistent communication direction while serving the strengths of each platform.",
    },
  ],

  /* Same band structure as Active Coach: capabilities on the left,
     logo tiles on the right wherever the brief actually names a product.

     Harrier's stack list names no software, so those entries carry
     concept icons rather than logos. The three social platforms are the
     one exception — the brief names Facebook, LinkedIn and Instagram in
     both Services Delivered and Key Highlights — so the social entries
     are split into their own band where those marks can sit. Every
     capability below is one of the brief's original lines, moved but
     not reworded, and used exactly once. */
  stack: [
    {
      group: "Website & development",
      capabilities: [
        { name: "Responsive front-end development", icon: "responsive" },
        { name: "Content management system", icon: "cms" },
        { name: "Mobile-first page structure", icon: "mobile" },
        { name: "Custom service layouts", icon: "layout" },
        { name: "Quote and contact forms", icon: "form" },
        { name: "Search-friendly content architecture", icon: "search" },
        { name: "Analytics-ready setup", icon: "analytics" },
        { name: "Performance-focused development", icon: "gauge" },
      ],
    },
    {
      group: "Design & brand communication",
      capabilities: [
        { name: "User experience planning", icon: "route" },
        { name: "Visual identity application", icon: "identity" },
        { name: "Corporate booklet design", icon: "booklet" },
        { name: "Content planning", icon: "calendar" },
      ],
    },
    {
      group: "Social platforms",
      capabilities: [
        { name: "Social media integration", icon: "share" },
        { name: "Custom social media templates", icon: "template" },
        { name: "Platform-specific creative development", icon: "layers" },
      ],
      tools: [
        { name: "Facebook", icon: "facebook" },
        { name: "Instagram", icon: "instagram" },
        { name: "LinkedIn", icon: "linkedin" },
      ],
    },
  ],

  results: {
    /* Laid out as the drawn timeline the services process section uses,
       over a faint freight photograph. */
    impactLayout: "timeline",
    impactBackdrop: "/images/case-harrier.jpg",
    impact: [
      {
        title: "Stronger brand positioning",
        icon: "identity",
        copy: "Harrier Transport now has a digital identity that reflects the professionalism and scale of its transportation operations.",
      },
      {
        title: "Clearer service communication",
        icon: "route",
        copy: "Visitors can understand the company's services, capabilities and customer process through a structured and intuitive journey.",
      },
      {
        title: "Improved sales readiness",
        icon: "booklet",
        copy: "The corporate booklet gives the Harrier Transport team a consistent and polished resource for business presentations and client discussions.",
      },
      {
        title: "Greater cross-platform consistency",
        icon: "layers",
        copy: "The website, booklet and social media channels now communicate through one recognizable brand voice and visual direction.",
      },
      {
        title: "More direct enquiry pathways",
        icon: "form",
        copy: "Clear calls to action make it easier for prospective customers, drivers and partners to connect with the company.",
      },
      {
        title: "Ongoing brand visibility",
        icon: "megaphone",
        copy: "Regular social media management keeps Harrier Transport active across key digital platforms and supports continued audience engagement.",
      },
    ],
  },

  /* Real captures, same treatment as Active Coach: paired desktop and
     mobile screens on the device carousel, then the printed and social
     collateral on plates. The creatives are split across two groups by
     shape — a 4:1 banner in the same row as a portrait plate would
     starve the portrait — and what we produced but cannot show stays a
     text index at the end. */
  gallery: [
    {
      group: "Website — desktop and mobile",
      frame: "carousel",
      combos: [
        {
          caption: "About — the carrier Canada counts on",
          desktop: {
            src: "/gallery-case-study/harrier/mockup-about-desktop.png",
            alt: "Harrier Transport About page on desktop, headlined The carrier Canada counts on over a mountain highway, with est. 2009, coast to coast, 100+ power units and 13 provinces and territories",
            width: 2838,
            height: 1474,
          },
          phone: {
            src: "/gallery-case-study/harrier/mockup-about.png",
            alt: "The same Harrier Transport About page on mobile",
            width: 588,
            height: 1082,
          },
        },
        {
          caption: "Safety — safe roads start with the right people",
          desktop: {
            src: "/gallery-case-study/harrier/mockup-safety-desktop.png",
            alt: "Harrier Transport driver safety page on desktop, listing rigorous hiring screen, structured onboarding, in-cab coaching and scorecards and rewards",
            width: 2820,
            height: 1580,
          },
          phone: {
            src: "/gallery-case-study/harrier/mockup-safety.png",
            alt: "The same Harrier Transport driver safety page on mobile",
            width: 586,
            height: 1188,
          },
        },
        {
          caption: "By the numbers — proof, not promises",
          desktop: {
            src: "/gallery-case-study/harrier/mockup-numbers-desktop.png",
            alt: "Harrier Transport results page on desktop, headlined Proof, not promises, showing on-time delivery rate, kilometres driven yearly, power units in service and provinces and territories",
            width: 2850,
            height: 1592,
          },
          phone: {
            src: "/gallery-case-study/harrier/mockup-numbers.png",
            alt: "The same Harrier Transport results page on mobile",
            width: 596,
            height: 1146,
          },
        },
      ],
    },
    {
      group: "Corporate booklet",
      frame: "plate",
      shots: [
        {
          src: "/gallery-case-study/harrier/booklet-cover.png",
          alt: "Harrier Transport corporate booklet cover reading Dependable freight solutions across every mile, with a branded tractor trailer",
          caption: "Cover — dependable freight solutions across every mile",
          width: 1068,
          height: 1462,
        },
        {
          src: "/gallery-case-study/harrier/booklet-01-who-we-are.png",
          alt: "Booklet page one, Who we are: Harrier Transport's story from one tractor in 2017 to seven regional hubs, closing on a founder's quote",
          caption: "01 — Who we are",
          width: 1102,
          height: 1470,
        },
        {
          src: "/gallery-case-study/harrier/booklet-02-what-drives-us.png",
          alt: "Booklet page two, What drives us forward: mission, vision and the pillars of integrity, precision, agility and partnership, over a photograph of the team",
          caption: "02 — What drives us forward",
          width: 1100,
          height: 1470,
        },
        {
          src: "/gallery-case-study/harrier/booklet-03-why-choose-us.png",
          alt: "Booklet page three, Here is why you should choose us: reliable scheduling, responsive dispatch, modern equipment, flexible capacity, real-time communication and safety-focused operations",
          caption: "03 — Why choose us",
          width: 1104,
          height: 1484,
        },
      ],
    },
    {
      group: "Campaign and social creative",
      frame: "plate",
      shots: [
        {
          src: "/gallery-case-study/harrier/linkedin-banner.jpg",
          alt: "Harrier Transport LinkedIn banner reading Every load, handled like its our own, with a branded tractor trailer and phone number",
          caption: "LinkedIn banner — every load, handled like it's our own",
          width: 4246,
          height: 1058,
        },
      ],
    },
    {
      group: "Also produced",
      items: [
        "Transportation services overview",
        "Fleet and equipment sections",
        "Quote and contact experience",
        "Careers and recruitment pages",
        "Facebook and Instagram brand posts",
        "Cross-platform campaign designs",
      ],
    },
  ],

  closing: {
    title: "A connected brand built for the road ahead",
    copy: [
      "Harrier Transport required more than a visually appealing website. The company needed a digital presence that could organize its capabilities, strengthen customer confidence and support conversations across multiple platforms.",
      "By connecting website development, booklet design and social media management under one strategic direction, DGClicks created a brand experience that feels consistent, professional and prepared for continued growth.",
      "The final outcome gives Harrier Transport a clearer way to communicate what it does, who it serves and why businesses can confidently begin their next transportation conversation.",
    ],
  },

  seo: {
    title: "Harrier Transport Case Study — Website, Booklet & Social | DGClicks",
    description:
      "How DGClicks built a connected brand ecosystem for Harrier Transport: a modern transportation website, a corporate booklet, and a consistent presence across Facebook, LinkedIn and Instagram.",
  },
};
