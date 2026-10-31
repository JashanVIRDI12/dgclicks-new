"use client";

import { useEffect, useMemo, useRef, useState, type MutableRefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import { CAPABILITIES, type AssemblyState } from "./assembly-data";

/* A purpose-built object: six etched, machined plates around one light core.
   Geometry, surface artwork, and lighting are authored here. No remote model
   or font request is needed. GSAP writes targets; the render loop damps them. */

type Props = {
  state: MutableRefObject<AssemblyState>;
  mode: "hero" | "chapters";
  onReady: () => void;
  onFailure: () => void;
};

function roundPath(p: THREE.Shape | THREE.Path, w: number, h: number, r: number) {
  const x = -w / 2, y = -h / 2;
  p.moveTo(x + r, y);
  p.lineTo(x + w - r, y); p.quadraticCurveTo(x + w, y, x + w, y + r);
  p.lineTo(x + w, y + h - r); p.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  p.lineTo(x + r, y + h); p.quadraticCurveTo(x, y + h, x, y + h - r);
  p.lineTo(x, y + r); p.quadraticCurveTo(x, y, x + r, y);
}

function plateGeometry() {
  const outline = new THREE.Shape();
  roundPath(outline, 2.65, 2.28, 0.21);
  const hole = new THREE.Path();
  hole.absarc(0, 0, 0.46, 0, Math.PI * 2, true);
  outline.holes.push(hole);
  const geometry = new THREE.ExtrudeGeometry(outline, {
    depth: 0.1, steps: 1, bevelEnabled: true,
    bevelThickness: 0.025, bevelSize: 0.025, bevelSegments: 3, curveSegments: 24,
  });
  geometry.rotateX(-Math.PI / 2);
  return geometry;
}

/** The top is a real printed surface, including circuitry and service mark. */
function surfaceTexture(index: number) {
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
  ctx.font = "bold 76px sans-serif";
  ctx.fillStyle = "#C9DDEB"; ctx.fillText(CAPABILITIES[index].mark, 100, h - 138);
  ctx.font = "22px monospace"; ctx.fillStyle = "#7DABCA";
  ctx.fillText(`DG / ${String(index + 1).padStart(2, "0")}`, 104, h - 101);
  ctx.save(); ctx.translate(w - 96, 127); ctx.rotate(Math.PI);
  ctx.fillText("CONNECTED BY DESIGN", 0, 0); ctx.restore();
  // Registration ticks and contact pads give the object a physical scale.
  ctx.fillStyle = "#CEDB58";
  for (let i = 0; i < 8; i++) ctx.fillRect(w - 134, 264 + i * 28, 36, 9);
  ctx.fillStyle = "#7298B3";
  for (const [x, y] of [[69, 69], [w - 69, 69], [69, h - 69], [w - 69, h - 69]]) {
    ctx.beginPath(); ctx.arc(x, y, 13, 0, Math.PI * 2); ctx.fill();
  }
  // Six individual pictograms: browser, search, conversion, conversation,
  // design, automation. Etched into the free corner of the same component.
  ctx.save(); ctx.translate(765, 255);
  ctx.strokeStyle = "#A4D3F0"; ctx.lineWidth = 5; ctx.lineJoin = "round"; ctx.lineCap = "round";
  const line = (points: number[][]) => { ctx.beginPath(); points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); };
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
  const texture = new THREE.CanvasTexture(c);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function Module({ index, geometry, state, mode }: {
  index: number; geometry: THREE.ExtrudeGeometry;
  state: MutableRefObject<AssemblyState>; mode: Props["mode"];
}) {
  const ref = useRef<THREE.Group>(null);
  const seam = useRef<THREE.MeshBasicMaterial>(null);
  const ring = useRef<THREE.MeshStandardMaterial>(null);
  const texture = useMemo(() => surfaceTexture(index), [index]);
  const mix = useRef(0);
  const blue = useMemo(() => new THREE.Color("#6FB8F2"), []);
  const lime = useMemo(() => new THREE.Color("#CEDB58"), []);
  useEffect(() => () => texture.dispose(), [texture]);

  useFrame((_, dt) => {
    const g = ref.current;
    if (!g) return;
    const target = state.current;
    const selected = target.focus >= 0 && Math.abs(target.focus - index) < 0.5;
    mix.current = THREE.MathUtils.damp(mix.current, selected ? 1 : 0, 7, dt);
    const gap = 0.22 + target.spread * 0.48;
    const compactOffset = -Math.max(0, 0.50 - gap) * 2.5;
    g.position.y = THREE.MathUtils.damp(g.position.y, (2.5 - index) * gap + compactOffset, 6, dt);
    g.position.x = THREE.MathUtils.damp(g.position.x, mix.current * 0.42, 6, dt);
    g.position.z = THREE.MathUtils.damp(g.position.z, mix.current * 0.48, 6, dt);
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, (index - 2.5) * target.spread * 0.10 + mix.current * 0.14, 6, dt);
    if (seam.current) seam.current.color.copy(blue).lerp(lime, mix.current);
    if (ring.current) {
      ring.current.emissive.copy(blue).lerp(lime, mix.current);
      ring.current.emissiveIntensity = 0.25 + mix.current * 0.65;
    }
  });

  return (
    <group ref={ref} position={[0, (2.5 - index) * 0.58, 0]}>
      <mesh geometry={geometry}>
        <meshStandardMaterial attach="material-0" color="#20364C" metalness={0.74} roughness={0.32} />
        <meshStandardMaterial attach="material-1" color="#9CABBA" metalness={0.94} roughness={0.23} />
      </mesh>
      <mesh position={[0, 0.128, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.65, 2.28]} />
        <meshStandardMaterial map={texture} transparent alphaTest={0.5} metalness={0.48} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.145, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.482, 0.018, 8, 64]} />
        <meshStandardMaterial ref={ring} color="#739FB8" metalness={0.75} roughness={0.25} emissive="#6FB8F2" emissiveIntensity={0.3} />
      </mesh>
      <mesh position={[0, 0.055, 1.165]}>
        <boxGeometry args={[2.16, 0.016, 0.008]} />
        <meshBasicMaterial ref={seam} color="#6FB8F2" />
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

function Assembly({ state, mode, pointer }: {
  state: Props["state"]; mode: Props["mode"]; pointer: MutableRefObject<{ x: number; y: number }>;
}) {
  const ref = useRef<THREE.Group>(null);
  const geometry = useMemo(plateGeometry, []);
  const pulses = useRef<THREE.Group>(null);
  const core = useRef<THREE.Group>(null);
  const clock = useRef(0);
  const gl = useThree(s => s.gl);
  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame((_, dt) => {
    const g = ref.current;
    if (!g) return;
    const delta = Math.min(dt, 0.05);
    clock.current += delta;
    const t = state.current;
    const yaw = -0.58 + t.turn * 0.5 + pointer.current.x * 0.09;
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, yaw, 4, delta);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, 0.10 + pointer.current.y * 0.04, 4, delta);
    const correction = mode === "chapters" ? (t.focus - 2.5) * 0.13 : 0;
    g.position.y = THREE.MathUtils.damp(g.position.y, correction + Math.sin(clock.current * 0.6) * 0.025, 4, delta);
    const gap = 0.22 + t.spread * 0.48;
    const top = 2.5 * gap - Math.max(0, 0.50 - gap) * 2.5 + 0.34;
    const coreHeight = top + 1.9;
    if (core.current) {
      core.current.position.y = THREE.MathUtils.damp(core.current.position.y, (top - 1.9) / 2, 6, delta);
      core.current.scale.y = THREE.MathUtils.damp(core.current.scale.y, coreHeight / 3.8, 6, delta);
    }
    if (pulses.current) pulses.current.children.forEach((m, i) => {
      m.position.y = ((clock.current * 0.48 + i * coreHeight / 3) % coreHeight) - 1.9;
    });
    // Adaptive detail has an upper bound even on retina displays.
    if (gl.getPixelRatio() > 1.5) gl.setPixelRatio(1.5);
  });

  return (
    <group ref={ref} rotation={[0.1, -0.58, 0]}>
      {CAPABILITIES.map((_, i) => <Module key={i} index={i} geometry={geometry} state={state} mode={mode} />)}
      <group ref={core}>
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[0.17, 0.17, 3.8, 48]} />
        <meshPhysicalMaterial color="#6BADD8" transparent opacity={0.26} metalness={0.75} roughness={0.2} clearcoat={1} />
      </mesh>
      <mesh>
        <cylinderGeometry args={[0.035, 0.035, 3.55, 20]} />
        <meshBasicMaterial color="#B8E6FF" />
      </mesh>
      </group>
      <group ref={pulses}>
        {[0, 1, 2].map(i => <mesh key={i} rotation={[-Math.PI / 2, 0, 0]}><torusGeometry args={[0.175, 0.01, 6, 32]} /><meshBasicMaterial color="#B8E6FF" /></mesh>)}
      </group>
      {/* A restrained machined plinth and inset status seam. */}
      <group position={[0, -2.13, 0]}>
        <mesh><cylinderGeometry args={[1.54, 1.59, 0.17, 96]} /><meshStandardMaterial color="#18293C" metalness={0.85} roughness={0.28} /></mesh>
        <mesh position={[0, 0.09, 0]}><cylinderGeometry args={[1.48, 1.48, 0.035, 96]} /><meshStandardMaterial color="#657B8C" metalness={0.94} roughness={0.25} /></mesh>
        <mesh position={[0, 0.114, 0]}><cylinderGeometry args={[1.44, 1.44, 0.015, 96]} /><meshStandardMaterial color="#12273B" metalness={0.62} roughness={0.45} /></mesh>
        <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}><torusGeometry args={[1.56, 0.009, 6, 96]} /><meshBasicMaterial color="#6FB8F2" /></mesh>
        {[0, 1, 2, 3].map(i => <mesh key={i} position={[Math.cos(i * Math.PI / 2 + Math.PI / 4) * 1.35, -0.16, Math.sin(i * Math.PI / 2 + Math.PI / 4) * 1.35]}><cylinderGeometry args={[0.13, 0.13, 0.15, 20]} /><meshStandardMaterial color="#071321" roughness={0.6} /></mesh>)}
      </group>
    </group>
  );
}

function Ready({ onReady }: { onReady: () => void }) {
  const seen = useRef(false);
  useFrame(() => {
    if (seen.current) return;
    seen.current = true;
    requestAnimationFrame(onReady);
  });
  return null;
}

export default function GrowthAssembly({ state, mode, onReady, onFailure }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "100px" });
    io.observe(el);
    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const b = el.getBoundingClientRect();
      pointer.current.x = THREE.MathUtils.clamp(((e.clientX - b.left) / b.width - 0.5) * 2, -1, 1);
      pointer.current.y = THREE.MathUtils.clamp(((e.clientY - b.top) / b.height - 0.5) * 2, -1, 1);
    };
    const leave = () => { pointer.current.x = 0; pointer.current.y = 0; };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("blur", leave);
    return () => { io.disconnect(); window.removeEventListener("pointermove", move); window.removeEventListener("blur", leave); };
  }, []);

  return (
    <div ref={ref} style={{ height: "100%", width: "100%", pointerEvents: "none" }} aria-hidden="true">
      <Canvas
        dpr={[1, 1.5]}
        frameloop={visible ? "always" : "never"}
        camera={{ position: [4.6, 3.4, 7.0], fov: mode === "hero" ? 36 : 38 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        onCreated={({ gl, camera }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.25;
          camera.lookAt(0, -0.12, 0);
          gl.domElement.addEventListener("webglcontextlost", onFailure, { once: true });
        }}
      >
        <ambientLight intensity={0.5} />
        <directionalLight position={[-3, 6, 4]} intensity={3.2} color="#D7E9F7" />
        <directionalLight position={[4, 1, -2]} intensity={2.4} color="#6FB8F2" />
        <pointLight position={[0, 0, 0]} intensity={3} color="#83C9FF" distance={5} decay={2} />
        <Environment resolution={128} frames={1}>
          <Lightformer form="rect" intensity={4} color="#E6F3FF" position={[-4, 5, 3]} scale={[4, 6, 1]} rotation={[0, Math.PI / 4, 0]} />
          <Lightformer form="rect" intensity={3} color="#77B9EC" position={[4, 1, -3]} scale={[3, 6, 1]} rotation={[0, -Math.PI / 3, 0]} />
          <Lightformer form="rect" intensity={2} color="#FFFFFF" position={[0, 6, 0]} scale={[6, 2, 1]} rotation={[-Math.PI / 2, 0, 0]} />
        </Environment>
        <Assembly state={state} mode={mode} pointer={pointer} />
        <ContactShadows position={[0, -2.36, 0]} opacity={0.55} scale={9} blur={2.4} far={4} frames={1} resolution={256} color="#020711" />
        <Ready onReady={onReady} />
      </Canvas>
    </div>
  );
}
