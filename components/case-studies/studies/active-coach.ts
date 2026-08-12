import type { CaseStudy } from "../types";

/* ————————————————————————————————————————————————————————————————
   ACTIVE COACH — website, SEO, paid ads, social, booklet, lead gen.
   The only study in the set with client-supplied performance figures;
   every number below comes from the approved brief verbatim.
   ———————————————————————————————————————————————————————————————— */

export const activeCoach: CaseStudy = {
  slug: "active-coach",
  client: "Active Coach",
  title: "Building a connected digital growth engine for Active Coach",
  overview: [
    "Active Coach collaborated with DGClicks to enhance their digital presence. The goal was to build a connected brand ecosystem that could present the company professionally, support customer decisions, strengthen search visibility, and generate qualified enquiries.",
    "Our engagement combined website design and development, a premium booklet, social media management, search engine optimization, paid advertising, and lead generation. Every touchpoint was designed to communicate the same promise: comfortable, dependable, professionally managed group transportation.",
  ],
  meta: [
    { label: "Industry", value: "Luxury charter transportation & group travel" },
    { label: "Duration", value: "Ongoing" },
    {
      label: "Services delivered",
      value:
        "Website design & development, SEO, paid advertising, social media, lead generation, corporate booklet",
    },
    {
      label: "Project live link",
      value: "activecoach.ca",
      href: "https://activecoach.ca/",
    },
  ],

  image: "/activecoach.png",
  imageAlt: "Active Coach motor coach photographed on an Ontario road",
  logo: "/logos/active-coach.png",

  excerpt:
    "Website, SEO, paid media, social and lead generation built as one growth system — 386+ qualified leads and 82% more organic traffic.",
  tags: ["Website", "SEO", "Paid advertising", "Social media", "Lead generation"],
  sector: "Charter transportation",

  /* What the client sells, as enumerated in their own brief. */
  clientServices: [
    "Corporate travel",
    "Airport transfers",
    "Weddings",
    "School trips",
    "Sports transportation",
    "Shuttle services",
    "Sightseeing tours",
    "Private group journeys",
  ],

  about: {
    intro: [
      "Active Coach is a premium charter transportation provider serving Toronto, the Greater Toronto Area, Ontario, and select cross-border routes.",
      "The company supports corporate travel, airport transfers, weddings, school trips, sports transportation, shuttle services, sightseeing tours, and private group journeys.",
    ],
    businessOverview: [
      "They provide professionally managed group transportation through experienced drivers, a modern fleet, flexible trip planning, and a strong focus on comfort and reliability.",
      "Its vehicle range supports smaller executive groups as well as larger passenger requirements.",
    ],
  },

  /* The six growth priorities in the brief each name a gap and the work
     that answered it, so they read better as a facing ledger than as two
     separate sections. Every pair below is the brief's own wording,
     re-filed — the left column from the growth priorities and key
     challenges, the right from the focus areas and implementation list. */
  challengeSolutionLayout: "merged",

  challenges: {
    lead: [
      "Active Coach wanted to elevate their brand presentation that matched the quality of its transportation service. The company needed a digital platform that could organize a broad service portfolio, showcase its fleet, communicate trust, and guide visitors naturally towards requesting a quote.",
      "The project also required consistency across every customer touchpoint. The website, booklet, social content, search presence, and paid campaigns needed to feel like one brand rather than separate marketing activities.",
    ],
    pairs: [
      {
        title: "A broad service portfolio",
        challenge:
          "Corporate travel, weddings, airport transfers, school trips, sports travel, shuttles and sightseeing all had to be presented through one simple customer journey.",
        solution:
          "Service-specific customer journeys. Dedicated service pages built around customer intent, so corporate teams, families, schools, event planners and travel groups find the information relevant to their trip.",
      },
      {
        title: "A brand that matched the service",
        challenge:
          "The company needed a refined identity suited to individual and corporate clients, consistent across every customer touchpoint.",
        solution:
          "Integrated brand communication. The website, booklet, social media content and campaign creatives all follow one consistent visual and verbal direction.",
      },
      {
        title: "Choosing the right vehicle",
        challenge:
          "Visitors had to be able to compare vehicle options and judge suitability for their group before making contact.",
        solution:
          "Fleet and amenity presentation. Vehicle options, passenger capacities, onboard amenities and ideal use cases are presented clearly to simplify the selection process.",
      },
      {
        title: "Visibility on high-intent searches",
        challenge:
          "Customers actively searching for charter transportation had to be able to find the company at the moment of intent.",
        solution:
          "A search-ready content structure. On-page, technical and local SEO, with content for services, locations and travel routes supported by metadata and internal linking.",
      },
      {
        title: "Traffic that had to convert",
        challenge:
          "Website and advertising traffic needed to turn into measurable enquiries rather than anonymous visits.",
        solution:
          "A conversion-focused website. Clear navigation, visible contact options and quote-focused calls to action, with paid campaigns feeding a purpose-built enquiry journey and tracking across every step.",
      },
      {
        title: "Presence between booking cycles",
        challenge:
          "The brand needed to stay familiar across Facebook, Instagram and LinkedIn during the gaps between trips.",
        solution:
          "Managed social communication. Ongoing management across all three platforms, scheduled and reported through Meta Business Suite.",
      },
      {
        title: "Sales conversations without a leave-behind",
        challenge:
          "The team needed a professional resource to carry into meetings, partnerships and business outreach.",
        solution:
          "A premium company booklet. Designed for meetings, partnerships and presentations, carrying the same visual direction as the website.",
      },
    ],
  },

  solution: {
    overview: [
      "DGClicks developed a full-service digital and brand solution centred around visibility, credibility, and conversion.",
      "We created a modern website as the primary customer destination, then connected it with SEO, paid campaigns, social media communication, and a professionally designed company booklet.",
      "The result was a unified system. Search and advertising introduced the brand, the website explained the service and captured interest, social media maintained familiarity, and the booklet strengthened direct sales conversations.",
    ],
    approach: {
      copy: [
        "We organized Active Coach's offering around the way customers search and make decisions. Services were separated into clear categories, including corporate transportation, weddings, airport transfers, school trips, sports travel, shuttle services, and sightseeing.",
        "The visual direction combined premium travel imagery, structured layouts, concise copy, strong calls to action, and trust-building content.",
        "The website was planned for mobile-first use because transportation customers often search, compare options, and submit enquiries while coordinating a trip.",
      ],
    },
    implementation: [
      "Website strategy, information architecture, design, content, and development.",
      "Dedicated service pages built around customer intent.",
      "Fleet presentation with capacities, amenities, and use cases.",
      "Quote-focused calls to action and enquiry pathways.",
      "On-page, technical, and local SEO implementation.",
      "SEO content for services, locations, and travel routes.",
      "Social media management across Facebook, Instagram, and LinkedIn.",
      "Paid campaign setup, creative development, optimization, and lead generation.",
      "Company booklet design for meetings, partnerships, and presentations.",
      "Tracking and performance reviews across key digital channels.",
    ],
  },

  features: [
    {
      title: "Conversion-focused website",
      copy: "Clear navigation, persuasive content, visible contact options, and strategically placed calls to action guide visitors towards requesting a quote.",
    },
    {
      title: "Service-specific customer journeys",
      copy: "Focused service pages help corporate teams, families, schools, event planners, and travel groups quickly find information relevant to their trip.",
    },
    {
      title: "Fleet and amenity presentation",
      copy: "Vehicle options, passenger capacities, onboard amenities, and ideal use cases are presented clearly to simplify the selection process.",
    },
    {
      title: "Mobile-responsive experience",
      copy: "Every page remains clear, accessible, and action-oriented across desktop, tablet, and mobile devices.",
    },
    {
      title: "Search-ready content structure",
      copy: "Service pages, location relevance, route content, metadata, internal linking, and technical foundations support long-term organic visibility.",
    },
    {
      title: "Integrated brand communication",
      copy: "The website, booklet, social media content, and campaign creatives follow one consistent visual and verbal direction.",
    },
    {
      title: "Lead capture and campaign support",
      copy: "The website acts as the central destination for paid and organic traffic, with enquiry pathways designed to convert interest into qualified conversations.",
    },
  ],

  /* Split per category: `tools` are the products the brief names by
     brand and so can carry a logo; `items` are the capabilities behind
     them, which have no product and stay as text. Google Ads is the one
     mark drawn from elsewhere in the brief — the results section credits
     "386+ qualified leads generated through Google Ads campaigns" — while
     the stack's own wording for that line stays generic. */
  stack: [
    {
      group: "Website & front end",
      tools: [
        { name: "HTML5", icon: "html5" },
        { name: "CSS3", icon: "css" },
        { name: "JavaScript", icon: "javascript" },
      ],
      items: ["Responsive CMS-based website", "Mobile-first interface design"],
    },
    {
      group: "SEO & analytics",
      tools: [{ name: "Google Search Console", icon: "search-console" }],
      items: [
        "Technical SEO tools",
        "Keyword tracking",
        "Website analytics",
        "Conversion tracking",
      ],
    },
    {
      group: "Advertising",
      tools: [{ name: "Google Ads", icon: "google-ads" }],
      items: [
        "Search and social advertising platforms",
        "Audience targeting",
        "Campaign tracking",
        "Lead-generation forms",
      ],
    },
    {
      group: "Social media",
      tools: [
        { name: "Meta Business Suite", icon: "meta" },
        { name: "Facebook", icon: "facebook" },
        { name: "Instagram", icon: "instagram" },
        { name: "LinkedIn", icon: "linkedin" },
      ],
      items: ["Content scheduling", "Performance reporting"],
    },
    {
      group: "Design",
      tools: [{ name: "Adobe Creative Suite", icon: "adobe" }],
      items: [
        "Collaborative design tools",
        "Website assets",
        "Booklet design",
        "Social media creatives",
        "Advertising material",
      ],
    },
  ],

  results: {
    /* The brief's ten figures, bucketed by the channel each one measures
       so the ledger reads as a performance report rather than a wall of
       equal-weight tiles. Values and wording are unchanged. */
    kpis: [
      {
        group: "Search & organic",
        value: "82%",
        label: "Increase in organic website traffic",
      },
      {
        group: "Search & organic",
        value: "25+",
        label: "Keywords ranking on Google's first page",
      },
      {
        group: "Website & enquiries",
        value: "64%",
        label: "Increase in qualified website enquiries",
      },
      {
        group: "Website & enquiries",
        value: "50%",
        label: "Website conversion rate achieved",
      },
      {
        group: "Website & enquiries",
        value: "45%",
        label: "Increase in returning website visitors",
      },
      {
        group: "Advertising",
        value: "386+",
        label: "Qualified leads from Google Ads campaigns",
      },
      {
        group: "Advertising",
        value: "28%",
        label: "Reduction in cost per qualified lead",
      },
      {
        group: "Advertising",
        value: "152K+",
        label: "Campaign impressions generated",
      },
      {
        group: "Social",
        value: "80%",
        label: "Increase in social media reach",
      },
      {
        group: "Social",
        value: "70%",
        label: "Increase in social media engagement",
      },
    ],
    kpiNote:
      "Active Coach now has a connected marketing ecosystem designed to support both brand building and lead generation.",
    /* No impact cards: the figure ledger and the performance narrative
       below already carry this study's outcome. */
    performance: [
      "The strongest outcome is alignment.",
      "Active Coach's website, search presence, advertising, social media, and sales material now work together with a shared message and consistent visual standard.",
      "Rather than treating design, content, SEO, advertising, and social media as isolated services, DGClicks built them as one growth system. This gives Active Coach a stronger platform for ongoing visibility, customer acquisition, and market expansion.",
    ],
  },

  /* Website pages run on the device carousel, then the two creatives are
     laid out at fixed sizes and keep their own aspect on a plain plate.
     Everything we produced but cannot show stays a text index at the
     end, same as Harrier. */
  gallery: [
    {
      group: "Website — desktop and mobile",
      frame: "carousel",
      combos: [
        {
          caption: "Homepage — Elevate Your Journey, and the quote call to action",
          desktop: {
            src: "/gallery-case-study/active-coach/mockup-service-desktop.png",
            alt: "Active Coach desktop homepage with the Elevate Your Journey hero and a Get a Free Quote call to action",
            width: 2438,
            height: 1200,
          },
          phone: {
            src: "/gallery-case-study/active-coach/mockup-service.png",
            alt: "The same Active Coach homepage on mobile",
            width: 436,
            height: 764,
          },
        },
        {
          caption: "Shuttle service — Toronto and the GTA",
          desktop: {
            src: "/gallery-case-study/active-coach/mockup-shuttle-desktop.png",
            alt: "Active Coach desktop shuttle service page for Toronto and the GTA",
            width: 2444,
            height: 1194,
          },
          phone: {
            src: "/gallery-case-study/active-coach/mockup-shuttle.png",
            alt: "The same shuttle service page on mobile, listing fleet capacity, recurring schedules, GPS tracking and licensing",
            width: 432,
            height: 854,
          },
        },
        {
          caption: "Fleet — 56-passenger luxury Prevost coaches",
          desktop: {
            src: "/gallery-case-study/active-coach/mockup-fleet-desktop.png",
            alt: "Active Coach desktop fleet page presenting the 56-passenger luxury Prevost coach",
            width: 2448,
            height: 1188,
          },
          phone: {
            src: "/gallery-case-study/active-coach/mockup-fleet.png",
            alt: "The same fleet page on mobile",
            width: 436,
            height: 860,
          },
        },
      ],
    },
    {
      group: "Campaign and social creative",
      frame: "plate",
      shots: [
        {
          src: "/gallery-case-study/active-coach/linkedin-article-banner.jpg",
          alt: "LinkedIn article banner reading The Ultimate Guide to Sports Team Bus Rentals, over an Active Coach team coach outside an arena",
          caption: "LinkedIn article banner — sports team bus rentals",
          width: 1567,
          height: 882,
        },
        {
          src: "/gallery-case-study/active-coach/social-post-single-coach.jpg",
          alt: "Social post reading Here's why you need to choose a single coach, with fewer vehicles, easier coordination and better group experience over an Active Coach vehicle in downtown Toronto",
          caption: "Social post — why choose a single coach",
          width: 1080,
          height: 1350,
        },
      ],
    },
    {
      group: "Also produced",
      items: [
        "Corporate, wedding and airport transfer service pages",
        "School trip, sports travel and sightseeing service pages",
        "Quote and enquiry experience",
        "Premium company booklet",
        "SEO content for services, locations and routes",
        "Google Ads campaign creative",
        "Facebook and Instagram brand posts",
      ],
    },
  ],

  closing: {
    title: "One growth system, not six separate services",
    copy: [
      "Active Coach's website, search presence, advertising, social media, and sales material now work together with a shared message and consistent visual standard.",
      "Rather than treating design, content, SEO, advertising, and social media as isolated services, DGClicks built them as one growth system — a stronger platform for ongoing visibility, customer acquisition, and market expansion.",
    ],
  },

  seo: {
    title: "Active Coach Case Study — Website, SEO, Ads & Lead Gen | DGClicks",
    description:
      "How DGClicks built a connected digital growth engine for Active Coach: an 82% lift in organic traffic, 386+ qualified leads from Google Ads, and a 28% lower cost per qualified lead.",
  },
};
