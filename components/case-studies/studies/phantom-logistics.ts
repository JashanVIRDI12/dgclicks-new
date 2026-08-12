import type { CaseStudy } from "../types";

/* ————————————————————————————————————————————————————————————————
   PHANTOM LOGISTICS — website and corporate booklet.
   The brief frames §3 as "Business Priority / DGClicks Response",
   so the column labels are overridden rather than reworded.
   ———————————————————————————————————————————————————————————————— */

export const phantomLogistics: CaseStudy = {
  slug: "phantom-logistics",
  client: "Phantom Logistics",
  title: "Driving Phantom Logistics towards a stronger digital presence",
  overview: [
    "Phantom Logistics delivers transportation services across a wide range of freight requirements, from everyday commercial shipments to time-sensitive and specialized loads. The company needed a digital identity capable of presenting this versatility through a clear, professional, and customer-focused experience.",
    "DGClicks designed and developed a modern website supported by a professionally structured corporate booklet. Together, these assets give Phantom Logistics a consistent platform for communicating its services, operational strengths and customer commitment.",
    "The final experience brings the company's capabilities into focus while helping shippers, business partners and prospective drivers connect with the right information and take the next step confidently.",
  ],
  meta: [
    { label: "Industry", value: "Trucking, freight & logistics" },
    { label: "Duration", value: "Ongoing" },
    {
      label: "Services delivered",
      value: "Website design & development, content structuring, corporate booklet design",
    },
    {
      label: "Project live link",
      value: "phantomlogisticsinc.com",
      href: "https://phantomlogisticsinc.com/",
    },
  ],

  image: "/phantom.png",
  imageAlt: "Phantom Logistics tractor trailer at an Ontario freight terminal",
  logo: "/logos/phantom-logistics.png",

  excerpt:
    "A versatile trucking portfolio — dry van to hotshot to refrigerated — organized into a website shippers can actually navigate.",
  tags: ["Website design & development", "Content structuring", "Corporate booklet"],
  sector: "Trucking & freight",

  /* What the client sells, as enumerated in their own brief. */
  clientServices: [
    "Dry van trucking",
    "Expedited delivery",
    "Freight forwarding",
    "Freight transportation",
    "Hotshot trucking",
    "Long-haul transportation",
    "Less-than-truckload",
    "Refrigerated trucking",
    "Logistics coordination",
    "Warehousing",
  ],

  about: {
    intro: [
      "Phantom Logistics Inc. is a Canadian trucking and transportation company with locations in Truro, Nova Scotia, and Bolton, Ontario.",
      "Its operations are supported by dedicated departments for dispatch, safety, tracking, customs, and accounting.",
    ],
    businessOverview: [
      "Phantom Logistics serves businesses requiring flexible transportation options across different shipment sizes, delivery timelines and cargo conditions.",
      "Its service portfolio includes dry van trucking, expedited delivery, freight forwarding, freight transportation, hotshot trucking, long-haul transportation, less-than-truckload shipping, refrigerated trucking, logistics coordination and warehousing. The company also provides service information for businesses across Bolton, Mississauga and Toronto.",
    ],
    projectSummary: [
      "The core objective was to create a brand experience that made Phantom Logistics' wide service portfolio easy to understand and simple to access.",
      "The website was developed as the company's primary digital gateway, helping customers explore solutions, understand operational capabilities and request a quote. The corporate booklet condensed the brand story into a polished presentation format suitable for introductions, meetings and business development.",
      "Both deliverables were designed around the same visual language and communication hierarchy, creating continuity wherever the company is presented.",
    ],
  },

  /* Same facing-ledger treatment as Harrier. The brief's own column
     labels are kept — the pairs read as Business priority / DGClicks
     response either way, only the layout differs. */
  challengeSolutionLayout: "merged",

  /* Full-width category bands, matching Harrier. Phantom's brief names
     no products, so the bands carry capabilities only. */
  stackLayout: "bands",

  challenges: {
    challengeLabel: "Business priority",
    solutionLabel: "DGClicks response",
    /* The merged layout drops `solution.overview`, so the statement that
       used to open §4 leads the ledger instead and no brief copy is
       lost. The overview stays on the study for the split layout. */
    lead: [
      "DGClicks developed a customer-oriented digital system that brings clarity to a highly versatile transportation business.",
    ],
    pairs: [
      {
        title: "Organizing a broad transportation portfolio",
        challenge:
          "Phantom Logistics provides multiple trucking, freight, logistics, and warehousing services for different shipment requirements.",
        solution:
          "We created a structured service architecture that allows every capability to stand independently while remaining part of one connected transportation offering.",
      },
      {
        title: "Helping customers identify the right service",
        challenge:
          "Each customer approaches the company with a different combination of cargo type, load size, destination, and delivery timeline.",
        solution:
          "We organized service information around practical shipping needs, helping visitors move quickly towards the solution most relevant to their requirements.",
      },
      {
        title: "Communicating operational readiness",
        challenge:
          "Prospective customers value clear access to dispatch, tracking, safety and service information throughout the transportation journey.",
        solution:
          "We incorporated visible operational touchpoints and enquiry pathways that reinforce accessibility, coordination and customer support.",
      },
      {
        title: "Presenting specialized capabilities",
        challenge:
          "Services such as expedited, hotshot, refrigerated, LTL and long-haul transportation require distinct communication.",
        solution:
          "We developed dedicated service sections that explain the purpose, application and value of each transportation option.",
      },
      {
        title: "Supporting regional discovery",
        challenge:
          "Phantom Logistics serves customers across multiple Canadian business centres and required location-relevant service communication.",
        solution:
          "We created a scalable website structure that connects individual service capabilities with key service areas and regional customer intent.",
      },
      {
        title: "Strengthening business presentations",
        challenge:
          "The company needed a concise and visually polished resource for client meetings, service introductions and partnership conversations.",
        solution:
          "We designed a corporate booklet that presents the company's capabilities through focused messaging, engaging visuals and a clear progression from introduction to enquiry.",
      },
    ],
  },

  solution: {
    overview: [
      "DGClicks developed a customer-oriented digital system that brings clarity to a highly versatile transportation business.",
      "The website was shaped around three essential customer questions: what transportation services are available, which solution fits the shipment, and how the customer connects with the right team. This framework informed the website hierarchy, page structure, navigation, and call-to-action strategy.",
      "The corporate booklet followed the same communication logic, transforming the wider service offering into a concise sales narrative that the Phantom Logistics team can use across direct business interactions.",
    ],
    approach: {
      copy: [
        "We began by mapping the company's services into clear categories based on shipment type, delivery priority, equipment requirements and transportation distance.",
        "Core trucking solutions were given dedicated space, while supporting areas such as logistics coordination, freight forwarding, warehousing, safety, careers and service locations were integrated into the wider customer journey.",
        "The content was written in an approachable Canadian business tone, balancing operational confidence with straightforward communication.",
      ],
    },
    implementation: [
      "The website combines strong logistics imagery, clear typography, structured information blocks and prominent enquiry options.",
      "Service pages guide customers through relevant capabilities, while quote forms create a direct path from research to conversation. Department-specific contact information makes dispatch, tracking, safety and accounting functions easier to reach.",
      "The responsive layout ensures consistent access across desktop, tablet and mobile devices. The booklet extends the same brand experience into a practical presentation asset for sales and relationship building.",
    ],
  },

  features: [
    {
      title: "Detailed service navigation",
      copy: "Dedicated pages provide focused information for dry van, expedited, hotshot, long-haul, LTL, refrigerated and general freight transportation.",
    },
    {
      title: "Shipment-focused content journey",
      copy: "Services are presented according to practical customer considerations, including cargo type, load size, delivery timeline and handling requirements.",
    },
    {
      title: "Operational contact access",
      copy: "Clear contact pathways connect customers with relevant departments, including dispatch, tracking, safety and accounting.",
    },
    {
      title: "Regional service architecture",
      copy: "Location-based content supports service discovery across key markets such as Bolton, Mississauga and Toronto.",
    },
    {
      title: "Career communication",
      copy: "A dedicated careers section presents opportunities for professional drivers and outlines key role responsibilities.",
    },
  ],

  /* Same band structure as Harrier. Phantom's brief names no software
     at all, so every entry carries a concept icon and no band opens a
     logo column. Each capability below is one of the brief's original
     lines, moved but not reworded, and used exactly once. */
  stack: [
    {
      group: "Website development",
      capabilities: [
        { name: "Responsive front-end development", icon: "responsive" },
        { name: "Content management system", icon: "cms" },
        { name: "Mobile-first interface planning", icon: "mobile" },
        { name: "Custom service-page structure", icon: "template" },
        { name: "Quote and contact-form integration", icon: "form" },
        { name: "Location-focused content architecture", icon: "route" },
        { name: "Search-friendly page hierarchy", icon: "search" },
        { name: "Analytics-ready implementation", icon: "analytics" },
        { name: "Cross-device performance testing", icon: "gauge" },
      ],
    },
    {
      group: "Design & communication",
      capabilities: [
        { name: "User journey mapping", icon: "route" },
        { name: "Content architecture", icon: "share" },
        { name: "Visual interface design", icon: "layout" },
        { name: "Corporate booklet design", icon: "booklet" },
        { name: "Custom page layouts", icon: "template" },
        { name: "Print-ready artwork preparation", icon: "layers" },
        { name: "Brand consistency guidelines", icon: "identity" },
        { name: "Information hierarchy development", icon: "cms" },
      ],
    },
  ],

  results: {
    /* Same drawn timeline as Harrier, over a faint freight photograph. */
    impactLayout: "timeline",
    impactBackdrop: "/phantom.png",
    impact: [
      {
        title: "Clearer service discovery",
        icon: "search",
        copy: "Customers can explore an extensive transportation portfolio through a structured and intuitive navigation system.",
      },
      {
        title: "Stronger market presentation",
        icon: "identity",
        copy: "The website gives Phantom Logistics a professional digital identity aligned with the scale and versatility of its services.",
      },
      {
        title: "More relevant customer journeys",
        icon: "route",
        copy: "Dedicated pages help customers connect their specific shipping requirements with the appropriate transportation solution.",
      },
      {
        title: "Improved enquiry readiness",
        icon: "form",
        copy: "Visible quote prompts and department contacts provide direct routes for service conversations and operational communication.",
      },
      {
        title: "Greater sales consistency",
        icon: "booklet",
        copy: "The corporate booklet gives the business development team a unified resource for presenting services and company capabilities.",
      },
      {
        title: "Scalable communication foundation",
        icon: "layers",
        copy: "The website structure supports the future addition of service locations, transportation solutions, career opportunities and company updates.",
      },
    ],
  },

  /* Real captures, same treatment as Harrier: paired desktop and mobile
     screens on the device carousel, then the booklet pages on plates.
     The three text-index groups this study used to carry are folded into
     one "Also produced" list at the end, holding only what is not shown
     above. */
  gallery: [
    {
      group: "Website — desktop and mobile",
      frame: "carousel",
      combos: [
        {
          caption: "Trucking services — the portfolio landing",
          desktop: {
            src: "/gallery-case-study/phantom/mockup-services-desktop.png",
            alt: "Phantom Logistics trucking services page on desktop, headlined Trucking Services over two Freightliner tractors, with the founded 2017 wordmark and a Located in Truro marker",
            width: 2910,
            height: 1248,
          },
          phone: {
            src: "/gallery-case-study/phantom/mockup-services.png",
            alt: "The same Phantom Logistics trucking services page on mobile, with Call Us Now and Send Us A Message fixed to the foot of the screen",
            width: 592,
            height: 1030,
          },
        },
        {
          caption: "Service cards — expedited beside dry van",
          desktop: {
            src: "/gallery-case-study/phantom/mockup-service-cards-desktop.png",
            alt: "Phantom Logistics services section on desktop, expedited trucking and dry van trucking presented as facing black and white panels, each closing on a Learn More button",
            width: 2896,
            height: 1574,
          },
          phone: {
            src: "/gallery-case-study/phantom/mockup-service-cards.png",
            alt: "The same services section on mobile, the expedited trucking panel stacked under the section title",
            width: 586,
            height: 1154,
          },
        },
        {
          caption: "Long-haul trucking — through to Get a quote",
          desktop: {
            src: "/gallery-case-study/phantom/mockup-long-haul-desktop.png",
            alt: "Phantom Logistics long-haul trucking page on desktop, a tractor trailer at sunrise beside the service copy and a Get A Quote button",
            width: 2904,
            height: 1632,
          },
          phone: {
            src: "/gallery-case-study/phantom/mockup-long-haul.png",
            alt: "The same long-haul trucking page on mobile",
            width: 592,
            height: 1162,
          },
        },
      ],
    },
    {
      group: "Corporate booklet",
      frame: "plate",
      shots: [
        {
          src: "/gallery-case-study/phantom/booklet-cover.png",
          alt: "Phantom Logistics corporate booklet cover, the company name over a branded trailer photographed against mountains, marked Founded 2017",
          caption: "Cover — Phantom Logistics, founded 2017",
          width: 1110,
          height: 1464,
        },
        {
          src: "/gallery-case-study/phantom/booklet-01-about.png",
          alt: "Booklet page one, About our company: a brief story about the company, covering five years in the transportation industry and a commitment to on-time performance",
          caption: "01 — About our company",
          width: 1120,
          height: 1474,
        },
        {
          src: "/gallery-case-study/phantom/booklet-02-vision-mission.png",
          alt: "Booklet page two, Vision and Mission: the vision statement above four numbered mission points covering safe delivery, cost-effective solutions, professionalism and technology",
          caption: "02 — Vision and mission",
          width: 1116,
          height: 1472,
        },
        {
          src: "/gallery-case-study/phantom/booklet-03-why-choose-us.png",
          alt: "Booklet page three, Why choose us: diverse fleet, fast delivery, nationwide coverage and secure handling shown as four labelled pills over a photograph of a Phantom Logistics tractor trailer",
          caption: "03 — Why choose us",
          width: 1116,
          height: 1472,
        },
      ],
    },
    {
      group: "Also produced",
      items: [
        "Homepage and opening banner",
        "Dry van, refrigerated and hotshot service pages",
        "LTL and freight forwarding sections",
        "Regional pages for Bolton, Mississauga and Toronto",
        "Quote request experience",
        "Department contact information",
        "Careers and driver recruitment page",
        "Remaining booklet spreads — service portfolio, warehousing and contact",
      ],
    },
  ],

  closing: {
    title: "A brand experience built around accessibility",
    copy: [
      "The Phantom Logistics project focused on making a versatile transportation business easier to understand, explore, and engage with.",
      "Through intelligent service organization, responsive design and purposeful content, DGClicks created a website that connects customers with relevant information at every stage of their decision journey.","The corporate booklet carries the same clarity into direct business conversations, giving Phantom Logistics a consistent and professional identity across digital and presentation environments.",
      "The completed platform reflects a company equipped to handle diverse transportation requirements while remaining accessible, responsive, and ready to move business forward.",
    ],
  },

  seo: {
    title: "Phantom Logistics Case Study — Trucking Website & Booklet | DGClicks",
    description:
      "How DGClicks organized a broad trucking and freight portfolio into a clear, quote-focused website and a corporate booklet for Phantom Logistics Inc.",
  },
};
