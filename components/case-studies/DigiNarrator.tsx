"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { type MutableRefObject, Suspense, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useRig } from "@/components/ai/digi-rig";

/* ————————————————————————————————————————————————————————————————
   Digi, telling the job — the 3D half of a study's debrief
   (Debrief.tsx), loaded on demand. The same robot as the AI page
   (components/ai/digi-rig.ts), lit like a product shot with its rims
   in the client's own colour, on a transparent canvas over the
   client's world.

   The debrief writes `driver`: which challenge Digi is on and whether
   it is still reading it (phase 0) or telling what we did (phase 1).
   Reading, its head tips toward the transcript (its visor stays clear
   but for its eyes); telling, it smiles (^ ^) and presents the answer with
   its near arm. A new point gets a hop and a flash of the seams; a
   click on Digi, a hop and a spin. It wakes with a wave, blinks, floats,
   and looks at the pointer while the pointer is over it.
   ———————————————————————————————————————————————————————————————— */

export type NarratorDriver = {
  step: number;
  /** 0 while the challenge is being read, 1 once the answer is being told. */
  phase: number;
  /** Pointer over Digi's box, in normalised device coordinates. */
  pointer: { x: number; y: number; inside: boolean };
  /** Bump to make Digi hop and spin. */
  boop: number;
};

const damp = (a: number, b: number, k: number, dt: number) => a + (b - a) * (1 - Math.exp(-k * dt));
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => {
  const x = clamp01(v);
  return x * x * (3 - 2 * x);
};

type State = {
  t: number;
  power: number;
  step: number;
  stepAt: number;
  boopAt: number;
  lastBoop: number;
  blinkAt: number;
  blink: number;
  read: number;
  happy: number;
  present: number;
  look: THREE.Vector2;
  head: THREE.Vector2;
  frames: number;
  ready: boolean;
};

function Digi({ driver, onReady }: { driver: MutableRefObject<NarratorDriver>; onReady?: () => void }) {
  const rig = useRig();
  const st = useRef<State>({
    t: 0,
    power: 0,
    step: -1,
    stepAt: -10,
    boopAt: -10,
    lastBoop: 0,
    blinkAt: 2.2,
    blink: 0,
    read: 0,
    happy: 0,
    present: 0,
    look: new THREE.Vector2(0.4, 0),
    head: new THREE.Vector2(0.4, 0),
    frames: 0,
    ready: false,
  });

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 1 / 20);
    const s = st.current;
    const d = driver.current;
    s.t += dt;
    const t = s.t;

    // Wakes as it arrives: the visor powers on over a second and a half.
    s.power = clamp01(s.power + dt / 1.5);
    const greet = t < 3.2 ? Math.sin(clamp01((t - 0.9) / 2.3) * Math.PI) : 0;

    if (d.step !== s.step) {
      if (s.step !== -1) s.stepAt = t;
      s.step = d.step;
    }
    if (d.boop !== s.lastBoop) {
      s.lastBoop = d.boop;
      if (t - s.boopAt > 1) s.boopAt = t;
    }
    const sinceStep = t - s.stepAt;
    const sinceBoop = t - s.boopAt;

    // Reading, then telling.
    const telling = d.phase >= 0.5 ? 1 : 0;
    s.read = damp(s.read, 1 - telling, 5, dt);
    s.happy = damp(s.happy, Math.max(telling, sinceBoop < 1.7 ? 1 : 0, greet > 0.2 ? 1 : 0), 7, dt);
    s.present = damp(s.present, telling, 3.2, dt);

    // Blinks, now and then; never mid-smile.
    if (t > s.blinkAt) {
      s.blink = 1;
      s.blinkAt = t + 2.6 + Math.random() * 3;
    }
    s.blink = Math.max(0, s.blink - dt * 7.5);
    const blinkShape = s.blink > 0 ? Math.sin(s.blink * Math.PI) : 0;

    // Gaze: the pointer while it is over Digi, otherwise the transcript.
    const lx = d.pointer.inside ? d.pointer.x : 0.62 + Math.sin(t * 0.6) * 0.06;
    const ly = d.pointer.inside ? d.pointer.y : telling ? 0.08 : -0.22;
    s.look.set(damp(s.look.x, THREE.MathUtils.clamp(lx, -1, 1), 8, dt), damp(s.look.y, THREE.MathUtils.clamp(ly, -1, 1), 8, dt));
    s.head.set(damp(s.head.x, s.look.x, 3.2, dt), damp(s.head.y, s.look.y, 3.2, dt));

    // Pose: three-quarters to the reader, floating.
    rig.root.position.set(0, Math.sin(t * 1.25) * 0.06, 0);
    rig.root.rotation.set(0, 0, 0);
    rig.root.scale.setScalar(1);
    rig.body.rotation.set(0.04 * s.read, -0.3 + s.head.x * 0.14, Math.sin(t * 0.9) * 0.025);
    rig.head.rotation.set(-s.head.y * 0.28 + 0.1 * s.read, 0.1 + s.head.x * 0.44, 0.03 + 0.1 * s.read);

    // Arms: relaxed and breathing; the near arm presents the answer, or waves hello.
    rig.armL.rotation.set(0, 0, 0.55 + Math.sin(t * 1.6) * 0.06 + 0.25 * s.read);
    const wave = Math.sin(t * 7.5) * 0.32 * greet;
    rig.armR.rotation.set(
      -0.32 * s.present - 0.25 * greet,
      0,
      THREE.MathUtils.lerp(-0.5, 0.32, Math.max(s.present, greet)) + wave - Math.sin(t * 1.6 + 0.6) * 0.05,
    );
    rig.legL.rotation.set(0.08 + Math.sin(t * 1.25 + 0.4) * 0.08, 0, 0);
    rig.legR.rotation.set(-0.12 + Math.sin(t * 1.25 + 1.6) * 0.08, 0, 0);

    // A new point: a small hop.
    if (sinceStep < 0.9) {
      const hop = Math.sin(clamp01(sinceStep / 0.55) * Math.PI);
      rig.root.position.y += hop * 0.18;
      rig.armL.rotation.z -= hop * 0.4;
      rig.armR.rotation.z += hop * 0.4;
    }
    // A click: a hop with squash and stretch, and a spin.
    if (sinceBoop < 1.2) {
      const hop = Math.sin(clamp01(sinceBoop / 0.62) * Math.PI);
      const land = sinceBoop > 0.62 ? Math.sin(clamp01((sinceBoop - 0.62) / 0.3) * Math.PI) : 0;
      const pre = sinceBoop < 0.1 ? Math.sin((sinceBoop / 0.1) * Math.PI) : 0;
      rig.root.position.y += hop * 0.3;
      const sq = 0.12 * (pre + land) - 0.08 * hop;
      rig.root.scale.set(1 + sq * 0.6, 1 - sq, 1 + sq * 0.6);
      rig.root.rotation.y = smooth(sinceBoop / 0.8) * Math.PI * 2;
      rig.armL.rotation.z -= hop * 0.9;
      rig.armR.rotation.z += hop * 0.9;
    }

    // Face.
    const ding = sinceStep < 0.8 ? Math.sin(clamp01(sinceStep / 0.8) * Math.PI) : 0;
    const u = rig.uniforms;
    u.uPower.value = s.power;
    u.uOpen.value = clamp01(1 - blinkShape);
    u.uHappy.value = s.happy;
    u.uRead.value = 0;
    u.uScan.value = 0;
    u.uLove.value = 0;
    u.uDing.value = ding;
    u.uSeam.value = 0.55 + 0.7 * ding + (sinceBoop < 0.8 ? 1.2 * (1 - sinceBoop / 0.8) : 0);
    (u.uLook.value as THREE.Vector2).copy(s.look);
    u.uDgTime.value = t;

    if (!s.ready && ++s.frames > 2) {
      s.ready = true;
      requestAnimationFrame(() => onReady?.());
    }
  });

  return <primitive object={rig.root} />;
}

function Lights({ accent }: { accent: string }) {
  return (
    <>
      <hemisphereLight args={["#dfe9ff", "#0a1222", 0.85]} />
      <directionalLight position={[-3, 4, 5]} intensity={2.3} color="#ffffff" />
      <directionalLight position={[3, -1, 4]} intensity={0.6} color="#e8f0ff" />
      <directionalLight position={[4, 1.5, -4]} intensity={0.9} color={accent} />
      <Environment resolution={256} frames={1}>
        <color attach="background" args={["#03060c"]} />
        <Lightformer form="rect" intensity={2.6} position={[0, 5, 1.5]} rotation-x={Math.PI / 2} scale={[7, 3, 1]} />
        <Lightformer form="rect" intensity={1.5} position={[-4.5, 1.5, 4]} scale={[3, 4, 1]} target={[0, 0, 0]} />
        <Lightformer form="ring" intensity={2.2} position={[0.4, 0.8, 5]} scale={1.1} target={[0, 0.5, 0]} />
        <Lightformer form="rect" intensity={2.6} color={accent} position={[5, 0.5, -3]} scale={[0.6, 7, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={1.6} color={accent} position={[-5, 0.5, -3]} scale={[0.6, 7, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={0.35} color="#4a89c8" position={[0, -4, 2]} rotation-x={-Math.PI / 2} scale={[6, 2, 1]} />
      </Environment>
    </>
  );
}

export default function DigiNarrator({
  driver,
  accent,
  onReady,
}: {
  driver: MutableRefObject<NarratorDriver>;
  accent: string;
  onReady?: () => void;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const rim = useMemo(() => new THREE.Color(accent).lerp(new THREE.Color("#ffffff"), 0.25).getStyle(), [accent]);

  // Sleep while offscreen.
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "120px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={wrap} className="h-full w-full" aria-hidden>
      <Canvas
        dpr={[1, 1.75]}
        frameloop={visible ? "always" : "never"}
        camera={{ position: [0, 0.32, 6.4], fov: 30, near: 0.1, far: 40 }}
        gl={{ alpha: true, antialias: true, powerPreference: "high-performance", stencil: false }}
        style={{ pointerEvents: "none" }}
        onCreated={({ gl, camera }) => {
          gl.toneMapping = THREE.NeutralToneMapping;
          gl.toneMappingExposure = 1.0;
          gl.setClearColor(0x000000, 0);
          camera.lookAt(0, 0.12, 0);
        }}
      >
        <Lights accent={rim} />
        <Suspense fallback={null}>
          <Digi driver={driver} onReady={onReady} />
        </Suspense>
      </Canvas>
    </div>
  );
}
