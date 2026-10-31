"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, useGLTF } from "@react-three/drei";
import { type MutableRefObject, Suspense, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { GPUComputationRenderer } from "three/examples/jsm/misc/GPUComputationRenderer.js";
import { BEATS, beatLocal, chapterAt, clamp01, smooth } from "./ai-data";
import {
  BACKDROP_FRAG,
  BACKDROP_VERT,
  SHEET_FRAG,
  SHEET_VERT,
  SIM_POS,
  SIM_VEL,
  SWARM_FRAG,
  SWARM_VERT,
  VISOR_COMMON,
  VISOR_EMISSIVE,
  VISOR_REFLECTIONS,
  VISOR_SURFACE,
} from "./digi-shaders";

/* ————————————————————————————————————————————————————————————————
   THE AI PAGE'S STAGE — Digi, in the flesh. Wide screens only;
   loaded on demand by AIExperience, which pins the stage and writes
   its scroll progress and the pointer into `driver`.

   Digi is the site robot (the assistant's visor, the loader's eyes)
   given a body: the “Cute Robot Mascot” model by hoangvt1403 (CC BY
   4.0, credited on the page), optimised with glTF Transform to WebP
   textures and Meshopt geometry, 4.7 MB down to 0.47 MB. The model
   comes as six separate parts with no skeleton, so the scene rigs it
   itself: each part is re-pivoted at its joint (neck, shoulders, hips)
   and posed by hand, chapter by chapter, on top of a float, a gaze
   that follows the pointer, blinks, and a reaction to a click. The
   mirror visor becomes dark glass with the robot's eyes drawn on it
   (digi-shaders.ts), so the face can boot, look, blink and emote.

   Around Digi, one swarm of points takes a shape per chapter: dust in
   the hero; a landscape it scans for its peaks (strategy); a loop with
   work travelling round it (workflows); pages that stream into its
   visor (knowledge); a fan of cards dealt from what it read (content);
   three turning rings whose connection points light (integrations);
   a halo for the close. Bloom does the glow.
   ———————————————————————————————————————————————————————————————— */

const DIGI_URL = "/models/mascot.glb";
useGLTF.preload(DIGI_URL);

export type DigiDriver = {
  /** Stage scroll progress, 0–1. */
  progress: number;
  /** The pointer over the stage, in normalised device coordinates. */
  pointer: { x: number; y: number; inside: boolean };
  /** Bump to make Digi react (a click on it). */
  boop: number;
  /** A call to action is hovered: Digi looks at it, heart-eyed. */
  love: boolean;
  /** Written by the scene: the pointer is over Digi. */
  hover: boolean;
};

/** A frozen frame, for rendering stills of the scene. */
export type DigiStill = {
  progress: number;
  time: number;
  /** 0 = asleep (visor dark), 1 = awake. */
  power: number;
  /** 0 = the opening close-up, 1 = the hero framing. */
  intro: number;
  /** Override the horizontal framing (fraction of the width Digi sits right of centre). */
  shift?: number;
  look?: [number, number];
  /** Narrow (<1) or widen (>1) the lens. */
  zoom?: number;
};

const H = 2; // Digi's height in scene units

/** 1 while the bloom pass renders: materials then write only what should glow. */
const BLOOM_PASS = { value: 0 };
const SIDE = 128;
const COUNT = SIDE * SIDE;

type V3 = [number, number, number];
type Shot = { pos: V3; look: V3; shift: number };

/* ——— Camera, chapter by chapter. `shift` moves Digi right of centre
   so it stands clear of the copy column. ——— */
const INTRO_SHOT: Shot = { pos: [0.18, 0.5, 3.35], look: [0.02, 0.42, 0], shift: 0.25 };
const SHOTS: Shot[] = [
  { pos: [0.95, 0.38, 5.7], look: [0, 0.12, 0], shift: 0.17 },
  { pos: [0.9, 3.7, 8.9], look: [0.5, -1.25, -1.1], shift: 0.12 },
  { pos: [-1.2, 2.1, 8.3], look: [0, -0.1, 0], shift: 0.15 },
  { pos: [0.7, 0.75, 6.9], look: [0, 0.3, 0], shift: 0.16 },
  { pos: [0, 0.55, 8.6], look: [0, 0.38, -0.6], shift: 0.2 },
  { pos: [-1.5, -1.15, 6.8], look: [0, 0.3, 0], shift: 0.16 },
  { pos: [0.45, 0.32, 6.6], look: [0, 0.16, 0], shift: 0.21 },
];
const BASE_FOV = 30;
const REF_ASPECT = 16 / 9;

/* ——— Poses: rotations (radians) added to the model's own pose, and
   where Digi floats. armL is screen-left (−x), armR screen-right. ——— */
type Pose = {
  pos: V3;
  body: V3;
  head: V3;
  armL: V3;
  armR: V3;
  legL: V3;
  legR: V3;
};
const POSES: Pose[] = [
  // hero: arms relaxed, a little turned to the reader
  { pos: [0, 0, 0], body: [0, -0.22, 0], head: [0.04, 0.12, 0.04], armL: [0, 0, 0.55], armR: [0, 0, -0.5], legL: [0.08, 0, 0], legR: [-0.12, 0, 0] },
  // strategy: hovering above the landscape, leaning in to look down
  { pos: [-0.2, 0.42, 0.4], body: [0.16, 0.3, 0], head: [0.16, 0.16, -0.06], armL: [-0.5, 0, 0.75], armR: [-0.55, 0, -0.7], legL: [0.35, 0, 0], legR: [0.15, 0, 0] },
  // workflows: arms out, conducting the loop
  { pos: [0, 0, 0], body: [0, 0.2, 0], head: [0.06, -0.1, 0], armL: [0, 0, 0.1], armR: [0, 0, -0.1], legL: [0.12, 0, 0], legR: [-0.1, 0, 0] },
  // knowledge: head cocked, reading
  { pos: [0, -0.05, 0], body: [0.05, -0.15, 0], head: [-0.06, 0.08, 0.18], armL: [0.2, 0, 0.95], armR: [0.25, 0, -0.9], legL: [0.05, 0, 0], legR: [-0.05, 0, 0] },
  // content: arms up, delighted
  { pos: [0, 0.12, 0], body: [-0.08, 0, 0], head: [-0.16, 0, 0], armL: [0, 0, -0.55], armR: [0, 0, 0.55], legL: [0.4, 0, 0], legR: [-0.25, 0, 0] },
  // integrations: rising through the rings
  { pos: [0, 0.18, 0], body: [-0.12, 0, 0], head: [-0.22, 0, 0], armL: [0.1, 0, 0.35], armR: [0.1, 0, -0.35], legL: [0.25, 0, 0], legR: [0.2, 0, 0] },
  // close: waving at the reader
  { pos: [0, 0, 0], body: [0, -0.28, 0], head: [0.02, 0.18, 0.1], armL: [0, 0, 0.7], armR: [0, 0, 0.35], legL: [0.1, 0, 0], legR: [-0.15, 0, 0] },
];

const lerp = THREE.MathUtils.lerp;
const damp = (a: number, b: number, k: number, dt: number) => a + (b - a) * (1 - Math.exp(-k * dt));
const hump = (c: number, k: number) => Math.max(0, 1 - Math.abs(c - k));

/** Everything the scene shares in a frame, computed once by <Director>. */
type World = {
  time: number;
  dt: number;
  progress: number;
  chapter: number;
  locals: number[];
  power: number;
  intro: number;
  boot: number;
  bootStart: number | null;
  look: THREE.Vector2;
  head: THREE.Vector2;
  open: number;
  happy: number;
  love: number;
  scan: number;
  read: number;
  ding: number;
  blinkAt: number;
  blink: number;
  boopAt: number;
  lastBoop: number;
  visor: THREE.Vector3;
  centre: THREE.Vector3;
  pointerWorld: THREE.Vector3;
  pointerOn: number;
  /** Scroll speed, smoothed, about −1–1. */
  vel: number;
  lastTarget: number;
  /** Where the eyes wander while the pointer rests. */
  idle: THREE.Vector2;
  idleAt: number;
  lastMove: number;
  lastPointer: THREE.Vector2;
  ready: boolean;
};

function makeWorld(): World {
  return {
    time: 0,
    dt: 0,
    progress: 0,
    chapter: 0,
    locals: new Array(BEATS.length).fill(0),
    power: 0,
    intro: 0,
    boot: 0,
    bootStart: null,
    look: new THREE.Vector2(),
    head: new THREE.Vector2(),
    open: 1,
    happy: 0,
    love: 0,
    scan: 0,
    read: 0,
    ding: 0,
    blinkAt: 2.2,
    blink: 0,
    boopAt: -99,
    lastBoop: 0,
    visor: new THREE.Vector3(0, 0.45, 0.4),
    centre: new THREE.Vector3(0, 0.1, 0),
    pointerWorld: new THREE.Vector3(0, 0, 99),
    pointerOn: 0,
    vel: 0,
    lastTarget: 0,
    idle: new THREE.Vector2(),
    idleAt: 0,
    lastMove: 0,
    lastPointer: new THREE.Vector2(),
    ready: false,
  };
}

/* ——— The clock: scroll, boot, expressions, blinks, boops. ——— */
function Director({ world, driver, still }: { world: World; driver: MutableRefObject<DigiDriver>; still?: DigiStill }) {
  const { camera } = useThree();
  const ray = useMemo(() => new THREE.Raycaster(), []);
  const plane = useMemo(() => new THREE.Plane(), []);
  const hit = useMemo(() => new THREE.Vector3(), []);
  const ndc = useMemo(() => new THREE.Vector2(), []);

  useFrame((_, rawDt) => {
    const d = driver.current;
    const dt = still ? 0 : Math.min(rawDt, 1 / 20);
    world.dt = dt;
    world.time = still ? still.time : world.time + dt;
    const t = world.time;

    const target = still ? still.progress : d.progress;
    world.progress = still ? target : damp(world.progress, target, 5.5, dt);
    const vRaw = dt > 0 ? (target - world.lastTarget) / dt : 0;
    world.lastTarget = target;
    world.vel = still ? 0 : damp(world.vel, THREE.MathUtils.clamp(vRaw * 4, -1, 1), 3.5, dt);
    world.chapter = chapterAt(world.progress).chapter;
    for (let k = 0; k < BEATS.length; k++) world.locals[k] = beatLocal(world.progress, k);
    const c = world.chapter;

    // Boot: the visor powers on and the camera pulls back from the face.
    if (still) {
      world.power = still.power;
      world.intro = still.intro;
    } else if (world.ready) {
      if (world.bootStart === null) world.bootStart = t;
      const b = t - world.bootStart;
      world.boot = b;
      world.power = clamp01((b - 0.35) / 1.5);
      const k = clamp01((b - 1.1) / 2.3);
      world.intro = 1 - Math.pow(1 - k, 3);
    }

    // Boop: a hop, a spin, happy eyes, a ripple through the swarm.
    if (d.boop !== world.lastBoop) {
      world.lastBoop = d.boop;
      if (t - world.boopAt > 1.0) world.boopAt = t;
    }
    const sinceBoop = t - world.boopAt;

    // Expressions, chapter by chapter.
    const w1 = hump(c, 1);
    const w3 = hump(c, 3);
    const w4 = hump(c, 4);
    const w6 = hump(c, 6);
    const absorbed = smooth((world.locals[3] - 0.78) / 0.1) * (1 - smooth((c - 3.3) / 0.4));
    const dingT = (world.locals[3] - 0.86) / 0.14;
    world.ding = w3 * (dingT > 0 && dingT < 1 ? Math.sin(dingT * Math.PI) : 0);
    const love = d.love ? 1 : 0;
    world.love = still ? 0 : damp(world.love, love, 7, dt);
    const boopHappy = sinceBoop < 1.7 ? 1 : 0;
    const happyTarget = Math.max(w4, 0.75 * w6, absorbed, boopHappy);
    world.happy = still ? happyTarget : damp(world.happy, happyTarget, 9, dt);
    world.scan = w1;
    world.read = w3 * smooth(world.locals[3] / 0.12 + (c - 2.6) * 2) * (1 - smooth((world.locals[3] - 0.72) / 0.12));

    // Blinks, now and then (and never while smiling).
    if (!still && t > world.blinkAt) {
      world.blink = 1;
      world.blinkAt = t + 2.4 + Math.random() * 3.2 + (Math.random() < 0.2 ? -2 : 0);
    }
    world.blink = Math.max(0, world.blink - dt * 7.5);
    const blinkShape = world.blink > 0 ? Math.sin(world.blink * Math.PI) : 0;
    const squint = 1 - 0.38 * w1;
    world.open = clamp01(squint * (1 - blinkShape) * (1 - 0.4 * world.love));

    // Gaze: the pointer, or what the chapter is about.
    ndc.set(d.pointer.x, d.pointer.y);
    const hasPointer = !still && d.pointer.inside;
    if (world.lastPointer.x !== d.pointer.x || world.lastPointer.y !== d.pointer.y) {
      world.lastPointer.set(d.pointer.x, d.pointer.y);
      world.lastMove = t;
    }
    // A resting pointer (or none): the eyes wander the room now and then.
    const resting = !hasPointer || t - world.lastMove > 3.5;
    if (!still && resting && t > world.idleAt) {
      world.idle.set((Math.random() - 0.5) * 1.3, (Math.random() - 0.4) * 0.8);
      world.idleAt = t + 1.4 + Math.random() * 2.2;
    }
    const wander = resting && !still ? 1 - Math.max(w1, w3) * 0.6 : 0;
    const follow = hasPointer ? 1 - 0.55 * Math.max(w1, w3) : 0;
    const px = resting ? world.idle.x * wander : d.pointer.x * follow;
    const py = resting ? world.idle.y * wander : d.pointer.y * follow;
    const lx = still?.look ? still.look[0] : d.love ? -0.75 : px + 0.3 * w1;
    const ly = still?.look ? still.look[1] : d.love ? -0.2 : py - 0.75 * w1 - 0.15 * w3;
    world.look.set(
      still ? lx : damp(world.look.x, THREE.MathUtils.clamp(lx, -1, 1), 8, dt),
      still ? ly : damp(world.look.y, THREE.MathUtils.clamp(ly, -1, 1), 8, dt),
    );
    world.head.set(
      still ? lx : damp(world.head.x, THREE.MathUtils.clamp(lx, -1, 1), 3.2, dt),
      still ? ly : damp(world.head.y, THREE.MathUtils.clamp(ly, -1, 1), 3.2, dt),
    );

    // Where the pointer is in the room, for the swarm to part around it.
    if (hasPointer) {
      ray.setFromCamera(ndc, camera);
      if (w1 > 0.5) plane.set(new THREE.Vector3(0, 1, 0), 1.6);
      else plane.set(new THREE.Vector3(0, 0, 1), 0.4);
      if (ray.ray.intersectPlane(plane, hit)) world.pointerWorld.copy(hit);
      world.pointerOn = damp(world.pointerOn, 1, 4, dt);
    } else {
      world.pointerOn = damp(world.pointerOn, 0, 4, dt);
    }
  }, -2);
  return null;
}

/* ——— Digi ——— */

/** Quantised (Meshopt) attributes can't be transformed in place: copy to floats. */
function floatGeometry(src: THREE.BufferGeometry, matrix: THREE.Matrix4) {
  const g = new THREE.BufferGeometry();
  for (const name of ["position", "normal", "uv"]) {
    const a = src.getAttribute(name) as THREE.BufferAttribute | undefined;
    if (!a) continue;
    const out = new Float32Array(a.count * a.itemSize);
    for (let i = 0; i < a.count; i++) {
      out[i * a.itemSize] = a.getX(i);
      if (a.itemSize > 1) out[i * a.itemSize + 1] = a.getY(i);
      if (a.itemSize > 2) out[i * a.itemSize + 2] = a.getZ(i);
    }
    g.setAttribute(name, new THREE.BufferAttribute(out, a.itemSize));
  }
  if (src.index) g.setIndex(Array.from(src.index.array as ArrayLike<number>));
  g.applyMatrix4(matrix);
  return g;
}

/** The centroid of a part's vertices nearest its joint. */
function jointOf(g: THREE.BufferGeometry, axis: "x" | "y", end: "min" | "max", band = 0.14) {
  g.computeBoundingBox();
  const box = g.boundingBox!;
  const lo = box.min[axis];
  const hi = box.max[axis];
  const cut = end === "min" ? lo + (hi - lo) * band : hi - (hi - lo) * band;
  const pos = g.getAttribute("position");
  const sum = new THREE.Vector3();
  let n = 0;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const val = v[axis];
    if (end === "min" ? val <= cut : val >= cut) {
      sum.add(v);
      n++;
    }
  }
  return n ? sum.divideScalar(n) : box.getCenter(new THREE.Vector3());
}

type Rig = {
  root: THREE.Group;
  body: THREE.Group;
  head: THREE.Group;
  armL: THREE.Group;
  armR: THREE.Group;
  legL: THREE.Group;
  legR: THREE.Group;
  visorLocal: THREE.Vector3;
  shell: THREE.MeshPhysicalMaterial;
  face: THREE.MeshPhysicalMaterial;
  uniforms: Record<string, THREE.IUniform>;
};

function useRig(): Rig {
  const gltf = useGLTF(DIGI_URL);
  return useMemo(() => {
    const src = gltf.scene;
    src.updateMatrixWorld(true);
    const meshes: THREE.Mesh[] = [];
    src.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) meshes.push(o as THREE.Mesh);
    });
    const byName = (k: string) => meshes.find((m) => m.name.includes(k))!;
    const parts = {
      body: byName("polySurface29"),
      head: byName("polySurface23"),
      armL: byName("polySurface24"),
      armR: byName("polySurface30"),
      legR: byName("polySurface12"),
      legL: byName("polySurface27"),
    };

    // Bake each part into scene units: Digi H tall, centred on the origin.
    const box = new THREE.Box3();
    Object.values(parts).forEach((m) => box.expandByObject(m));
    const size = box.getSize(new THREE.Vector3());
    const centre = box.getCenter(new THREE.Vector3());
    const s = H / size.y;
    const norm = new THREE.Matrix4().makeScale(s, s, s).multiply(new THREE.Matrix4().makeTranslation(-centre.x, -centre.y, -centre.z));
    const geo = Object.fromEntries(
      Object.entries(parts).map(([k, m]) => [k, floatGeometry(m.geometry, norm.clone().multiply(m.matrixWorld))]),
    ) as Record<keyof typeof parts, THREE.BufferGeometry>;

    // Joints, read off the geometry.
    const headBox = new THREE.Box3().setFromBufferAttribute(geo.head.getAttribute("position") as THREE.BufferAttribute);
    const bodyBox = new THREE.Box3().setFromBufferAttribute(geo.body.getAttribute("position") as THREE.BufferAttribute);
    const neck = new THREE.Vector3(0, headBox.min.y + 0.06, (bodyBox.min.z + bodyBox.max.z) / 2);
    const hip = new THREE.Vector3(0, bodyBox.min.y + (bodyBox.max.y - bodyBox.min.y) * 0.25, (bodyBox.min.z + bodyBox.max.z) / 2);
    const shoulderL = jointOf(geo.armL, "x", "max");
    const shoulderR = jointOf(geo.armR, "x", "min");
    const hipL = jointOf(geo.legL, "y", "max");
    const hipR = jointOf(geo.legR, "y", "max");

    // One look for the shell: glossy white toy plastic, clear-coated.
    const ref = parts.body.material as THREE.MeshStandardMaterial;
    const shell = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#eef2f8"),
      roughness: 1,
      metalness: 1,
      roughnessMap: ref.roughnessMap,
      metalnessMap: ref.metalnessMap,
      aoMap: ref.aoMap,
      aoMapIntensity: 0.85,
      normalMap: ref.normalMap,
      emissiveMap: ref.emissiveMap,
      emissive: new THREE.Color("#ffffff"),
      emissiveIntensity: 1,
      clearcoat: 1,
      clearcoatRoughness: 0.09,
      envMapIntensity: 1.35,
    });
    const uniforms: Record<string, THREE.IUniform> = {
      uPower: { value: 0 },
      uOpen: { value: 1 },
      uHappy: { value: 0 },
      uLove: { value: 0 },
      uScan: { value: 0 },
      uRead: { value: 0 },
      uDing: { value: 0 },
      uSeam: { value: 0.7 },
      uLook: { value: new THREE.Vector2() },
      uDgTime: { value: 0 },
    };
    shell.onBeforeCompile = (shader) => {
      shader.uniforms.uSeam = uniforms.uSeam;
      shader.uniforms.uBloomPass = BLOOM_PASS;
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", "#include <common>\nuniform float uSeam;\nuniform float uBloomPass;")
        .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance *= uSeam;")
        .replace(
          "#include <opaque_fragment>",
          "#include <opaque_fragment>\nif (uBloomPass > 0.5) gl_FragColor = vec4(totalEmissiveRadiance * 0.3, 1.0);",
        );
    };
    shell.customProgramCacheKey = () => "digi-shell";

    // The head's material carries the face.
    const face = shell.clone();
    face.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms, { uBloomPass: BLOOM_PASS });
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nvarying vec2 vDgUv;")
        .replace("#include <uv_vertex>", "#include <uv_vertex>\nvDgUv = uv;");
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", `#include <common>\nuniform float uBloomPass;\n${VISOR_COMMON}`)
        .replace("#include <metalnessmap_fragment>", `#include <metalnessmap_fragment>\n${VISOR_SURFACE}`)
        .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>\n${VISOR_EMISSIVE}`)
        .replace("#include <lights_fragment_maps>", `#include <lights_fragment_maps>\n${VISOR_REFLECTIONS}`)
        .replace(
          "#include <opaque_fragment>",
          "#include <opaque_fragment>\nif (uBloomPass > 0.5) gl_FragColor = vec4(totalEmissiveRadiance * 0.5, 1.0);",
        );
    };
    face.customProgramCacheKey = () => "digi-face";

    const mesh = (g: THREE.BufferGeometry, m: THREE.Material, pivot: THREE.Vector3) => {
      g.translate(-pivot.x, -pivot.y, -pivot.z);
      const out = new THREE.Mesh(g, m);
      return out;
    };
    const group = (at: THREE.Vector3, parentAt: THREE.Vector3, child: THREE.Object3D) => {
      const gr = new THREE.Group();
      gr.position.copy(at).sub(parentAt);
      gr.add(child);
      return gr;
    };

    const root = new THREE.Group();
    const body = group(hip, new THREE.Vector3(), mesh(geo.body, shell, hip));
    const head = group(neck, hip, mesh(geo.head, face, neck));
    const armL = group(shoulderL, hip, mesh(geo.armL, shell, shoulderL));
    const armR = group(shoulderR, hip, mesh(geo.armR, shell, shoulderR));
    const legL = group(hipL, hip, mesh(geo.legL, shell, hipL));
    const legR = group(hipR, hip, mesh(geo.legR, shell, hipR));
    body.add(head, armL, armR, legL, legR);
    root.add(body);

    // The visor's centre, in the head's own space (from the fitted UV map).
    const visorLocal = new THREE.Vector3(0, headBox.min.y + (headBox.max.y - headBox.min.y) * 0.47, headBox.max.z).sub(neck);

    return { root, body, head, armL, armR, legL, legR, visorLocal, shell, face, uniforms };
  }, [gltf]);
}

function Digi({ world, driver, onReady }: { world: World; driver: MutableRefObject<DigiDriver>; onReady?: () => void }) {
  const rig = useRig();
  const { camera } = useThree();
  const ray = useMemo(() => new THREE.Raycaster(), []);
  const sphere = useMemo(() => new THREE.Sphere(new THREE.Vector3(), 0.9), []);
  const tmp = useMemo(() => new THREE.Vector3(), []);
  const ndc = useMemo(() => new THREE.Vector2(), []);
  const frames = useRef(0);

  useFrame(() => {
    const t = world.time;
    const c = world.chapter;
    const k0 = Math.floor(Math.min(c, POSES.length - 1));
    const k1 = Math.min(k0 + 1, POSES.length - 1);
    const f = smooth(c - k0);
    const A = POSES[k0];
    const B = POSES[k1];
    const mix3 = (a: V3, b: V3, out: THREE.Euler | THREE.Vector3) => out.set(lerp(a[0], b[0], f), lerp(a[1], b[1], f), lerp(a[2], b[2], f));

    mix3(A.pos, B.pos, rig.root.position);
    mix3(A.body, B.body, rig.body.rotation);
    mix3(A.head, B.head, rig.head.rotation);
    mix3(A.armL, B.armL, rig.armL.rotation);
    mix3(A.armR, B.armR, rig.armR.rotation);
    mix3(A.legL, B.legL, rig.legL.rotation);
    mix3(A.legR, B.legR, rig.legR.rotation);

    const w2 = hump(c, 2);
    const w5 = hump(c, 5);
    const w6 = hump(c, 6);
    const awake = world.power;

    // Float, and a breath in the limbs.
    rig.root.position.y += Math.sin(t * 1.25) * 0.055 * awake;
    rig.body.rotation.z += Math.sin(t * 0.9) * 0.025 * awake;
    rig.armL.rotation.z += Math.sin(t * 1.6) * 0.06 * awake;
    rig.armR.rotation.z -= Math.sin(t * 1.6 + 0.6) * 0.06 * awake;
    rig.legL.rotation.x += Math.sin(t * 1.25 + 0.4) * 0.08 * awake;
    rig.legR.rotation.x += Math.sin(t * 1.25 + 1.6) * 0.08 * awake;

    // Asleep: slumped a touch until the visor comes on.
    const sleep = 1 - smooth(world.power * 1.4);
    rig.head.rotation.x += 0.28 * sleep;
    rig.armL.rotation.z += 0.45 * sleep;
    rig.armR.rotation.z -= 0.45 * sleep;
    rig.root.position.y -= 0.08 * sleep;

    // Workflows: conducting the loop.
    rig.armL.rotation.x += Math.sin(t * 2.6) * 0.45 * w2;
    rig.armR.rotation.x += Math.sin(t * 2.6 + Math.PI) * 0.45 * w2;
    rig.armL.rotation.z += (0.25 + Math.sin(t * 2.6 + 1.2) * 0.2) * w2;
    rig.armR.rotation.z -= (0.25 + Math.sin(t * 2.6 + 1.2 + Math.PI) * 0.2) * w2;
    rig.head.rotation.y += Math.sin(t * 0.282 * Math.PI) * 0.25 * w2;

    // Integrations: one slow turn while rising through the rings.
    rig.root.rotation.y = smooth(world.locals[5] / 0.42) * Math.PI * 2;
    rig.root.position.y += Math.sin(world.locals[5] * Math.PI) * 0.18 * w5;

    // Close: a wave.
    rig.armR.rotation.z += Math.sin(t * 7.5) * 0.32 * w6;
    rig.armR.rotation.x += -0.25 * w6;

    // Gaze: the head turns with the eyes, a beat behind.
    rig.head.rotation.y += world.head.x * 0.42;
    rig.head.rotation.x += -world.head.y * 0.26;
    rig.body.rotation.y += world.head.x * 0.12;

    // Scrolling tugs at it: a lean into the direction of travel.
    rig.body.rotation.x += world.vel * 0.24;
    rig.root.position.y -= world.vel * 0.08;
    rig.armL.rotation.z -= world.vel * 0.25;
    rig.armR.rotation.z += world.vel * 0.25;

    // Love: lean in toward the button.
    rig.body.rotation.z += 0.1 * world.love;
    rig.head.rotation.z += 0.16 * world.love;

    // Boop: a hop with squash and stretch, and a spin.
    const b = t - world.boopAt;
    if (b < 1.2) {
      const hop = Math.sin(clamp01(b / 0.62) * Math.PI);
      const land = b > 0.62 ? Math.sin(clamp01((b - 0.62) / 0.3) * Math.PI) : 0;
      const pre = b < 0.1 ? Math.sin((b / 0.1) * Math.PI) : 0;
      rig.root.position.y += hop * 0.3;
      const sq = 0.12 * (pre + land) - 0.08 * hop;
      rig.root.scale.set(1 + sq * 0.6, 1 - sq, 1 + sq * 0.6);
      rig.root.rotation.y += smooth(b / 0.8) * Math.PI * 2;
      rig.armL.rotation.z -= hop * 0.9;
      rig.armR.rotation.z += hop * 0.9;
    } else {
      rig.root.scale.setScalar(1);
    }

    // Face.
    const u = rig.uniforms;
    u.uPower.value = world.power;
    u.uOpen.value = world.open;
    u.uHappy.value = world.happy;
    u.uLove.value = world.love;
    u.uScan.value = world.scan;
    u.uRead.value = world.read;
    u.uDing.value = world.ding;
    u.uSeam.value = 0.55 + 0.6 * world.ding + (b < 0.8 ? 1.2 * (1 - b / 0.8) : 0);
    (u.uLook.value as THREE.Vector2).copy(world.look);
    u.uDgTime.value = t;

    // Share where the visor and the body are.
    rig.root.updateMatrixWorld(true);
    world.visor.copy(rig.visorLocal).applyMatrix4(rig.head.matrixWorld);
    world.centre.set(0, 0.1, 0).applyMatrix4(rig.root.matrixWorld);

    // Is the pointer over Digi?
    const d = driver.current;
    let over = false;
    if (d.pointer.inside) {
      ndc.set(d.pointer.x, d.pointer.y);
      ray.setFromCamera(ndc, camera);
      sphere.center.copy(world.centre);
      sphere.radius = 0.62;
      over = ray.ray.intersectsSphere(sphere);
      if (!over) {
        sphere.center.copy(tmp.set(0, 0.42, 0).applyMatrix4(rig.root.matrixWorld));
        sphere.radius = 0.82;
        over = ray.ray.intersectsSphere(sphere);
      }
    }
    d.hover = over;

    if (!world.ready) {
      frames.current++;
      if (frames.current > 2) {
        world.ready = true;
        requestAnimationFrame(() => onReady?.());
      }
    }
  });

  return <primitive object={rig.root} />;
}

/* ——— The swarm ——— */
function Swarm({ world, still }: { world: World; still?: DigiStill }) {
  const { gl, size, camera } = useThree();

  // Seeds (four per point) and each point's texel in the simulation.
  const { geometry, seeds } = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const seeds = new Float32Array(COUNT * 4);
    const grid = new Float32Array(COUNT * 2);
    const ref = new Float32Array(COUNT * 2);
    let s = 1337;
    const rnd = () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
    for (let i = 0; i < COUNT; i++) {
      for (let k = 0; k < 4; k++) seeds[i * 4 + k] = rnd();
      const x = i % SIDE;
      const y = Math.floor(i / SIDE);
      grid[i * 2] = x / (SIDE - 1);
      grid[i * 2 + 1] = y / (SIDE - 1);
      ref[i * 2] = (x + 0.5) / SIDE;
      ref[i * 2 + 1] = (y + 0.5) / SIDE;
    }
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(COUNT * 3), 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 4));
    g.setAttribute("aGrid", new THREE.BufferAttribute(grid, 2));
    g.setAttribute("aRef", new THREE.BufferAttribute(ref, 2));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 50);
    return { geometry: g, seeds };
  }, []);

  // Uniforms the simulation and the render share (same objects).
  const shared = useMemo(
    () => ({
      uTime: { value: 0 },
      uChapter: { value: 0 },
      uLocal: { value: new Array(BEATS.length).fill(0) },
      uVisor: { value: new THREE.Vector3() },
      uPower: { value: 0 },
      uPulse: { value: 99 },
      uCentre: { value: new THREE.Vector3(0, 0.1, 0) },
    }),
    [],
  );

  // The GPGPU simulation: positions and velocities, one texel per point.
  const sim = useMemo(() => {
    const gpu = new GPUComputationRenderer(SIDE, SIDE, gl);
    const pos0 = gpu.createTexture();
    const vel0 = gpu.createTexture();
    // Everything starts inside Digi and pours out as it wakes.
    const pd = pos0.image.data as Float32Array;
    for (let i = 0; i < COUNT; i++) {
      const u = seeds[i * 4] * Math.PI * 2;
      const v = Math.acos(2 * seeds[i * 4 + 1] - 1);
      const r = 0.18 * Math.cbrt(seeds[i * 4 + 2]);
      pd[i * 4] = Math.sin(v) * Math.cos(u) * r;
      pd[i * 4 + 1] = 0.1 + Math.cos(v) * r;
      pd[i * 4 + 2] = Math.sin(v) * Math.sin(u) * r;
      pd[i * 4 + 3] = 1;
    }
    const seedTex = new THREE.DataTexture(seeds, SIDE, SIDE, THREE.RGBAFormat, THREE.FloatType);
    seedTex.needsUpdate = true;
    const velVar = gpu.addVariable("tVel", SIM_VEL, vel0);
    const posVar = gpu.addVariable("tPos", SIM_POS, pos0);
    gpu.setVariableDependencies(velVar, [posVar, velVar]);
    gpu.setVariableDependencies(posVar, [posVar, velVar]);
    const dt = { value: 1 / 60 };
    Object.assign(velVar.material.uniforms, shared, {
      tSeed: { value: seedTex },
      uDt: dt,
      uPointer: { value: new THREE.Vector3(0, 0, 99) },
      uPointerOn: { value: 0 },
    });
    Object.assign(posVar.material.uniforms, { uDt: dt });
    const error = gpu.init();
    if (error) console.error("[dg] swarm:", error);
    return { gpu, velVar, posVar, seedTex, dt };
  }, [gl, seeds, shared]);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: SWARM_VERT,
        fragmentShader: SWARM_FRAG,
        uniforms: {
          ...shared,
          tPos: { value: null },
          tVel: { value: null },
          uSize: { value: 60 },
          uFocus: { value: 6 },
          uAperture: { value: 0.085 },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [shared],
  );
  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
      sim.seedTex.dispose();
      sim.gpu.dispose();
    },
    [geometry, material, sim],
  );

  const warmed = useRef(0);
  useFrame((state) => {
    shared.uTime.value = world.time;
    shared.uChapter.value = world.chapter;
    (shared.uLocal.value as number[]).splice(0, BEATS.length, ...world.locals);
    shared.uVisor.value.copy(world.visor);
    shared.uPower.value = world.power;
    shared.uPulse.value = world.time - world.boopAt;
    shared.uCentre.value.copy(world.centre);
    const vu = sim.velVar.material.uniforms;
    (vu.uPointer.value as THREE.Vector3).copy(world.pointerWorld);
    vu.uPointerOn.value = world.pointerOn;

    // Step the simulation. A still runs it to rest first.
    if (still) {
      sim.dt.value = 1 / 60;
      if (warmed.current < 900) {
        for (let i = 0; i < 60; i++) sim.gpu.compute();
        warmed.current += 60;
      }
    } else if (world.dt > 0) {
      sim.dt.value = Math.min(world.dt, 1 / 30);
      sim.gpu.compute();
    }

    const u = material.uniforms;
    u.tPos.value = sim.gpu.getCurrentRenderTarget(sim.posVar).texture;
    u.tVel.value = sim.gpu.getCurrentRenderTarget(sim.velVar).texture;
    u.uSize.value = 46 * (size.height / 900) * state.viewport.dpr;
    u.uFocus.value = camera.position.distanceTo(world.centre);
  });

  return <points geometry={geometry} material={material} frustumCulled={false} renderOrder={1} />;
}

/* ——— The scanning sheet (strategy) ——— */
function ScanSheet({ world }: { world: World }) {
  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(9), 3));
    g.setAttribute("aAlong", new THREE.BufferAttribute(new Float32Array([0, 1, 1]), 1));
    g.setAttribute("aAcross", new THREE.BufferAttribute(new Float32Array([0.5, 0, 1]), 1));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 50);
    return g;
  }, []);
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: SHEET_VERT,
        fragmentShader: SHEET_FRAG,
        uniforms: { uOpacity: { value: 0 }, uTime: { value: 0 } },
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
      }),
    [],
  );
  const mesh = useRef<THREE.Mesh>(null);

  useFrame(() => {
    const w1 = hump(world.chapter, 1);
    const lo = world.locals[1];
    const on = w1 * smooth(lo / 0.06) * (1 - smooth((lo - 0.94) / 0.06));
    if (mesh.current) mesh.current.visible = on > 0.002;
    if (on <= 0.002) return;
    const x = lerp(-6.8, 6.8, lo);
    const p = geometry.getAttribute("position") as THREE.BufferAttribute;
    const v = world.visor;
    p.setXYZ(0, v.x, v.y - 0.02, v.z + 0.02);
    p.setXYZ(1, x, -1.95, -4.6);
    p.setXYZ(2, x, -1.95, 2.4);
    p.needsUpdate = true;
    material.uniforms.uOpacity.value = on;
    material.uniforms.uTime.value = world.time;
  });

  return <mesh ref={mesh} geometry={geometry} material={material} frustumCulled={false} renderOrder={2} />;
}

/* ——— The room ——— */
function Backdrop({ world }: { world: World }) {
  const { camera, size } = useThree();
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: BACKDROP_VERT,
        fragmentShader: BACKDROP_FRAG,
        uniforms: {
          uGlow: { value: new THREE.Vector2(0.66, 0.55) },
          uAspect: { value: 16 / 9 },
          uLift: { value: 0 },
          uWarm: { value: 0 },
          uBloomPass: BLOOM_PASS,
        },
        depthWrite: false,
        depthTest: false,
      }),
    [],
  );
  const v = useMemo(() => new THREE.Vector3(), []);
  useFrame(() => {
    v.copy(world.centre).project(camera);
    const u = material.uniforms;
    (u.uGlow.value as THREE.Vector2).set(v.x * 0.5 + 0.5, v.y * 0.5 + 0.5 + 0.05);
    u.uAspect.value = size.width / size.height;
    u.uLift.value = world.power * 0.5 + 0.35 * world.ding;
    u.uWarm.value = 0.5 * hump(world.chapter, 1) * world.locals[1];
  });
  return (
    <mesh renderOrder={-10} frustumCulled={false} material={material}>
      <planeGeometry args={[2, 2]} />
    </mesh>
  );
}

/* ——— Camera ——— */
function CameraRig({ world, driver, still }: { world: World; driver: MutableRefObject<DigiDriver>; still?: DigiStill }) {
  const { camera, size } = useThree();
  const pos = useMemo(() => new THREE.Vector3(), []);
  const look = useMemo(() => new THREE.Vector3(), []);
  const a = useMemo(() => new THREE.Vector3(), []);
  const b = useMemo(() => new THREE.Vector3(), []);
  const sway = useRef({ x: 0, y: 0 });

  useFrame(() => {
    const cam = camera as THREE.PerspectiveCamera;
    const c = world.chapter;
    const k0 = Math.floor(Math.min(c, SHOTS.length - 1));
    const k1 = Math.min(k0 + 1, SHOTS.length - 1);
    const f = smooth(c - k0);
    const S0 = SHOTS[k0];
    const S1 = SHOTS[k1];
    pos.set(...S0.pos).lerp(a.set(...S1.pos), f);
    look.set(...S0.look).lerp(b.set(...S1.look), f);
    let shift = lerp(S0.shift, S1.shift, f);

    // The opening close-up, pulling back as Digi wakes.
    const i = world.intro;
    if (i < 1) {
      pos.lerpVectors(a.set(...INTRO_SHOT.pos), pos, i);
      look.lerpVectors(b.set(...INTRO_SHOT.look), look, i);
      shift = lerp(INTRO_SHOT.shift, shift, i);
    }
    if (still?.shift !== undefined) shift = still.shift;

    // A little parallax with the pointer.
    const d = driver.current;
    const px = !still && d.pointer.inside ? d.pointer.x : 0;
    const py = !still && d.pointer.inside ? d.pointer.y : 0;
    sway.current.x = still ? 0 : damp(sway.current.x, px, 2.2, world.dt);
    sway.current.y = still ? 0 : damp(sway.current.y, py, 2.2, world.dt);
    pos.x += sway.current.x * 0.28;
    pos.y += sway.current.y * 0.16;

    cam.position.copy(pos);
    cam.lookAt(look);

    const aspect = size.width / size.height;
    const fov =
      2 *
      THREE.MathUtils.radToDeg(
        Math.atan(Math.tan(THREE.MathUtils.degToRad(BASE_FOV / 2)) * Math.max(1, REF_ASPECT / aspect) * (still?.zoom ?? 1)),
      );
    if (cam.fov !== fov || cam.aspect !== aspect || cam.view?.offsetX !== -shift * size.width) {
      cam.fov = fov;
      cam.aspect = aspect;
      cam.setViewOffset(size.width, size.height, -shift * size.width, 0, size.width, size.height);
      cam.updateProjectionMatrix();
    }
  }, -1);
  return null;
}

/* ——— Light: a product-shoot softbox, a ring for the visor, azure rims ——— */
function Lights() {
  return (
    <>
      <hemisphereLight args={["#dfe9ff", "#0a1222", 0.85]} />
      <directionalLight position={[-3, 4, 5]} intensity={2.4} color="#ffffff" />
      <directionalLight position={[3, -1, 4]} intensity={0.7} color="#e8f0ff" />
      <directionalLight position={[4, 1.5, -4]} intensity={0.6} color="#6fb8f2" />
      <Environment resolution={256} frames={1}>
        <color attach="background" args={["#03060c"]} />
        <Lightformer form="rect" intensity={2.6} position={[0, 5, 1.5]} rotation-x={Math.PI / 2} scale={[7, 3, 1]} />
        <Lightformer form="rect" intensity={1.5} position={[-4.5, 1.5, 4]} scale={[3, 4, 1]} target={[0, 0, 0]} />
        <Lightformer form="ring" intensity={2.2} position={[0.4, 0.8, 5]} scale={1.1} target={[0, 0.5, 0]} />
        <Lightformer form="rect" intensity={3.2} color="#6fb8f2" position={[5, 0.5, -3]} scale={[0.6, 7, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={2.2} color="#6fb8f2" position={[-5, 0.5, -3]} scale={[0.6, 7, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={0.35} color="#4a89c8" position={[0, -4, 2]} rotation-x={-Math.PI / 2} scale={[6, 2, 1]} />
      </Environment>
    </>
  );
}

/* ——— Selective bloom ———
   Two passes. First the scene renders with BLOOM_PASS on: the room goes
   black, the shell writes only its seams, the face only its eyes, the
   points and the sheet draw as they are — that is blurred into a glow.
   Then the scene renders normally and the glow is added on top, so the
   white plastic never blooms and the visor stays dark glass. */
const MIX_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const MIX_FRAG = /* glsl */ `
  uniform sampler2D baseTexture;
  uniform sampler2D bloomTexture;
  varying vec2 vUv;
  void main() {
    gl_FragColor = texture2D(baseTexture, vUv) + vec4(texture2D(bloomTexture, vUv).rgb, 0.0);
  }
`;

function Post() {
  const { gl, scene, camera, size } = useThree();
  const { glow, final } = useMemo(() => {
    const glow = new EffectComposer(gl, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType }));
    glow.renderToScreen = false;
    glow.addPass(new RenderPass(scene, camera));
    const bloom = new UnrealBloomPass(new THREE.Vector2(512, 512), 0.62, 0, 0);
    bloom.compositeMaterial.uniforms.bloomFactors.value = [1.0, 0.7, 0.38, 0.16, 0.06];
    glow.addPass(bloom);

    const final = new EffectComposer(gl, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 }));
    final.addPass(new RenderPass(scene, camera));
    const mix = new ShaderPass(
      new THREE.ShaderMaterial({
        uniforms: { baseTexture: { value: null }, bloomTexture: { value: glow.renderTarget2.texture } },
        vertexShader: MIX_VERT,
        fragmentShader: MIX_FRAG,
      }),
      "baseTexture",
    );
    final.addPass(mix);
    final.addPass(new OutputPass());
    return { glow, final };
  }, [gl, scene, camera]);
  useEffect(() => {
    const dpr = gl.getPixelRatio();
    glow.setPixelRatio(dpr);
    final.setPixelRatio(dpr);
    glow.setSize(size.width, size.height);
    final.setSize(size.width, size.height);
  }, [glow, final, gl, size]);
  useEffect(
    () => () => {
      glow.dispose();
      final.dispose();
    },
    [glow, final],
  );
  useFrame(() => {
    BLOOM_PASS.value = 1;
    glow.render();
    BLOOM_PASS.value = 0;
    final.render();
  }, 1);
  return null;
}

export default function DigiStage({
  driver,
  onReady,
  still,
}: {
  driver: MutableRefObject<DigiDriver>;
  onReady?: () => void;
  still?: DigiStill;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const world = useMemo(makeWorld, []);

  // Sleep while offscreen.
  useEffect(() => {
    const el = wrap.current;
    if (!el || still) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "80px" });
    io.observe(el);
    return () => io.disconnect();
  }, [still]);

  return (
    <div ref={wrap} className="h-full w-full" aria-hidden>
      <Canvas
        dpr={[1, 1.6]}
        frameloop={visible ? "always" : "never"}
        camera={{ position: INTRO_SHOT.pos, fov: BASE_FOV, near: 0.1, far: 80 }}
        gl={{ antialias: false, powerPreference: "high-performance", stencil: false, preserveDrawingBuffer: !!still }}
        style={{ pointerEvents: "none" }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.NeutralToneMapping;
          gl.toneMappingExposure = 1.0;
        }}
      >
        <Director world={world} driver={driver} still={still} />
        <CameraRig world={world} driver={driver} still={still} />
        <Backdrop world={world} />
        <Lights />
        <Suspense fallback={null}>
          <Digi world={world} driver={driver} onReady={onReady} />
        </Suspense>
        <Swarm world={world} still={still} />
        <ScanSheet world={world} />
        <Post />
      </Canvas>
    </div>
  );
}
