/* ————————————————————————————————————————————————————————————————
   AI SOLUTIONS — copy and timing, shared by the DOM (AIExperience)
   and the scene (DigiStage). The copy is the page's approved wording.

   The stage is one pinned scroll of PIN_VH screens. BEATS are where
   each beat holds, in stage progress (0–1): the hero, the five
   capabilities, the close. Between two beats the scene morphs and the
   copy hands over; inside a beat the copy holds still.
   ———————————————————————————————————————————————————————————————— */

export const HERO = {
  heading: "Helping businesses work smarter with AI.",
  line:
    "Artificial intelligence is changing how businesses operate, market, and grow. We help businesses embrace AI by integrating intelligent solutions that automate processes, improve customer experiences, and support smarter decision-making.",
  cta: "Talk to us about AI",
};

export type Capability = {
  id: string;
  label: string;
  title: string;
  description: string;
  /** What Digi is doing in the still (alt text for the flow layout). */
  still: string;
};

export const CAPABILITIES: Capability[] = [
  {
    id: "strategy",
    label: "AI Strategy & Consultation",
    title: "Find the real opportunities.",
    description:
      "We identify practical AI opportunities tailored to your business goals — not hype, not gimmicks. Just the places automation and intelligence actually move the needle.",
    still:
      "Digi, a small white robot with a dark glass visor, hovers over a landscape of light points and scans it; the three highest peaks glow lime.",
  },
  {
    id: "workflows",
    label: "Custom AI Workflows",
    title: "Automate the repeatable.",
    description:
      "We build custom AI workflows that automate repetitive tasks — freeing your team to focus on the judgement calls only people can make.",
    still:
      "Digi conducts an endless loop of light that runs around it, with bright packets of work travelling along it.",
  },
  {
    id: "knowledge",
    label: "Business Knowledge AI",
    title: "AI that knows your business.",
    description:
      "We train AI assistants on your products, services, and internal documentation to deliver accurate, context-aware responses — not generic answers.",
    still:
      "Pages of documentation drawn in points of light orbit Digi and stream into its visor as it reads them.",
  },
  {
    id: "content",
    label: "AI Content & Marketing",
    title: "Move faster on content.",
    description:
      "AI-powered tools accelerate content creation, campaign planning, and marketing workflows — so ideas ship in days, not weeks.",
    still:
      "Digi throws its arms up, happy-eyed, as a fan of content cards opens out behind it like a hand of cards.",
  },
  {
    id: "future",
    label: "Future-Ready Integrations",
    title: "Built to keep up.",
    description:
      "As new AI technologies emerge, we continuously explore and implement the ones that create real, long-term business value — so your stack never falls behind.",
    still:
      "Three rings of light turn around Digi like a gyroscope, the connection points on them lit lime.",
  },
];

export const CLOSE = {
  heading: "Ready to put AI to work in your business?",
  primary: "Book a discovery call",
  secondary: "Explore all services",
  ask: "Or ask Digi",
};

/** Credit for the mascot model (CC BY 4.0 requires it on the page). */
export const CREDIT = {
  title: "Cute Robot Mascot",
  author: "hoangvt1403",
  url: "https://sketchfab.com/3d-models/cute-robot-mascot-2b3c7c0b2bce4f0e813c4d85221ea17d",
  license: "CC BY 4.0",
  licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
};

/** Screens of scroll the stage stays pinned for. */
export const PIN_VH = 7.5;

/** Where each beat holds: hero, the five capabilities, the close. */
export const BEATS: Array<[number, number]> = [
  [0, 0.07],
  [0.125, 0.235],
  [0.29, 0.4],
  [0.455, 0.565],
  [0.62, 0.73],
  [0.785, 0.895],
  [0.95, 1],
];

export const CLOSE_BEAT = BEATS.length - 1;

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const smooth = (v: number) => {
  const k = clamp01(v);
  return k * k * (3 - 2 * k);
};
const easeInOut = (v: number) => {
  const k = clamp01(v);
  return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
};

/**
 * The scene's clock for a stage progress: `chapter` runs 0–6 and holds
 * on a whole number while its beat is on screen, easing between beats;
 * `local` is how far through the current hold we are (0–1).
 */
export function chapterAt(p: number): { chapter: number; local: number } {
  for (let i = 0; i < BEATS.length; i++) {
    const [a, b] = BEATS[i];
    if (p < a && i > 0) {
      const prev = BEATS[i - 1][1];
      return { chapter: i - 1 + easeInOut((p - prev) / (a - prev)), local: 1 };
    }
    if (p <= b) return { chapter: i, local: clamp01((p - a) / (b - a)) };
  }
  return { chapter: BEATS.length - 1, local: 1 };
}

/** How far through beat `k`'s hold a stage progress is: 0 before it, 1 after. */
export const beatLocal = (p: number, k: number) => {
  const [a, b] = BEATS[k];
  return clamp01((p - a) / (b - a));
};

/** The scroll position (stage progress) at the middle of a beat. */
export const beatCentre = (i: number) => (BEATS[i][0] + BEATS[i][1]) / 2;
