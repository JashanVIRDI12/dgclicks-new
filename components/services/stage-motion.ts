/* ————————————————————————————————————————————————————————————————
   THE GROWTH ASSEMBLY — the scroll score, shared by the page (which
   shows the copy) and the scene (which moves the plates), so both
   read one clock. Units: viewport heights of pinned scroll.

   Hero: the stack, open. Then chapter by chapter one plate slides out
   of the stack like a drawer, comes forward and turns its etched face
   to the reader beside its copy, and slides home again. At the end
   the stack closes up and the core lights through every plate.
   ———————————————————————————————————————————————————————————————— */

export const COUNT = 6;

export const HERO_OUT: [number, number] = [0.35, 0.95];
export const INTRO: [number, number] = [0.85, 1.75];
const FIRST = 1.55;
export const CHAPTER = 1.3;
/** Within a chapter: slide out, come forward, hold (turning), go home. */
export const STEP = { out: 0.26, forward: 0.5, settle: 1.0, stow: 1.3 };
export const chapterStart = (n: number) => FIRST + n * CHAPTER;
export const AFTER = chapterStart(COUNT);
/** The stack closes up and the core lights through it. */
export const CONNECT: [number, number] = [AFTER - 0.15, AFTER + 0.55];
export const CLOSE: [number, number] = [AFTER + 0.2, AFTER + 1.4];
export const PIN_VH = AFTER + 1.4;

export const BEATS = {
  hero: [0, HERO_OUT[1]] as [number, number],
  intro: INTRO,
  chapters: Array.from({ length: COUNT }, (_, n) => [chapterStart(n) + STEP.forward - 0.12, chapterStart(n) + STEP.settle + 0.06] as [number, number]),
  close: CLOSE,
};

/** Scroll position (pinned vh) that shows chapter n at rest. */
export const chapterRest = (n: number) => chapterStart(n) + (STEP.forward + STEP.settle) / 2;

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const span = (v: number, a: number, b: number) => clamp01((v - a) / (b - a));
export const smooth = (t: number) => t * t * (3 - 2 * t);
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
