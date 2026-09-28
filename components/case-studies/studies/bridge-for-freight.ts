import type { CaseStudy } from "../types";

/* ————————————————————————————————————————————————————————————————
   BRIDGE FOR FREIGHT — enterprise logistics website and booklet.
   §3 uses the brief's "Business Priority / DigiClicks Solution" labels.
   ———————————————————————————————————————————————————————————————— */

export const bridgeForFreight: CaseStudy = {
  slug: "bridge-for-freight",
  client: "Bridge for Freight",
  title: "Creating a smarter digital framework for modern freight",
  overview: [
    "Bridge for Freight operates across an interconnected logistics ecosystem where every shipment involves planning, coordination, visibility, and precise execution.",
    "DigiClicks was engaged to translate that operational depth into a refined digital presence that enterprise customers could understand and trust. We designed and developed a contemporary website supported by a professionally designed corporate booklet, creating two connected tools for digital discovery and direct business communication.",
    "The completed brand experience positions Bridge for Freight as a capable logistics partner while giving prospective clients a clear view of its services, processes, technology and sector expertise.",
  ],
  meta: [
    { label: "Industry", value: "Freight, logistics & supply chain management" },
    { label: "Duration", value: "Ongoing" },
    {
      label: "Services delivered",
      value: "Website design & development, content structuring, corporate booklet design",
    },
    {
      label: "Project live link",
      value: "bridgeforfreight.ca",
      href: "https://bridgeforfreight.ca/",
    },
  ],

  image: "/images/case-bridge.webp",
  imageAlt: "Freight containers and distribution operations at a logistics hub",
  /* No `logoDark`: the wordmark's "FOR FREIGHT" half is white, so it needs
     the black plate — on a white one that half of the logo disappears. */
  logo: "/logos/bridge-for-freight.webp",

  excerpt:
    "Enterprise logistics — road, air, sea, warehousing and last-mile — presented as one end-to-end supply-chain story.",
  tags: ["Website design & development", "Content structuring", "Corporate booklet"],
  sector: "Freight & supply chain",

  /* What the client sells, as enumerated in their own brief. */
  clientServices: [
    "Road freight",
    "Air freight",
    "Sea freight",
    "Warehousing & storage",
    "Distribution solutions",
    "Supply-chain optimization",
    "Last-mile delivery",
    "Cross-border logistics",
  ],

  about: {
    intro: [
      "Bridge for Freight is an enterprise logistics company based in Bolton, Ontario.",
      "The company coordinates freight movement, warehousing, distribution and supply-chain operations for businesses requiring visibility, consistency and scalable execution.",
    ],
    businessOverview: [
      "Its service portfolio covers freight management across road, air and sea, warehousing and storage, distribution solutions, supply-chain optimization, last-mile delivery and cross-border logistics.",
      "Bridge for Freight also supports businesses across retail, manufacturing, automotive, healthcare, e-commerce and industrial supply, each with its own timelines, handling requirements and operational priorities.",
    ],
    projectSummary: [
      "The company required a brand platform capable of presenting logistics as an integrated business function.",
      "Our work focused on transforming detailed operational information into an accessible customer journey. The website became the primary destination for discovering services, reviewing capabilities and starting a conversation. The corporate booklet provided a focused presentation tool for sales discussions, client meetings and strategic introductions.",
      "Together, both assets gave Bridge for Freight a cohesive and enterprise-focused way to communicate its value.",
    ],
  },

  /* Same facing-ledger treatment as Active Coach. The brief's own column
     labels are kept — the pairs read as Business priority / DigiClicks
     solution either way, only the layout differs. */
  challengeSolutionLayout: "merged",

  /* Full-width category bands, matching Active Coach. This brief names
     no products, so the bands carry capabilities only. */
  stackLayout: "bands",

  challenges: {
    challengeLabel: "Business priority",
    solutionLabel: "DigiClicks solution",
    /* The merged layout drops `solution.overview`, so the statement that
       used to open §4 leads the ledger instead and no brief copy is
       lost. The overview stays on the study for the split layout. */
    lead: [
      "DigiClicks created a connected communication system built around three principles: clarity, credibility and progression.",
    ],
    pairs: [
      {
        title: "Presenting an integrated service ecosystem",
        challenge:
          "Bridge for Freight's capabilities extend across transportation, storage, distribution, optimization and final delivery.",
        solution:
          "We developed a modular website structure that gives every service its own space while connecting them through one end-to-end supply-chain narrative.",
      },
      {
        title: "Communicating to enterprise decision-makers",
        challenge:
          "Operations leaders, procurement teams and supply-chain professionals evaluate logistics partners through capability, accountability and process visibility.",
        solution:
          "We adopted a precise and business-focused content style supported by structured layouts, operational messaging and clearly defined service outcomes.",
      },
      {
        title: "Making detailed information easy to navigate",
        challenge:
          "Each logistics service includes multiple processes, capabilities, technologies and business applications.",
        solution:
          "We divided information into focused sections, including capabilities, processes, facility types, technologies, industries and related services.",
      },
      {
        title: "Demonstrating operational coordination",
        challenge:
          "The customer experience needed to show how Bridge for Freight plans, coordinates, monitors and completes freight movements.",
        solution:
          "We created process-led storytelling that guides visitors from strategic planning and network coordination through transportation, delivery confirmation and performance review.",
      },
      {
        title: "Addressing multiple industry requirements",
        challenge:
          "Bridge for Freight serves sectors with distinct logistics models, compliance considerations and delivery expectations.",
        solution:
          "We developed industry-focused pathways that connect each sector with the most relevant logistics services and operational strengths.",
      },
      {
        title: "Supporting business development",
        challenge:
          "The team required a polished resource for presenting the company during meetings, proposals and partnership discussions.",
        solution:
          "We designed a corporate booklet that converts the company's wider logistics story into a concise, visually consistent and presentation-ready format.",
      },
    ],
  },

  solution: {
    overview: [
      "DigiClicks created a connected communication system built around three principles: clarity, credibility and progression.",
      "Clarity helped prospective customers understand the service portfolio. Credibility came from detailed capability presentation, process transparency and a confident visual identity. Progression guided visitors from initial discovery towards service exploration and enquiry.",
      "The website and booklet were developed as two expressions of the same brand. The website provides depth and interaction, while the booklet delivers a focused narrative suited to direct conversations.",
    ],
    approach: {
      copy: [
        "We organized the website around the way business leaders assess logistics providers.",
        "The journey begins with the overall value proposition, followed by service capabilities, operational strengths, sector applications, and the company's delivery methodology. Related services are connected throughout the experience, helping users understand how separate logistics functions work together.",
        "This approach positions Bridge for Freight as a supply-chain partner with coordinated capabilities across multiple operational touchpoints.",
      ],
    },
    implementation: [
      "The website combines strong typography, large-scale logistics imagery, structured information blocks and clear calls to action.",
      "Dedicated pages were developed for each major service. Capability sections communicate the scope of delivery, while process sections explain how work moves from planning to completion. Industry pages provide sector relevance, and strategically placed enquiry prompts support conversion throughout the site.",
      "The corporate booklet follows the same content hierarchy and visual language, creating consistency between online research and direct sales engagement.",
    ],
  },

  features: [
    {
      title: "Comprehensive service architecture",
      copy: "Six major logistics capabilities are presented through dedicated pages, making the complete service ecosystem easier to explore.",
    },
    {
      title: "Process-led communication",
      copy: "Step-by-step operational journeys explain how freight is planned, coordinated, tracked, delivered and reviewed.",
    },
    {
      title: "Industry-specific positioning",
      copy: "Dedicated industry communication connects logistics capabilities with the priorities of retail, manufacturing, automotive, healthcare, e-commerce and industrial businesses.",
    },
    {
      title: "Technology and visibility focus",
      copy: "The website highlights real-time tracking, transportation management, warehouse management, reporting and shipment documentation as part of the customer experience.",
    },
    {
      title: "Connected content journey",
      copy: "Relevant services are cross-linked throughout the site, encouraging visitors to explore the wider supply-chain offering.",
    },
    {
      title: "Quote-focused navigation",
      copy: "Purposefully positioned calls to action direct qualified visitors towards service discussions and quote requests.",
    },
    {
      title: "Responsive digital experience",
      copy: "Content, imagery and enquiry pathways adapt across desktop, tablet and mobile interfaces.",
    },
    {
      title: "Presentation-ready booklet",
      copy: "The booklet provides the Bridge for Freight team with a consistent tool for introductions, capability presentations and sales conversations.",
    },
  ],

  /* Same band structure as Active Coach. This brief names no software at
     all, so every entry carries a concept icon and no band opens a logo
     column. Each capability below is one of the brief's original lines,
     moved but not reworded, and used exactly once. */
  stack: [
    {
      group: "Digital experience",
      capabilities: [
        { name: "Responsive front-end development", icon: "layout" },
        { name: "Content management framework", icon: "cms" },
        { name: "Mobile-responsive layout system", icon: "mobile" },
        { name: "Custom service and industry pages", icon: "template" },
        { name: "Quote and contact form integration", icon: "form" },
        { name: "Search-friendly information architecture", icon: "search" },
        { name: "Analytics-ready implementation", icon: "analytics" },
        { name: "Performance-focused page development", icon: "gauge" },
        { name: "Cross-device experience testing", icon: "responsive" },
      ],
    },
    {
      group: "Design & communication",
      capabilities: [
        { name: "User journey planning", icon: "route" },
        { name: "Content hierarchy development", icon: "share" },
        { name: "Visual direction and page design", icon: "identity" },
        { name: "Corporate booklet design", icon: "booklet" },
        { name: "Custom icons and information graphics", icon: "template" },
        { name: "Print-ready document preparation", icon: "layers" },
      ],
    },
  ],

  results: {
    /* The drawn timeline, over a faint freight photograph. This brief
       supplied no figures, so the outcomes carry the section alone. */
    impactLayout: "timeline",
    impactBackdrop: "/images/case-bridge.webp",
    impact: [
      {
        title: "Elevated enterprise positioning",
        icon: "identity",
        copy: "The new digital identity presents Bridge for Freight with the confidence, structure and detail expected within enterprise logistics.",
      },
      {
        title: "Clearer capability communication",
        icon: "route",
        copy: "Customers can now understand individual services as well as the connections between freight, storage, distribution and final delivery.",
      },
      {
        title: "Stronger sales enablement",
        icon: "booklet",
        copy: "The corporate booklet gives the business development team a polished asset for communicating capabilities in a concise and professional format.",
      },
      {
        title: "More informed enquiries",
        icon: "form",
        copy: "Detailed service, process and industry content helps prospective customers develop a stronger understanding before initiating contact.",
      },
      {
        title: "Consistent brand presentation",
        icon: "template",
        copy: "The website and booklet now operate through one visual system, content hierarchy and communication style.",
      },
      {
        title: "Scalable digital foundation",
        icon: "layers",
        copy: "The structured website framework creates room for future services, industries, insights and operational content as the company continues to expand.",
      },
    ],
  },

  /* Real captures, same treatment as the other studies: paired desktop
     and mobile screens on the device carousel, then the booklet pages on
     plates. The three text-index groups this study used to carry are
     folded into one "Also produced" list at the end, holding only what
     is not shown above.

     The middle combo is the one pair whose two screens are different
     pages — warehousing was captured on desktop, distribution on mobile
     — so its caption says so rather than claiming they match. */
  gallery: [
    {
      group: "Website — desktop and mobile",
      frame: "carousel",
      combos: [
        {
          caption: "Home — freight coordinated, delivered with precision",
          desktop: {
            src: "/gallery/bridge-for-freight/mockup-home-desktop.webp",
            alt: "Bridge for Freight homepage on desktop, headlined Freight Coordinated. Delivered with Precision. over a branded tractor trailer crossing a bridge, above a strip reading 18,400+ annual shipments, US and Canada, 99.2% on-time delivery and 8+ years operating",
            width: 2890,
            height: 1598,
          },
          phone: {
            src: "/gallery/bridge-for-freight/mockup-home.webp",
            alt: "The same Bridge for Freight homepage on mobile, the headline stacked above a full-width Request a Quote button",
            width: 580,
            height: 1070,
          },
        },
        {
          caption: "Services — warehousing on desktop, distribution on mobile",
          desktop: {
            src: "/gallery/bridge-for-freight/mockup-warehousing-desktop.webp",
            alt: "Bridge for Freight warehousing and storage page on desktop, the service copy set against a tractor unit photograph, with 4.2M sq ft under management, 18 strategic locations and 99.7% inventory accuracy",
            width: 2872,
            height: 1670,
          },
          phone: {
            src: "/gallery/bridge-for-freight/mockup-distribution.webp",
            alt: "The Bridge for Freight distribution page on mobile, headlined Distribution Built to Scale, with 34 hub facilities, 280+ delivery routes, 99.2% on-time outbound and 48hr max network transit",
            width: 580,
            height: 1050,
          },
        },
        {
          caption: "Industries — manufacturing logistics",
          desktop: {
            src: "/gallery/bridge-for-freight/mockup-manufacturing-desktop.webp",
            alt: "Bridge for Freight manufacturing logistics page on desktop, a Design Your JIT Program call to action beside a panel headed The Cost of Getting It Wrong, over a stat strip reading 98.7% on-time inbound rate, under 1hr supply event response, 340+ manufacturing clients and 24/7 operations desk coverage",
            width: 2862,
            height: 1670,
          },
          phone: {
            src: "/gallery/bridge-for-freight/mockup-manufacturing.webp",
            alt: "The same manufacturing logistics page on mobile, the stat strip reflowed into a two-column grid",
            width: 572,
            height: 1054,
          },
        },
      ],
    },
    {
      group: "Corporate booklet",
      frame: "plate",
      shots: [
        {
          src: "/gallery/bridge-for-freight/booklet-cover.webp",
          alt: "Bridge for Freight corporate booklet cover reading Where freight finds its way, connecting shippers and carriers through smarter freight coordination, over an aerial photograph of tractor trailers at a loading dock",
          caption: "Cover — where freight finds its way",
          width: 1114,
          height: 1472,
        },
        {
          src: "/gallery/bridge-for-freight/booklet-01-who-we-are.webp",
          alt: "Booklet page one, Who we are: Bridge for Freight described as a freight brokerage and logistics coordination partner, closing on four tiles reading 2,000+ annual shipments, serving North America, 97% on-time delivery and 9+ years operating",
          caption: "01 — Who we are",
          width: 1116,
          height: 1484,
        },
        {
          src: "/gallery/bridge-for-freight/booklet-03-what-makes-us-different.webp",
          alt: "Booklet page three, What makes us different: right carrier fit, clear coordination, better shipment visibility and hands-on issue support, under a photograph of a racked warehouse",
          caption: "03 — What makes us different",
          width: 1104,
          height: 1478,
        },
        {
          src: "/gallery/bridge-for-freight/booklet-04-core-services.webp",
          alt: "Booklet page four, Our core services: freight management, warehousing and storage, distribution solutions, supply-chain optimization, last-mile delivery and cross-border logistics, each with a custom line icon",
          caption: "04 — Our core services",
          width: 1120,
          height: 1496,
        },
      ],
    },
    {
      group: "Also produced",
      items: [
        "Freight management, air, sea and road service pages",
        "Supply-chain optimization and last-mile sections",
        "Cross-border logistics and customs content",
        "Remaining industry pages — retail, automotive, healthcare, e-commerce",
        "Supply-chain process presentation",
        "Quote and contact experience",
        "Remaining booklet spreads, through to the closing call to action",
      ],
    },
  ],

  closing: {
    title: "A digital platform that reflects operational intelligence",
    copy: [
      "The Bridge for Freight project centred on turning a broad logistics offering into a clear and connected business story.",
      "Through strategic content architecture, intelligent design and consistent presentation, DigiClicks created a website that allows enterprise customers to understand the company's capabilities with greater ease. The corporate booklet carries the same story into meetings and direct business conversations.",
      "The final result is a cohesive brand platform that presents Bridge for Freight as organized, informed, and equipped to coordinate modern supply chains at scale.",
    ],
  },

  seo: {
    title: "Bridge for Freight Case Study — Enterprise Logistics Website | DigiClicks",
    description:
      "How DigiClicks turned a broad enterprise logistics offering — road, air, sea, warehousing, distribution and last-mile — into one connected website and corporate booklet.",
  },
};
