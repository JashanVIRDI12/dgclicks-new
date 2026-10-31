/* ————————————————————————————————————————————————————————————————
   THE WRAP — the artwork, and the timing every layer shares.

   One drawing, two layouts. At t = 0 it is a real Dee Gee Graphics
   livery: PRIMEX Construction Ltd.'s van wrap, laid out for the near
   side of the van in the bay (cab at the left, so the photographed
   passenger side is mirrored and its type kept readable). Black over
   the back with the company's line and web address, an orange-to-
   yellow swoosh with its lighter circle sweeping down behind the rear
   wheel, a black stripe tapering forward to the front wheel, and the
   PRIMEX block — name, CONSTRUCTION LTD., phone — on the blanked
   panel. At t = 1 the same brand is a home page in a browser: the
   logo in the nav, the line as the headline, the swoosh as the hero
   graphic. Each element travels from one layout to the other, so the
   address printed on the van is the one that ends up in the address
   bar. The applied wrap (WrapStage) draws t = 0 once; the copy that
   peels off the van redraws as it flies.

   The canvas is always ART_W wide. Its height follows the aspect,
   which runs from the panel's (FILM_W : FILM_H) to a 16 : 10 screen;
   a texture drawn into a fixed ART_W × ART_H_MAX canvas only shows
   the top `artHeight(t)` rows (see WrapStage).
   ———————————————————————————————————————————————————————————————— */

/* ——— Scroll timing. One progress value (0 → 1, the pinned stage) ——— */

/** Viewport heights of scroll the stage stays pinned for. */
export const PIN_VH = 4.6;

/** Where each mechanism runs, as a span of the stage's progress. */
export const PHASE = {
  unroll: [0.04, 0.15],
  apply: [0.18, 0.5],
  sweep: [0.53, 0.68],
  peel: [0.7, 0.82],
  fly: [0.76, 0.95],
  morph: [0.8, 0.95],
  dim: [0.74, 0.92],
} as const;

/** The four story beats: when each is fully on screen. */
export const BEATS: ReadonlyArray<readonly [number, number]> = [
  [0, 0.15],
  [0.2, 0.48],
  [0.54, 0.7],
  [0.78, 1],
];

export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const smooth = (v: number) => v * v * (3 - 2 * v);
/** 0 → 1 across [a, b], eased in and out. */
export const span = (p: number, [a, b]: readonly [number, number]) =>
  smooth(clamp01((p - a) / (b - a)));

/* ——— Panel and canvas geometry ——— */

/** The printed panel, in metres: the van's near side, bumper to
 *  bumper and rocker to roof (WrapStage projects it onto the body). */
export const FILM_W = 4.8;
export const FILM_H = 1.56;
export const WRAP_ASPECT = FILM_W / FILM_H;
export const WEB_ASPECT = 1.6;

export const ART_W = 2048;
export const ART_H_WRAP = Math.round(ART_W / WRAP_ASPECT);
export const ART_H_MAX = Math.round(ART_W / WEB_ASPECT);

export const artAspect = (t: number) => WRAP_ASPECT + (WEB_ASPECT - WRAP_ASPECT) * t;
export const artHeight = (t: number) => ART_W / artAspect(t);

/* ——— The livery ——— */

const ORANGE = "#F26A21";
const AMBER = "#F7941D";
const YELLOW = "#FDBB16";
const GOLD = "#FFD54F";
const BLACK = "#121315";
const PAINT = "#EEF1F4";
const RED_TOP = "#EF5A24";
const RED_BOTTOM = "#D5341B";
const INK = "#16181B";
const GREY = "#5B6169";
const CHROME = "#E9EEF5";
const DOT = "#C3CDD9";

export const URL_TEXT = "www.primexconstruction.ca";
const NAME = "PRIMEX";
const LTD = "CONSTRUCTION LTD.";
const PHONE_TEXT = "416-577-0021";
const LINE = ["All Commercial &", "Industrial services under one roof"];
const HEADLINE = ["All commercial &", "industrial services", "under one roof."];

export type ArtFonts = { display: string; body: string };

/* ——— The van's side, as the canvas sees it at t = 0 ———
   2048 × 666 px with the cab at the left, measured off an orthographic
   render of the model's near side over the film rect (WrapStage).
   Keep-outs: the cab window 333–684 × 51–244 (a hole in the body), the
   mirror 404–451 × 182–307, door handles 600–675 and 773–850 ×
   297–353, the blanked window's recess 732–1239 × 53–241, the wheel
   arches 102–445 and 1403–1761 (tops at 491 and 507), the rub strip
   548–568. Front wheel centre ≈ 273, rear ≈ 1582.

   The swoosh is placed off the photographed van by its wheels: each
   edge's position as a fraction of the wheelbase ahead of the rear
   wheel, or of the rear overhang behind it, then set on this van's.
   Points are [x px, height 0 (roof) → 1 (rocker)]. */
type Pt = readonly [number, number];
/** Black back | orange: from the roof behind the rear door line down
 *  past the rear wheel to the rocker. */
const EDGE_A: Pt[] = [[1456, 0], [1560, 0.15], [1650, 0.3], [1712, 0.45], [1757, 0.6], [1795, 0.8], [1824, 1]];
/** Yellow | black stripe. */
const EDGE_B: Pt[] = [[1418, 0], [1385, 0.15], [1351, 0.3], [1300, 0.45], [1255, 0.6], [1200, 0.75], [1163, 0.87], [1137, 1]];
/** Black stripe | white, running out to a point at the front wheel. */
const EDGE_C: Pt[] = [[1386, 0], [1340, 0.15], [1294, 0.3], [1225, 0.45], [1150, 0.57], [1019, 0.7], [860, 0.77], [679, 0.8]];
/** The stripe's lower edge, from its point back to the rocker. */
const EDGE_L: Pt[] = [[679, 0.8], [860, 0.84], [1000, 0.9], [1100, 0.96], [1137, 1]];
const CIRCLE = { x: 1370, v: 0.55, r: 88 };
const BLOCK = { cx: 955, name: 146, ltd: 186, phone: 232 };
const TAG = { cx: 1665, y1: 190, y2: 228, url: 312, size: 29 };

/** Waits for the faces the drawing needs. */
export async function prepareArt(fonts: ArtFonts) {
  const faces = [
    `900 120px ${fonts.display}`,
    `500 28px ${fonts.body}`,
    `700 28px ${fonts.body}`,
    `800 28px ${fonts.body}`,
  ];
  await Promise.all(faces.map((f) => document.fonts?.load(f).catch(() => undefined)));
}

/* ——— Drawing ——— */

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function mixHex(a: string, b: string, t: number) {
  const pa = parseInt(a.slice(1), 16);
  const pb = parseInt(b.slice(1), 16);
  const ch = (shift: number) =>
    Math.round(lerp((pa >> shift) & 255, (pb >> shift) & 255, t));
  return `rgb(${ch(16)}, ${ch(8)}, ${ch(0)})`;
}

function roundRect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.min(r, w / 2, h / 2);
  g.beginPath();
  g.moveTo(x + rr, y);
  g.arcTo(x + w, y, x + w, y + h, rr);
  g.arcTo(x + w, y + h, x, y + h, rr);
  g.arcTo(x, y + h, x, y, rr);
  g.arcTo(x, y, x + w, y, rr);
  g.closePath();
}

function setType(g: CanvasRenderingContext2D, font: string, tracking = "0px") {
  g.font = font;
  (g as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = tracking;
}

/** Sets the face, shrunk if need be so `text` fits in `max` pixels. */
function fitType(
  g: CanvasRenderingContext2D,
  weight: number,
  size: number,
  family: string,
  text: string,
  max: number,
  tracking = "0px",
) {
  setType(g, `${weight} ${size}px ${family}`, tracking);
  const w = g.measureText(text).width;
  if (w > max) setType(g, `${weight} ${(size * max) / w}px ${family}`, tracking);
}

/** A smooth curve through `pts` (Catmull-Rom), continuing the path. */
function curve(g: CanvasRenderingContext2D, pts: Array<[number, number]>, start: boolean) {
  if (start) g.moveTo(pts[0][0], pts[0][1]);
  else g.lineTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    g.bezierCurveTo(
      p1[0] + (p2[0] - p0[0]) / 6,
      p1[1] + (p2[1] - p0[1]) / 6,
      p2[0] - (p3[0] - p1[0]) / 6,
      p2[1] - (p3[1] - p1[1]) / 6,
      p2[0],
      p2[1],
    );
  }
}

/**
 * Draws the artwork at `t` (0 = the van's vinyl, 1 = the home page)
 * into the top `artHeight(t)` rows of `g.canvas`, clearing the rest.
 */
export function drawArt(g: CanvasRenderingContext2D, t: number, fonts: ArtFonts) {
  const W = ART_W;
  const h = artHeight(t);
  const D = fonts.display;
  const B = fonts.body;
  const vanOnly = clamp01(1 - t * 2.4);
  const pageOnly = clamp01((t - 0.55) / 0.45);

  // The browser's top bar and the page's nav grow in as the print
  // becomes a page; the swoosh settles below them, into the right half.
  const ch = 80 * t;
  const top = (ch + 120) * t;
  const at = ([x, v]: Pt): [number, number] => [
    lerp(x, W * 0.5 + ((x - 640) / (W - 640)) * W * 0.5, t),
    top + v * (h - top),
  ];
  const A = EDGE_A.map(at);
  const Bk = EDGE_B.map(at);
  const C = EDGE_C.map(at);
  const L = EDGE_L.map(at);

  g.save();
  g.clearRect(0, 0, g.canvas.width, g.canvas.height);

  // A screen has rounded corners; vinyl is cut square.
  roundRect(g, 0, 0, W, h, 34 * t);
  g.clip();

  // The van's white, then the page's.
  g.fillStyle = mixHex(PAINT, "#FFFFFF", t);
  g.fillRect(0, 0, W, h);

  // Black over the back.
  g.fillStyle = BLACK;
  g.beginPath();
  curve(g, A, true);
  g.lineTo(W, h);
  g.lineTo(W, top);
  g.closePath();
  g.fill();

  // The swoosh: orange at the back edge running to yellow at the front.
  g.save();
  g.beginPath();
  curve(g, Bk, true);
  curve(g, [...A].reverse(), false);
  g.closePath();
  const band = g.createLinearGradient(A[5][0], 0, Bk[5][0], 0);
  band.addColorStop(0, ORANGE);
  band.addColorStop(0.5, AMBER);
  band.addColorStop(1, YELLOW);
  g.fillStyle = band;
  g.fill();
  // Its lighter circle, inside the swoosh only.
  g.clip();
  const [cx, cy] = at([CIRCLE.x, CIRCLE.v]);
  const r = CIRCLE.r * lerp(1, 1.05, t);
  const disc = g.createRadialGradient(cx - r * 0.2, cy - r * 0.2, r * 0.1, cx, cy, r);
  disc.addColorStop(0, GOLD);
  disc.addColorStop(1, "rgba(255, 213, 79, 0.75)");
  g.fillStyle = disc;
  g.beginPath();
  g.arc(cx, cy, r, 0, Math.PI * 2);
  g.fill();
  g.restore();

  // The black stripe, out to its point.
  g.fillStyle = BLACK;
  g.beginPath();
  curve(g, C, true);
  curve(g, L, false);
  curve(g, [...Bk].reverse(), false);
  g.closePath();
  g.fill();

  // The PRIMEX block: on the blanked panel, then the page's logo.
  const nameSize = lerp(100, 52, t);
  setType(g, `900 ${nameSize}px ${D}`, `${lerp(-2, -1, t)}px`);
  const nameW = g.measureText(NAME).width;
  const nameX = lerp(BLOCK.cx - nameW / 2, 104, t);
  const nameY = lerp(BLOCK.name, ch + 76, t);
  const red = g.createLinearGradient(0, nameY - nameSize * 0.75, 0, nameY);
  red.addColorStop(0, RED_TOP);
  red.addColorStop(1, RED_BOTTOM);
  g.fillStyle = red;
  g.fillText(NAME, nameX, nameY);

  const ltdSize = lerp(30, 15, t);
  setType(g, `800 ${ltdSize}px ${B}`, `${lerp(1, 2.4, t)}px`);
  const ltdW = g.measureText(LTD).width;
  g.fillStyle = INK;
  g.fillText(LTD, lerp(BLOCK.cx - ltdW / 2, 106, t), lerp(BLOCK.ltd, ch + 100, t));

  // Page only: the nav and its quote button.
  if (pageOnly > 0) {
    g.globalAlpha = pageOnly;
    setType(g, `600 25px ${B}`, "0px");
    g.fillStyle = INK;
    ["Services", "Projects", "About", "Contact"].forEach((label, i) => {
      g.fillText(label, 1040 + i * 140, ch + 70);
    });
    roundRect(g, 1690, ch + 36, 256, 54, 27);
    g.fillStyle = ORANGE;
    g.fill();
    setType(g, `700 22px ${B}`, "0px");
    g.fillStyle = "#FFFFFF";
    g.textAlign = "center";
    g.fillText("Get a quote", 1818, ch + 70);
    g.textAlign = "left";

    // The line, as the headline, and the button under it.
    setType(g, `900 96px ${D}`, "-2.5px");
    g.fillStyle = INK;
    HEADLINE.forEach((line, i) => g.fillText(line, 104, ch + 390 + i * 106));
    roundRect(g, 104, ch + 690, 340, 84, 42);
    g.fillStyle = ORANGE;
    g.fill();
    setType(g, `700 28px ${B}`, "0px");
    g.fillStyle = "#FFFFFF";
    g.textAlign = "center";
    g.fillText("Request a quote", 274, ch + 742);
    g.textAlign = "left";
    setType(g, `500 30px ${B}`, "0px");
    g.fillStyle = GREY;
    g.fillText("or call", 484, ch + 742);
    g.globalAlpha = 1;
  }

  // The phone: under the name on the van, beside the button on the page.
  const phoneSize = lerp(40, 32, t);
  setType(g, `700 ${phoneSize}px ${B}`, "0.5px");
  const phoneW = g.measureText(PHONE_TEXT).width;
  g.fillStyle = INK;
  g.fillText(PHONE_TEXT, lerp(BLOCK.cx - phoneW / 2, 580, t), lerp(BLOCK.phone, ch + 743, t));

  // Van only: the company's line on the black.
  if (vanOnly > 0) {
    g.globalAlpha = vanOnly;
    g.fillStyle = "#FFFFFF";
    g.textAlign = "center";
    fitType(g, 800, TAG.size, B, LINE[1], 540, "0.2px");
    g.fillText(LINE[0], TAG.cx, TAG.y1);
    g.fillText(LINE[1], TAG.cx, TAG.y2);
    g.textAlign = "left";
    g.globalAlpha = 1;
  }

  // The browser's top bar.
  if (t > 0.001) {
    g.fillStyle = CHROME;
    g.fillRect(0, 0, W, ch);
    g.fillStyle = DOT;
    [44, 76, 108].forEach((x) => {
      g.beginPath();
      g.arc(x, ch / 2, 9 * t, 0, Math.PI * 2);
      g.fill();
    });
    const pillX = 0.32 * W;
    const pillW = 0.36 * W;
    roundRect(g, pillX, ch * 0.2, pillW, ch * 0.6, ch * 0.3);
    g.fillStyle = "#FFFFFF";
    g.fill();
  }

  // The web address: on the black at the back of the van, then into
  // the address bar.
  const urlSize = lerp(36, 25, t);
  fitType(g, t < 0.5 ? 800 : 500, urlSize, B, URL_TEXT, lerp(520, 640, t), `${lerp(0.2, 0, t)}px`);
  const urlW = g.measureText(URL_TEXT).width;
  g.fillStyle = mixHex("#FFFFFF", "#51617A", t);
  g.fillText(URL_TEXT, lerp(TAG.cx - urlW / 2, 0.32 * W + 34, t), lerp(TAG.url, ch * 0.5 + 9, t));

  g.restore();
}

/** A soft drop shadow for the finished page, as a texture. */
export function drawShadow(g: CanvasRenderingContext2D) {
  const { width: w, height: h } = g.canvas;
  g.clearRect(0, 0, w, h);
  const inset = w * 0.14;
  g.save();
  // Draw the shape off-canvas and let only its shadow land.
  g.shadowColor = "rgba(0, 0, 0, 1)";
  g.shadowBlur = w * 0.06;
  g.shadowOffsetX = w * 2;
  roundRect(g, inset - w * 2, inset, w - inset * 2, h - inset * 2, w * 0.03);
  g.fillStyle = "#000";
  g.fill();
  g.restore();
}
