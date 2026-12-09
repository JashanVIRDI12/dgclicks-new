import type { CaseStudy, DeviceCombo } from "../types";

const galleryPages = [
  {
    page: "services",
    caption: "Repair services and the service brief",
    subject: "Six repair service categories, from engine diagnostics to fleet maintenance",
  },
  {
    page: "prevost",
    caption: "Prevost care and coach systems",
    subject: "The Prevost care page showing a silver motorcoach against a mountain backdrop",
  },
  {
    page: "about",
    caption: "The shop and its approach to repairs",
    subject: "The About page with the Active Truck & Bus Repair mark and the shop's introduction",
  },
  {
    page: "contact",
    caption: "Guided service request and job card",
    subject: "The first step in the service request form for a truck, coach or mixed fleet",
  },
];

const gallery: DeviceCombo[] = galleryPages.map(({ page, caption, subject }) => ({
  caption,
  desktop: {
    src: `/gallery/active-truck-repair/${page}-desktop.webp`,
    alt: `${subject} on desktop`,
    width: 1440,
    height: 890,
  },
  phone: {
    src: `/gallery/active-truck-repair/${page}-phone.webp`,
    alt: `${subject} on a phone`,
    width: 540,
    height: 1149,
  },
}));

export const activeTruckRepair: CaseStudy = {
  slug: "active-truck-repair",
  client: "Active Truck & Bus Repair",
  title: "A service website for Active Truck & Bus Repair",
  overview: [
    "We built a website that helps heavy-duty truck, Prevost coach and fleet owners find the right service and prepare a repair request.",
    "The site pairs a vehicle-specific service explorer with a detailed Prevost care guide and a step-by-step job card.",
  ],
  meta: [
    { label: "Industry", value: "Heavy-duty truck & coach repair" },
    { label: "Vehicles served", value: "Trucks, Prevost coaches & mixed fleets" },
    { label: "Services delivered", value: "Website content, design & development" },
    {
      label: "Project preview",
      value: "active-truck-repair-brown.vercel.app",
      href: "https://active-truck-repair-brown.vercel.app/",
      preview: true,
    },
  ],
  image: "/images/case-studies/active-truck-repair-lg.webp",
  imageAlt: "A silver Prevost motorcoach on a mountain road beside a lake",
  headline: "Truck and coach repair, with a clear next step.",
  excerpt: "A repair website with services organised by vehicle, a guide to Prevost coach systems and a job card customers can prepare before contacting the shop.",
  tags: ["Website content", "Website design & development"],
  sector: "Truck & coach repair",
  clientServices: [
    "Engine & diagnostics",
    "Brakes & suspension",
    "Transmission & electrical",
    "Preventive maintenance",
    "Prevost coach systems",
    "Fleet & multiple vehicles",
  ],
  specLists: [
    {
      title: "Repair and maintenance services",
      kind: "sell",
      items: [
        { name: "Engine & diagnostics", copy: "Diagnostics for engine issues, including cooling, fuel and exhaust systems." },
        { name: "Brakes & suspension", copy: "Braking, suspension, steering and ride control." },
        { name: "Transmission & electrical", copy: "Driveline, shifting, starting and electrical systems." },
        { name: "Preventive maintenance", copy: "Scheduled inspections and maintenance." },
        { name: "Prevost coach systems", copy: "Rear engine bays, air systems, suspension and coach electrical systems." },
        { name: "Fleet & multiple vehicles", copy: "Repair and maintenance planning for trucks, coaches and mixed fleets." },
      ],
    },
  ],
  about: {
    intro: [
      "Active Truck & Bus Repair is an independent shop for heavy-duty trucks and Prevost coaches. It works with individual vehicle owners and fleets.",
    ],
    businessOverview: [
      "The shop handles diagnostics, repairs and scheduled maintenance. Its Prevost offering covers coach-specific systems, including rear engine bays, air suspension and chassis electrical systems.",
    ],
  },
  challenges: {
    pairs: [
      {
        title: "Show the right service for each vehicle",
        challenge: "A truck owner, a coach owner and a fleet operator may describe similar symptoms while needing different work.",
        solution: "We gave heavy-duty trucks and Prevost coaches separate views in the homepage service explorer and organised the extended service page around six repair and maintenance categories.",
      },
      {
        title: "Explain what goes into Prevost care",
        challenge: "Choosing a repair shop for a Prevost starts with understanding the systems it can work on.",
        solution: "We built a dedicated Prevost page with a coach illustration, labelled components and guidance on symptoms such as uneven ride height or slow air pressure build-up.",
      },
      {
        title: "Collect the details a repair enquiry needs",
        challenge: "An enquiry is more useful when it includes what the customer drives, what they have noticed and how soon they need help.",
        solution: "We turned those details into a short guided request that prepares a job card for the customer to review, save, print or share.",
      },
    ],
  },
  solution: {
    overview: [
      "We structured the site around how a customer looks for help, starting with the vehicle and moving through the symptoms to a service request.",
    ],
    approach: {
      copy: [
        "The homepage introduces both vehicle types side by side. The service explorer gives a quick way in, and the services and Prevost pages provide the detail needed to decide what to ask about.",
      ],
    },
    implementation: [
      "The service page lets customers add symptoms to a brief while they browse. The contact page gathers the vehicle, concern, timing and contact details in order and builds a job card from the answers.",
    ],
  },
  features: [
    { title: "Homepage service explorer", copy: "Visitors can switch between heavy-duty trucks and Prevost coaches to see the relevant service categories." },
    { title: "Prevost care guide", copy: "Coach imagery and labelled systems show what the shop works on, with symptoms owners can recognise." },
    { title: "Repair process and FAQs", copy: "The site explains diagnosis, repair planning and what details to bring to the shop." },
    { title: "Guided service request", copy: "A short form turns vehicle details, symptoms and timing into a job card the customer can keep or share." },
  ],
  stack: [
    { group: "Website design & development", items: ["Responsive layouts", "Vehicle-specific service navigation", "Interactive service selection", "Guided job card"] },
  ],
  results: {
    impact: [
      { title: "Services organised by vehicle", copy: "Truck and coach owners have a direct route to the work relevant to their vehicle.", icon: "route" },
      { title: "A guide to specialist coach work", copy: "The Prevost page gives owners a reference for the systems the shop services and the symptoms they might notice.", icon: "layout" },
      { title: "A job card customers can keep", copy: "Customers can review their request and save, print or share the details when they are ready to contact the shop.", icon: "form" },
    ],
  },
  gallery: [{ group: "Website on desktop and mobile", frame: "carousel", combos: gallery }],
  closing: {
    title: "From finding a service to describing the job",
    copy: [
      "The website gives customers a way to explore what the shop does and prepare the information needed for a repair conversation.",
    ],
  },
  seo: {
    title: "Active Truck & Bus Repair Website Case Study | DigiClicks",
    description: "See how DigiClicks built the Active Truck & Bus Repair website, with a truck and coach service explorer, a Prevost care guide and a guided repair request.",
  },
};
