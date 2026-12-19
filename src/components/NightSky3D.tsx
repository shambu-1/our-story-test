import { Component, useMemo, useRef, useState, type ReactNode } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import * as Astronomy from "astronomy-engine";
import { STORY_CONFIG } from "../data/story";

interface SkySceneProps {
  scrollProgress: number;
}

const ORION_STARS: Array<{ name: string; ra: number; dec: number }> = [
  { name: "Betelgeuse", ra: 5.9195, dec: 7.4071 },
  { name: "Rigel", ra: 5.2423, dec: -8.2016 },
  { name: "Bellatrix", ra: 5.4188, dec: 6.3497 },
  { name: "Alnilam", ra: 5.6036, dec: -1.2019 },
  { name: "Alnitak", ra: 5.6793, dec: -1.9426 },
  { name: "Mintaka", ra: 5.5334, dec: -0.2991 },
  { name: "Saiph", ra: 5.7959, dec: -9.6696 },
];

const ORION_EDGES: Array<[number, number]> = [
  [0, 2], [2, 5], [0, 4], [5, 3], [3, 4], [5, 1], [4, 6], [1, 6],
];

function createCloudPuffTexture(seedOffset = 0): THREE.CanvasTexture {
  const w = 512;
  const h = 300;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;

  let s = 1777 + seedOffset * 131;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };

  // Cool indigo cloud base
  for (let i = 0; i < 20; i++) {
    const px = w * (0.16 + rand() * 0.68);
    const py = h * (0.44 + rand() * 0.28);
    const r = w * (0.11 + rand() * 0.14);
    const g = ctx.createRadialGradient(px, py, r * 0.08, px, py, r);
    g.addColorStop(0, "rgba(70, 88, 134, 0.46)");
    g.addColorStop(0.55, "rgba(38, 50, 88, 0.26)");
    g.addColorStop(1, "rgba(10, 16, 36, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Moonlit silver upper puffs
  for (let i = 0; i < 22; i++) {
    const px = w * (0.18 + rand() * 0.64);
    const py = h * (0.20 + rand() * 0.34);
    const r = w * (0.08 + rand() * 0.13);
    const g = ctx.createRadialGradient(px, py - r * 0.2, r * 0.04, px, py, r);
    g.addColorStop(0, "rgba(232, 240, 255, 0.54)");
    g.addColorStop(0.45, "rgba(170, 190, 232, 0.28)");
    g.addColorStop(1, "rgba(44, 60, 102, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function RealStarfield({ scrollProgress }: SkySceneProps) {
  const groupRef = useRef<THREE.Group>(null);

  const { positions, colors, orionPositions, orionLinePositions } = useMemo(() => {
    const count = 950;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);

    const date = new Date(STORY_CONFIG.meetingSky.dateISO);
    const observer = new Astronomy.Observer(
      STORY_CONFIG.meetingSky.latitude,
      STORY_CONFIG.meetingSky.longitude,
      0
    );
    const siderealHours = Astronomy.SiderealTime(date) + STORY_CONFIG.meetingSky.longitude / 15;
    const lstShift = ((siderealHours % 24) / 24) * Math.PI * 2;

    let seed = 42024;
    const rand = () => {
      seed = (seed * 48271) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < count; i++) {
      const r = 18 + rand() * 24;
      const theta = rand() * Math.PI * 2 + lstShift;
      const phi = Math.acos(2 * rand() - 1);
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = Math.abs(r * Math.cos(phi)) - 3.5;
      pos[i * 3 + 2] = -Math.abs(r * Math.sin(phi) * Math.sin(theta)) - 6;

      const warm = rand();
      const c = new THREE.Color().setHSL(
        warm > 0.76 ? 0.1 : 0.6,
        warm > 0.76 ? 0.68 : 0.48,
        0.78 + rand() * 0.22
      );
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }

    const orionPts = ORION_STARS.map((star) => {
      const hor = Astronomy.Horizon(date, observer, star.ra, star.dec, "normal");
      const altRad = (Math.max(14, Math.min(76, hor.altitude)) * Math.PI) / 180;
      const azRad = ((hor.azimuth - 110) * Math.PI) / 180;
      const dist = 16;
      return new THREE.Vector3(
        dist * Math.cos(altRad) * Math.sin(azRad),
        dist * Math.sin(altRad) - 4.0,
        -Math.abs(dist * Math.cos(altRad) * Math.cos(azRad)) - 7
      );
    });

    const oPos = new Float32Array(orionPts.length * 3);
    orionPts.forEach((p, idx) => {
      oPos[idx * 3] = p.x;
      oPos[idx * 3 + 1] = p.y;
      oPos[idx * 3 + 2] = p.z;
    });

    const linePos = new Float32Array(ORION_EDGES.length * 6);
    ORION_EDGES.forEach(([a, b], idx) => {
      linePos[idx * 6] = orionPts[a].x;
      linePos[idx * 6 + 1] = orionPts[a].y;
      linePos[idx * 6 + 2] = orionPts[a].z;
      linePos[idx * 6 + 3] = orionPts[b].x;
      linePos[idx * 6 + 4] = orionPts[b].y;
      linePos[idx * 6 + 5] = orionPts[b].z;
    });

    return { positions: pos, colors: col, orionPositions: oPos, orionLinePositions: linePos };
  }, []);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y = clock.getElapsedTime() * 0.008;
    groupRef.current.rotation.x = scrollProgress * 0.2;
  });

  return (
    <group ref={groupRef}>
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
          <bufferAttribute attach="attributes-color" args={[colors, 3]} />
        </bufferGeometry>
        <pointsMaterial size={0.18} vertexColors transparent opacity={0.95} depthWrite={false} sizeAttenuation />
      </points>
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[orionPositions, 3]} />
        </bufferGeometry>
        <pointsMaterial size={0.34} color="#fff4db" transparent opacity={0.96} depthWrite={false} sizeAttenuation />
      </points>
      <lineSegments>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[orionLinePositions, 3]} />
        </bufferGeometry>
        <lineBasicMaterial color="#cbd9ff" transparent opacity={0.34} />
      </lineSegments>
    </group>
  );
}

function VolumetricClouds({ scrollProgress }: SkySceneProps) {
  const groupRef = useRef<THREE.Group>(null);
  const textures = useMemo(
    () => [createCloudPuffTexture(1), createCloudPuffTexture(2), createCloudPuffTexture(3), createCloudPuffTexture(4)],
    []
  );

  // Rich 12-layer 3D cloud sky behind Cupid (upper wisps + mid cumulus + lower bank)
  const clouds = useMemo(
    () => [
      // Lower dense clouds right behind Cupid
      { pos: [-2.8, -1.6, -2.8] as [number, number, number], scale: 6.2, opacity: 0.92, side: -1, tex: 0, speed: 0.16 },
      { pos: [2.8, -1.45, -3.1] as [number, number, number], scale: 6.5, opacity: 0.9, side: 1, tex: 1, speed: 0.13 },
      { pos: [0.0, -2.0, -2.4] as [number, number, number], scale: 6.0, opacity: 0.88, side: 0, tex: 2, speed: 0.11 },
      { pos: [-1.4, -1.1, -3.8] as [number, number, number], scale: 5.4, opacity: 0.78, side: -1, tex: 3, speed: 0.14 },
      { pos: [1.5, -0.95, -4.1] as [number, number, number], scale: 5.6, opacity: 0.76, side: 1, tex: 0, speed: 0.12 },
      // Mid drifting cloud clusters
      { pos: [-3.2, 0.35, -5.0] as [number, number, number], scale: 6.6, opacity: 0.62, side: -1, tex: 1, speed: 0.09 },
      { pos: [3.1, 0.15, -5.3] as [number, number, number], scale: 6.8, opacity: 0.6, side: 1, tex: 2, speed: 0.1 },
      { pos: [-0.9, 0.55, -5.8] as [number, number, number], scale: 5.8, opacity: 0.46, side: -1, tex: 3, speed: 0.08 },
      { pos: [1.3, 0.75, -6.2] as [number, number, number], scale: 6.0, opacity: 0.48, side: 1, tex: 0, speed: 0.07 },
      // High atmospheric night wisps
      { pos: [-2.4, 2.0, -7.2] as [number, number, number], scale: 7.4, opacity: 0.42, side: -1, tex: 2, speed: 0.06 },
      { pos: [2.6, 1.85, -7.6] as [number, number, number], scale: 7.2, opacity: 0.4, side: 1, tex: 3, speed: 0.05 },
      { pos: [0.1, 2.25, -8.2] as [number, number, number], scale: 7.8, opacity: 0.34, side: 0, tex: 1, speed: 0.04 },
    ],
    []
  );

  useFrame(({ clock, pointer }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();
    groupRef.current.children.forEach((child, idx) => {
      const cfg = clouds[idx];
      const partAmount = scrollProgress * (idx < 5 ? 2.2 : 0.9) * cfg.side;
      child.position.x =
        cfg.pos[0] + Math.sin(t * cfg.speed + idx * 1.1) * 0.55 + pointer.x * 0.3 + partAmount;
      child.position.y =
        cfg.pos[1] + Math.cos(t * 0.09 + idx) * 0.14 - scrollProgress * (idx < 5 ? 0.95 : 0.42);
    });
  });

  return (
    <group ref={groupRef}>
      {clouds.map((c, i) => (
        <mesh key={i} position={c.pos}>
          <planeGeometry args={[c.scale, c.scale * 0.58]} />
          <meshBasicMaterial map={textures[c.tex]} transparent opacity={c.opacity} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
}

function CameraRig({ scrollProgress }: SkySceneProps) {
  useFrame(({ camera, pointer }) => {
    const targetY = -scrollProgress * 1.55 + pointer.y * 0.2;
    const targetX = pointer.x * 0.28;
    camera.position.x += (targetX - camera.position.x) * 0.05;
    camera.position.y += (targetY - camera.position.y) * 0.05;
    camera.position.z = 5 - scrollProgress * 1.05;
    camera.lookAt(0, targetY * 0.48, -4);
  });
  return null;
}

class CanvasErrorBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { err: boolean }> {
  state = { err: false };
  static getDerivedStateFromError() {
    return { err: true };
  }
  render() {
    return this.state.err ? this.props.fallback : this.props.children;
  }
}

function FallbackStarfield() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {Array.from({ length: 42 }).map((_, i) => (
        <span
          key={i}
          className="absolute rounded-full bg-[#fff7e4] animate-pulse"
          style={{
            width: i % 5 === 0 ? 3 : 2,
            height: i % 5 === 0 ? 3 : 2,
            top: `${(i * 19) % 78}%`,
            left: `${(i * 37) % 100}%`,
            opacity: 0.35 + (i % 6) * 0.1,
            animationDelay: `${(i % 5) * 0.4}s`,
          }}
        />
      ))}
    </div>
  );
}

export function NightSky3D({ scrollProgress }: SkySceneProps) {
  const [webglReady, setWebglReady] = useState(true);

  return (
    <div className="absolute inset-0 pointer-events-none">
      <img
        src="./demo/sky.jpg"
        alt="Moonlit night sky"
        className="absolute inset-0 w-full h-full object-cover object-bottom opacity-82"
        style={{
          transform: `scale(${1 + scrollProgress * 0.1}) translateY(${-scrollProgress * 26}px)`,
        }}
      />

      {webglReady ? (
        <CanvasErrorBoundary fallback={<FallbackStarfield />}>
          <Canvas
            dpr={[1, 2]}
            camera={{ position: [0, 0, 5], fov: 55 }}
            gl={{ alpha: true, antialias: true }}
            onCreated={({ gl }) => {
              gl.domElement.addEventListener("webglcontextlost", (e) => {
                e.preventDefault();
                setWebglReady(false);
              });
            }}
            className="absolute inset-0"
          >
            <ambientLight intensity={0.8} />
            <RealStarfield scrollProgress={scrollProgress} />
            <VolumetricClouds scrollProgress={scrollProgress} />
            <CameraRig scrollProgress={scrollProgress} />
          </Canvas>
        </CanvasErrorBoundary>
      ) : (
        <FallbackStarfield />
      )}

      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(6,10,22,0.34) 0%, rgba(6,10,22,0.06) 42%, rgba(7,13,27,0.42) 76%, var(--bg-a) 100%)",
        }}
      />
    </div>
  );
}
