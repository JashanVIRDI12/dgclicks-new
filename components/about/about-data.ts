/* ————————————————————————————————————————————————————————————————
   ABOUT — the content.

   The page tells one true story: DigiClicks grew out of Dee Gee
   Graphics, a Caledon print and vehicle-wrap shop, and carries what
   the road taught it into websites, search, social and paid work.
   Every fact here comes from the Dee Gee Graphics brief
   (components/case-studies/studies/dee-gee-graphics.ts) or its
   lookbook: founded 2018, began with commercial vehicle wraps, 3M
   certified installers, Avery Dennison and KPMF films, 100+ customers,
   999+ projects, Canada and the United States. No other figures.
   ———————————————————————————————————————————————————————————————— */

/* — The wrap (hero): four beats, in scroll order — */
export const STORY: ReadonlyArray<{ heading: string; line: string }> = [
  {
    heading: "Before the websites, there were trucks.",
    line: "DigiClicks grew out of Dee Gee Graphics, a Caledon shop that started in 2018 wrapping commercial vehicles.",
  },
  {
    heading: "A wrap gets one glance at highway speed.",
    line: "In that glance it has to say who you are, what you do and how to reach you. Every panel is designed for the glance.",
  },
  {
    heading: "A van gets you noticed.",
    line: "Years on the shop floor showed us what happens next: people look you up. The brand has to be as clear on a screen as it is on the road.",
  },
  {
    heading: "Same brand. Now it gets found.",
    line: "DigiClicks takes it online: websites, search, social and paid campaigns, built with the same discipline as the vinyl.",
  },
];

/* — The trim: the parent company, and pages from its lookbook — */
export const SHOP = {
  heading: "The shop behind the studio.",
  paragraphs: [
    "Dee Gee Graphics, our parent company, opened in Caledon in 2018 wrapping commercial vehicles. It grew into storefront signs, channel letters, murals, garments and wide-format print for businesses across Canada and the United States.",
    "Design, production and installation run through one team: 3M-certified installers, Avery Dennison and KPMF films, print made in-house. More than 100 customers and 999+ projects in, it taught us to design for the place the work will actually be seen. That habit is what we brought online.",
  ],
  link: { href: "/case-studies/dee-gee-graphics", label: "The Dee Gee Graphics story" },
  pages: [
    {
      src: "/gallery/deegeegraphics/lookbook-01-cover.webp",
      alt: "Cover of the Dee Gee Graphics lookbook: “Premium print & signage lookbook” under a gold DG mark",
    },
    {
      src: "/gallery/deegeegraphics/lookbook-04-about.webp",
      alt: "Lookbook page: “About us”, founded in 2018 as a Caledon printing and design studio that began with commercial vehicle wraps",
    },
    {
      src: "/gallery/deegeegraphics/lookbook-05-production.webp",
      alt: "Lookbook page: the production room, with wide-format printers and rolls of vinyl",
    },
  ],
  slug: "LOOKBOOK  ·  8.5 × 11  ·  3-UP",
  caption: "Pages from the Dee Gee Graphics lookbook.",
} as const;

/* — The weed: what the road taught us — */
export const LESSONS: ReadonlyArray<{ road: string; rule: string; online: string }> = [
  {
    road: "On the highway, a brand gets one glance.",
    rule: "Say it in a glance.",
    online:
      "Who you are, what you do and how to reach you, readable at speed. Every homepage, ad and post we make is held to the same test.",
  },
  {
    road: "Vinyl doesn’t take revisions once it’s on the truck.",
    rule: "Measure before you cut.",
    online:
      "So every project starts with your business, your customers and your competitors, before anyone opens a design file.",
  },
  {
    road: "Fleets grow: more vehicles, more locations, more channels.",
    rule: "Built for the next one.",
    online:
      "The work doesn’t end at launch. Reporting, updates and the next campaign stay with the team that built the first one.",
  },
];

/* — The close — */
export const CLOSE = {
  heading: ["Your brand is already on the road.", "Let’s get it found."],
  line: "Tell us where you are now. We’ll come back with a free growth audit: what’s working, what’s leaking, and what we’d fix first.",
  primary: { href: "/contact", label: "Start your free growth audit" },
  secondary: { href: "/case-studies", label: "See the work" },
};
