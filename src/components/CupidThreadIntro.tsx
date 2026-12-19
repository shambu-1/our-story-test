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

  // Smooth emergence timing
  const cupidIn = Math.max(0, Math.min(1, (progress - 0.12) / 0.28));
  const cupidOut = Math.max(0, Math.min(1, (progress - 0.84) / 0.16));
  const cloudPart = Math.max(0, Math.min(1, (progress - 0.08) / 0.42));
  const threadP = Math.max(0, Math.min(1, (progress - 0.34) / 0.56));

  useEffect(() => {
    if (!pathRef.current) return;
    const len = pathRef.current.getTotalLength();
    pathRef.current.style.strokeDasharray = `${len}`;
    pathRef.current.style.strokeDashoffset = `${len * (1 - threadP)}`;
  }, [threadP]);

  // Cupid vertical motion (rises up from behind foreground cloud bank)
  const cupidScale = 0.72 + cupidIn * 0.28;
  const cupidYOffset = 92 - cupidIn * 112;

  return (
    <section ref={sectionRef} className="relative h-[240vh] w-full">
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden flex flex-col items-center justify-center">
        <NightSky3D scrollProgress={progress} />

        {/* Opening Title */}
        <div
          className="relative z-10 text-center px-6 -mt-[18vh] pointer-events-none"
          style={{
            opacity: Math.max(0, 1 - progress * 2.3),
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

        {/* True-alpha transparent Cupid emerging from inside the cloud layers (no dark box!) */}
        <div
          className="absolute left-1/2 top-[27%] w-[min(70vw,288px)] aspect-[576/600] z-20 pointer-events-none"
          style={{
            opacity: cupidIn * (1 - cupidOut),
            transform: `translate(-50%, ${cupidYOffset}px) scale(${cupidScale})`,
            transformOrigin: "50% 98%",
            filter: "drop-shadow(0 0 22px rgba(255, 224, 186, 0.32))",
          }}
        >
          <img
            src="./demo/cupid.png"
            alt="Cupid with golden bow and crimson arrow"
            className="w-full h-full object-contain select-none"
            draggable={false}
          />
        </div>

        {/* Foreground parting clouds so Cupid visibly emerges OUT from between clouds */}
        <div
          className="cloud-veil cloud-veil-left z-[25]"
          style={{
            opacity: 0.72 * (1 - progress * 0.45),
            transform: `translateX(${-cloudPart * 44}%) translateY(${cloudPart * 28}px)`,
          }}
        />
        <div
          className="cloud-veil cloud-veil-right z-[25]"
          style={{
            opacity: 0.72 * (1 - progress * 0.45),
            transform: `translateX(${cloudPart * 44}%) translateY(${cloudPart * 28}px)`,
          }}
        />

        {/* Continuous crimson thread starting EXACTLY at Cupid's centered arrow tip down to bottom center */}
        <svg
          className="absolute top-[calc(27%+min(70vw,288px)*1.02)] bottom-0 left-1/2 -translate-x-1/2 w-[80px] z-[22] pointer-events-none overflow-visible"
          viewBox="0 0 80 400"
          preserveAspectRatio="none"
          style={{ opacity: Math.min(1, threadP * 3) }}
        >
          <path
            ref={pathRef}
            d="M40 0 C40 70, 18 140, 40 215 C62 290, 40 345, 40 400"
            stroke="#df394c"
            strokeWidth="2.8"
            fill="none"
            strokeLinecap="round"
            style={{ filter: "drop-shadow(0 0 9px rgba(223,57,76,0.88))" }}
          />
        </svg>

        {/* Scroll Prompt */}
        <div
          className="absolute bottom-8 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center gap-2 text-[9.5px] tracking-[0.24em] uppercase text-[#fff8ec]/82 pointer-events-none"
          style={{ opacity: Math.max(0, 1 - progress * 5) }}
        >
          <span>Scroll slowly</span>
          <span className="block w-px h-9 bg-gradient-to-b from-[#fff8ec]/90 to-transparent animate-pulse" />
        </div>
      </div>
    </section>
  );
}
