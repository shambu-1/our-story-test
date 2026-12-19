import { useEffect, useImperativeHandle, useRef, forwardRef } from "react";

export interface PetalHandle {
  burst: (x: number, y: number, count?: number) => void;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vr: number;
  life: number;
  color: string;
  isDot: boolean;
}

export const PetalOverlay = forwardRef<PetalHandle>((_, ref) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);

  useImperativeHandle(ref, () => ({
    burst(cx: number, cy: number, count = 110) {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 7 + 2;
        particlesRef.current.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 2.6,
          size: Math.random() * 8 + 3.5,
          rot: Math.random() * Math.PI,
          vr: (Math.random() - 0.5) * 0.16,
          life: 1,
          color: i % 3 === 0 ? "#f7d49a" : i % 2 === 0 ? "#ff92a4" : "#ffe8ec",
          isDot: i % 4 === 0,
        });
      }
    },
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    let raf = 0;

    const resize = () => {
      canvas.width = window.innerWidth * window.devicePixelRatio;
      canvas.height = window.innerHeight * window.devicePixelRatio;
      ctx.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const loop = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      if (Math.random() < 0.032 && particlesRef.current.length < 28) {
        particlesRef.current.push({
          x: Math.random() * window.innerWidth,
          y: -12,
          vx: (Math.random() - 0.5) * 0.6,
          vy: Math.random() * 0.8 + 0.4,
          size: Math.random() * 5 + 3,
          rot: Math.random() * Math.PI,
          vr: (Math.random() - 0.5) * 0.028,
          life: 1,
          color: "rgba(255,204,214,0.48)",
          isDot: false,
        });
      }

      particlesRef.current = particlesRef.current.filter((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.025;
        p.rot += p.vr;
        p.life -= p.isDot ? 0.012 : 0.0075;
        if (p.life <= 0 || p.y > window.innerHeight + 30) return false;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        if (p.isDot) ctx.arc(0, 0, p.size * 0.42, 0, Math.PI * 2);
        else ctx.ellipse(0, 0, p.size, p.size * 0.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        return true;
      });
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="fixed inset-0 w-full h-full z-30 pointer-events-none" />;
});
