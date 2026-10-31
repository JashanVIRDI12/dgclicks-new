"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  Environment,
  Lightformer,
  MeshReflectorMaterial,
  RoundedBox,
  useGLTF,
} from "@react-three/drei";
import { type MutableRefObject, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { RectAreaLightUniformsLib } from "three/examples/jsm/lights/RectAreaLightUniformsLib.js";
import {
  ART_H_MAX,
  ART_H_WRAP,
  ART_W,
  FILM_H,
  FILM_W,
  PHASE,
  WEB_ASPECT,
  WRAP_ASPECT,
  artAspect,
  artHeight,
  drawArt,
  drawShadow,
  prepareArt,
  smooth,
  span,
  type ArtFonts,
} from "./wrap-art";

/* ————————————————————————————————————————————————————————————————
   THE WRAP — the bay, in 3D. Wide screens only; loaded on demand.

   A white cargo van stands in a dark wrap bay under one long LED
   batten. Everything moves on the stage's scroll progress (WrapHero
   pins the stage and writes it into `progress`), smoothed here so
   the camera carries some weight:

   – unroll: the printed film comes down the side off its roll, held
     at the top by magnets, hanging loose off the panels and tenting
     over the mirror;
   – apply: a squeegee works across from the cab to the back doors.
     Behind it the print is on the paint itself: the body's material
     projects the artwork onto the near side, so it follows every
     swage line and stops at the glass and the wheel arches;
   – sweep: the finished wrap takes a pass of light along the brand's
     diagonal while the camera settles square to the side;
   – peel: a copy of the print — cut to the van's shape, windows and
     arches out — lifts off the back corner like a sticker (the van
     stays wrapped) and flies to the viewer, straightening as it
     comes, while its holes fill and the drawing on it re-lays itself
     from the wrap into the home page (wrap-art.ts) and the bay dims.

   No idle motion: hold the scroll and the scene holds.

   The van is “Shvan ’92” by Daniel Zhabotinsky (CC BY 4.0, credited
   on the page), optimised with glTF Transform: WebP textures at
   1024 px and Meshopt geometry, 12.6 MB down to 1.8 MB.
   ———————————————————————————————————————————————————————————————— */

RectAreaLightUniformsLib.init();

const VAN_URL = "/models/van.glb";
useGLTF.preload(VAN_URL);

/* ——— The van, in metres. Turned so the cab is at −X and the near
   (driver's) side faces +Z; the floor is y = 0. ——— */

/** The film's rectangle on the near side (wrap-art.ts lays out to it). */
const FILM_X0 = -2.4;
const FILM_Y0 = 0.36;
const FILM_X = FILM_X0 + FILM_W / 2;
const FILM_Y = FILM_Y0 + FILM_H / 2;
/** Where the flat copy starts: the side at mid-height. */
const FILM_Z = 0.955;
/** How far loose film hangs off the panels. */
const LIFT = 0.17;
/** The near-side mirror, in film UV, and how far it stands proud. */
const MIRROR = { u: 0.2085, halfU: 0.012, vTop: 0.731, y0: 1.346, depth: 0.29 };
/** Faces count as the near side once their normal turns this far to +Z. */
const FACE = [0.05, 0.25] as const;

/** The side's cross-section: how far out the body stands at height `y`
 *  (sampled off the model — tumblehome above the beltline, tucked at the
 *  rocker). The loose film and the tools ride a hair outside it. */
function sideZ(y: number) {
  const s = (a: number, b: number, v: number) => {
    const k = Math.min(1, Math.max(0, (v - a) / (b - a)));
    return k * k * (3 - 2 * k);
  };
  return 0.955 - 0.075 * s(1.22, 1.4, y) - 0.03 * s(1.5, 1.92, y) - 0.05 * (1 - s(0.36, 0.7, y));
}

/** Where the van's nose is at height `y`, on the film: the bumper, then
 *  back along the hood and up the windshield (the roll is cut to it). */
function noseX(y: number) {
  if (y <= 1.128) return FILM_X0;
  if (y <= 1.367) return FILM_X0 + ((y - 1.128) / 0.239) * 0.431;
  return -1.969 + Math.min(1, (y - 1.367) / 0.506) * 0.469;
}

/** Numbers into GLSL, always as floats. */
const f = (n: number) => n.toFixed(4);

const SIDE_Z_GLSL = /* glsl */ `
  float dgStep(float a, float b, float v) { return smoothstep(a, b, v); }
  float dgSide(float y) {
    return 0.955 - 0.075 * dgStep(1.22, 1.4, y) - 0.03 * dgStep(1.5, 1.92, y)
      - 0.05 * (1.0 - dgStep(0.36, 0.7, y));
  }
`;

/* ——— Camera: where it stands, beat by beat ——— */
type V3 = [number, number, number];
// Framed so the van always sits right of the copy column (about 44–94%
// of the width at 16:9): back three-quarters while the film goes on,
// square to the side once it is done.
const KEYS: Array<{ p: number; look: V3; pos: V3 }> = [
  { p: 0, look: [-0.42, 1.0, 1.76], pos: [7.98, 0.62, 7.83] },
  { p: 0.15, look: [-0.28, 1.03, 1.69], pos: [7.48, 0.72, 7.55] },
  { p: 0.5, look: [-0.42, 1.08, 1.9], pos: [6.07, 0.92, 8.11] },
  { p: 0.6, look: [-1.94, 1.05, 0.95], pos: [-0.88, 1.15, 12.0] },
  { p: 0.7, look: [-1.94, 1.05, 0.95], pos: [-0.88, 1.15, 12.0] },
  { p: 1, look: [-1.98, 1.01, 0.95], pos: [-0.85, 1.19, 12.35] },
];
const REF_ASPECT = 16 / 9;

/* ——— Shaders ——— */

const NORMAL_FROM_DISPLACE = /* glsl */ `
  vec3 dgP = dgDisplace(position, uv);
  vec3 dgX = dgDisplace(position + vec3(uSize.x * 0.003, 0.0, 0.0), uv + vec2(0.003, 0.0));
  vec3 dgY = dgDisplace(position + vec3(0.0, uSize.y * 0.003, 0.0), uv + vec2(0.0, 0.003));
  vec3 objectNormal = normalize(cross(dgX - dgP, dgY - dgP));
  vFilmUv = uv;
`;

/** The loose film: follows the side's section, hangs off it ahead of the
 *  squeegee and tents over the mirror. */
const FILM_VERTEX_HEAD = /* glsl */ `
  uniform float uApply;
  uniform float uLift;
  uniform vec2 uSize;
  varying vec2 vFilmUv;
  ${SIDE_Z_GLSL}
  vec3 dgDisplace(vec3 p, vec2 st) {
    p.z = dgSide(${f(FILM_Y0)} + st.y * ${f(FILM_H)}) + 0.012;
    float ahead = smoothstep(0.0, 0.08, st.x - uApply);
    // Magnets hold the top edge; the bottom hangs free.
    float hang = pow(clamp(1.0 - st.y, 0.0, 1.0), 0.8);
    float folds = 0.78 + 0.22 * sin(st.x * 26.0 + st.y * 2.5) * sin(st.x * 7.3 - 1.1);
    float loose = uLift * (0.1 + 0.9 * hang) * folds;
    // Over the mirror the film tents out and hangs from it.
    float tent = ${f(MIRROR.depth)}
      * exp(-pow(max(abs(st.x - ${f(MIRROR.u)}) - ${f(MIRROR.halfU)}, 0.0) / 0.03, 2.0))
      * (1.0 - smoothstep(${f(MIRROR.vTop)}, ${f(MIRROR.vTop + 0.22)}, st.y));
    p.z += ahead * max(loose, tent);
    return p;
  }
`;

const FILM_FRAGMENT_HEAD = /* glsl */ `
  uniform float uUnroll;
  uniform float uApply;
  uniform sampler2D uMask;
  varying vec2 vFilmUv;
`;

const FILM_FRAGMENT_LIGHT = /* glsl */ `
  float dgAhead = smoothstep(0.0, 0.08, vFilmUv.x - uApply);
  // Loose film reads a little hazier than film pressed to the panel.
  outgoingLight *= mix(1.0, 0.68, dgAhead);
  // The crease under the squeegee catches the light.
  float dgCrease = exp(-pow((vFilmUv.x - uApply) / 0.0035, 2.0))
    * step(0.0005, uApply) * step(uApply, 0.9995);
  outgoingLight += vec3(0.9) * dgCrease;
`;

/** The body paint: white, until the film is pressed onto it. The print
 *  is projected straight onto the near side (a box projection, masked by
 *  the surface's facing), so it lies in every crease of the panels. */
const PAINT_VERTEX_HEAD = /* glsl */ `
  varying vec3 vDgWorld;
  varying vec3 vDgNormal;
`;

const PAINT_VERTEX_BODY = /* glsl */ `
  vDgWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;
  vDgNormal = normalize(mat3(modelMatrix) * objectNormal);
`;

const PAINT_FRAGMENT_HEAD = /* glsl */ `
  uniform sampler2D uWrap;
  uniform float uApply;
  uniform float uSweep;
  varying vec3 vDgWorld;
  varying vec3 vDgNormal;
`;

const PAINT_FRAGMENT_MAP = /* glsl */ `
  vec2 dgUv = (vDgWorld.xy - vec2(${f(FILM_X0)}, ${f(FILM_Y0)})) / vec2(${f(FILM_W)}, ${f(FILM_H)});
  float dgIn = step(0.0, dgUv.x) * step(dgUv.x, 1.0) * step(0.0, dgUv.y) * step(dgUv.y, 1.0);
  float dgFace = smoothstep(${f(FACE[0])}, ${f(FACE[1])}, normalize(vDgNormal).z) * step(0.2, vDgWorld.z);
  float dgOn = dgIn * dgFace * step(0.0005, uApply)
    * (1.0 - smoothstep(uApply - 0.001, uApply + 0.001, dgUv.x));
  diffuseColor.rgb = mix(diffuseColor.rgb, texture2D(uWrap, dgUv).rgb, dgOn);
`;

const PAINT_FRAGMENT_LIGHT = /* glsl */ `
  // The crease the squeegee leaves behind it.
  float dgCrease = exp(-pow((dgUv.x - uApply) / 0.0035, 2.0))
    * step(0.0005, uApply) * step(uApply, 0.9995) * dgIn * dgFace;
  outgoingLight += vec3(0.9) * dgCrease;
  // One pass of light along the brand diagonal.
  float dgS = (dgUv.x * ${f(FILM_W)} + (1.0 - dgUv.y) * ${f(FILM_H * 0.55)}) / ${f(FILM_W + FILM_H * 0.55)};
  float dgC = uSweep * 1.35 - 0.18;
  float dgBand = exp(-pow((dgS - dgC) / 0.03, 2.0)) * 0.38 + exp(-pow((dgS - dgC) / 0.11, 2.0)) * 0.07;
  outgoingLight += vec3(dgBand) * dgOn;
`;

/** The copy: lies on the side, then peels off like a sticker from the
 *  back corner. */
const COPY_VERTEX_HEAD = /* glsl */ `
  uniform float uPeel;
  uniform float uRelax;
  uniform float uOnVan;
  uniform float uBend;
  uniform float uAngle;
  uniform vec2 uSize;
  varying vec2 vFilmUv;
  ${SIDE_Z_GLSL}
  vec3 dgDisplace(vec3 p, vec2 st) {
    // While it is on the van it keeps the side's section.
    p.z += (dgSide(${f(FILM_Y0)} + st.y * ${f(FILM_H)}) + 0.003 - ${f(FILM_Z)}) * uOnVan;
    // The peel line runs from the back doors toward the cab, top corner first.
    float c = mix(uSize.x * 0.5 + 0.28, -uSize.x * 0.5 - 0.5, uPeel) + (0.5 - st.y) * 0.25;
    float s = p.x - c;
    vec3 q = p;
    if (s > 0.0) {
      float arc = uBend * uAngle;
      if (s < arc) {
        float th = s / uBend;
        q.x = c + uBend * sin(th);
        q.z = p.z + uBend * (1.0 - cos(th));
      } else {
        q.x = c + uBend * sin(uAngle) + (s - arc) * cos(uAngle);
        q.z = p.z + uBend * (1.0 - cos(uAngle)) + (s - arc) * sin(uAngle);
      }
    }
    return mix(q, p, uRelax);
  }
`;

const COPY_FRAGMENT_HEAD = /* glsl */ `
  uniform float uScreen;
  uniform float uFill;
  uniform sampler2D uMask;
  varying vec2 vFilmUv;
`;

/** The van's shape on the film. Red: where the print lies on the body
 *  (windows and wheel arches cut out). Green: the van's whole outline. */
const MASK_VERTEX = /* glsl */ `
  varying vec3 vWorld;
  varying vec3 vNormal;
  void main() {
    vWorld = (modelMatrix * vec4(position, 1.0)).xyz;
    vNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * vec4(vWorld, 1.0);
  }
`;

const MASK_FRAGMENT = /* glsl */ `
  varying vec3 vWorld;
  varying vec3 vNormal;
  void main() {
    float face = smoothstep(${f(FACE[0])}, ${f(FACE[1])}, normalize(vNormal).z) * step(0.2, vWorld.z);
    gl_FragColor = vec4(face, 0.0, 0.0, 1.0);
  }
`;

function patchVertex(source: string, head: string) {
  return source
    .replace("void main() {", `${head}\nvoid main() {`)
    .replace("#include <beginnormal_vertex>", NORMAL_FROM_DISPLACE)
    .replace("#include <begin_vertex>", "vec3 transformed = dgP;");
}

/* ——— Textures drawn on the client ——— */

function canvasTexture(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d");
  if (g) draw(g);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/* ——— The van ——— */

/** Window glass seen from a dark bay: near black, all reflection. */
const GLASS = new THREE.MeshPhysicalMaterial({
  color: "#080B10",
  roughness: 0.03,
  metalness: 0.1,
  clearcoat: 1,
  clearcoatRoughness: 0.02,
  envMapIntensity: 1.05,
});

/** The model, turned into the bay, its paint swapped for the wrap's. */
function useVan(paint: THREE.MeshPhysicalMaterial) {
  const { scene } = useGLTF(VAN_URL);
  return useMemo(() => {
    const root = scene.clone(true);
    root.rotation.y = Math.PI;
    let body: THREE.Mesh | null = null;
    root.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.castShadow = true;
      // A fleet van goes out de-badged.
      if (mesh.name.includes("Badges")) mesh.visible = false;
      if (/Windshield|Body_glass|Glass_Driver|Glass_Passanger/.test(mesh.name)) mesh.material = GLASS;
      if (mesh.name.includes("bodymat")) {
        // The model's baked occlusion (panel gaps, door shuts, the sills)
        // carries over onto the wrap paint.
        const own = mesh.material as THREE.MeshStandardMaterial;
        if (own.aoMap && !paint.aoMap) {
          paint.aoMap = own.aoMap;
          paint.aoMapIntensity = 1;
          paint.needsUpdate = true;
        }
        mesh.material = paint;
        if (mesh.name.includes("_Body_")) body = mesh;
      }
    });
    root.updateMatrixWorld(true);
    return { root, body: body as THREE.Mesh | null };
  }, [scene, paint]);
}

/** Draws the van square on into a mask over the film: the body's near
 *  side (the copy peels off in that shape) and the whole outline (the
 *  loose film is cut to it). */
function renderMask(
  gl: THREE.WebGLRenderer,
  van: { root: THREE.Object3D; body: THREE.Mesh },
  target: THREE.WebGLRenderTarget,
) {
  const face = new THREE.ShaderMaterial({
    vertexShader: MASK_VERTEX,
    fragmentShader: MASK_FRAGMENT,
    side: THREE.DoubleSide,
  });
  const hull = new THREE.MeshBasicMaterial({
    color: 0x00ff00,
    side: THREE.DoubleSide,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
  });
  const scene = new THREE.Scene();
  const add = (source: THREE.Mesh, material: THREE.Material) => {
    const mesh = new THREE.Mesh(source.geometry, material);
    mesh.matrixAutoUpdate = false;
    mesh.matrix.copy(source.matrixWorld);
    scene.add(mesh);
  };
  add(van.body, face);
  van.root.traverse((o) => {
    if ((o as THREE.Mesh).isMesh && o.visible) add(o as THREE.Mesh, hull);
  });
  scene.updateMatrixWorld(true);
  const cam = new THREE.OrthographicCamera(
    FILM_X0,
    FILM_X0 + FILM_W,
    FILM_Y0 + FILM_H,
    FILM_Y0,
    0.1,
    20,
  );
  cam.position.set(0, 0, 10);
  cam.updateMatrixWorld(true);

  const prevTarget = gl.getRenderTarget();
  const prevColor = gl.getClearColor(new THREE.Color());
  const prevAlpha = gl.getClearAlpha();
  gl.setRenderTarget(target);
  gl.setClearColor(0x000000, 1);
  gl.clear();
  gl.render(scene, cam);
  gl.setRenderTarget(prevTarget);
  gl.setClearColor(prevColor, prevAlpha);
  face.dispose();
  hull.dispose();
}

/* ——— The bay ——— */

function Bay() {
  const wall = useMemo(() => new THREE.MeshStandardMaterial({ color: "#0A0E14", roughness: 1 }), []);
  const glow = useMemo(
    () =>
      canvasTexture(256, 128, (g) => {
        const r = g.createRadialGradient(128, 64, 0, 128, 64, 128);
        r.addColorStop(0, "rgba(44, 56, 74, 0.55)");
        r.addColorStop(0.45, "rgba(24, 31, 42, 0.28)");
        r.addColorStop(1, "rgba(5, 8, 13, 0)");
        g.fillStyle = r;
        g.fillRect(0, 0, 256, 128);
      }),
    [],
  );
  return (
    <group>
      <mesh position={[0, 5, -5.3]} material={wall}>
        <planeGeometry args={[50, 12]} />
      </mesh>
      {/* Light from the batten spilling on the back wall, so the van
          stands off it instead of sinking into black. */}
      <mesh position={[FILM_X - 0.35, 2.0, -5.2]}>
        <planeGeometry args={[15.5, 7.8]} />
        <meshBasicMaterial map={glow} transparent opacity={0.9} depthWrite={false} fog={false} />
      </mesh>
    </group>
  );
}

/** Polished concrete: patchy wear in the sheen, so the reflection
 *  breaks up the way a shop floor's does instead of reading as glass. */
function concreteTexture() {
  const tex = canvasTexture(512, 512, (g) => {
    g.fillStyle = "#8A8A8A";
    g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 260; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const r = 12 + Math.random() * 70;
      const v = Math.round(110 + Math.random() * 120);
      const blot = g.createRadialGradient(x, y, 0, x, y, r);
      blot.addColorStop(0, `rgba(${v}, ${v}, ${v}, 0.22)`);
      blot.addColorStop(1, `rgba(${v}, ${v}, ${v}, 0)`);
      g.fillStyle = blot;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    }
  });
  tex.colorSpace = THREE.NoColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(9, 9);
  return tex;
}

function Floor() {
  const wear = useMemo(concreteTexture, []);
  return (
    <mesh rotation-x={-Math.PI / 2} position-y={0} receiveShadow>
      <planeGeometry args={[50, 50]} />
      <MeshReflectorMaterial
        blur={[500, 180]}
        resolution={1024}
        mixBlur={1.2}
        mixStrength={1.1}
        roughness={1}
        roughnessMap={wear}
        depthScale={0.9}
        minDepthThreshold={0.4}
        maxDepthThreshold={1.25}
        color="#1F2023"
        metalness={0.1}
        mirror={0.28}
        envMapIntensity={0.18}
      />
    </mesh>
  );
}

/* ——— The van, the film, the copy and everything that moves ——— */

type Rig = {
  progress: MutableRefObject<number>;
  fonts: ArtFonts;
  onReady?: () => void;
};

function Wrap({ progress, fonts, onReady }: Rig) {
  const { camera, size, gl } = useThree();
  const cam = camera as THREE.PerspectiveCamera;
  const [ready, setReady] = useState(false);

  const filmGeo = useMemo(() => new THREE.PlaneGeometry(FILM_W, FILM_H, 220, 72), []);

  // The applied wrap: t = 0, drawn once. The loose film and the paint
  // both print from it.
  const filmTex = useMemo(
    () => canvasTexture(ART_W, ART_H_WRAP, () => {}),
    [],
  );
  // The copy: redrawn while it re-lays into the page.
  const copyCanvas = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = ART_W;
    c.height = ART_H_MAX;
    return c;
  }, []);
  const copyTex = useMemo(() => {
    const t = new THREE.CanvasTexture(copyCanvas);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }, [copyCanvas]);
  const shadowTex = useMemo(
    () => canvasTexture(512, 320, (g) => drawShadow(g)),
    [],
  );
  const maskTarget = useMemo(
    () =>
      new THREE.WebGLRenderTarget(1024, Math.round(1024 / WRAP_ASPECT), {
        samples: 4,
        depthBuffer: true,
      }),
    [],
  );

  const film = useMemo(() => {
    const uniforms = {
      uUnroll: { value: 0 },
      uApply: { value: 0 },
      uLift: { value: LIFT },
      uMask: { value: maskTarget.texture },
      uSize: { value: new THREE.Vector2(FILM_W, FILM_H) },
    };
    const material = new THREE.MeshPhysicalMaterial({
      map: filmTex,
      roughness: 0.42,
      clearcoat: 1,
      clearcoatRoughness: 0.07,
      side: THREE.DoubleSide,
    });
    material.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, uniforms);
      s.vertexShader = patchVertex(s.vertexShader, FILM_VERTEX_HEAD);
      s.fragmentShader = s.fragmentShader
        .replace("void main() {", `${FILM_FRAGMENT_HEAD}\nvoid main() {`)
        // Off the roll from the top down; behind the squeegee it is on
        // the paint, which carries it from there.
        .replace(
          "#include <clipping_planes_fragment>",
          `#include <clipping_planes_fragment>
          if (1.0 - vFilmUv.y > uUnroll || vFilmUv.x < uApply - 0.001) discard;
          // The panel is cut to the van's outline, never past its nose.
          if (texture2D(uMask, vFilmUv).g < 0.5) discard;`,
        )
        .replace("#include <opaque_fragment>", `${FILM_FRAGMENT_LIGHT}\n#include <opaque_fragment>`);
    };
    material.customProgramCacheKey = () => "dg-wrap-film";
    return { material, uniforms };
  }, [filmTex, maskTarget]);

  const paint = useMemo(() => {
    const uniforms = {
      uWrap: { value: filmTex },
      uApply: { value: 0 },
      uSweep: { value: 0 },
    };
    const material = new THREE.MeshPhysicalMaterial({
      color: "#E7EAED",
      roughness: 0.34,
      clearcoat: 1,
      clearcoatRoughness: 0.03,
      envMapIntensity: 1,
      side: THREE.DoubleSide,
    });
    material.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, uniforms);
      s.vertexShader = s.vertexShader
        .replace("void main() {", `${PAINT_VERTEX_HEAD}\nvoid main() {`)
        .replace("#include <project_vertex>", `#include <project_vertex>\n${PAINT_VERTEX_BODY}`);
      s.fragmentShader = s.fragmentShader
        .replace("void main() {", `${PAINT_FRAGMENT_HEAD}\nvoid main() {`)
        .replace("#include <map_fragment>", `#include <map_fragment>\n${PAINT_FRAGMENT_MAP}`)
        // Cast vinyl under a clear laminate sits a touch softer than paint.
        .replace(
          "#include <roughnessmap_fragment>",
          "#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.42, dgOn);",
        )
        .replace("#include <opaque_fragment>", `${PAINT_FRAGMENT_LIGHT}\n#include <opaque_fragment>`);
    };
    material.customProgramCacheKey = () => "dg-wrap-paint";
    return { material, uniforms };
  }, [filmTex]);

  const copy = useMemo(() => {
    const uniforms = {
      uPeel: { value: 0 },
      uRelax: { value: 0 },
      uOnVan: { value: 1 },
      uScreen: { value: 0 },
      uFill: { value: 0 },
      uMask: { value: maskTarget.texture },
      uBend: { value: 0.14 },
      uAngle: { value: 0.62 },
      uSize: { value: new THREE.Vector2(FILM_W, FILM_H) },
    };
    const material = new THREE.MeshPhysicalMaterial({
      map: copyTex,
      roughness: 0.42,
      clearcoat: 1,
      clearcoatRoughness: 0.07,
      side: THREE.DoubleSide,
      transparent: true,
      // Depth-tested, so the mirror, handles and trim stay in front of
      // it while it lies on the van; it only ever comes toward the lens.
      depthWrite: false,
    });
    material.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, uniforms);
      s.vertexShader = patchVertex(s.vertexShader, COPY_VERTEX_HEAD);
      s.fragmentShader = s.fragmentShader
        .replace("void main() {", `${COPY_FRAGMENT_HEAD}\nvoid main() {`)
        // The back of the vinyl is the white adhesive side. It comes off
        // in the van's shape; the holes fill as it becomes a page.
        .replace(
          "#include <map_fragment>",
          `#include <map_fragment>
          if (!gl_FrontFacing) diffuseColor.rgb = vec3(0.84, 0.86, 0.88);
          diffuseColor.a *= mix(texture2D(uMask, vFilmUv).r, 1.0, uFill);
          if (diffuseColor.a < 0.004) discard;`,
        )
        // As it comes to the viewer the print becomes a screen: it gives
        // light instead of taking the bay's.
        .replace(
          "#include <opaque_fragment>",
          "outgoingLight = mix(outgoingLight, diffuseColor.rgb, uScreen);\n#include <opaque_fragment>",
        );
    };
    material.customProgramCacheKey = () => "dg-wrap-copy";
    return { material, uniforms };
  }, [copyTex, maskTarget]);

  const van = useVan(paint.material);

  // The copy's and the film's outlines, once the van is in.
  useEffect(() => {
    if (van.body) renderMask(gl, { root: van.root, body: van.body }, maskTarget);
  }, [gl, van, maskTarget]);

  // Draw the artwork once the faces and the screenshots are in.
  const drawnT = useRef(-1);
  const drawCopy = (t: number) => {
    const g = copyCanvas.getContext("2d");
    if (!g) return;
    drawArt(g, t, fonts);
    const s = artHeight(t) / ART_H_MAX;
    copyTex.repeat.set(1, s);
    copyTex.offset.set(0, 1 - s);
    copyTex.needsUpdate = true;
    drawnT.current = t;
  };
  useEffect(() => {
    let live = true;
    prepareArt(fonts).then(() => {
      if (!live) return;
      const g = (filmTex.image as HTMLCanvasElement).getContext("2d");
      if (g) drawArt(g, 0, fonts);
      filmTex.needsUpdate = true;
      drawCopy(0);
      setReady(true);
    });
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fonts]);

  useEffect(
    () => () => {
      filmGeo.dispose();
      filmTex.dispose();
      copyTex.dispose();
      shadowTex.dispose();
      maskTarget.dispose();
      film.material.dispose();
      paint.material.dispose();
      copy.material.dispose();
    },
    [filmGeo, filmTex, copyTex, shadowTex, maskTarget, film, paint, copy],
  );

  const filmMesh = useRef<THREE.Mesh>(null);
  const copyMesh = useRef<THREE.Mesh>(null);
  const shadowMat = useRef<THREE.MeshBasicMaterial>(null);
  const dimmer = useRef<THREE.Mesh>(null);
  const dimMat = useRef<THREE.MeshBasicMaterial>(null);
  const squeegee = useRef<THREE.Group>(null);
  const roll = useRef<THREE.Mesh>(null);

  // Scratch objects, reused every frame.
  const k = useMemo(
    () => ({
      look: new THREE.Vector3(),
      off: new THREE.Vector3(),
      a: new THREE.Vector3(),
      b: new THREE.Vector3(),
      fwd: new THREE.Vector3(),
      right: new THREE.Vector3(),
      up: new THREE.Vector3(),
      start: new THREE.Vector3(FILM_X, FILM_Y, FILM_Z),
      target: new THREE.Vector3(),
      q0: new THREE.Quaternion(),
      q1: new THREE.Quaternion(),
      roll: new THREE.Quaternion(),
      zAxis: new THREE.Vector3(0, 0, 1),
    }),
    [],
  );
  const smoothP = useRef(progress.current);
  const firstFrame = useRef(false);

  useFrame((_, dt) => {
    // Weight: the scene follows the scroll a beat behind.
    const target = progress.current;
    smoothP.current += (target - smoothP.current) * (1 - Math.exp(-Math.min(dt, 0.05) * 7));
    if (Math.abs(target - smoothP.current) < 1e-5) smoothP.current = target;
    const p = smoothP.current;

    /* Camera */
    let i = 0;
    while (i < KEYS.length - 2 && p > KEYS[i + 1].p) i++;
    const ka = KEYS[i];
    const kb = KEYS[i + 1];
    const lt = smooth(Math.min(1, Math.max(0, (p - ka.p) / (kb.p - ka.p))));
    k.look.set(...ka.look).lerp(k.a.set(...kb.look), lt);
    k.off
      .set(ka.pos[0] - ka.look[0], ka.pos[1] - ka.look[1], ka.pos[2] - ka.look[2])
      .lerp(k.b.set(kb.pos[0] - kb.look[0], kb.pos[1] - kb.look[1], kb.pos[2] - kb.look[2]), lt);
    // Narrower screens stand further back so the van still fits.
    const fit = Math.min(1.45, Math.max(0.85, REF_ASPECT / (size.width / size.height)));
    cam.position.copy(k.look).addScaledVector(k.off, fit);
    cam.lookAt(k.look);

    /* Film and paint */
    const unroll = span(p, PHASE.unroll);
    const apply = span(p, PHASE.apply);
    const sweep = span(p, PHASE.sweep);
    film.uniforms.uUnroll.value = unroll;
    film.uniforms.uApply.value = apply;
    paint.uniforms.uApply.value = apply;
    paint.uniforms.uSweep.value = sweep;
    if (filmMesh.current) filmMesh.current.visible = ready && unroll > 0.0005 && apply < 0.999;

    // The roll rides down the bottom edge of the film as it unrolls.
    if (roll.current) {
      const r = roll.current;
      r.visible = unroll > 0.001 && unroll < 0.999;
      const hang = Math.pow(unroll, 0.8);
      const y = FILM_Y + FILM_H / 2 - unroll * FILM_H;
      const x0 = noseX(y) + 0.12;
      const x1 = FILM_X0 + FILM_W;
      r.position.set((x0 + x1) / 2, y, sideZ(y) + 0.012 + LIFT * (0.1 + 0.9 * hang) * 0.85 + 0.05);
      r.scale.y = (x1 - x0 - 0.06) / (FILM_W + 0.08);
    }

    // The squeegee works up and down the crease as it travels, under the
    // mirror where it has to.
    if (squeegee.current) {
      const s = squeegee.current;
      const on = apply > 0.002 && apply < 0.998;
      s.visible = on;
      if (on) {
        const strokes = 9;
        const phase = apply * strokes * Math.PI;
        let y = FILM_Y + Math.cos(phase) * (FILM_H / 2 - 0.16);
        if (Math.abs(apply - MIRROR.u) < 0.035) y = Math.min(y, MIRROR.y0 - 0.08);
        s.position.set(FILM_X0 + apply * FILM_W + 0.02, y, sideZ(y) + 0.035);
        s.rotation.set(0, -0.55, Math.sin(phase) > 0 ? 0.25 : -0.25);
      }
    }

    /* The copy */
    const peel = span(p, PHASE.peel);
    const fly = span(p, PHASE.fly);
    const morph = span(p, PHASE.morph);
    const dim = span(p, PHASE.dim);
    const relax = span(p, [0.79, 0.89]);

    if (ready && Math.abs(morph - drawnT.current) > 0.0015) drawCopy(morph);

    const cm = copyMesh.current;
    if (cm) {
      cm.visible = ready && peel > 0.0005;
      copy.uniforms.uPeel.value = peel;
      copy.uniforms.uRelax.value = relax;
      copy.uniforms.uOnVan.value = 1 - span(p, [0.76, 0.84]);
      copy.uniforms.uFill.value = span(p, [0.78, 0.87]);
      copy.uniforms.uScreen.value = span(p, [0.76, 0.88]);

      // Where it lands: square to the camera, right of the copy column.
      // Sizes are worked out on screen, so it grows steadily as it comes
      // rather than ballooning as it nears the lens.
      const tanHalf = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
      const widthAt = (dist: number) => 2 * dist * tanHalf * cam.aspect;
      const d = 4.2;
      const vw = widthAt(d);
      const landFrac = Math.min(0.45, (0.8 * 2 * d * tanHalf * WEB_ASPECT) / vw);
      cam.getWorldDirection(k.fwd);
      k.right.set(1, 0, 0).applyQuaternion(cam.quaternion);
      k.up.set(0, 1, 0).applyQuaternion(cam.quaternion);
      k.target
        .copy(cam.position)
        .addScaledVector(k.fwd, d)
        .addScaledVector(k.right, vw * 0.23)
        .addScaledVector(k.up, -vw * 0.006);

      const ff = fly < 0.5 ? 4 * fly * fly * fly : 1 - Math.pow(-2 * fly + 2, 3) / 2;
      cm.position.copy(k.start).lerp(k.target, ff);
      const dist = Math.max(0.5, k.a.copy(cm.position).sub(cam.position).dot(k.fwd));
      const startDist = Math.max(0.5, k.b.copy(k.start).sub(cam.position).dot(k.fwd));
      cm.position.addScaledVector(k.up, Math.sin(Math.PI * ff) * 0.03 * widthAt(dist));
      k.q0.identity();
      cm.quaternion.copy(k.q0).slerp(cam.quaternion, ff);
      k.roll.setFromAxisAngle(k.zAxis, Math.sin(Math.PI * ff) * -0.1);
      cm.quaternion.multiply(k.roll);

      const startFrac = FILM_W / widthAt(startDist);
      const w = (startFrac + (landFrac - startFrac) * ff) * widthAt(dist);
      const h = w / artAspect(morph);
      cm.scale.set(w / FILM_W, h / FILM_H, 1);
    }
    if (shadowMat.current) shadowMat.current.opacity = morph * 0.75;

    /* The bay dims behind the page */
    if (dimmer.current && dimMat.current) {
      dimmer.current.visible = dim > 0.001;
      dimMat.current.opacity = dim * 0.74;
      cam.getWorldDirection(k.fwd);
      dimmer.current.position.copy(cam.position).addScaledVector(k.fwd, 6);
      dimmer.current.quaternion.copy(cam.quaternion);
    }

    if (ready && !firstFrame.current) {
      firstFrame.current = true;
      requestAnimationFrame(() => onReady?.());
    }
  });

  return (
    <>
      <primitive object={van.root} />
      <mesh
        ref={filmMesh}
        geometry={filmGeo}
        material={film.material}
        position={[FILM_X, FILM_Y, 0]}
        visible={false}
      />
      <mesh ref={roll} rotation-z={Math.PI / 2} visible={false}>
        <cylinderGeometry args={[0.05, 0.05, FILM_W + 0.08, 32]} />
        <meshStandardMaterial color="#E6E8EB" roughness={0.55} />
      </mesh>
      <group ref={squeegee} visible={false}>
        <RoundedBox args={[0.012, 0.26, 0.1]} radius={0.004} smoothness={2}>
          <meshPhysicalMaterial color="#2E6BA8" roughness={0.25} clearcoat={0.6} />
        </RoundedBox>
        <mesh position={[0, 0, -0.052]}>
          <boxGeometry args={[0.014, 0.26, 0.008]} />
          <meshStandardMaterial color="#1C1F24" roughness={1} />
        </mesh>
      </group>
      <mesh ref={dimmer} renderOrder={9} visible={false}>
        <planeGeometry args={[40, 24]} />
        <meshBasicMaterial ref={dimMat} color="#04070B" transparent depthTest={false} depthWrite={false} />
      </mesh>
      <mesh ref={copyMesh} geometry={filmGeo} material={copy.material} renderOrder={11} visible={false}>
        <mesh position={[0, -FILM_H * 0.07, -0.02]} renderOrder={10}>
          <planeGeometry args={[FILM_W * 1.3, FILM_H * 1.45]} />
          <meshBasicMaterial
            ref={shadowMat}
            map={shadowTex}
            color="#000000"
            transparent
            opacity={0}
            depthTest={false}
            depthWrite={false}
          />
        </mesh>
      </mesh>
    </>
  );
}

/* ——— Light ———
   Lit the way a vehicle is shot in a dark studio: one source you could
   point to (the LED batten over the bay) does the work, and the paint
   reads by what it reflects — a big soft box overhead, a horizon strip
   on the camera side that runs down the flanks as one bright line, and
   two tall strips that catch the corners. Everything else is dark, so
   the white body keeps its shape: bright shoulders, falling off to
   shadowed sills and black wheel wells. */
function Lights() {
  const { scene } = useThree();
  const area = useRef<THREE.RectAreaLight>(null);
  const pool = useRef<THREE.SpotLight>(null);
  useEffect(() => {
    area.current?.lookAt(0, 0.6, 0.6);
    const s = pool.current;
    if (!s) return;
    s.target.position.set(0, 0, 0.9);
    scene.add(s.target);
    return () => {
      scene.remove(s.target);
    };
  }, [scene]);
  return (
    <>
      {/* The batten: a long soft source over the van, nearer the camera side */}
      <rectAreaLight ref={area} position={[0.1, 3.15, 1.55]} width={6.5} height={0.45} intensity={10} color="#F4F6FA" />
      {/* Its pool on the concrete, falling off into the dark */}
      <spotLight
        ref={pool}
        position={[0.1, 4.6, 1.8]}
        angle={0.66}
        penumbra={1}
        intensity={52}
        decay={2}
        color="#F4F2EC"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-bias={-0.0004}
        shadow-radius={14}
        shadow-blurSamples={24}
        shadow-camera-near={1.5}
        shadow-camera-far={9}
      />
      <hemisphereLight args={["#20252E", "#020304", 0.1]} />
      <Environment resolution={512} frames={1} environmentIntensity={1}>
        {/* Overhead soft box */}
        <Lightformer form="rect" intensity={2.4} color="#F6F8FC" position={[0, 6, 0.6]} rotation-x={Math.PI / 2} scale={[9, 3.2, 1]} />
        {/* Horizon strip on the camera side: the line down the flanks */}
        <Lightformer form="rect" intensity={1.3} color="#E8EEF8" position={[0, 1.5, 10]} rotation-y={Math.PI} scale={[22, 0.55, 1]} />
        {/* Corner strips */}
        <Lightformer form="rect" intensity={1.6} position={[-7, 2.2, 5]} rotation-y={Math.PI / 2.8} scale={[0.9, 4.5, 1]} />
        <Lightformer form="rect" intensity={1.6} position={[7, 2.2, 5]} rotation-y={-Math.PI / 2.8} scale={[0.9, 4.5, 1]} />
        {/* A cool wash behind: the rim on the roof line and the back corners */}
        <Lightformer form="rect" intensity={0.5} color="#B9CBE2" position={[0, 2.5, -8]} scale={[18, 3, 1]} />
      </Environment>
    </>
  );
}

/** The van's shadow from the batten, caught on the concrete. A soft
 *  (variance) shadow map from the one light overhead; the floor itself
 *  is a reflector, so a separate catcher lies just above it. */
function Shadows() {
  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, 0.004, 0.6]} receiveShadow>
      <planeGeometry args={[16, 10]} />
      <shadowMaterial transparent opacity={0.78} color="#000000" />
    </mesh>
  );
}

export default function WrapStage({
  progress,
  fonts,
  onReady,
}: {
  progress: MutableRefObject<number>;
  fonts: ArtFonts;
  onReady?: () => void;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);

  // Sleep while offscreen.
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "80px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={wrap} className="h-full w-full" aria-hidden>
      <Canvas
        dpr={[1, 1.75]}
        frameloop={visible ? "always" : "never"}
        camera={{ position: KEYS[0].pos, fov: 30, near: 0.1, far: 60 }}
        shadows="variance"
        gl={{ antialias: true, powerPreference: "high-performance" }}
        style={{ pointerEvents: "none" }}
        onCreated={({ gl, scene }) => {
          gl.toneMapping = THREE.NeutralToneMapping;
          gl.toneMappingExposure = 1.08;
          scene.background = new THREE.Color("#05070A");
          scene.fog = new THREE.Fog("#05070A", 12, 25);
        }}
      >
        <Lights />
        <Bay />
        <Floor />
        <Shadows />
        <Wrap progress={progress} fonts={fonts} onReady={onReady} />
      </Canvas>
    </div>
  );
}
