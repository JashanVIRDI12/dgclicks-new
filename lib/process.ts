/* The six steps of the working method, Discovery → Growth. The home
   page's approach strip (components/how-we-scale.tsx) sets them as
   photographs; the copy lives here so it is written once. */

export type ProcessStep = {
  num: string;
  title: string;
  line: string;
  deliverable: string;
  meta: string;
};

export const PROCESS: ProcessStep[] = [
  {
    num: "01",
    title: "Discovery",
    line: "We learn about your business, goals, audience, challenges, and opportunities.",
    deliverable: "Business & goals discovery",
    meta: "Kickoff",
  },
  {
    num: "02",
    title: "Research",
    line: "We analyze your industry, competitors, and market position to uncover strategic advantages.",
    deliverable: "Industry & competitor analysis",
    meta: "Analysis",
  },
  {
    num: "03",
    title: "Strategy",
    line: "A customized roadmap is developed to align every creative and digital decision with your objectives.",
    deliverable: "Customized growth roadmap",
    meta: "Planning",
  },
  {
    num: "04",
    title: "Execution",
    line: "Our team designs, develops, creates, and launches with precision and transparency.",
    deliverable: "Design, build & launch",
    meta: "Build",
  },
  {
    num: "05",
    title: "Optimization",
    line: "We continuously refine and improve performance through data-driven adjustments.",
    deliverable: "Data-driven refinement",
    meta: "Refine",
  },
  {
    num: "06",
    title: "Growth",
    line: "With strong foundations in place, we help businesses scale confidently into new opportunities.",
    deliverable: "Confident, ongoing scaling",
    meta: "Scale",
  },
];
