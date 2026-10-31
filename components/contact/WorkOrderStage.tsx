"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment } from "@react-three/drei";
import * as THREE from "three";
import { gsap } from "@/lib/gsap";
import { InkMotion, ORDER_H, ORDER_W, STAMP_LANDING, drawBack, drawOrder, loadMark, readFonts, type OrderData } from "./work-order";

/* ————————————————————————————————————————————————————————————————
   The work order, in 3D. Wide screens only; loaded on demand.

   A card of real stock, bowed a touch the way card never lies quite
   flat, printed on a warm white face (work-order.ts) that takes the
   light — grain raised by a bump map, a paper sheen at grazing angles —
   with a navy back. One warm key light from the upper left sweeps in on
   entrance and falls off across it; a cool fill and a rim catch its
   edges. It hangs with some weight: the tilt toward the pointer runs on
   a spring, keystrokes nudge it, and a stamp landing presses it back.

   `busy` (sending): the card turns square to the viewer and holds
   still until the answer comes. Nothing else waits on this component —
   the page moves on as soon as the server says the email went.
   ———————————————————————————————————————————————————————————————— */

const CW = 2.0;
const CH = CW * (ORDER_H / ORDER_W);
const T = 0.012;
const BOW = 0.05;
const FACE_SCALE = 1.6;
const BACK_SCALE = 0.8;

/** The card, bowed along its width like real stock. */
function cardGeometry() {
  const g = new THREE.BoxGeometry(CW, CH, T, 48, 1, 1);
  const pos = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const t = pos.getX(i) / (CW / 2);
    pos.setZ(i, pos.getZ(i) - BOW * t * t);
  }
  g.computeVertexNormals();
  return g;
}

function Order({ data, busy }: { data: OrderData; busy: boolean }) {
  const gl = useThree((s) => s.gl);
  const card = useRef<THREE.Mesh>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const spin = useRef({ x: 0, y: 0, vx: 0, vy: 0 });
  const press = useRef({ z: 0, v: 0 });
  const lift = useRef(0);
  const busyRef = useRef(busy);
  busyRef.current = busy;

  /* The face and the back, each one canvas and one texture. */
  const face = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(ORDER_W * FACE_SCALE);
    canvas.height = Math.round(ORDER_H * FACE_SCALE);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = Math.min(16, gl.capabilities.getMaxAnisotropy());
    return { canvas, texture };
  }, [gl]);

  const back = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(ORDER_W * BACK_SCALE);
    canvas.height = Math.round(ORDER_H * BACK_SCALE);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    const paint = () => {
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      drawBack(ctx, BACK_SCALE, true);
      texture.needsUpdate = true;
    };
    paint();
    return { texture, paint };
  }, []);

  const materials = useMemo(() => {
    const edge = new THREE.MeshStandardMaterial({ color: "#E2DDD2", roughness: 0.95 });
    const front = new THREE.MeshPhysicalMaterial({
      map: face.texture,
      bumpMap: face.texture,
      bumpScale: 1.4,
      roughness: 0.86,
      specularIntensity: 0.18,
      sheen: 0.22,
      sheenRoughness: 0.9,
      sheenColor: new THREE.Color("#FFFFFF"),
    });
    const rear = new THREE.MeshPhysicalMaterial({
      map: back.texture,
      roughness: 0.72,
      sheen: 0.35,
      sheenRoughness: 0.6,
      sheenColor: new THREE.Color("#9FB4D6"),
    });
    // Box faces: +x, -x, +y, -y, +z (front), -z (back)
    return [edge, edge, edge, edge, front, rear];
  }, [face, back]);

  const geometry = useMemo(cardGeometry, []);

  /* Drawing, and the marks in motion */
  const fonts = useRef<ReturnType<typeof readFonts> | null>(null);
  const motion = useRef(new InkMotion());
  const latest = useRef(data);
  latest.current = data;
  const lastInk = useRef({ ready: 1, received: 1 });
  const redraw = () => {
    const ctx = face.canvas.getContext("2d");
    if (!ctx) return;
    fonts.current ??= readFonts();
    const ink = motion.current.at();
    drawOrder(ctx, latest.current, fonts.current, FACE_SCALE, ink);
    face.texture.needsUpdate = true;
    const landed =
      (lastInk.current.ready < STAMP_LANDING && ink.ready >= STAMP_LANDING) ||
      (lastInk.current.received < STAMP_LANDING && ink.received >= STAMP_LANDING);
    if (landed) {
      press.current.v -= 0.05;
      spin.current.vx += 0.012;
    }
    lastInk.current = { ready: ink.ready, received: ink.received };
  };

  // Redraw on every change; a keystroke nudges the card.
  const sig = useRef("");
  useEffect(() => {
    motion.current.note(data);
    redraw();
    const next = `${data.name}|${data.company}|${data.email}|${data.phone}|${data.message}|${data.service}`;
    if (sig.current && next !== sig.current && !busyRef.current) {
      spin.current.vx += (Math.random() - 0.5) * 0.012;
      spin.current.vy += (Math.random() - 0.3) * 0.018;
    }
    sig.current = next;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  useEffect(() => {
    let live = true;
    Promise.all([document.fonts?.ready, loadMark()]).then(() => {
      if (!live) return;
      fonts.current = readFonts();
      redraw();
      back.paint();
    });
    const move = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      live = false;
      window.removeEventListener("pointermove", move);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useFrame((frame, dt) => {
    const k = Math.min(dt, 0.05) * 60;
    const t = frame.clock.elapsedTime;
    if (motion.current.at().moving) redraw();
    const g = card.current;
    if (!g) return;
    const still = busyRef.current;
    // The spring: tilt toward the pointer, with weight — or square to
    // the viewer while it sends.
    const s = spin.current;
    const tx = still ? 0 : pointer.current.y * 0.2;
    const ty = still ? 0 : pointer.current.x * 0.34 - 0.16;
    s.vx += (tx - s.x) * 0.012 * k;
    s.vy += (ty - s.y) * 0.012 * k;
    s.vx *= Math.pow(0.86, k);
    s.vy *= Math.pow(0.86, k);
    s.x += s.vx * k;
    s.y += s.vy * k;
    // A stamp's press, springing back.
    const pr = press.current;
    pr.v += -pr.z * 0.16 * k;
    pr.v *= Math.pow(0.8, k);
    pr.z += pr.v * k;
    lift.current += ((still ? 0.16 : 0) - lift.current) * Math.min(1, 0.08 * k);
    const sway = still ? 0 : 1;
    g.rotation.set(s.x + Math.sin(t * 0.7) * 0.02 * sway, s.y, Math.sin(t * 0.5) * 0.022 * sway);
    g.position.set(0, Math.sin(t * 0.9) * 0.045 * sway, pr.z + lift.current);
  });

  return <mesh ref={card} geometry={geometry} material={materials} />;
}

/**
 * The key light, warm, from the upper left. On entrance it sweeps in from
 * further out, so the stock catches the light passing over it once.
 */
function KeyLight() {
  const light = useRef<THREE.SpotLight>(null);
  useEffect(() => {
    const l = light.current;
    if (!l) return;
    const tween = gsap.fromTo(l.position, { x: -7.5, y: 5.2 }, { x: -2.7, y: 3.3, duration: 2.6, ease: "power2.out", delay: 0.2 });
    return () => void tween.kill();
  }, []);
  return <spotLight ref={light} position={[-2.7, 3.3, 4]} angle={0.5} penumbra={1} intensity={95} decay={2} color="#FFF3E4" />;
}

/** Calls back once the scene (HDRI and all) has drawn its first frame. */
function Ready({ onReady }: { onReady?: () => void }) {
  const done = useRef(false);
  useFrame(() => {
    if (done.current) return;
    done.current = true;
    requestAnimationFrame(() => onReady?.());
  });
  return null;
}

export default function WorkOrderStage({
  data,
  busy = false,
  onReady,
}: {
  data: OrderData;
  /** Sending: hold square and still. */
  busy?: boolean;
  /** First frame drawn. */
  onReady?: () => void;
}) {
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);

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
        dpr={[1, 2]}
        frameloop={visible ? "always" : "never"}
        camera={{ position: [0, 0.1, 6.0], fov: 30 }}
        gl={{ antialias: true, alpha: true }}
        // The canvas bleeds past its column; it must never take a click.
        // (It follows the pointer through a window listener instead.)
        style={{ pointerEvents: "none" }}
        onCreated={({ gl }) => {
          // Neutral keeps the paper's white and the brand navy true.
          gl.toneMapping = THREE.NeutralToneMapping;
          gl.toneMappingExposure = 1;
        }}
      >
        <ambientLight intensity={0.3} />
        {/* The key: warm, from the upper left, falling away across the card. */}
        <KeyLight />
        <directionalLight position={[3.6, 0.4, 3]} intensity={0.32} color="#C4D4F2" />
        <directionalLight position={[0.6, 3.2, -4]} intensity={0.8} color="#FFFFFF" />
        <Environment files="/hdri/studio_small_03_256.hdr" environmentIntensity={0.5} />
        <Order data={data} busy={busy} />
        <ContactShadows position={[0, -CH / 2 - 0.45, 0]} opacity={0.55} blur={2.6} scale={7} far={3} color="#01040B" />
        <Ready onReady={onReady} />
      </Canvas>
    </div>
  );
}
