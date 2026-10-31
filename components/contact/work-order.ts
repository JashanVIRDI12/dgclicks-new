/* ————————————————————————————————————————————————————————————————
   The work order: the visitor's brief, printed as a real card.

   One drawing for every surface — the 3D card's face on wide screens,
   the flat card on phones and under reduced motion, and the copy the
   thank-you page receives — so they always match. What makes it read
   as paper rather than a screen:

   – stock: a warm white with its own grain (fine noise, soft
     cloudiness, stray fibres), generated once per size and tiled;
   – print: the form itself — the DG mark, rules, labels, the navy
     footer band — in ink the grain shows through;
   – type: what the visitor writes is typed onto it in mono, each
     character struck a little differently, and stable as they type;
   – marks: a lime highlighter swipes the chosen service, READY TO SEND
     is rubber-stamped into the status box once a name and an email are
     in (the brief is optional), and the thank-you page adds a round
     RECEIVED stamp with the time and the real reference.

   Stamps and the highlighter animate (InkMotion); whoever owns the
   canvas redraws while they do.
   ———————————————————————————————————————————————————————————————— */

export type OrderField = "name" | "company" | "email" | "phone" | "service" | "message";

export type Received = { date: string; time: string; reference: string };

export type OrderData = {
  name: string;
  company: string;
  email: string;
  phone: string;
  service: string;
  message: string;
  focus: OrderField | null;
  caret: boolean;
  ready: boolean;
  /** "30 Sep 2026" */
  dated: string;
  received?: Received | null;
};

/** How far each mark has come down: 0 = not yet, 1 = settled. */
export type Ink = { ready: number; received: number; mark: number };

export const ORDER_W = 900;
export const ORDER_H = 1260;

const PAPER = "#F3F0E9";
const INK = "#15243A";
const TYPE = "#1A2231";
const SLATE = "#5D6B7D";
const RULE = "rgba(21,36,58,0.22)";
const LINE = "rgba(21,36,58,0.11)";
const HINT = "rgba(21,36,58,0.36)";
const MARKER = "rgba(206,219,88,0.9)";
const STAMP_BLUE = "#2B5A9A";
const STAMP_OLIVE = "#768A12";

type Fonts = { display: string; mono: string };

/** The page's own faces, as the canvas needs them (next/font renames them). */
export function readFonts(): Fonts {
  const probe = (cls: string) => {
    const el = document.createElement("span");
    el.className = cls;
    el.style.position = "absolute";
    el.style.visibility = "hidden";
    document.body.appendChild(el);
    const f = getComputedStyle(el).fontFamily;
    el.remove();
    return f;
  };
  return { display: probe("font-display"), mono: probe("font-mono") };
}

/* ——— The DG mark, for the masthead (app/icon.png: blue on white) ——— */
let markImage: HTMLImageElement | null = null;
let markLoading: Promise<HTMLImageElement | null> | null = null;
export function loadMark(): Promise<HTMLImageElement | null> {
  markLoading ??= new Promise((resolve) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      markImage = img;
      resolve(img);
    };
    img.onerror = () => resolve(null);
    img.src = "/icon.png";
  });
  return markLoading;
}

/** The mark as a single ink colour (for the navy back). */
const tintCache = new Map<string, HTMLCanvasElement>();
function tintedMark(color: string) {
  if (!markImage) return null;
  const hit = tintCache.get(color);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = markImage.naturalWidth;
  c.height = markImage.naturalHeight;
  const g = c.getContext("2d", { willReadFrequently: true });
  if (!g) return null;
  g.drawImage(markImage, 0, 0);
  const img = g.getImageData(0, 0, c.width, c.height);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    // White ground → clear; the blue (its red channel is low) → solid.
    const a = Math.max(0, Math.min(1, (255 - d[i]) / 190));
    d[i] = d[i + 1] = d[i + 2] = 0;
    d[i + 3] = a * 255;
  }
  g.putImageData(img, 0, 0);
  g.globalCompositeOperation = "source-in";
  g.fillStyle = color;
  g.fillRect(0, 0, c.width, c.height);
  tintCache.set(color, c);
  return c;
}

/* ——— The stock: grain, cloudiness and fibres, as a tile ——— */
const grainCache = new Map<number, HTMLCanvasElement>();
function paperGrain(scale: number) {
  const key = Math.round(scale * 100);
  const hit = grainCache.get(key);
  if (hit) return hit;
  const size = Math.round(640 * scale);
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d");
  if (!g) return c;
  const img = g.createImageData(size, size);
  const d = img.data;
  // Soft cloudiness from a coarse grid that wraps, so the tile repeats cleanly.
  const cells = Math.max(4, Math.round(size / (24 * scale)));
  const cell = size / cells;
  const grid = new Float32Array(cells * cells);
  for (let i = 0; i < grid.length; i++) grid[i] = Math.random() * 2 - 1;
  const at = (x: number, y: number) => grid[((y + cells) % cells) * cells + ((x + cells) % cells)];
  for (let y = 0; y < size; y++) {
    const fy = y / cell;
    const iy = Math.floor(fy);
    let ty = fy - iy;
    ty = ty * ty * (3 - 2 * ty);
    for (let x = 0; x < size; x++) {
      const fx = x / cell;
      const ix = Math.floor(fx);
      let tx = fx - ix;
      tx = tx * tx * (3 - 2 * tx);
      const a = at(ix, iy);
      const b = at(ix + 1, iy);
      const top = a + (b - a) * tx;
      const cc = at(ix, iy + 1);
      const bottom = cc + (at(ix + 1, iy + 1) - cc) * tx;
      const v = (top + (bottom - top) * ty) * 0.2 + (Math.random() * 2 - 1) * 0.46;
      const o = (y * size + x) * 4;
      if (v < 0) {
        d[o] = 92;
        d[o + 1] = 80;
        d[o + 2] = 62;
        d[o + 3] = -v * 24;
      } else {
        d[o] = d[o + 1] = d[o + 2] = 255;
        d[o + 3] = v * 22;
      }
    }
  }
  g.putImageData(img, 0, 0);
  g.lineCap = "round";
  const fibres = Math.round(1100 * scale);
  for (let i = 0; i < fibres; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const len = (5 + Math.random() * 18) * scale;
    const ang = Math.random() * Math.PI;
    const dx = Math.cos(ang) * len;
    const dy = Math.sin(ang) * len;
    const bend = (Math.random() - 0.5) * 0.6;
    g.strokeStyle =
      Math.random() < 0.55 ? `rgba(120,104,80,${0.04 + Math.random() * 0.07})` : `rgba(255,255,255,${0.18 + Math.random() * 0.24})`;
    g.lineWidth = (0.35 + Math.random() * 0.45) * scale;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + dx / 2 - dy * bend, y + dy / 2 + dx * bend, x + dx, y + dy);
    g.stroke();
  }
  for (let i = 0; i < 14; i++) {
    g.fillStyle = `rgba(70,60,48,${0.1 + Math.random() * 0.14})`;
    g.beginPath();
    g.arc(Math.random() * size, Math.random() * size, (0.5 + Math.random() * 1.1) * scale, 0, Math.PI * 2);
    g.fill();
  }
  grainCache.set(key, c);
  return c;
}

/* ——— Type ——— */

function hash(n: number) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

/** Letter-spaced text, drawn a character at a time (canvas letterSpacing isn't everywhere yet). */
function spaced(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, spacing: number, align: "left" | "right" | "center" = "left") {
  const chars = Array.from(text);
  const widths = chars.map((ch) => ctx.measureText(ch).width);
  const total = widths.reduce((a, b) => a + b, 0) + spacing * Math.max(0, chars.length - 1);
  let cx = align === "left" ? x : align === "right" ? x - total : x - total / 2;
  const keep = ctx.textAlign;
  ctx.textAlign = "left";
  chars.forEach((ch, i) => {
    ctx.fillText(ch, cx, y);
    cx += widths[i] + spacing;
  });
  ctx.textAlign = keep;
  return total;
}

function fitMono(ctx: CanvasRenderingContext2D, text: string, size: number, max: number, fonts: Fonts) {
  let s = size;
  ctx.font = `500 ${s}px ${fonts.mono}`;
  while (s > size * 0.62 && ctx.measureText(text).width > max) {
    s -= 1;
    ctx.font = `500 ${s}px ${fonts.mono}`;
  }
  let shown = text;
  if (ctx.measureText(shown).width > max) {
    while (shown && ctx.measureText(`${shown}…`).width > max) shown = shown.slice(0, -1);
    shown = `${shown}…`;
  }
  return { shown, size: s };
}

/**
 * Typed onto the card: each character struck a little differently —
 * ink, height, now and then a heavier strike — keyed to its place in
 * the line, so what's already typed never shifts as more is added.
 * Returns where the next character would go.
 */
function typed(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, seed: number) {
  const adv = ctx.measureText("0").width;
  let cx = x;
  ctx.fillStyle = TYPE;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const w = ch.charCodeAt(0) > 0x7e ? ctx.measureText(ch).width : adv;
    if (ch !== " ") {
      const r = hash(seed + i * 13.7 + ch.charCodeAt(0) * 0.37);
      const dy = (hash(r * 71.3) - 0.5) * size * 0.06;
      // A soft halo first: ink spreading into the fibres.
      ctx.globalAlpha = 0.16;
      ctx.fillText(ch, cx + 0.45, y + dy + 0.45);
      ctx.globalAlpha = 0.8 + r * 0.2;
      ctx.fillText(ch, cx, y + dy);
      if (hash(r * 19.1) > 0.8) {
        ctx.globalAlpha = 0.32;
        ctx.fillText(ch, cx + 0.5, y + dy + 0.15);
      }
    }
    cx += w;
  }
  ctx.globalAlpha = 1;
  return cx;
}

function wrap(ctx: CanvasRenderingContext2D, text: string, max: number, lines: number) {
  const out: string[] = [];
  for (const para of text.split("\n")) {
    let line = "";
    for (const word of para.split(/\s+/).filter(Boolean)) {
      const next = line ? `${line} ${word}` : word;
      if (ctx.measureText(next).width <= max) line = next;
      else {
        if (line) out.push(line);
        line = word;
        // A single word wider than the line: hard-break it.
        while (ctx.measureText(line).width > max) {
          let cut = line.length - 1;
          while (cut > 1 && ctx.measureText(line.slice(0, cut)).width > max) cut--;
          out.push(line.slice(0, cut));
          line = line.slice(cut);
        }
      }
    }
    out.push(line);
  }
  if (out.length > lines) {
    const kept = out.slice(0, lines);
    let last = kept[lines - 1];
    while (last && ctx.measureText(`${last}…`).width > max) last = last.slice(0, -1);
    kept[lines - 1] = `${last}…`;
    return kept;
  }
  return out;
}

/* ——— Rubber stamps ——— */

function roughen(g: CanvasRenderingContext2D, w: number, h: number) {
  // Uneven inking: specks, a few pale drags, worn patches.
  g.globalCompositeOperation = "destination-out";
  for (let i = 0; i < 900; i++) {
    g.fillStyle = `rgba(0,0,0,${0.3 + Math.random() * 0.7})`;
    g.beginPath();
    g.arc(Math.random() * w, Math.random() * h, 0.25 + Math.random() * 1.2, 0, Math.PI * 2);
    g.fill();
  }
  for (let i = 0; i < 9; i++) {
    g.fillStyle = `rgba(0,0,0,${0.12 + Math.random() * 0.25})`;
    const y = Math.random() * h;
    g.fillRect(Math.random() * w * 0.4, y, w * (0.3 + Math.random() * 0.6), 0.8 + Math.random() * 2.2);
  }
  for (let i = 0; i < 5; i++) {
    const x = Math.random() * w;
    const y = Math.random() * h;
    const r = 8 + Math.random() * 22;
    const grad = g.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, "rgba(0,0,0,0.45)");
    grad.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = grad;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  g.globalCompositeOperation = "source-over";
}

type StampArt = { ink: HTMLCanvasElement; shadow: HTMLCanvasElement; w: number; h: number };
const stampCache = new Map<string, StampArt>();

function stampArt(key: string, w: number, h: number, scale: number, color: string, paint: (g: CanvasRenderingContext2D) => void): StampArt {
  const hit = stampCache.get(key);
  if (hit) return hit;
  const make = () => {
    const c = document.createElement("canvas");
    c.width = Math.round(w * scale);
    c.height = Math.round(h * scale);
    return c;
  };
  const ink = make();
  const g = ink.getContext("2d")!;
  g.scale(scale, scale);
  g.fillStyle = g.strokeStyle = "#000";
  g.textAlign = "center";
  g.textBaseline = "alphabetic";
  paint(g);
  roughen(g, w, h);
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = "source-in";
  g.fillStyle = color;
  g.fillRect(0, 0, ink.width, ink.height);
  // Its silhouette, for the shadow of the stamp coming down.
  const shadow = make();
  const s = shadow.getContext("2d")!;
  s.drawImage(ink, 0, 0);
  s.globalCompositeOperation = "source-in";
  s.fillStyle = "#0B1220";
  s.fillRect(0, 0, shadow.width, shadow.height);
  const art = { ink, shadow, w, h };
  stampCache.set(key, art);
  return art;
}

function readyStamp(fonts: Fonts, dated: string, scale: number) {
  const w = 300;
  const h = 112;
  return stampArt(`ready|${dated}|${scale}|${fonts.display}`, w, h, scale, STAMP_BLUE, (g) => {
    g.lineWidth = 4.5;
    g.beginPath();
    g.roundRect(3, 3, w - 6, h - 6, 11);
    g.stroke();
    g.lineWidth = 1.4;
    g.beginPath();
    g.roundRect(11, 11, w - 22, h - 22, 6);
    g.stroke();
    g.font = `800 33px ${fonts.display}`;
    spaced(g, "READY TO SEND", w / 2, 62, 1.6, "center");
    g.font = `600 12.5px ${fonts.mono}`;
    spaced(g, `WORK ORDER · ${dated.toUpperCase()}`, w / 2, 86, 1.8, "center");
  });
}

function receivedStamp(fonts: Fonts, r: Received, scale: number) {
  const size = 244;
  const c = size / 2;
  return stampArt(`received|${r.reference}|${scale}|${fonts.display}`, size, size, scale, STAMP_OLIVE, (g) => {
    g.lineWidth = 4.5;
    g.beginPath();
    g.arc(c, c, c - 5, 0, Math.PI * 2);
    g.stroke();
    g.lineWidth = 1.5;
    g.beginPath();
    g.arc(c, c, c - 34, 0, Math.PI * 2);
    g.stroke();
    // The ring: set evenly all the way round.
    g.font = `700 14px ${fonts.mono}`;
    const ring = Array.from("RECEIVED · DIGI CLICKS · CALEDON, ON · ");
    ring.forEach((ch, i) => {
      g.save();
      g.translate(c, c);
      g.rotate((i / ring.length) * Math.PI * 2);
      g.fillText(ch, 0, -(c - 25));
      g.restore();
    });
    g.fillRect(c - 58, c - 22, 116, 1.6);
    g.fillRect(c - 58, c + 30, 116, 1.6);
    g.font = `600 11px ${fonts.mono}`;
    spaced(g, r.reference, c, c - 32, 0.8, "center");
    g.font = `800 25px ${fonts.display}`;
    spaced(g, r.date.toUpperCase(), c, c + 11, 0.6, "center");
    g.font = `700 15px ${fonts.mono}`;
    spaced(g, r.time.toUpperCase(), c, c + 52, 1.2, "center");
  });
}

/** A stamp at progress p: its shadow closes in, then the impression lands and settles. */
function stampAt(ctx: CanvasRenderingContext2D, art: StampArt, cx: number, cy: number, rot: number, p: number, scale: number) {
  if (p <= 0) return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  if (p < 0.6) {
    const q = p / 0.6;
    const s = 1.45 - 0.45 * q * q;
    ctx.globalAlpha = 0.2 * q;
    ctx.filter = `blur(${((1 - q) * 12 + 2) * scale}px)`;
    ctx.scale(s, s);
    ctx.drawImage(art.shadow, -art.w / 2 + 6, -art.h / 2 + 10, art.w, art.h);
  } else {
    const q = Math.min(1, (p - 0.6) / 0.4);
    const s = 1 + 0.035 * Math.pow(1 - q, 3);
    ctx.globalCompositeOperation = "multiply";
    ctx.globalAlpha = Math.min(1, q * 4) * 0.9;
    ctx.scale(s, s);
    ctx.drawImage(art.ink, -art.w / 2, -art.h / 2, art.w, art.h);
  }
  ctx.restore();
  ctx.filter = "none";
}

/* ——— Marks in motion ——— */

/**
 * Watches the order for the moments a mark lands — READY stamped, the
 * RECEIVED stamp, a service highlighted — and reports how far along
 * each is. The first order it sees is taken as already settled.
 */
export class InkMotion {
  private start = { ready: -1, received: -1, mark: -1 };
  private seen: { ready: boolean; received: boolean; service: string } | null = null;

  /** Returns true when a mark has just begun to move. */
  note(d: OrderData, now = performance.now()) {
    const was = this.seen;
    this.seen = { ready: d.ready, received: Boolean(d.received), service: d.service };
    if (!was) return false;
    let began = false;
    if (d.ready && !was.ready) {
      this.start.ready = now;
      began = true;
    }
    if (d.received && !was.received) {
      this.start.received = now;
      began = true;
    }
    if (d.service && d.service !== was.service) {
      this.start.mark = now;
      began = true;
    }
    return began;
  }

  at(now = performance.now()): Ink & { moving: boolean } {
    const p = (t: number, dur: number) => (t < 0 ? 1 : Math.min(1, (now - t) / dur));
    const ready = p(this.start.ready, 560);
    const received = p(this.start.received, 600);
    const mark = p(this.start.mark, 420);
    return { ready, received, mark, moving: ready < 1 || received < 1 || mark < 1 };
  }
}

/** The point in a stamp's progress where the impression lands (the card gets a press). */
export const STAMP_LANDING = 0.6;

/* ——— The card ——— */

const SETTLED: Ink = { ready: 1, received: 1, mark: 1 };

export function drawOrder(ctx: CanvasRenderingContext2D, d: OrderData, fonts: Fonts, scale: number, ink: Ink = SETTLED) {
  const W = ORDER_W;
  const H = ORDER_H;
  const P = 64;
  const full = W - P * 2;
  const cw = ctx.canvas.width;
  const ch = ctx.canvas.height;
  const grain = ctx.createPattern(paperGrain(scale), "repeat");

  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = "source-over";
  ctx.globalAlpha = 1;
  ctx.filter = "none";
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, cw, ch);
  if (grain) {
    ctx.fillStyle = grain;
    ctx.fillRect(0, 0, cw, ch);
  }
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";

  // Fold ticks at the middle, as printed stationery has.
  ctx.fillStyle = "rgba(21,36,58,0.4)";
  ctx.fillRect(W / 2 - 0.75, 0, 1.5, 18);

  /* Masthead */
  const markSize = 58;
  if (markImage) {
    ctx.globalCompositeOperation = "multiply";
    ctx.drawImage(markImage, P - 4, 58, markSize, markSize);
    ctx.globalCompositeOperation = "source-over";
  }
  const textX = P + (markImage ? markSize + 10 : 0);
  ctx.fillStyle = INK;
  ctx.font = `600 34px ${fonts.display}`;
  ctx.fillText("Digi Clicks", textX, 100);
  ctx.font = `500 11.5px ${fonts.mono}`;
  ctx.fillStyle = SLATE;
  spaced(ctx, "DIGITAL AGENCY · CALEDON, ONTARIO", textX + 1, 123, 1.4);
  ctx.fillStyle = INK;
  ctx.font = `700 22px ${fonts.display}`;
  spaced(ctx, "WORK ORDER", W - P, 96, 3.2, "right");
  ctx.font = `500 13px ${fonts.mono}`;
  ctx.fillStyle = SLATE;
  spaced(ctx, `DATED ${d.dated.toUpperCase()}`, W - P, 121, 1.4, "right");
  ctx.fillStyle = INK;
  ctx.fillRect(P, 156, full, 3);

  /* The status box, where the stamps land */
  const box = { x: W - P - 262, y: 190, w: 262, h: 172 };
  ctx.save();
  ctx.strokeStyle = "rgba(21,36,58,0.36)";
  ctx.lineWidth = 1.5;
  ctx.setLineDash([6, 5]);
  ctx.beginPath();
  ctx.roundRect(box.x, box.y, box.w, box.h, 10);
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = SLATE;
  ctx.font = `500 12px ${fonts.mono}`;
  spaced(ctx, "STATUS", box.x + 16, box.y + 26, 1.7);

  /* The lines of the order */
  const narrow = full - box.w - 30;
  const rows: { key: OrderField; label: string; hint: string; value: string; x: number; y: number; w: number; size: number }[] = [
    { key: "name", label: "FROM", hint: "Your name", value: d.name, x: P, y: 188, w: narrow, size: 31 },
    { key: "company", label: "COMPANY / WEBSITE", hint: "Optional", value: d.company, x: P, y: 280, w: narrow, size: 26 },
    { key: "email", label: "REPLY TO", hint: "you@company.com", value: d.email, x: P, y: 380, w: full, size: 26 },
    { key: "phone", label: "PHONE", hint: "Optional", value: d.phone, x: P, y: 472, w: 318, size: 26 },
    { key: "service", label: "FOR", hint: "Pick a service", value: d.service, x: P + 362, y: 472, w: full - 362, size: 24 },
  ];
  rows.forEach((r, i) => {
    const on = d.focus === r.key;
    if (on) {
      ctx.globalCompositeOperation = "multiply";
      ctx.fillStyle = MARKER;
      ctx.fillRect(r.x - 24, r.y + 8, 6, 70);
      ctx.globalCompositeOperation = "source-over";
    }
    ctx.fillStyle = SLATE;
    ctx.font = `500 13.5px ${fonts.mono}`;
    spaced(ctx, r.label, r.x, r.y + 22, 1.8);
    ctx.fillStyle = RULE;
    ctx.fillRect(r.x, r.y + 80, r.w, 1.5);
    const text = r.value.trim();
    if (!text) {
      ctx.fillStyle = HINT;
      ctx.font = `400 23px ${fonts.display}`;
      ctx.fillText(r.hint, r.x, r.y + 66);
      if (on && d.caret) {
        ctx.fillStyle = TYPE;
        ctx.fillRect(r.x, r.y + 44, 2.5, 30);
      }
      return;
    }
    const { shown, size } = fitMono(ctx, text, r.size, r.w - 12, fonts);
    const base = r.y + 68;
    if (r.key === "service") {
      // The lime highlighter, swiped left to right.
      const tw = ctx.measureText(shown).width;
      const e = 1 - Math.pow(1 - ink.mark, 3);
      if (e > 0) {
        const x0 = r.x - 6;
        const ww = (tw + 14) * e;
        ctx.save();
        ctx.globalCompositeOperation = "multiply";
        ctx.fillStyle = MARKER;
        ctx.beginPath();
        ctx.moveTo(x0, base - size * 0.8);
        ctx.lineTo(x0 + ww, base - size * 0.76);
        ctx.lineTo(x0 + ww + 2, base + size * 0.2);
        ctx.lineTo(x0 + 1, base + size * 0.24);
        ctx.closePath();
        ctx.fill();
        // Where the pen went down and lifted, the ink doubles.
        ctx.globalAlpha = 0.35;
        ctx.fillRect(x0, base - size * 0.8, Math.min(ww, 10), size * 1.04);
        ctx.restore();
      }
    }
    const end = typed(ctx, shown, r.x, base, size, i * 1000 + 7);
    if (on && d.caret) {
      ctx.fillStyle = TYPE;
      ctx.fillRect(end + 3, base - size * 0.82, 2.5, size * 0.98);
    }
  });

  /* The brief, on ruled lines */
  const by = 572;
  const onBrief = d.focus === "message";
  ctx.fillStyle = SLATE;
  ctx.font = `500 13.5px ${fonts.mono}`;
  spaced(ctx, "THE BRIEF", P, by + 22, 1.8);
  const lineGap = 44;
  const firstBase = by + 76;
  const maxLines = 9;
  ctx.fillStyle = LINE;
  for (let i = 0; i < maxLines; i++) ctx.fillRect(P, firstBase + 11 + i * lineGap, full, 1.2);
  ctx.font = `500 23px ${fonts.mono}`;
  const msg = d.message.replace(/\s+$/, "");
  const lines = msg.trim() ? wrap(ctx, msg, full - 8, maxLines) : [];
  if (onBrief) {
    ctx.globalCompositeOperation = "multiply";
    ctx.fillStyle = MARKER;
    ctx.fillRect(P - 24, by + 8, 6, Math.max(70, Math.max(lines.length, 1) * lineGap + 40));
    ctx.globalCompositeOperation = "source-over";
  }
  if (!lines.length) {
    ctx.fillStyle = HINT;
    ctx.font = `400 23px ${fonts.display}`;
    ctx.fillText("Tell us what you’d like to achieve…", P, firstBase);
    if (onBrief && d.caret) {
      ctx.fillStyle = TYPE;
      ctx.fillRect(P, firstBase - 22, 2.5, 28);
    }
  } else {
    let end = P;
    lines.forEach((l, i) => {
      end = typed(ctx, l, P, firstBase + i * lineGap, 23, 5000 + i * 211);
    });
    if (onBrief && d.caret) {
      ctx.fillStyle = TYPE;
      ctx.fillRect(end + 3, firstBase + (lines.length - 1) * lineGap - 19, 2.5, 23);
    }
  }

  /* Footer band, printed in navy with the lime rule */
  ctx.fillStyle = INK;
  ctx.fillRect(0, H - 112, W, 112);
  ctx.fillStyle = "#CEDB58";
  ctx.fillRect(0, H - 112, W, 5);
  ctx.fillStyle = "#E9E6DE";
  ctx.font = `500 14px ${fonts.mono}`;
  spaced(ctx, "A HUMAN REPLY WITHIN ONE BUSINESS DAY", P, H - 48, 1.9);
  ctx.fillStyle = "#A9B8C9";
  spaced(ctx, "DIGICLICKS.CA", W - P, H - 48, 1.9, "right");
  ctx.fillStyle = "rgba(233,230,222,0.4)";
  ctx.fillRect(W / 2 - 0.75, H - 18, 1.5, 18);

  /* The print takes on the stock: grain over the ink, softly */
  if (grain) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = "soft-light";
    ctx.globalAlpha = 0.45;
    ctx.fillStyle = grain;
    ctx.fillRect(0, 0, cw, ch);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
  }

  /* Stamps, over everything */
  if (d.ready) {
    stampAt(ctx, readyStamp(fonts, d.dated, scale), box.x + box.w / 2 + 4, box.y + box.h / 2 + 12, -0.1, ink.ready, scale);
  }
  if (d.received) {
    // The studio's receipt: bottom right, where a clerk would stamp it.
    stampAt(ctx, receivedStamp(fonts, d.received, scale), W - P - 132, 968, -0.16, ink.received, scale);
  }
  ctx.restore();
}

/** The back of the card: navy stock carrying the DG mark. */
export function drawBack(ctx: CanvasRenderingContext2D, scale: number, withMark: boolean) {
  const cw = ctx.canvas.width;
  const ch = ctx.canvas.height;
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = "#14233A";
  ctx.fillRect(0, 0, cw, ch);
  const grain = ctx.createPattern(paperGrain(scale), "repeat");
  if (grain) {
    ctx.globalCompositeOperation = "soft-light";
    ctx.fillStyle = grain;
    ctx.fillRect(0, 0, cw, ch);
    ctx.globalCompositeOperation = "source-over";
  }
  const mark = withMark ? tintedMark("#E9E6DE") : null;
  if (mark) {
    const s = Math.min(cw, ch) * 0.34;
    ctx.globalAlpha = 0.92;
    ctx.drawImage(mark, (cw - s) / 2, ch * 0.42 - s / 2, s, s);
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}
