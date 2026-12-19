import { useEffect, useRef, useState } from "react";
import { NightSky3D } from "./NightSky3D";
import { STORY_CONFIG } from "../data/story";

export function CupidThreadIntro() {
  const sectionRef = useRef<HTMLElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      if (!sectionRef.current) return;
      const rect = sectionRef.current.getBoundingClientRect();
      const maxScroll = Math.max(1, sectionRef.current.offsetHeight - window.innerHeight);
      const p = Math.max(0, Math.min(1, -rect.top / maxScroll));
      setProgress(p);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const cupidIn = Math.max(0, Math.min(1, (progress - 0.14) / 0.28));
  const cupidOut = Math.max(0, Math.min(1, (progress - 0.85) / 0.15));
  const threadP = Math.max(0, Math.min(1, (progress - 0.36) / 0.6));

  useEffect(() => {
    if (!pathRef.current) return;
    const len = pathRef.current.getTotalLength();
    pathRef.current.style.strokeDasharray = `${len}`;
    pathRef.current.style.strokeDashoffset = `${len * (1 - threadP)}`;
  }, [threadP]);

  return (
    <section ref={sectionRef} className="relative h-[250vh] w-full">
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden flex flex-col items-center justify-center">
        <NightSky3D scrollProgress={progress} />

        {/* Title */}
        <div
          className="relative z-10 text-center px-6 -mt-[16vh] pointer-events-none"
          style={{
            opacity: Math.max(0, 1 - progress * 2.1),
            transform: `translateY(${-progress * 90}px)`,
          }}
        >
          <p className="text-[10px] tracking-[0.28em] uppercase text-[#e6c68f]/90 mb-3 drop-shadow">
            {STORY_CONFIG.meetingSky.coordsLabel} · {STORY_CONFIG.meetingSky.label}
          </p>
          <h1 className="font-serif-editorial text-[clamp(3.6rem,15vw,6rem)] font-normal leading-[0.95] tracking-wide text-[#fffaf2] drop-shadow-[0_12px_36px_rgba(0,0,0,0.55)]">
            Our Story
          </h1>
          <p className="font-serif-editorial italic text-lg sm:text-xl text-[#f6eee0]/85 mt-3">
            Under the exact sky we met
          </p>
        </div>

        {/* Fine-Art Cupid rising between 3D cloud layers */}
        <div
          className="absolute left-1/2 top-[44%] w-[min(74vw,310px)] aspect-square z-20 pointer-events-none mix-blend-screen"
          style={{
            opacity: cupidIn * (1 - cupidOut),
            transform: `translate(-50%, ${75 - cupidIn * 145}px) scale(${0.78 + cupidIn * 0.28})`,
            filter: "drop-shadow(0 0 26px rgba(255, 222, 180, 0.35))",
          }}
        >
          <img src="./demo/cupid.png" alt="Cupid" className="w-full h-full object-contain" />
        </div>

        {/* Transforming arrow -> wavy Red Thread of Fate feeding into Photo #1 */}
        <svg
          className="absolute top-[63%] left-1/2 -translate-x-1/2 w-[120px] h-[44vh] z-20 pointer-events-none overflow-visible"
          viewBox="0 0 120 400"
          preserveAspectRatio="none"
        >
          <path
            ref={pathRef}
            d="M60 0 C60 80, 26 145, 60 220 C94 295, 34 345, 60 400"
            stroke="#df394c"
            strokeWidth="2.6"
            fill="none"
            strokeLinecap="round"
            style={{ filter: "drop-shadow(0 0 10px rgba(223,57,76,0.9))" }}
          />
        </svg>

        {/* Scroll Prompt */}
        <div
          className="absolute bottom-7 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-2 text-[9.5px] tracking-[0.24em] uppercase text-[#fff8ec]/80 pointer-events-none"
          style={{ opacity: Math.max(0, 1 - progress * 5) }}
        >
          <span>Scroll slowly</span>
          <span className="block w-px h-9 bg-gradient-to-b from-[#fff8ec]/90 to-transparent animate-pulse" />
        </div>
      </div>
    </section>
  );
}
