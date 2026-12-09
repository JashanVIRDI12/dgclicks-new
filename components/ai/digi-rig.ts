"use client";

import { useGLTF } from "@react-three/drei";
import { useMemo } from "react";
import * as THREE from "three";
import { VISOR_COMMON, VISOR_EMISSIVE, VISOR_REFLECTIONS, VISOR_SURFACE } from "./digi-shaders";

/* ————————————————————————————————————————————————————————————————
   Digi's body, rigged — shared by the AI page's stage (DigiStage.tsx)
   and the case studies' debrief (case-studies/DigiNarrator.tsx), so
   the site has one robot, not two that drift apart.

   The “Cute Robot Mascot” model by hoangvt1403 (CC BY 4.0) comes as
   six loose parts with no skeleton. useRig re-pivots each at its joint
   (neck, shoulders, hips) so a scene can pose it, gives the shell one
   clear-coated plastic, and patches the mirror visor into dark glass
   with the site robot's eyes drawn on it (digi-shaders.ts). A scene
   drives the face through `uniforms` (uPower, uOpen, uHappy, uLove,
   uScan, uRead, uDing, uSeam, uLook, uDgTime).
   ———————————————————————————————————————————————————————————————— */

export const DIGI_URL = "/models/mascot.glb";

/** Digi's height in scene units. */
export const H = 2;

/** 1 while a bloom pass renders: materials then write only what should glow. */
export const BLOOM_PASS = { value: 0 };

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

export type Rig = {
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

export function useRig(): Rig {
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
