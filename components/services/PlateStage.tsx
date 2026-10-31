"use client";

import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import { type MutableRefObject, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { CAPABILITIES } from "./assembly-data";
import { CONNECT, COUNT, HERO_OUT, STEP, chapterStart, easeInOut, smooth, span } from "./stage-motion";

/* ————————————————————————————————————————————————————————————————
   THE GROWTH ASSEMBLY, in 3D. Wide screens only; fetched on demand.

   Six etched, machined plates stacked around one light core on a
   turned plinth (the object of the first services build, kept as it
   was: geometry, surface artwork and light are all authored here, no
   model or font request). What is new is that it answers you:

   – drag it to turn it (with a little inertia); hover a plate and it
     slides out of the stack, its seam and ring go lime; click it to
     read about it;
   – "story" (the pinned stage): the page writes the pinned scroll into
     `driver.vh` and every pose is a pure function of it (stage-motion
     .ts), damped so the plates carry weight. Chapter by chapter one
     plate slides out like a drawer, comes forward and turns its etched
     face to the reader, then slides home; at the end the stack closes
     up and the core lights through every plate;
   – "goals": the plates a goal needs slide out and light up.
   ———————————————————————————————————————————————————————————————— */

export type StageDriver = {
  /** Pinned scroll, in viewport heights. */
  vh: number;
  /** The hero's "connect the parts", 0..1. */
  connected: number;
  /** Highlighted plate (rail hover), or -1. */
  hover: number;
  /** Goals: how far out (and lit) each plate is, 0..1. */
  goal: number[];
};
export type StageFonts = { display: string; body: string };
type Mode = "story" | "goals";

const BLUE = new THREE.Color("#6FB8F2");
const CORE = new THREE.Color("#B8E6FF");
const DRAWER = new THREE.Vector3(0, 0, 2.7);
const LIFT = new THREE.Vector3(0, 0.5, 0.9);
const LIME = new THREE.Color("#CEDB58");

/* ——— The plate ——— */
/** The plate's outline: a rounded rectangle with a keyhole — the round
 *  hole for the core opens to the back edge in a slot just wider than the
 *  core, so a plate can slide off the core (and back on) like a drawer and
 *  the core only ever passes through open air. */
const PLATE_W = 2.65;
const PLATE_D = 2.28;
const HOLE_R = 0.46;
const CORE_R = 0.17;
const SLOT_HALF = 0.21;
/** How far a plate has to slide forward before it is clear of the core. */
const CLEAR_Z = PLATE_D / 2 + CORE_R + 0.06;
/** The rim ring breaks where the slot runs through it. */
const RING_GAP = 2 * Math.asin((SLOT_HALF + 0.03) / 0.482);

function plateGeometry() {
  const hw = PLATE_W / 2, hh = PLATE_D / 2, r = 0.21, sw = SLOT_HALF;
  const meet = Math.sqrt(HOLE_R * HOLE_R - sw * sw);
  const shape = new THREE.Shape();
  // shape +y is the plate's back edge once it is laid flat
  shape.moveTo(sw, hh);
  shape.lineTo(hw - r, hh); shape.quadraticCurveTo(hw, hh, hw, hh - r);
  shape.lineTo(hw, -hh + r); shape.quadraticCurveTo(hw, -hh, hw - r, -hh);
  shape.lineTo(-hw + r, -hh); shape.quadraticCurveTo(-hw, -hh, -hw, -hh + r);
  shape.lineTo(-hw, hh - r); shape.quadraticCurveTo(-hw, hh, -hw + r, hh);
  shape.lineTo(-sw, hh);
  shape.lineTo(-sw, meet);
  shape.absarc(0, 0, HOLE_R, Math.atan2(meet, -sw), Math.atan2(meet, sw), false);
  shape.lineTo(sw, hh);
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.1, steps: 1, bevelEnabled: true,
    bevelThickness: 0.025, bevelSize: 0.025, bevelSegments: 3, curveSegments: 24,
  });
  geometry.rotateX(-Math.PI / 2);
  return geometry;
}

/** The top is a real printed surface: circuitry, the service mark and
 *  its pictogram, contact pads and registration. */
function surfaceTexture(index: number, fonts: StageFonts) {
  const c = document.createElement("canvas");
  c.width = 1024; c.height = 880;
  const ctx = c.getContext("2d")!;
  const w = c.width, h = c.height;
  ctx.fillStyle = "#122A40";
  ctx.beginPath(); ctx.roundRect(14, 14, w - 28, h - 28, 76); ctx.fill();
  const grade = ctx.createLinearGradient(0, 0, w, h);
  grade.addColorStop(0, "rgba(93,155,207,.22)"); grade.addColorStop(1, "rgba(1,8,19,.15)");
  ctx.fillStyle = grade; ctx.fill();
  ctx.strokeStyle = "#477292"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(38, 38, w - 76, h - 76, 53); ctx.stroke();
  // Etched fine traces: each service has its own routing pattern.
  for (let i = 0; i < 9; i++) {
    const x = 112 + i * 27;
    ctx.strokeStyle = i % 3 === 0 ? "#6B9BB8" : "#2C5270";
    ctx.lineWidth = i % 3 === 0 ? 3 : 2;
    ctx.beginPath(); ctx.moveTo(x, 86);
    ctx.lineTo(x, 170 + i * 14 + index * 6);
    ctx.lineTo(x + 82, 252 + i * 14 + index * 6);
    ctx.lineTo(x + 82, 420); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(w - x, h - 86);
    ctx.lineTo(w - x, h - 170 - i * 14 - index * 6);
    ctx.lineTo(w - x - 82, h - 252 - i * 14 - index * 6);
    ctx.lineTo(w - x - 82, h - 420); ctx.stroke();
  }
  ctx.strokeStyle = "#76B5E0"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(w / 2, h / 2, 192, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = "#355B75";
  ctx.beginPath(); ctx.arc(w / 2, h / 2, 205, 0, Math.PI * 2); ctx.stroke();
  ctx.font = `700 76px ${fonts.display}`;
  ctx.fillStyle = "#C9DDEB"; ctx.fillText(CAPABILITIES[index].mark, 100, h - 138);
  ctx.font = `500 22px ${fonts.body}`; ctx.fillStyle = "#7DABCA";
  ctx.fillText(`DG / ${String(index + 1).padStart(2, "0")}  ·  ${CAPABILITIES[index].verb.toUpperCase()}`, 104, h - 101);
  ctx.save(); ctx.translate(w - 96, 127); ctx.rotate(Math.PI);
  ctx.fillText("CONNECTED BY DESIGN", 0, 0); ctx.restore();
  // Registration ticks and contact pads give the object a physical scale.
  ctx.fillStyle = "#CEDB58";
  for (let i = 0; i < 8; i++) ctx.fillRect(w - 134, 264 + i * 28, 36, 9);
  ctx.fillStyle = "#7298B3";
  for (const [x, y] of [[69, 69], [w - 69, 69], [69, h - 69], [w - 69, h - 69]]) {
    ctx.beginPath(); ctx.arc(x, y, 13, 0, Math.PI * 2); ctx.fill();
  }
  // Six pictograms: browser, search, conversion, conversation, design, automation.
  ctx.save(); ctx.translate(765, 255);
  ctx.strokeStyle = "#A4D3F0"; ctx.lineWidth = 5; ctx.lineJoin = "round"; ctx.lineCap = "round";
  const line = (points: number[][]) => { ctx.beginPath(); points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); };
  if (index === 0) {
    ctx.strokeRect(-52, -41, 104, 82); line([[-52, -20], [52, -20]]);
    line([[-25, 5], [-38, 16], [-25, 27]]); line([[25, 5], [38, 16], [25, 27]]);
  } else if (index === 1) {
    ctx.beginPath(); ctx.arc(-6, -7, 34, 0, Math.PI * 2); ctx.stroke();
    line([[18, 18], [49, 49]]); line([[-21, -4], [-6, -17], [10, -4]]);
  } else if (index === 2) {
    line([[-50, 42], [-50, -38]]); line([[-50, 42], [50, 42]]);
    line([[-32, 21], [-4, -7], [15, 7], [48, -30]]); line([[24, -30], [48, -30], [48, -7]]);
  } else if (index === 3) {
    ctx.beginPath(); ctx.roundRect(-50, -35, 100, 64, 12); ctx.stroke();
    line([[-26, 29], [-26, 48], [-4, 29]]);
    [-23, 0, 23].forEach(x => { ctx.beginPath(); ctx.arc(x, -3, 3, 0, Math.PI * 2); ctx.stroke(); });
  } else if (index === 4) {
    line([[0, -49], [37, 13], [0, 49], [-37, 13], [0, -49]]);
    line([[0, -46], [0, 2]]); ctx.beginPath(); ctx.arc(0, 11, 8, 0, Math.PI * 2); ctx.stroke();
    line([[-28, 29], [28, 29]]);
  } else {
    [[-42, -30], [42, -30], [0, 43]].forEach(([x, y]) => {
      line([[0, 0], [x, y]]); ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2); ctx.stroke();
    });
    ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
  ctx.globalCompositeOperation = "destination-out";
  ctx.beginPath(); ctx.ellipse(w / 2, h / 2, 178, 177, 0, 0, Math.PI * 2); ctx.fill();
  // the bevel narrows the slot a little at the face; the print stops at the bevel
  const slot = ((SLOT_HALF - 0.022) / PLATE_W) * w;
  ctx.fillRect(w / 2 - slot, 0, slot * 2, h / 2);
  const texture = new THREE.CanvasTexture(c);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/* ——— Where everything is ——— */

/** Plate n's height in the stack, for a given openness (0 = closed up). */
function slotY(n: number, spread: number) {
  const gap = 0.22 + spread * 0.48;
  return (2.5 - n) * gap - Math.max(0, 0.5 - gap) * 2.5;
}

function storySpread(vh: number, connected: number) {
  const heroGone = smooth(span(vh, HERO_OUT[0], HERO_OUT[1]));
  const hero = 0.58 * (1 - connected * (1 - heroGone));
  const open = hero + (0.86 - hero) * smooth(span(vh, HERO_OUT[0], chapterStart(0) + 0.2));
  return open * (1 - smooth(span(vh, CONNECT[0], CONNECT[1])));
}

/** Camera: an orbit, keyed on the scroll. shift is a lens shift (fraction
 *  of the width) that keeps the subject right of the copy; lift is where
 *  it looks relative to the stack's centre. */
type Key = { vh: number; r: number; yaw: number; pitch: number; shift: number; lift: number };
const C0 = chapterStart(0);
const STORY_KEYS: Key[] = [
  { vh: 0, r: 11.8, yaw: 0.58, pitch: 0.4, shift: 0.2, lift: -0.45 },
  { vh: HERO_OUT[1], r: 12.4, yaw: 0.62, pitch: 0.38, shift: 0.2, lift: -0.4 },
  { vh: C0 + 0.25, r: 15, yaw: 0.66, pitch: 0.34, shift: 0.21, lift: -0.95 },
  { vh: chapterStart(COUNT - 1) + 1, r: 15, yaw: 0.78, pitch: 0.34, shift: 0.21, lift: -0.95 },
  { vh: CONNECT[1] + 0.1, r: 11.2, yaw: 0.58, pitch: 0.4, shift: 0.2, lift: -1.05 },
  { vh: 99, r: 11.2, yaw: 0.58, pitch: 0.4, shift: 0.2, lift: -1.05 },
];
const GOAL_KEY: Key = { vh: 0, r: 12.6, yaw: 0.6, pitch: 0.4, shift: 0, lift: -0.45 };

function sampleKeys(keys: Key[], vh: number): Key {
  let i = 0;
  while (i < keys.length - 2 && vh > keys[i + 1].vh) i++;
  const a = keys[i], b = keys[i + 1];
  const t = smooth(span(vh, a.vh, b.vh));
  const mix = (k: keyof Key) => a[k] + (b[k] - a[k]) * t;
  return { vh, r: mix("r"), yaw: mix("yaw"), pitch: mix("pitch"), shift: mix("shift"), lift: mix("lift") };
}

function setShift(cam: THREE.PerspectiveCamera, frac: number) {
  const skew = (-frac * cam.getFilmWidth() * cam.aspect * 2 * Math.tan(THREE.MathUtils.DEG2RAD * cam.fov * 0.5)) / Math.min(cam.aspect, 1);
  if (Math.abs(cam.filmOffset - skew) > 1e-5) {
    cam.filmOffset = skew;
    cam.updateProjectionMatrix();
  }
}
/** Narrower windows than 16:10 stand everything a little further off. */
const fit = (cam: THREE.PerspectiveCamera) => Math.max(1, 1.6 / cam.aspect);

/** Where a plate is held up to be read, in camera space, and how. */
const PRESENT = new THREE.Vector3(0.8, -0.5, -9.6);
// The plate's own frame → the reader's: across stays across, its back
// edge goes up, its etched face turns toward the viewer.
const FACE_Q = new THREE.Quaternion().setFromRotationMatrix(
  new THREE.Matrix4().makeBasis(new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 0, -1), new THREE.Vector3(0, 1, 0)),
).invert();
const AX = new THREE.Vector3(1, 0, 0);
const AY = new THREE.Vector3(0, 1, 0);
const IDENTITY = new THREE.Quaternion();

function bezier(out: THREE.Vector3, a: THREE.Vector3, c: THREE.Vector3, b: THREE.Vector3, t: number) {
  const u = 1 - t;
  return out.set(0, 0, 0).addScaledVector(a, u * u).addScaledVector(c, 2 * u * t).addScaledVector(b, t * t);
}

type Pose = { pos: THREE.Vector3; quat: THREE.Quaternion; dim: number; lit: number };

/* ——— One plate ——— */
function Plate({ index, geometry, texture, pose, interactive, onHover, onPick, dragged, still }: {
  still: boolean;
  index: number;
  geometry: THREE.ExtrudeGeometry;
  texture: THREE.Texture;
  pose: MutableRefObject<Pose[]>;
  interactive: () => boolean;
  onHover: (n: number) => void;
  onPick?: (n: number) => void;
  dragged: MutableRefObject<boolean>;
}) {
  const ref = useRef<THREE.Group>(null);
  const face = useRef<THREE.MeshStandardMaterial>(null);
  const side = useRef<THREE.MeshStandardMaterial>(null);
  const top = useRef<THREE.MeshStandardMaterial>(null);
  const ring = useRef<THREE.MeshStandardMaterial>(null);
  const seam = useRef<THREE.MeshBasicMaterial>(null);
  const lit = useRef(0);
  const dim = useRef(0);
  const base = useMemo(() => ({ face: new THREE.Color("#20364C"), side: new THREE.Color("#9CABBA"), top: new THREE.Color("#FFFFFF") }), []);

  useFrame((_, dt) => {
    const g = ref.current;
    const p = pose.current[index];
    if (!g || !p) return;
    const k = still ? 1 : 1 - Math.exp(-10 * Math.min(dt, 0.05));
    g.position.lerp(p.pos, k);
    g.quaternion.slerp(p.quat, k);
    lit.current += (p.lit - lit.current) * (still ? 1 : 1 - Math.exp(-8 * Math.min(dt, 0.05)));
    dim.current += (p.dim - dim.current) * (still ? 1 : 1 - Math.exp(-7 * Math.min(dt, 0.05)));
    const shade = 1 - dim.current * 0.62;
    face.current?.color.copy(base.face).multiplyScalar(shade);
    side.current?.color.copy(base.side).multiplyScalar(shade);
    top.current?.color.copy(base.top).multiplyScalar(shade);
    if (seam.current) seam.current.color.copy(BLUE).lerp(LIME, lit.current).multiplyScalar(0.4 + 0.6 * shade);
    if (ring.current) {
      ring.current.emissive.copy(BLUE).lerp(LIME, lit.current);
      ring.current.emissiveIntensity = (0.25 + lit.current * 0.75) * shade;
    }
  });

  const over = (e: ThreeEvent<PointerEvent>) => {
    if (!interactive()) return;
    e.stopPropagation();
    onHover(index);
  };
  const out = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    onHover(-1);
  };
  const click = (e: ThreeEvent<MouseEvent>) => {
    if (!interactive() || dragged.current) return;
    e.stopPropagation();
    onPick?.(index);
  };

  return (
    <group ref={ref} position={[0, slotY(index, 0.58), 0]} onPointerOver={over} onPointerOut={out} onClick={click}>
      <mesh geometry={geometry}>
        <meshStandardMaterial ref={face} attach="material-0" color="#20364C" metalness={0.74} roughness={0.32} />
        <meshStandardMaterial ref={side} attach="material-1" color="#9CABBA" metalness={0.94} roughness={0.23} />
      </mesh>
      <mesh position={[0, 0.128, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.65, 2.28]} />
        <meshStandardMaterial ref={top} map={texture} alphaTest={0.5} metalness={0.48} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.145, 0]} rotation={[-Math.PI / 2, 0, Math.PI / 2 + RING_GAP / 2]}>
        <torusGeometry args={[0.482, 0.018, 8, 64, Math.PI * 2 - RING_GAP]} />
        <meshStandardMaterial ref={ring} color="#739FB8" metalness={0.75} roughness={0.25} emissive="#6FB8F2" emissiveIntensity={0.3} />
      </mesh>
      <mesh position={[0, 0.055, 1.165]}>
        <boxGeometry args={[2.16, 0.016, 0.008]} />
        <meshBasicMaterial ref={seam} color="#6FB8F2" toneMapped={false} />
      </mesh>
      {[-1, 1].flatMap(x => [-1, 1].map(z => (
        <group key={`${x}${z}`} position={[x * 1.135, 0.146, z * 0.95]}>
          <mesh><cylinderGeometry args={[0.032, 0.032, 0.014, 16]} /><meshStandardMaterial color="#C3CED8" metalness={0.98} roughness={0.2} /></mesh>
          <mesh position={[0, 0.008, 0]}><boxGeometry args={[0.032, 0.002, 0.006]} /><meshBasicMaterial color="#203142" /></mesh>
        </group>
      )))}
    </group>
  );
}

/* ——— The assembly: stack, core, plinth ——— */
function Assembly({ mode, driver, fonts, still, spin, dragged, onHover, onPick, onReady }: {
  mode: Mode;
  driver: MutableRefObject<StageDriver>;
  fonts: StageFonts;
  still: boolean;
  spin: MutableRefObject<{ yaw: number; v: number; held: boolean }>;
  dragged: MutableRefObject<boolean>;
  onHover: (n: number) => void;
  onPick?: (n: number) => void;
  onReady?: () => void;
}) {
  const stack = useRef<THREE.Group>(null);
  const core = useRef<THREE.Group>(null);
  const coreGlow = useRef<THREE.MeshBasicMaterial>(null);
  const pulses = useRef<THREE.Group>(null);
  const coreLight = useRef<THREE.PointLight>(null);
  const camera = useThree(s => s.camera) as THREE.PerspectiveCamera;
  const geometry = useMemo(plateGeometry, []);
  const textures = useMemo(() => Array.from({ length: COUNT }, (_, n) => surfaceTexture(n, fonts)), [fonts]);
  useEffect(() => () => { geometry.dispose(); textures.forEach(t => t.dispose()); }, [geometry, textures]);
  const poses = useRef<Pose[]>(Array.from({ length: COUNT }, (_, n) => ({
    pos: new THREE.Vector3(0, slotY(n, 0.58), 0), quat: new THREE.Quaternion(), dim: 0, lit: 0,
  })));
  const hovered = useRef(-1);
  const clock = useRef(0);
  const coreTop = useRef(slotY(0, 0.58) + 0.34);
  const ready = useRef(false);
  const tmp = useMemo(() => ({
    inv: new THREE.Matrix4(), invQ: new THREE.Quaternion(), held: new THREE.Vector3(), heldQ: new THREE.Quaternion(),
    q1: new THREE.Quaternion(), q2: new THREE.Quaternion(), out: new THREE.Vector3(), ctrl: new THREE.Vector3(), slot: new THREE.Vector3(),
  }), []);
  const hover = (n: number) => { hovered.current = n; onHover(n); };

  useFrame((_, dt) => {
    const g = stack.current;
    if (!g) return;
    const delta = Math.min(dt, 0.05);
    clock.current += delta;
    const d = driver.current;
    const vh = mode === "story" ? d.vh : 0;

    // Drag inertia; in the story the turn settles back once the hero is gone.
    const s = spin.current;
    if (!s.held) { s.yaw += s.v * delta; s.v *= Math.exp(-3.2 * delta); }
    const heroTurn = mode === "story" ? 1 - smooth(span(vh, HERO_OUT[0], C0)) : 1;
    if (mode === "story" && heroTurn < 1) s.yaw *= Math.exp(-2 * delta * (1 - heroTurn));
    const scrollTurn = mode === "story" ? 0.42 * Math.sin(Math.PI * span(vh, HERO_OUT[0], CONNECT[1])) : 0;
    const yaw = -0.58 + s.yaw + scrollTurn;
    g.rotation.y = still ? yaw : THREE.MathUtils.damp(g.rotation.y, yaw, 6, delta);
    g.rotation.x = 0.1;
    g.updateMatrixWorld();
    tmp.inv.copy(g.matrixWorld).invert();
    g.getWorldQuaternion(tmp.invQ).invert();

    const spread = mode === "story" ? storySpread(vh, d.connected) : 0.62;
    const connectGlow = mode === "story"
      ? Math.max(smooth(span(vh, CONNECT[0] + 0.25, CONNECT[1])), d.connected * (1 - smooth(span(vh, HERO_OUT[0], HERO_OUT[1]))))
      : 0;
    const inChapters = mode === "story" ? smooth(span(vh, C0 - 0.1, C0 + 0.3)) * (1 - smooth(span(vh, CONNECT[0] - 0.3, CONNECT[0]))) : 0;
    const heroLive = mode === "story" ? 1 - smooth(span(vh, 0, HERO_OUT[0])) : 1;
    const highlight = hovered.current >= 0 ? hovered.current : d.hover;

    for (let n = 0; n < COUNT; n++) {
      const p = poses.current[n];
      tmp.slot.set(0, slotY(n, spread), 0);
      p.pos.copy(tmp.slot);
      p.quat.copy(IDENTITY);
      p.dim = 0;
      p.lit = connectGlow;

      if (mode === "goals") {
        const out = d.goal[n] ?? 0;
        // straight off the core along the slot, then a small turn once clear
        p.pos.z += (CLEAR_Z + 0.22) * out;
        p.quat.setFromAxisAngle(AY, 0.12 * smooth(span(out, 0.9, 1)));
        p.dim = 0.55 * (1 - out);
        p.lit = out;
      } else {
        const S = chapterStart(n);
        const e = easeInOut(span(vh, S, S + STEP.out));
        const f = easeInOut(span(vh, S + STEP.out * 0.8, S + STEP.forward));
        const turn = span(vh, S + STEP.forward, S + STEP.settle);
        const back = span(vh, S + STEP.settle, S + STEP.stow);
        const backFly = easeInOut(span(back, 0, 0.62));
        const backIn = easeInOut(span(back, 0.62, 1));
        // drawer position: straight out of the front of the stack
        tmp.out.copy(tmp.slot).add(DRAWER);
        if (f > 0 && backFly < 1) {
          // held up to the reader, in camera space, brought into the stack's frame
          tmp.held.copy(PRESENT);
          tmp.held.z *= fit(camera);
          tmp.held.applyMatrix4(camera.matrixWorld).applyMatrix4(tmp.inv);
          tmp.q1.setFromAxisAngle(AY, -0.34 + turn * 0.22);
          tmp.q2.setFromAxisAngle(AX, -0.92 + turn * 0.3);
          tmp.heldQ.copy(tmp.invQ).multiply(camera.quaternion).multiply(tmp.q1).multiply(tmp.q2).multiply(FACE_Q);
          if (backFly <= 0) {
            tmp.ctrl.copy(tmp.out).add(LIFT);
            bezier(p.pos, tmp.out, tmp.ctrl, tmp.held, f);
            p.quat.slerpQuaternions(IDENTITY, tmp.heldQ, f);
          } else {
            tmp.ctrl.copy(tmp.out).add(LIFT);
            bezier(p.pos, tmp.held, tmp.ctrl, tmp.out, backFly);
            p.quat.slerpQuaternions(tmp.heldQ, IDENTITY, backFly);
          }
        } else if (backFly >= 1) {
          p.pos.lerpVectors(tmp.out, tmp.slot, backIn);
        } else {
          p.pos.lerpVectors(tmp.slot, tmp.out, e);
        }
        const shown = Math.max(f, e) * (1 - backIn);
        p.dim = inChapters * 0.58 * (1 - shown);
        p.lit = Math.max(p.lit, shown);
      }

      // Hover (or the rail): the plate slides out a little and lights.
      const hot = highlight === n ? (mode === "story" ? heroLive : 1) : 0;
      if (hot > 0) {
        p.pos.z += 0.5 * hot;
        p.lit = Math.max(p.lit, hot);
        p.dim = 0;
      } else if (highlight >= 0 && (mode === "goals" || heroLive > 0)) {
        p.dim = Math.max(p.dim, 0.3 * (mode === "story" ? heroLive : 1));
      }
    }

    // The core runs up to the highest plate still on it; pulses climb it.
    let want = slotY(COUNT - 1, spread) + 0.34;
    for (let n = 0; n < COUNT; n++) {
      if (poses.current[n].pos.distanceTo(tmp.slot.set(0, slotY(n, spread), 0)) < CLEAR_Z * 0.5) {
        want = Math.max(want, slotY(n, spread) + 0.34);
      }
    }
    coreTop.current = still ? want : THREE.MathUtils.damp(coreTop.current, want, 7, delta);
    const top = coreTop.current;
    const coreHeight = top + 1.9;
    if (core.current) {
      core.current.position.y = (top - 1.9) / 2;
      core.current.scale.y = coreHeight / 3.8;
    }
    if (pulses.current) pulses.current.children.forEach((m, i) => {
      m.position.y = ((clock.current * 0.48 + (i * coreHeight) / 3) % coreHeight) - 1.9;
    });
    if (coreGlow.current) coreGlow.current.color.copy(CORE).lerp(LIME, connectGlow * 0.8);
    if (coreLight.current) coreLight.current.intensity = 3 + connectGlow * 3;

    if (!ready.current) {
      ready.current = true;
      requestAnimationFrame(() => onReady?.());
    }
  });

  const interactive = () => (mode === "goals" ? true : driver.current.vh < HERO_OUT[0]);

  return (
    <group ref={stack} rotation={[0.1, -0.58, 0]}>
      {textures.map((t, n) => (
        <Plate key={n} index={n} geometry={geometry} texture={t} pose={poses} interactive={interactive}
          onHover={hover} onPick={onPick} dragged={dragged} still={still} />
      ))}
      <group ref={core}>
        <mesh>
          <cylinderGeometry args={[CORE_R, CORE_R, 3.8, 48]} />
          <meshPhysicalMaterial color="#6BADD8" transparent opacity={0.26} depthWrite={false} metalness={0.75} roughness={0.2} clearcoat={1} />
        </mesh>
        <mesh>
          <cylinderGeometry args={[0.035, 0.035, 3.55, 20]} />
          <meshBasicMaterial ref={coreGlow} color="#B8E6FF" toneMapped={false} />
        </mesh>
      </group>
      <pointLight ref={coreLight} position={[0, 0, 0]} intensity={3} color="#83C9FF" distance={5} decay={2} />
      <group ref={pulses}>
        {[0, 1, 2].map(i => (
          <mesh key={i} rotation={[-Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.175, 0.01, 6, 32]} />
            <meshBasicMaterial color="#B8E6FF" toneMapped={false} />
          </mesh>
        ))}
      </group>
      {/* A machined plinth and inset status seam. */}
      <group position={[0, -2.13, 0]}>
        <mesh><cylinderGeometry args={[1.54, 1.59, 0.17, 96]} /><meshStandardMaterial color="#18293C" metalness={0.85} roughness={0.28} /></mesh>
        <mesh position={[0, 0.09, 0]}><cylinderGeometry args={[1.48, 1.48, 0.035, 96]} /><meshStandardMaterial color="#657B8C" metalness={0.94} roughness={0.25} /></mesh>
        <mesh position={[0, 0.114, 0]}><cylinderGeometry args={[1.44, 1.44, 0.015, 96]} /><meshStandardMaterial color="#12273B" metalness={0.62} roughness={0.45} /></mesh>
        <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}><torusGeometry args={[1.56, 0.009, 6, 96]} /><meshBasicMaterial color="#6FB8F2" toneMapped={false} /></mesh>
        {[0, 1, 2, 3].map(i => (
          <mesh key={i} position={[Math.cos((i * Math.PI) / 2 + Math.PI / 4) * 1.35, -0.16, Math.sin((i * Math.PI) / 2 + Math.PI / 4) * 1.35]}>
            <cylinderGeometry args={[0.13, 0.13, 0.15, 20]} />
            <meshStandardMaterial color="#071321" roughness={0.6} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function Rig({ mode, driver, pointer, still }: {
  mode: Mode;
  driver: MutableRefObject<StageDriver>;
  pointer: MutableRefObject<{ x: number; y: number }>;
  still: boolean;
}) {
  const camera = useThree(s => s.camera) as THREE.PerspectiveCamera;
  const cur = useRef<Key | null>(null);
  const look = useMemo(() => new THREE.Vector3(), []);
  useFrame((_, dt) => {
    const want = mode === "story" ? sampleKeys(STORY_KEYS, driver.current.vh) : { ...GOAL_KEY };
    want.r *= mode === "story" ? fit(camera) : Math.max(1, 1.15 / camera.aspect);
    const yaw = want.yaw + pointer.current.x * 0.06;
    const pitch = want.pitch - pointer.current.y * 0.03;
    if (!cur.current || still) cur.current = { ...want, yaw, pitch };
    const c = cur.current;
    const k = 1 - Math.exp(-4.5 * Math.min(dt, 0.05));
    c.r += (want.r - c.r) * k;
    c.yaw += (yaw - c.yaw) * k;
    c.pitch += (pitch - c.pitch) * k;
    c.shift += (want.shift - c.shift) * k;
    c.lift += (want.lift - c.lift) * k;
    look.set(0, c.lift, 0);
    camera.position.set(
      Math.sin(c.yaw) * Math.cos(c.pitch) * c.r,
      Math.sin(c.pitch) * c.r + c.lift,
      Math.cos(c.yaw) * Math.cos(c.pitch) * c.r,
    );
    camera.lookAt(look);
    setShift(camera, c.shift);
    camera.updateMatrixWorld();
  }, -1);
  return null;
}

/** The room: the hero's own glow, a soft pool where the stack stands,
 *  dithered so the dark gradient never bands. */
function Backdrop({ shift, reach }: { shift: number; reach: number }) {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        depthTest: false,
        depthWrite: false,
        uniforms: { uCenter: { value: new THREE.Vector2(0.5 + shift, 0.56) }, uAspect: { value: 1 }, uReach: { value: reach } },
        vertexShader: "varying vec2 vUv; void main(){ vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 1.0, 1.0); }",
        fragmentShader: `
          varying vec2 vUv; uniform vec2 uCenter; uniform float uAspect; uniform float uReach;
          float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
          void main(){
            vec2 d = (vUv - uCenter) * vec2(uAspect * 0.78, 1.0);
            float r = length(d) / uReach;
            vec3 inner = vec3(0.106, 0.259, 0.365);
            vec3 mid = vec3(0.063, 0.157, 0.231);
            vec3 outer = vec3(0.035, 0.082, 0.129);
            vec3 col = mix(inner, mid, smoothstep(0.0, 0.3, r));
            col = mix(col, outer, smoothstep(0.26, 0.78, r));
            col += (hash(gl_FragCoord.xy) - 0.5) / 255.0;
            gl_FragColor = vec4(col, 1.0);
          }`,
      }),
    [shift, reach],
  );
  const size = useThree(s => s.size);
  useEffect(() => { material.uniforms.uAspect.value = size.width / size.height; }, [material, size]);
  return (
    <mesh frustumCulled={false} renderOrder={-1000} material={material}>
      <planeGeometry args={[2, 2]} />
    </mesh>
  );
}

export default function PlateStage({ mode, driver, fonts, onReady, onHover, onPick, still = false }: {
  mode: Mode;
  driver: MutableRefObject<StageDriver>;
  fonts: StageFonts;
  onReady?: () => void;
  onHover?: (n: number) => void;
  onPick?: (n: number) => void;
  still?: boolean;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const spin = useRef({ yaw: 0, v: 0, held: false });
  const dragged = useRef(false);
  const [visible, setVisible] = useState(true);
  const [grab, setGrab] = useState<"" | "grab" | "grabbing" | "pointer">("");
  const hoverRef = useRef(-1);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "120px" });
    io.observe(el);
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || still) return;
      pointer.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.current.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => { io.disconnect(); window.removeEventListener("pointermove", move); };
  }, [still]);

  const canTurn = () => (mode === "goals" ? true : driver.current.vh < HERO_OUT[0]);
  const last = useRef({ x: 0, t: 0, down: 0, pressed: false });

  return (
    <div
      ref={wrap}
      className="h-full w-full"
      aria-hidden
      style={{ cursor: grab || undefined, touchAction: "pan-y" }}
      onPointerDown={e => {
        if (e.pointerType !== "mouse" || !canTurn()) return;
        last.current = { x: e.clientX, t: performance.now(), down: e.clientX, pressed: true };
        dragged.current = false;
      }}
      onPointerMove={e => {
        const l = last.current;
        if (!spin.current.held) {
          if (l.pressed && Math.abs(e.clientX - l.down) > 5) {
            spin.current.held = true;
            spin.current.v = 0;
            dragged.current = true;
            (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
            setGrab("grabbing");
          } else {
            if (e.pointerType === "mouse") setGrab(!canTurn() ? "" : hoverRef.current >= 0 ? "pointer" : "grab");
            return;
          }
        }
        const now = performance.now();
        const dx = e.clientX - l.x;
        spin.current.yaw += dx * 0.0065;
        spin.current.v = (dx * 0.0065) / Math.max(0.008, (now - l.t) / 1000);
        l.x = e.clientX;
        l.t = now;
      }}
      onPointerUp={e => {
        last.current.pressed = false;
        if (!spin.current.held) return;
        spin.current.held = false;
        spin.current.v = THREE.MathUtils.clamp(spin.current.v, -6, 6);
        (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
        setGrab(hoverRef.current >= 0 ? "pointer" : "grab");
        window.setTimeout(() => { dragged.current = false; }, 0);
      }}
      onPointerLeave={() => setGrab("")}
    >
      <Canvas
        dpr={[1, 1.5]}
        frameloop={visible ? "always" : "never"}
        camera={{ position: [4.6, 3.4, 7.0], fov: 32, near: 0.5, far: 60 }}
        gl={{ antialias: true, powerPreference: "high-performance", preserveDrawingBuffer: still }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.25;
        }}
      >
        {/* in the goals the canvas sits inside the page: its glow fades to the page navy before the edges */}
        <Backdrop shift={mode === "story" ? 0.2 : 0} reach={mode === "story" ? 1 : 0.48} />
        <ambientLight intensity={0.5} />
        <directionalLight position={[-3, 6, 4]} intensity={3.2} color="#D7E9F7" />
        <directionalLight position={[4, 1, -2]} intensity={2.4} color="#6FB8F2" />
        <Environment resolution={128} frames={1}>
          <Lightformer form="rect" intensity={4} color="#E6F3FF" position={[-4, 5, 3]} scale={[4, 6, 1]} rotation={[0, Math.PI / 4, 0]} />
          <Lightformer form="rect" intensity={3} color="#77B9EC" position={[4, 1, -3]} scale={[3, 6, 1]} rotation={[0, -Math.PI / 3, 0]} />
          <Lightformer form="rect" intensity={2} color="#FFFFFF" position={[0, 6, 0]} scale={[6, 2, 1]} rotation={[-Math.PI / 2, 0, 0]} />
        </Environment>
        <Rig mode={mode} driver={driver} pointer={pointer} still={still} />
        <Assembly
          mode={mode}
          driver={driver}
          fonts={fonts}
          still={still}
          spin={spin}
          dragged={dragged}
          onHover={n => {
            hoverRef.current = n;
            if (!spin.current.held) setGrab(n >= 0 ? "pointer" : canTurn() ? "grab" : "");
            onHover?.(n);
          }}
          onPick={onPick}
          onReady={onReady}
        />
        <ContactShadows position={[0, -2.36, 0]} opacity={0.55} scale={9} blur={2.4} far={4} frames={1} resolution={256} color="#020711" />
      </Canvas>
    </div>
  );
}
