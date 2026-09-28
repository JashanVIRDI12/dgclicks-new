"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, ContactShadows } from "@react-three/drei";
import * as THREE from "three";

/* ————————————————————————————————————————————————————————————————
   ROBOT STAGE — the interactive robot on the home hero.

   The canvas fills whatever box it is given and frames the robot by the
   box's height: it stands on a ground line FLOOR_SHARE above the bottom
   edge and spans ROBOT_SHARE of the height, shadow to crown. Framing is
   done with the lens, not by scaling the robot — the camera keeps the
   original hero's viewpoint (about four robot-heights away, a little
   above its middle), so the contact shadow is foreshortened exactly as
   before, and a narrow field of view brings the robot up to size.

   The hero shows a still render of this exact frame
   (public/images/hero-robot.webp) until the scene is ready. If any
   constant here, or the robot's look, changes, re-render the poster or
   the hand-off will jump.
   ———————————————————————————————————————————————————————————————— */

const ROBOT_SHARE = 0.76;
const FLOOR_SHARE = 0.08;
/** The contact shadow's plane and the top of the head, in robot units. */
const SHADOW_Y = -0.79;
const CROWN_Y = 0.58;

const SPAN = CROWN_Y - SHADOW_Y;
/** Visible height at the robot, and the lens that shows exactly that. */
const VIEW_H = SPAN / ROBOT_SHARE;
const DISTANCE = 3.98 * SPAN;
const FOV = (2 * Math.atan(VIEW_H / 2 / DISTANCE) * 180) / Math.PI;
/** Shifts the scene so the ground line lands FLOOR_SHARE above the edge. */
const STAGE_Y = -VIEW_H / 2 + FLOOR_SHARE * VIEW_H - SHADOW_Y;
/** Camera height: 0.178 × distance above the ground, as in the original. */
const CAMERA_Y = SHADOW_Y + STAGE_Y + 0.178 * DISTANCE;

class HeartCurve extends THREE.Curve<THREE.Vector3> {
  constructor() {
    super();
  }
  getPoint(t: number, optionalTarget = new THREE.Vector3()) {
    t = t * Math.PI * 2;
    const x = 16 * Math.pow(Math.sin(t), 3);
    const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);

    return optionalTarget.set(x * 0.002, (y + 6) * 0.002, 0);
  }
}

const sharedHeartCurve = new HeartCurve();

function GlassCapsule({ color, power, intensity }: { color: string, power: number, intensity: number }) {
  const materialRef = useRef<THREE.ShaderMaterial>(null);

  const uniforms = useMemo(() => ({
    color: { value: new THREE.Color('#ffffff') },
    power: { value: 2.5 },
    intensity: { value: 0.6 },
  }), []);

  useFrame(() => {
    if (materialRef.current) {
      materialRef.current.uniforms.color.value.set(color);
      materialRef.current.uniforms.power.value = power;
      materialRef.current.uniforms.intensity.value = intensity;
    }
  });

  return (
    <mesh>
      <sphereGeometry args={[0.30, 64, 64, 0, Math.PI * 2, 0, Math.PI]} />
      <shaderMaterial
        ref={materialRef}
        uniforms={uniforms}
        vertexShader={`
          varying vec3 vNormal;
          varying vec3 vViewPosition;
          void main() {
            vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
            vViewPosition = -mvPosition.xyz;
            vNormal = normalize(normalMatrix * normal);
            gl_Position = projectionMatrix * mvPosition;
          }
        `}
        fragmentShader={`
          uniform vec3 color;
          uniform float power;
          uniform float intensity;
          varying vec3 vNormal;
          varying vec3 vViewPosition;
          void main() {
            vec3 normal = normalize(vNormal);
            vec3 viewDir = normalize(vViewPosition);
            float fresnel = 1.0 - max(dot(viewDir, normal), 0.0);
            fresnel = pow(fresnel, power);
            gl_FragColor = vec4(color, fresnel * intensity);
          }
        `}
        transparent={true}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </mesh>
  );
}

const earBaseMat = new THREE.MeshStandardMaterial({ color: '#f0f0f0', roughness: 0.5 });
const earRingMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.3 });
const earCenterMat = new THREE.MeshStandardMaterial({ color: '#cccccc', roughness: 0.8 });
const antennaBaseMat = new THREE.MeshStandardMaterial({ color: '#999999', roughness: 0.4, metalness: 0.5 });
const antennaStickMat = new THREE.MeshStandardMaterial({ color: '#d0d0d0', roughness: 0.4, metalness: 0.2 });
const antennaTipMat = new THREE.MeshStandardMaterial({ color: '#ff3366', roughness: 0.2, toneMapped: false });

function RobotEar({ position, scale = 1, isLeft = false }: { position: [number, number, number], scale?: number, isLeft?: boolean }) {
  const dir = isLeft ? -1 : 1;

  return (
    <group position={position} scale={scale}>
      <mesh rotation={[0, 0, Math.PI / 2]} material={earBaseMat}>
        <cylinderGeometry args={[0.04, 0.04, 0.025, 32]} />
      </mesh>

      <mesh position={[dir * 0.012, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={earRingMat}>
        <torusGeometry args={[0.032, 0.008, 16, 32]} />
      </mesh>

      <mesh position={[dir * 0.012, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={earCenterMat}>
        <cylinderGeometry args={[0.03, 0.03, 0.005, 32]} />
      </mesh>

      <group position={[dir * 0.015, 0.035, 0]} rotation={[-0.4, 0, 0]}>
        <mesh position={[0, 0.01, 0]} material={antennaBaseMat}>
           <cylinderGeometry args={[0.006, 0.008, 0.02, 16]} />
        </mesh>
        <mesh position={[0, 0.06, 0]} material={antennaStickMat}>
          <cylinderGeometry args={[0.003, 0.003, 0.1, 8]} />
        </mesh>
        <mesh position={[0, 0.11, 0]} material={antennaTipMat}>
          <sphereGeometry args={[0.006, 16, 16]} />
        </mesh>
      </group>
    </group>
  );
}

const eyeMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2, 2, 2), toneMapped: false, transparent: true });
const heartMat = new THREE.MeshBasicMaterial({ color: '#ff3366', toneMapped: false });

function RobotEye({ position, rotation, scale = 1, blinkDuration = 0.15, blinkCycle = 3.0, isLovedRef, wokeAtRef }: { position: [number, number, number], rotation: [number, number, number], scale?: number, blinkDuration?: number, blinkCycle?: number, isLovedRef: React.MutableRefObject<boolean>, wokeAtRef: React.MutableRefObject<number | null> }) {
  const groupRef = useRef<THREE.Group>(null);
  const normalEyesRef = useRef<THREE.Group>(null);
  const heartEyeRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (!groupRef.current || !normalEyesRef.current || !heartEyeRef.current) return;

    const isHeart = isLovedRef.current;

    normalEyesRef.current.visible = !isHeart;
    heartEyeRef.current.visible = isHeart;

    // Eyes stay open until the robot wakes (it has to match the static
    // poster at the hand-off), then the first blink lands just after.
    const wokeAt = wokeAtRef.current;
    const cycle = wokeAt === null
      ? blinkCycle
      : (clock.getElapsedTime() - wokeAt + blinkCycle - 0.25) % blinkCycle;

    let targetScaleY = 1;

    if (cycle < blinkDuration && !isHeart) {

      const progress = cycle / blinkDuration;
      const blinkClose = Math.sin(progress * Math.PI);

      targetScaleY = Math.max(0.05, 1.0 - blinkClose);
    }

    groupRef.current.scale.set(scale, scale * targetScaleY, scale);
  });

  const { topPath, bottomPath } = useMemo(() => {
    const w = 0.025;
    const h = 0.035;
    const r = 0.02;
    const g = 0.005;

    const tPath = new THREE.CurvePath<THREE.Vector3>();
    tPath.add(new THREE.LineCurve3(new THREE.Vector3(-w, g, 0), new THREE.Vector3(-w, h - r, 0)));
    tPath.add(new THREE.QuadraticBezierCurve3(
       new THREE.Vector3(-w, h - r, 0),
       new THREE.Vector3(-w, h, 0),
       new THREE.Vector3(-w + r, h, 0)
    ));
    tPath.add(new THREE.LineCurve3(new THREE.Vector3(-w + r, h, 0), new THREE.Vector3(w - r, h, 0)));
    tPath.add(new THREE.QuadraticBezierCurve3(
       new THREE.Vector3(w - r, h, 0),
       new THREE.Vector3(w, h, 0),
       new THREE.Vector3(w, h - r, 0)
    ));
    tPath.add(new THREE.LineCurve3(new THREE.Vector3(w, h - r, 0), new THREE.Vector3(w, g, 0)));

    const bPath = new THREE.CurvePath<THREE.Vector3>();
    bPath.add(new THREE.LineCurve3(new THREE.Vector3(-w, -g, 0), new THREE.Vector3(-w, -(h - r), 0)));
    bPath.add(new THREE.QuadraticBezierCurve3(
       new THREE.Vector3(-w, -(h - r), 0),
       new THREE.Vector3(-w, -h, 0),
       new THREE.Vector3(-w + r, -h, 0)
    ));
    bPath.add(new THREE.LineCurve3(new THREE.Vector3(-w + r, -h, 0), new THREE.Vector3(w - r, -h, 0)));
    bPath.add(new THREE.QuadraticBezierCurve3(
       new THREE.Vector3(w - r, -h, 0),
       new THREE.Vector3(w, -h, 0),
       new THREE.Vector3(w, -(h - r), 0)
    ));
    bPath.add(new THREE.LineCurve3(new THREE.Vector3(w, -(h - r), 0), new THREE.Vector3(w, -g, 0)));

    return { topPath: tPath, bottomPath: bPath };
  }, []);

  return (
    <group ref={groupRef} position={position} rotation={rotation} scale={scale}>
      <mesh ref={heartEyeRef} visible={false} material={heartMat}>
        <tubeGeometry args={[sharedHeartCurve, 64, 0.0035, 8, true]} />
      </mesh>

      <group ref={normalEyesRef}>
        <mesh material={eyeMat}>
          <tubeGeometry args={[topPath, 20, 0.0035, 8, false]} />
        </mesh>
        <mesh material={eyeMat}>
          <tubeGeometry args={[bottomPath, 20, 0.0035, 8, false]} />
        </mesh>
      </group>
    </group>
  );
}

/* Seeded, so every load paints the same granite: the hero poster is a
   render of this texture, and the live robot has to match it when it
   fades in. */
function mulberry32(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* The speckle is collected into one path per tone and filled once, rather
   than 20,000 separate arc fills. */
function generateGraniteTextures() {
  const size = 512;
  const rand = mulberry32(0x0d161c);
  const dark = new Path2D();
  const light = new Path2D();

  for (let i = 0; i < 10000; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 0.5 + rand() * 1.5;
    const path = rand() > 0.15 ? dark : light;
    path.moveTo(x + r, y);
    path.arc(x, y, r, 0, Math.PI * 2);
  }

  const paint = (base: string, darkTone: string, lightTone: string) => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, size, size);
      ctx.fillStyle = darkTone;
      ctx.fill(dark);
      ctx.fillStyle = lightTone;
      ctx.fill(light);
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(6, 3);
    return texture;
  };

  return {
    colorMap: paint('#dcdcdc', '#222222', '#dddddd'),
    bumpMap: paint('#808080', '#000000', '#ffffff'),
  };
}

const NECK = { baseR: 0.215, baseH: -0.050, midR: 0.280, midH: 0.020, lipBottomR: 0.295, lipBottomH: 0.045, lipTopR: 0.270, lipTopH: 0.055, innerR: 0.100, innerDropH: 0.000 };
const BODY = { bodyBevelR: 0.235, bodyBevelY: 0.340, bodyBevelT: 0.025 };

function RobotPrototype({ accentColor, roam, awake }: { accentColor: string, roam: number, awake: boolean }) {
  const isLovedRef = useRef(false);
  /** Clock time the robot woke; null while it holds the poster's pose. */
  const wokeAtRef = useRef<number | null>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const bodyRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);

  const textures = useMemo(generateGraniteTextures, []);

  useEffect(() => () => {
    textures.colorMap.dispose();
    textures.bumpMap.dispose();
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
  }, [textures]);

  const design = {
    pantallaColor: accentColor,
    pantallaGrosor: 3.8,
    pantallaBrillo: 1.2,
    separacionOjos: 0.07,
    tamañoOrejas: 1.3,
    escalaOjos: 1.1,
    parpadeoFrecuencia: 3.0,
    parpadeoDuracion: 0.45,
    colorChasis: '#c4c4c4',
    alturaCabeza: 0.60
  };

  const config = {
    moveSpeed: 0.35,
    bodyRotSpeed: 10.0,
    headRotSpeed: 20.0,
    bodyTiltX: 0.0,
    bodyTiltY: 0.95,
    headLookX: 0.30,
    headLookY: 1.80
  };

  useFrame((state, delta) => {
    if (!bodyRef.current || !headRef.current) return;
    if (!awake) return;
    if (wokeAtRef.current === null) wokeAtRef.current = state.clock.getElapsedTime();

    const dt = Math.min(delta, 0.1);

    // The pointer is tracked across the whole hero, so it can sit above
    // the canvas (over the headline). The head may look up at it; the
    // body only leans within its usual range.
    const tx = THREE.MathUtils.clamp(state.pointer.x, -1, 1);
    const ty = THREE.MathUtils.clamp(state.pointer.y, -1, 1.6);
    const tyBody = Math.min(ty, 1);

    const targetPosX = tx * roam;
    bodyRef.current.position.x = THREE.MathUtils.lerp(bodyRef.current.position.x, targetPosX, config.moveSpeed * dt);

    const relativeX = tx - (roam > 0 ? (bodyRef.current.position.x / roam) * 0.8 : 0);

    const bodyTargetRotY = -relativeX * config.bodyTiltY;

    const bodyTargetRotX = (relativeX * relativeX * config.bodyTiltX) - (tyBody * 0.25);

    const bodyTargetRotZ = -relativeX * 0.15;

    bodyRef.current.rotation.y = THREE.MathUtils.lerp(bodyRef.current.rotation.y, bodyTargetRotY, config.bodyRotSpeed * dt);
    bodyRef.current.rotation.x = THREE.MathUtils.lerp(bodyRef.current.rotation.x, bodyTargetRotX, config.bodyRotSpeed * dt);
    bodyRef.current.rotation.z = THREE.MathUtils.lerp(bodyRef.current.rotation.z, bodyTargetRotZ, config.bodyRotSpeed * dt);

    const headTargetRotY = relativeX * config.headLookY;
    const headTargetRotX = -ty * config.headLookX;

    headRef.current.rotation.y = THREE.MathUtils.lerp(headRef.current.rotation.y, headTargetRotY, config.headRotSpeed * dt);
    headRef.current.rotation.x = THREE.MathUtils.lerp(headRef.current.rotation.x, headTargetRotX, config.headRotSpeed * dt);
  });

  const handlePointerDown = (e: import('@react-three/fiber').ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    isLovedRef.current = true;
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      isLovedRef.current = false;
    }, 2000);
  };

  const neckProfile = useMemo(() => [
    new THREE.Vector2(NECK.innerR, NECK.baseH),
    new THREE.Vector2(NECK.baseR, NECK.baseH),
    new THREE.Vector2(NECK.midR, NECK.midH),
    new THREE.Vector2(NECK.lipBottomR, NECK.lipBottomH),
    new THREE.Vector2(NECK.lipTopR, NECK.lipTopH),
    new THREE.Vector2(NECK.innerR, NECK.lipTopH),
    new THREE.Vector2(NECK.innerR, NECK.lipTopH - NECK.innerDropH),
  ], []);

  const headMat = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: '#111111',
      roughness: 1.0,
      metalness: 0.0,
    });
  }, []);

  const chassis = (
    <meshStandardMaterial
      color={design.colorChasis}
      map={textures.colorMap}
      bumpMap={textures.bumpMap}
      bumpScale={0.005}
      roughness={1.0}
      metalness={0.0}
      envMapIntensity={0.0}
    />
  );

  return (
    <group
      ref={bodyRef}
      position={[0, -0.3, 0]}
      onPointerDown={handlePointerDown}
      onPointerOver={() => document.body.style.cursor = 'pointer'}
      onPointerOut={() => document.body.style.cursor = 'auto'}
    >
      <mesh>
        <sphereGeometry args={[0.43, 64, 64, 0, Math.PI * 2, Math.PI * 0.15, Math.PI * 0.85]} />
        {chassis}
      </mesh>

      <mesh position={[0, BODY.bodyBevelY, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[BODY.bodyBevelR, BODY.bodyBevelT, 32, 64]} />
        {chassis}
      </mesh>

      <mesh position={[0, 0.38, 0]}>
        <latheGeometry args={[neckProfile, 64]} />
        {chassis}
      </mesh>

      <group ref={headRef} position={[0, design.alturaCabeza, 0]}>

        <mesh material={headMat}>
          <sphereGeometry args={[0.28, 64, 64, 0, Math.PI * 2, 0, Math.PI]} />
        </mesh>

        <GlassCapsule color={design.pantallaColor} power={design.pantallaGrosor} intensity={design.pantallaBrillo} />

        <group position={[0, -0.02, 0.29]}>
          <RobotEye position={[-design.separacionOjos, 0, 0]} rotation={[0, -0.2, 0]} scale={design.escalaOjos} blinkDuration={design.parpadeoDuracion} blinkCycle={design.parpadeoFrecuencia} isLovedRef={isLovedRef} wokeAtRef={wokeAtRef} />
          <RobotEye position={[design.separacionOjos, 0, 0]} rotation={[0, 0.2, 0]} scale={design.escalaOjos} blinkDuration={design.parpadeoDuracion} blinkCycle={design.parpadeoFrecuencia} isLovedRef={isLovedRef} wokeAtRef={wokeAtRef} />
        </group>

        <RobotEar position={[-0.29, 0, 0]} isLeft={true} scale={design.tamañoOrejas} />
        <RobotEar position={[0.29, 0, 0]} isLeft={false} scale={design.tamañoOrejas} />

      </group>
    </group>
  );
}

/* Grounds the robot on the stage and limits how far it walks toward the
   pointer, so it never leaves a narrow stage. */
function StageRig({ children }: { children: (roam: number) => React.ReactNode }) {
  const viewport = useThree((s) => s.viewport);
  const halfWidth = 0.45;
  const roam = Math.max(0, Math.min(0.28 * viewport.width, viewport.width * 0.47 - halfWidth));

  return (
    <group position={[0, STAGE_Y, 0]}>
      <ContactShadows position={[0, SHADOW_Y, 0]} opacity={0.85} scale={15} resolution={512} blur={1.7} far={2.5} color="#000000" />
      {children(roam)}
    </group>
  );
}

/* Compile every shader before the first draw. Where the browser supports
   parallel compilation this happens off the main thread, so the loader's
   animation keeps running instead of freezing for the compile. Mounts only
   once everything in the scene (HDR included) has resolved. */
function Precompile({ onDone }: { onDone: () => void }) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  useEffect(() => {
    let alive = true;
    const done = () => alive && onDone();
    gl.compileAsync(scene, camera).then(done, done);
    return () => {
      alive = false;
    };
  }, [gl, scene, camera, onDone]);
  return null;
}

/** Signals once the first frame after compilation has been drawn. */
function Ready({ onReady }: { onReady?: () => void }) {
  useEffect(() => {
    // Two frames: one to upload textures and compile, one to draw.
    let second = 0;
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => onReady?.());
    });
    return () => {
      cancelAnimationFrame(first);
      cancelAnimationFrame(second);
    };
  }, [onReady]);
  return null;
}

export interface RobotStageProps {
  /** Brand accent — drives the robot's screen glow. */
  accentColor?: string;
  /** Element whose pointer movement the robot follows (defaults to the canvas). */
  eventSource?: HTMLElement | null;
  /** Called as soon as the 3D bundle has arrived and the stage mounts. */
  onMounted?: () => void;
  /** Called once the first complete frame is on screen. */
  onReady?: () => void;
  /** Until true, the robot holds the exact pose of the hero poster. */
  awake?: boolean;
  /** Stop drawing (the frame on screen stays) — e.g. under the loader. */
  paused?: boolean;
}

export function RobotStage({ accentColor = '#4D9FFF', eventSource, onMounted, onReady, awake = true, paused = false }: RobotStageProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);
  const [compiled, setCompiled] = useState(false);
  const handleCompiled = useCallback(() => setCompiled(true), []);

  useEffect(() => {
    onMounted?.();
  }, [onMounted]);

  // Stop rendering once the hero scrolls away; nothing is visible to draw.
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={wrapRef} className="h-full w-full">
      <Canvas
        frameloop={compiled && inView && !paused ? 'always' : 'never'}
        camera={{ position: [0, CAMERA_Y, DISTANCE], fov: FOV }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        eventSource={eventSource ?? undefined}
        onCreated={(state) => {
          // Pointer relative to the canvas itself, wherever the event
          // source is — so the robot can look up at a cursor that sits
          // above the canvas, over the headline.
          state.setEvents({
            compute: (event, s) => {
              const rect = s.gl.domElement.getBoundingClientRect();
              s.pointer.set(
                ((event.clientX - rect.left) / rect.width) * 2 - 1,
                -((event.clientY - rect.top) / rect.height) * 2 + 1,
              );
              s.raycaster.setFromCamera(s.pointer, s.camera);
            },
          });
        }}
      >
        <ambientLight intensity={0.75} color="#ffffff" />

        {/* A 256px downscale of drei's "studio" preset: it only lights the
            matte head and the ears, so the full 1k map (1.6MB) bought
            nothing the eye can see. */}
        <Environment files="/hdri/studio_small_03_256.hdr" />

        <StageRig>
          {(roam) => <RobotPrototype accentColor={accentColor} roam={roam} awake={awake} />}
        </StageRig>

        <Precompile onDone={handleCompiled} />
        {compiled && <Ready onReady={onReady} />}
      </Canvas>
    </div>
  );
}
