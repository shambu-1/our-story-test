import { Component, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import * as Astronomy from "astronomy-engine";
import { STORY_CONFIG } from "../data/story";

interface SkySceneProps {
  scrollProgress: number;
}

class CanvasErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function FallbackStarfield() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    let raf = 0;
    const stars = Array.from({ length: 140 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: Math.random() * 1.4 + 0.3,
      p: Math.random() * Math.PI * 2,
    }));
    const resize = () => {
      c.width = window.innerWidth * devicePixelRatio;
      c.height = window.innerHeight * devicePixelRatio;
      ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);
    const tick = (t: number) => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      for (const s of stars) {
        const a = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t * 0.0012 + s.p));
        ctx.globalAlpha = a;
        ctx.fillStyle = "#fff8eb";
        ctx.beginPath();
        ctx.arc(s.x * window.innerWidth, s.y * window.innerHeight, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);
  return <canvas ref={ref} className="absolute inset-0 w-full h-full pointer-events-none" />;
}

function RealStarfield({ scrollProgress }: SkySceneProps) {
  const groupRef = useRef<THREE.Group>(null);

  const { positions, colors, linePositions } = useMemo(() => {
    const count = 900;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);

    let lstShift = 0;
    try {
      const date = new Date(STORY_CONFIG.meetingSky.dateISO);
      const observer = new Astronomy.Observer(
        STORY_CONFIG.meetingSky.latitude,
        STORY_CONFIG.meetingSky.longitude,
        0
      );
      const eq = Astronomy.Equator(Astronomy.Body.Moon, date, observer, true, true);
      lstShift = (eq.ra / 24) * Math.PI * 2;
    } catch {
      lstShift = 0.8;
    }

    for (let i = 0; i < count; i++) {
      const r = 18 + Math.random() * 26;
      const theta = Math.random() * Math.PI * 2 + lstShift;
      const phi = Math.acos(2 * Math.random() - 1);
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = Math.abs(r * Math.cos(phi)) - 6;
      pos[i * 3 + 2] = -Math.abs(r * Math.sin(phi) * Math.sin(theta)) - 4;

      const warm = Math.random();
      const c = new THREE.Color().setHSL(
        warm > 0.72 ? 0.1 : 0.61,
        warm > 0.72 ? 0.65 : 0.45,
        0.78 + Math.random() * 0.22
      );
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }

    // Orion & Cassiopeia subtle constellation lines floating in upper sky
    const orion: [number, number, number][] = [
      [-1.5, 2.2, -10], [1.4, 2.0, -10],
      [1.4, 2.0, -10], [0.5, 0.7, -10],
      [0.5, 0.7, -10], [-0.4, 0.6, -10],
      [-0.4, 0.6, -10], [-1.5, 2.2, -10],
      [-0.4, 0.6, -10], [-1.3, -0.9, -10],
      [0.5, 0.7, -10], [1.3, -0.8, -10],
    ];
    const lp = new Float32Array(orion.length * 3);
    orion.forEach(([x, y, z], i) => {
      lp[i * 3] = x;
      lp[i * 3 + 1] = y + 1.2;
      lp[i * 3 + 2] = z;
    });

    return { positions: pos, colors: col, linePositions: lp };
  }, []);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y = Math.sin(clock.getElapsedTime() * 0.08) * 0.05;
    groupRef.current.rotation.x = scrollProgress * 0.24;
  });

  return (
    <group ref={groupRef}>
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
          <bufferAttribute attach="attributes-color" args={[colors, 3]} />
        </bufferGeometry>
        <pointsMaterial size={0.18} vertexColors transparent opacity={0.92} depthWrite={false} sizeAttenuation />
      </points>
      <lineSegments>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[linePositions, 3]} />
        </bufferGeometry>
        <lineBasicMaterial color="#e6d4a8" transparent opacity={0.28} />
      </lineSegments>
    </group>
  );
}

function VolumetricClouds({ scrollProgress }: SkySceneProps) {
  const groupRef = useRef<THREE.Group>(null);
  const cloudTexture = useMemo(() => {
    const size = 256;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d")!;
    const grad = ctx.createRadialGradient(size / 2, size / 2, size * 0.05, size / 2, size / 2, size * 0.48);
    grad.addColorStop(0, "rgba(225, 235, 255, 0.36)");
    grad.addColorStop(0.45, "rgba(145, 165, 215, 0.18)");
    grad.addColorStop(1, "rgba(20, 30, 58, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    return new THREE.CanvasTexture(canvas);
  }, []);

  const clouds = useMemo(
    () => [
      { pos: [-2.8, -1.3, -4.5] as [number, number, number], scale: 5.5 },
      { pos: [2.6, -0.9, -5.2] as [number, number, number], scale: 6.2 },
      { pos: [0.2, -1.8, -3.2] as [number, number, number], scale: 5.0 },
      { pos: [-1.6, 1.4, -7.5] as [number, number, number], scale: 6.8 },
      { pos: [2.1, 1.2, -8.2] as [number, number, number], scale: 7.0 },
    ],
    []
  );

  useFrame(({ clock, pointer }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();
    groupRef.current.children.forEach((child, idx) => {
      const cfg = clouds[idx];
      child.position.x = cfg.pos[0] + Math.sin(t * 0.12 + idx) * 0.45 + pointer.x * 0.35;
      child.position.y = cfg.pos[1] + scrollProgress * (idx < 3 ? -1.4 : -0.5);
      if (idx === 0) child.position.x -= scrollProgress * 2.1;
      if (idx === 1) child.position.x += scrollProgress * 2.1;
    });
  });

  return (
    <group ref={groupRef}>
      {clouds.map((c, i) => (
        <mesh key={i} position={c.pos}>
          <planeGeometry args={[c.scale, c.scale * 0.62]} />
          <meshBasicMaterial map={cloudTexture} transparent opacity={i < 3 ? 0.82 : 0.45} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
}

function CameraRig({ scrollProgress }: SkySceneProps) {
  useFrame(({ camera, pointer }) => {
    const targetY = -scrollProgress * 2.1 + pointer.y * 0.22;
    const targetX = pointer.x * 0.32;
    camera.position.x += (targetX - camera.position.x) * 0.05;
    camera.position.y += (targetY - camera.position.y) * 0.05;
    camera.position.z = 5 - scrollProgress * 1.4;
    camera.lookAt(0, targetY * 0.6, -4);
  });
  return null;
}

export function NightSky3D({ scrollProgress }: SkySceneProps) {
  const [webglOk, setWebglOk] = useState(true);

  useEffect(() => {
    try {
      const test = document.createElement("canvas");
      const gl = test.getContext("webgl2") || test.getContext("webgl");
      if (!gl) setWebglOk(false);
    } catch {
      setWebglOk(false);
    }
  }, []);

  return (
    <div className="absolute inset-0 pointer-events-none">
      <img
        src="./demo/sky.jpg"
        alt="Moonlit night sky"
        className="absolute inset-0 w-full h-full object-cover object-bottom opacity-85"
        style={{
          transform: `scale(${1 + scrollProgress * 0.12}) translateY(${-scrollProgress * 36}px)`,
        }}
      />
      {webglOk ? (
        <CanvasErrorBoundary fallback={<FallbackStarfield />}>
          <Canvas
            dpr={[1, 2]}
            camera={{ position: [0, 0, 5], fov: 55 }}
            gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
            onCreated={({ gl }) => {
              gl.domElement.addEventListener("webglcontextlost", (e) => {
                e.preventDefault();
                setWebglOk(false);
              });
            }}
            className="absolute inset-0"
          >
            <ambientLight intensity={0.6} />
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
            "linear-gradient(180deg, rgba(6,10,22,0.38) 0%, rgba(6,10,22,0.08) 45%, rgba(7,13,27,0.78) 100%)",
        }}
      />
    </div>
  );
}
