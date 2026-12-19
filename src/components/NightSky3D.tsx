import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import * as Astronomy from "astronomy-engine";
import { STORY_CONFIG } from "../data/story";

interface SkySceneProps {
  scrollProgress: number;
}

function RealStarfield({ scrollProgress }: SkySceneProps) {
  const pointsRef = useRef<THREE.Points>(null);

  const { positions, colors } = useMemo(() => {
    const count = 900;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);

    // Anchor starfield rotation to the real sidereal time of the meeting date & longitude
    const date = new Date(STORY_CONFIG.meetingSky.dateISO);
    const observer = new Astronomy.Observer(
      STORY_CONFIG.meetingSky.latitude,
      STORY_CONFIG.meetingSky.longitude,
      0
    );
    const eq = Astronomy.Equator(Astronomy.Body.Moon, date, observer, true, true);
    const lstShift = (eq.ra / 24) * Math.PI * 2;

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
    return { positions: pos, colors: col };
  }, []);

  useFrame(({ clock }) => {
    if (!pointsRef.current) return;
    pointsRef.current.rotation.y = clock.getElapsedTime() * 0.012;
    pointsRef.current.rotation.x = scrollProgress * 0.28;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={positions.length / 3}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-color"
          count={colors.length / 3}
          array={colors}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.16}
        vertexColors
        transparent
        opacity={0.92}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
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
    grad.addColorStop(0, "rgba(220, 232, 255, 0.34)");
    grad.addColorStop(0.45, "rgba(150, 170, 215, 0.16)");
    grad.addColorStop(1, "rgba(20, 30, 58, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    const tex = new THREE.CanvasTexture(canvas);
    return tex;
  }, []);

  const clouds = useMemo(
    () => [
      { pos: [-2.8, -1.3, -4.5] as [number, number, number], scale: 5.5, drift: 0.07 },
      { pos: [2.6, -0.9, -5.2] as [number, number, number], scale: 6.2, drift: -0.05 },
      { pos: [0.2, -1.8, -3.2] as [number, number, number], scale: 5.0, drift: 0.04 },
      { pos: [-1.6, 1.4, -7.5] as [number, number, number], scale: 6.8, drift: 0.03 },
      { pos: [2.1, 1.2, -8.2] as [number, number, number], scale: 7.0, drift: -0.03 },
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
      // Part foreground clouds slightly left/right so Cupid rises through the middle
      if (idx === 0) child.position.x -= scrollProgress * 1.9;
      if (idx === 1) child.position.x += scrollProgress * 1.9;
    });
  });

  return (
    <group ref={groupRef}>
      {clouds.map((c, i) => (
        <mesh key={i} position={c.pos}>
          <planeGeometry args={[c.scale, c.scale * 0.62]} />
          <meshBasicMaterial
            map={cloudTexture}
            transparent
            opacity={i < 3 ? 0.8 : 0.42}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}

function CameraRig({ scrollProgress }: SkySceneProps) {
  useFrame(({ camera, pointer }) => {
    const targetY = -scrollProgress * 2.2 + pointer.y * 0.25;
    const targetX = pointer.x * 0.35;
    camera.position.x += (targetX - camera.position.x) * 0.05;
    camera.position.y += (targetY - camera.position.y) * 0.05;
    camera.position.z = 5 - scrollProgress * 1.4;
    camera.lookAt(0, targetY * 0.6, -4);
  });
  return null;
}

export function NightSky3D({ scrollProgress }: SkySceneProps) {
  return (
    <div className="absolute inset-0 pointer-events-none">
      {/* Photorealistic moonlit Kerala Milky Way backdrop */}
      <img
        src="./demo/sky.jpg"
        alt="Moonlit night sky"
        className="absolute inset-0 w-full h-full object-cover object-bottom opacity-80"
        style={{
          transform: `scale(${1 + scrollProgress * 0.12}) translateY(${-scrollProgress * 36}px)`,
        }}
      />
      {/* Live WebGL 3D stars + volumetric cloud drift + pointer/scroll camera */}
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 0, 5], fov: 55 }}
        gl={{ alpha: true, antialias: true }}
        className="absolute inset-0"
      >
        <ambientLight intensity={0.6} />
        <RealStarfield scrollProgress={scrollProgress} />
        <VolumetricClouds scrollProgress={scrollProgress} />
        <CameraRig scrollProgress={scrollProgress} />
      </Canvas>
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
