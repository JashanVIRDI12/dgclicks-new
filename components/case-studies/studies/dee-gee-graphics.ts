import type { CaseStudy } from "../types";
import type { ScaleEntry } from "../ecosystem/types";

/* ————————————————————————————————————————————————————————————————
   §06 — what the ecosystem has shipped.

   Declared up here because two surfaces read it and they must never
   disagree: §06 renders all three fields, and `results.kpis` below is
   derived from `value` and `label` so the /case-studies index card
   shows the same figures. Each entry keeps its figure and the brief's
   paragraph about it on one object — they are a pair in the brief and
   they are rendered as a pair.
   ———————————————————————————————————————————————————————————————— */
const SCALE: readonly ScaleEntry[] = [
  {
    value: "100+",
    label: "customers served",
    copy: "Dee Gee Graphics has supported businesses across logistics, construction, retail, restaurants, healthcare, real estate, corporate services and events. Its customer base reflects the company's ability to adapt to different industries while maintaining reliable service and production quality.",
  },
  {
    value: "999+",
    label: "projects delivered",
    copy: "The portfolio includes vehicle graphics, signs, print products, branded garments, websites, digital assets and marketing campaigns. This project volume has helped the team build practical expertise across a broad range of business requirements and production environments.",
  },
  {
    /* The brief states this one as coverage rather than a count, so it
       is not dressed up as a number. "2 countries" would be a figure
       the client never gave and one nobody is impressed by. */
    value: "CA + US",
    label: "markets covered",
    copy: "From its Ontario base, Dee Gee Graphics supports local, regional and cross-border requirements, working with independent businesses, growing organizations and established companies seeking dependable creative and production support.",
  },
];

/* ————————————————————————————————————————————————————————————————
   DEE GEE GRAPHICS — the parent company behind DigiClicks, and the
   only study on the site that is not a client engagement.

   Its brief documents a business structure rather than a project, so
   this is the one study carrying an `ecosystem` block: that block's
   presence routes the page to `EcosystemExperience`, which lays the
   fields below out around the physical / digital split instead of
   running the standard nine sections. See
   `components/case-studies/ecosystem/types.ts`.

   Field → section, on that renderer:
     overview, meta            → hero
     ecosystem.units/.combined → §01 Two units, one company
     about                     → §02 About Dee Gee Graphics
     challenges.pairs          → §03 Benefits of the ecosystem
     solution.overview + stack → §04 The capability matrix
     solution.approach + features → §05 How we work
     ecosystem.scale (SCALE)   → §06 Business scale and impact
     gallery                   → §07 Project gallery
     closing                   → §08

   Every figure and every claim below is the client brief's own; no
   price, testimonial or performance number has been added to it.
   ———————————————————————————————————————————————————————————————— */

export const deeGeeGraphics: CaseStudy = {
  slug: "dee-gee-graphics",
  client: "Dee Gee Graphics",
  title: "From printing to digital solutions, we provide it all",
  overview: [
    "Dee Gee Graphics is the parent company behind DigiClicks, bringing physical branding, commercial printing and digital marketing under one connected business ecosystem.",
    "Based in Caledon, Ontario, the company serves businesses across Canada and the United States with solutions designed to improve visibility, strengthen recognition and create consistent customer experiences.",
  ],
  meta: [
    { label: "Industry", value: "Printing, signage, branding & digital services" },
    { label: "Headquarters", value: "Caledon, Ontario" },
    { label: "Markets served", value: "Canada and the United States" },
    { label: "Customers served", value: "100+" },
    { label: "Projects delivered", value: "999+" },
    {
      label: "Website",
      value: "deegeegraphics.com",
      href: "https://deegeegraphics.com/",
    },
  ],

  /* The gold wordmark, not a photograph. This study is the company
     itself rather than a project, so the card carries its brand mark —
     and `imageFit: "contain"` is what keeps the 800 × 102 artwork
     whole instead of cover-cropping it to two enormous letters. Link
     previews get the lookbook cover instead, since a transparent
     wordmark makes a thin Open Graph card. */
  image: "/logos/dee-gee-graphics.webp",
  imageFit: "contain",
  imageAlt: "The Dee Gee Graphics wordmark in gold",
  shareImage: "/gallery/deegeegraphics/lookbook-cover-wide.webp",
  logo: "/logos/dee-gee-graphics.webp",
  logoDark: true,

  excerpt:
    "Our own parent company: one business, two specialized units — physical branding and commercial print alongside websites, search and paid growth.",
  tags: ["Print & signage", "Vehicle wraps", "Branding", "Digital growth"],
  sector: "Print, signage & digital",

  about: {
    intro: [
      "Dee Gee Graphics is a full-service printing, signage and visual branding company working with businesses across a wide range of industries.",
      "Its services include vehicle wraps, fleet graphics, storefront signs, channel letters, wall murals, window graphics, corporate stationery, garments, decals, labels and wide-format displays.",
    ],
    businessOverview: [
      "Design, production and installation are coordinated through one team, allowing creative concepts to move efficiently from planning to final execution.",
      "Years of working directly with business owners also gave the company a deeper understanding of what brands need beyond physical production. DigiClicks was established to extend that expertise into websites, search, social media, paid campaigns and digital growth.",
    ],
  },

  /* §03. The brief frames this section as business advantage against
     value delivered — not as a problem and a fix — and the column
     labels below are what keep the renderer from reading it as one. */
  challenges: {
    lead: [
      "Brands lose consistency the moment print, signage and digital are handled by separate suppliers. The integrated ecosystem exists to close that gap — and these are the six things it buys a business.",
    ],
    challengeLabel: "Business advantage",
    solutionLabel: "Value delivered",
    pairs: [
      {
        title: "Consistent brand direction",
        challenge:
          "Print, signage and digital assets are created with one shared understanding of the brand.",
        solution:
          "Customers encounter a recognizable identity across physical and online platforms.",
      },
      {
        title: "Broader customer visibility",
        challenge:
          "Physical branding attracts attention in real-world environments, while digital marketing expands reach online.",
        solution:
          "Businesses can stay visible across roads, storefronts, search engines and social platforms.",
      },
      {
        title: "Coordinated project management",
        challenge:
          "Connected teams can manage multiple creative and marketing requirements together.",
        solution:
          "Clients benefit from clearer communication and smoother project coordination.",
      },
      {
        title: "Practical creative execution",
        challenge:
          "Design decisions are informed by production requirements, installation conditions and digital usability.",
        solution:
          "Creative concepts remain visually strong and functional in their intended environment.",
      },
      {
        title: "Flexible service scope",
        challenge:
          "Businesses can engage for a single requirement or a complete branding initiative.",
        solution:
          "The relationship can expand as the company adds vehicles, locations, products or marketing channels.",
      },
      {
        title: "Commercial experience",
        challenge:
          "The team has completed projects across different industries, formats and business environments.",
        solution:
          "Recommendations are grounded in practical experience rather than design theory alone.",
      },
    ],
  },

  solution: {
    /* §04 lead — the brief's own summary of what each half of the
       service list is for. */
    overview: [
      "The company carries two catalogues of service, and a business can draw on either or both.",
      "The physical services strengthen visibility across vehicles, locations, teams and customer-facing spaces. The digital services build discoverability, engage audiences and generate qualified opportunities online.",
    ],
    /* §05 lead. The six stages themselves are `features` below — they
       are the section's content, not a checklist under a paragraph.

       No `implementation`: this study documents a company, not a
       project, so there is no build to describe. The scale narrative
       that used to sit here now lives beside its own figure in SCALE. */
    approach: {
      copy: [
        "Every engagement moves through the same six stages, whether it starts as a single sign or a complete branding programme.",
      ],
    },
  },

  /* §05 — the six stages of the working method, in order. The spine
     that carries them runs gold to azure across exactly this run, so
     the order is meaningful: it starts in the shop and ends online. */
  features: [
    {
      title: "Understand",
      copy: "We review the business, its audience, its objectives and its current brand presence.",
    },
    {
      title: "Plan",
      copy: "The team identifies the right combination of creative, production and digital requirements.",
    },
    {
      title: "Design",
      copy: "Concepts are developed specifically for the formats in which they will appear.",
    },
    {
      title: "Execute",
      copy: "Physical assets move into production and installation; digital platforms and campaigns are built for launch.",
    },
    {
      title: "Align",
      copy: "Every deliverable is reviewed for consistency across visual identity, messaging and customer experience.",
    },
    {
      title: "Support",
      copy: "The relationship continues through recurring print, campaign management, website updates and expansion.",
    },
  ],

  /* §04 — read as a 2 × 2 capability board, taken in pairs: the first
     group of each pair is the physical column, the second the digital
     one. Row headings live in `ecosystem.matrixRows`. Reordering these
     four changes which side of the board a group lands on.

     `services` rather than `items`: each one carries its own drawn mark
     from `ecosystem/service-icons.tsx`, and no mark repeats across the
     four quadrants. Icon names are checked against the `ServiceIcon`
     union, so a typo is a build error rather than a blank tile. */
  stack: [
    {
      group: "Print, signage & physical branding",
      groupNote:
        "Everything a brand needs to occupy physical space — on the road, on the building, on the team.",
      services: [
        { name: "Commercial vehicle wraps", icon: "van" },
        { name: "Fleet graphics", icon: "fleet" },
        { name: "Storefront signage", icon: "storefront" },
        { name: "Channel letters", icon: "channel-letters" },
        { name: "Window & floor graphics", icon: "window" },
        { name: "Wall murals", icon: "mural" },
        { name: "Wide-format displays", icon: "banner" },
        { name: "Business cards & stationery", icon: "card" },
        { name: "Custom garments", icon: "garment" },
        { name: "Decals & labels", icon: "label" },
        { name: "Installation support", icon: "ladder" },
        { name: "Shipping — Canada & USA", icon: "parcel" },
      ],
    },
    {
      group: "Digital services",
      groupNote:
        "Everything that makes the same brand findable, credible and worth contacting online.",
      services: [
        { name: "Website design & development", icon: "browser" },
        { name: "Search engine optimization", icon: "seo" },
        { name: "Social media management", icon: "social" },
        { name: "Paid media campaigns", icon: "megaphone" },
        { name: "Content strategy", icon: "content" },
        { name: "Lead generation", icon: "funnel" },
        { name: "Landing page development", icon: "landing" },
        { name: "Performance reporting", icon: "report" },
        { name: "Marketing automation", icon: "automation" },
        { name: "AI enablement", icon: "ai" },
        { name: "Ongoing digital support", icon: "support" },
      ],
    },
    {
      group: "Production capabilities",
      groupNote: "The floor the printed work is actually made on.",
      services: [
        { name: "Wide-format printing", icon: "printer" },
        { name: "Vehicle wrap preparation", icon: "vinyl-roll" },
        { name: "Sign fabrication", icon: "fabrication" },
        { name: "Graphic finishing", icon: "scissors" },
        { name: "Garment printing", icon: "heat-press" },
        { name: "Artwork proofing", icon: "proof" },
        { name: "Material selection", icon: "swatch" },
        { name: "Installation coordination", icon: "schedule" },
        { name: "Quality control", icon: "shield-check" },
      ],
    },
    {
      group: "Digital capabilities",
      groupNote: "The platforms and instrumentation the digital work runs on.",
      services: [
        { name: "Responsive website development", icon: "responsive" },
        { name: "Content management systems", icon: "cms" },
        { name: "Search-friendly site structure", icon: "sitemap" },
        { name: "Analytics & conversion tracking", icon: "target" },
        { name: "Social media platforms", icon: "platforms" },
        { name: "Advertising tools", icon: "sliders" },
        { name: "Lead capture systems", icon: "form" },
        { name: "Campaign reporting", icon: "campaign-report" },
        { name: "AI-supported workflows", icon: "ai-flow" },
      ],
    },
  ],

  /* Derived from SCALE, never retyped: the /case-studies index card
     reads `kpis`, §06 reads `ecosystem.scale`, and both show the same
     three figures because there is only one place to change them. */
  results: {
    kpis: SCALE.map(({ value, label }) => ({ value, label })),
    kpiNote:
      "Business scale, measured by the work the ecosystem has actually shipped.",
  },

  gallery: [
    {
      group: "The company lookbook",
      frame: "lookbook",
      shots: [
        {
          src: "/gallery/deegeegraphics/lookbook-01-cover.webp",
          alt: "Lookbook cover: gold foil DG monogram on a black patterned ground",
          width: 2550,
          height: 3300,
          caption: "Cover — Premium Print & Signage Lookbook",
        },
        {
          src: "/gallery/deegeegraphics/lookbook-02-storefront.webp",
          alt: "Full-bleed photograph of the illuminated Dee Gee Graphics shopfront at dusk",
          width: 2550,
          height: 3300,
          caption: "The shopfront, lit — the company's own illuminated sign",
        },
        {
          src: "/gallery/deegeegraphics/lookbook-03-contents.webp",
          alt: "Lookbook table of contents set in gold on black beside a photograph of the storefront sign",
          width: 2550,
          height: 3300,
          caption: "Contents — services, wraps, signs, garments, stationery",
        },
        {
          src: "/gallery/deegeegraphics/lookbook-04-about.webp",
          alt: "About us spread: reception photograph, company history and three differentiator panels",
          width: 2550,
          height: 3300,
          caption: "About us, and what sets the shop apart",
        },
        {
          src: "/gallery/deegeegraphics/lookbook-05-production.webp",
          alt: "Photograph of the Dee Gee Graphics print room with wide-format and production presses",
          width: 2550,
          height: 3300,
          caption: "The print room — wide-format, production press, finishing",
        },
        {
          src: "/gallery/deegeegraphics/lookbook-06-studio.webp",
          alt: "Photograph of a designer at work with colour swatch books and a laptop",
          width: 2550,
          height: 3300,
          caption: "Artwork and material selection at the bench",
        },
      ],
    },
    {
      group: "The website",
      frame: "carousel",
      combos: [
        {
          caption: "Home — the print, signs and vehicle wrap offer",
          desktop: {
            src: "/gallery/deegeegraphics/site-home-desktop.webp",
            alt: "deegeegraphics.com home page on desktop",
            width: 2936,
            height: 1586,
          },
          phone: {
            src: "/gallery/deegeegraphics/site-home-phone.webp",
            alt: "deegeegraphics.com home page on a phone",
            width: 474,
            height: 940,
          },
        },
        {
          caption: "Vehicle wraps & fleet graphics — the service page",
          desktop: {
            src: "/gallery/deegeegraphics/site-wraps-desktop.webp",
            alt: "The vehicle wraps and fleet graphics service page on desktop",
            width: 2930,
            height: 1598,
          },
          phone: {
            src: "/gallery/deegeegraphics/site-wraps-phone.webp",
            alt: "The vehicle wraps and fleet graphics service page on a phone",
            width: 484,
            height: 936,
          },
        },
        {
          caption: "Project archive — 70 projects across five categories",
          desktop: {
            src: "/gallery/deegeegraphics/site-projects-desktop.webp",
            alt: "The project archive page on desktop, with folders for storefronts, van wraps, truck wraps, labels and pamphlets",
            width: 2938,
            height: 1594,
          },
          phone: {
            src: "/gallery/deegeegraphics/site-projects-phone.webp",
            alt: "The project archive page on a phone",
            width: 590,
            height: 1032,
          },
        },
      ],
    },
    /* One closing index, the same shape every other study ends its
       gallery on. The brief lists this work across three headings —
       physical branding, digital work, behind the scenes — but §04
       already enumerates every service in full, so repeating all
       twenty-five here read as a wall rather than a gallery. These are
       the main artefacts from each, paired where the brief pairs them. */
    {
      group: "Also produced",
      items: [
        "Vehicle wraps and fleet graphics",
        "Storefront signs and channel letters",
        "Window graphics and wall murals",
        "Printed stationery and branded apparel",
        "Decals and labels",
        "Landing pages and lead-generation funnels",
        "Social media and paid advertising creative",
        "Artwork preparation and print production",
        "On-site vehicle and sign installation",
      ],
    },
  ],

  closing: {
    title: "One business ecosystem for modern brand building",
    copy: [
      "Dee Gee Graphics and DigiClicks give businesses access to physical branding, print production and digital growth through one connected company.",
      "The structure combines hands-on production capability with website development and marketing expertise, allowing brands to maintain a consistent presence across every major customer touchpoint.",
      "Backed by 100+ customers and 999+ delivered projects, the ecosystem is built to support businesses looking for practical execution, creative consistency and room to grow.",
    ],
  },

  /* ——— the block that makes this study its own document ——— */
  ecosystem: {
    units: [
      {
        side: "physical",
        name: "Dee Gee Graphics",
        kicker: "The physical half",
        role: "Dee Gee Graphics manages the physical expression of a brand. Its work appears across commercial vehicles, storefronts, workplaces, events, uniforms, packaging and printed marketing materials.",
        surfaces: [
          "Vehicle wraps",
          "Fleet graphics",
          "Storefront signs",
          "Channel letters",
          "Wall murals",
          "Window graphics",
          "Corporate stationery",
          "Custom garments",
          "Decals & labels",
          "Wide-format displays",
        ],
      },
      {
        side: "digital",
        name: "DigiClicks",
        kicker: "The digital half",
        role: "DigiClicks manages the digital presence and growth of a brand. Its services include website design and development, search engine optimization, social media management, paid advertising, content development, lead generation and digital strategy.",
        surfaces: [
          "Website design & build",
          "Search engine optimization",
          "Social media management",
          "Paid advertising",
          "Content development",
          "Lead generation",
          "Landing pages",
          "Performance reporting",
          "Marketing automation",
          "AI enablement",
        ],
      },
    ],
    combined: {
      title: "The combined model",
      copy: [
        "The two units allow businesses to access specialized creative, production and marketing capabilities through one wider relationship.",
        "This makes it possible to carry a single identity across a website, vehicle fleet, storefront, company booklet, apparel and digital campaign without losing consistency between formats.",
      ],
      /* Ordered physical → digital: the chain is tinted along that
         ramp, so this order is the argument, not a list. */
      touchpoints: [
        "Vehicle fleet",
        "Storefront",
        "Company booklet",
        "Apparel",
        "Website",
        "Digital campaign",
      ],
    },
    matrixRows: ["What the company sells", "What it runs to deliver it"],
    scale: SCALE,
    plate: {
      src: "/gallery/deegeegraphics/lookbook-01-cover.webp",
      alt: "The Dee Gee Graphics lookbook cover — a gold foil DG monogram on a black patterned ground",
      width: 2550,
      height: 3300,
      caption:
        "The cover of the company's own Premium Print & Signage Lookbook — the mark it puts on everything else.",
    },
  },

  seo: {
    title: "Dee Gee Graphics — Print, Signage & Digital Ecosystem | DigiClicks",
    description:
      "Dee Gee Graphics is the parent company behind DigiClicks — vehicle wraps, signage and commercial print alongside websites, SEO and paid growth. 100+ customers, 999+ projects delivered.",
  },
};
