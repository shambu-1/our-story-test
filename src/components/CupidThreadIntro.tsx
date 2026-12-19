import { useEffect, useRef, useState } from "react";
import { NightSky3D } from "./NightSky3D";
import { STORY_CONFIG } from "../data/story";

const clamp = (v: number, min = 0, max = 1) => Math.max(min, Math.min(max, v));

// Playful cartoon overshoot easing ("pop up!" bounce)
function easeOutBack(x: number): number {
  const c1 = 1.75;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

export function CupidThreadIntro() {
  const sectionRef = useRef<HTMLElement>(null);
  const threadPathRef = useRef<SVGPathElement>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      if (!sectionRef.current) return;
      const rect = sectionRef.current.getBoundingClientRect();
      const maxScroll = Math.max(1, sectionRef.current.offsetHeight - window.innerHeight);
      setProgress(clamp(-rect.top / maxScroll));
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Choreography timeline across scroll progress [0..1]
  // 0.00 - 0.14 : Starry night sky + 3D clouds + title (Cupid hidden behind clouds)
  // 0.14 - 0.36 : Cupid pops UP from behind the clouds with cartoon bounce!
  // 0.36 - 0.48 : Cupid pulls back & aims downward toward the memories
  // 0.48 - 0.62 : Arrow shoots out of Cupid's hand down to midway
  // 0.62 - 0.90 : At midway, arrow bursts with sparkle & transforms into wavy Red Thread of Fate
  // 0.90 - 1.00 : Seamless handoff into the static red thread linking Photo #1 -> #2 -> #3...
  const popRaw = clamp((progress - 0.14) / 0.22);
  const popBounce = popRaw > 0 ? easeOutBack(popRaw) : 0;
  const cupidFadeOut = clamp((progress - 0.88) / 0.12);

  // Subtle cartoon pull-back anticipation & aim tilt downward before shooting
  const aimTilt = clamp((progress - 0.34) / 0.14); // 0 -> 1
  const drawPull = clamp((progress - 0.36) / 0.10) * (1 - clamp((progress - 0.46) / 0.05));

  // Flying arrow phase (shoots from Cupid's bow hand down to midway spark point)
  const arrowP = clamp((progress - 0.47) / 0.15);
  const arrowVisible = progress >= 0.46 && progress <= 0.66;
  const arrowFadeOut = clamp((progress - 0.60) / 0.06);

  // Spark burst right where arrow morphs into glowing red thread midway
  const burstP = clamp((progress - 0.59) / 0.14);

  // Wavy red thread phase (starts at midway burst point, travels to exact bottom center)
  const threadP = clamp((progress - 0.61) / 0.32);

  // Foreground cloud bank gently parts & sinks slightly as Cupid pops up
  const cloudPart = clamp((progress - 0.10) / 0.45);

  useEffect(() => {
    if (!threadPathRef.current) return;
    const len = threadPathRef.current.getTotalLength();
    threadPathRef.current.style.strokeDasharray = `${len}`;
    threadPathRef.current.style.strokeDashoffset = `${len * (1 - threadP)}`;
  }, [threadP]);

  // Cupid vertical rise from tucked behind clouds (translateY = +195px -> -10px with bounce!)
  const cupidY = 195 - popBounce * 205 - drawPull * 14;
  const cupidScaleX = 0.62 + popBounce * 0.38 - drawPull * 0.06;
  const cupidScaleY = 0.62 + popBounce * 0.38 + drawPull * 0.06;
  // Cartoon Cupid faces right originally -> rotate clockwise as he aims down toward Photo #1
  const cupidRotate = -8 + aimTilt * 68;

  // Arrow travels from bow hand area (top ~38%) straight down to midway burst point (top ~57%)
  const arrowTopPct = 39 + arrowP * 18;

  return (
    <section ref={sectionRef} className="relative h-[280vh] w-full">
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden flex flex-col items-center justify-center">
        {/* Layer 1: Starry night sky + Orion + 12 drifting 3D clouds */}
        <NightSky3D scrollProgress={progress} />

        {/* Layer 2: Opening Title */}
        <div
          className="relative z-10 text-center px-6 -mt-[20vh] pointer-events-none"
          style={{
            opacity: Math.max(0, 1 - progress * 3.1),
            transform: `translateY(${-progress * 95}px)`,
          }}
        >
          <p className="text-[10px] tracking-[0.28em] uppercase text-[#e6c68f]/92 mb-3 drop-shadow">
            {STORY_CONFIG.meetingSky.coordsLabel} · {STORY_CONFIG.meetingSky.label}
          </p>
          <h1 className="font-serif-editorial text-[clamp(3.6rem,15vw,6rem)] font-normal leading-[0.95] tracking-wide text-[#fffaf2] drop-shadow-[0_12px_36px_rgba(0,0,0,0.55)]">
            Our Story
          </h1>
          <p className="font-serif-editorial italic text-lg sm:text-xl text-[#f6eee0]/88 mt-3">
            Under the exact sky we met
          </p>
        </div>

        {/* Layer 3: Cartoon Cupid tucked BEHIND foreground clouds (z-20 < clouds z-28) */}
        <div
          className="absolute left-1/2 top-[22%] w-[min(62vw,248px)] aspect-[446/367] z-20 pointer-events-none"
          style={{
            opacity: popRaw > 0.02 ? Math.min(1, popRaw * 1.4) * (1 - cupidFadeOut) : 0,
            transform: `translate(-50%, ${cupidY}px) rotate(${cupidRotate}deg) scale(${cupidScaleX}, ${cupidScaleY})`,
            transformOrigin: "50% 55%",
            filter: "drop-shadow(0 12px 28px rgba(0,0,0,0.35)) drop-shadow(0 0 18px rgba(255,220,175,0.28))",
          }}
        >
          <img
            src="./demo/cupid.png"
            alt="Cartoon Cupid aiming bow and arrow"
            className="w-full h-full object-contain select-none"
            draggable={false}
          />
        </div>

        {/* Layer 4: Foreground billowing 3D-lit cloud banks IN FRONT of Cupid so he pops UP out of them */}
        <img
          src="./demo/cloud-front-a.png"
          alt=""
          aria-hidden="true"
          className="absolute left-[-14vw] top-[44%] w-[92vw] max-w-[540px] z-[28] pointer-events-none select-none"
          style={{
            opacity: 0.96 - progress * 0.25,
            transform: `translateX(${-cloudPart * 28}%) translateY(${cloudPart * 26}px)`,
          }}
        />
        <img
          src="./demo/cloud-front-b.png"
          alt=""
          aria-hidden="true"
          className="absolute right-[-14vw] top-[46%] w-[92vw] max-w-[540px] z-[28] pointer-events-none select-none"
          style={{
            opacity: 0.95 - progress * 0.25,
            transform: `translateX(${cloudPart * 28}%) translateY(${cloudPart * 22}px)`,
          }}
        />
        {/* Extra center-bottom puffy cloud hiding Cupid's lower half at scroll 0 */}
        <img
          src="./demo/cloud-front-a.png"
          alt=""
          aria-hidden="true"
          className="absolute left-1/2 top-[51%] w-[112vw] max-w-[640px] z-[29] pointer-events-none select-none"
          style={{
            opacity: Math.max(0, 0.92 - cloudPart * 0.55),
            transform: `translateX(-50%) translateY(${cloudPart * 46}px) scale(${1 + cloudPart * 0.14})`,
          }}
        />

        {/* Layer 5: Released Flying Arrow (shoots straight down from Cupid to midway burst point) */}
        {arrowVisible && (
          <div
            className="absolute left-1/2 z-[31] pointer-events-none"
            style={{
              top: `${arrowTopPct}%`,
              transform: `translate(-50%, -50%) scale(${1 + arrowP * 0.08})`,
              opacity: 1 - arrowFadeOut,
              filter: "drop-shadow(0 0 14px rgba(239,66,86,0.9))",
            }}
          >
            <svg width="28" height="96" viewBox="0 0 28 96" fill="none">
              {/* Crimson feather fletching */}
              <path d="M14 4 L5 18 L14 14 L23 18 Z" fill="#ef4256" />
              <path d="M14 14 L7 25 L14 21 L21 25 Z" fill="#f7b267" />
              {/* Wooden arrow shaft */}
              <line x1="14" y1="10" x2="14" y2="74" stroke="#f7e4cf" strokeWidth="3.2" strokeLinecap="round" />
              {/* Glowing crimson heart-shaped arrowhead */}
              <path
                d="M14 94 C14 94 4 79 4 72 C4 67.5 7.5 64 11.5 64 C13.2 64 14 66 14 66 C14 66 14.8 64 16.5 64 C20.5 64 24 67.5 24 72 C24 79 14 94 14 94 Z"
                fill="#ef4256"
                stroke="#fff4f4"
                strokeWidth="1.2"
              />
            </svg>
          </div>
        )}

        {/* Layer 6: Sparkle transformation ring right where arrow becomes the Red Thread of Fate */}
        {burstP > 0 && burstP < 1 && (
          <div
            className="absolute left-1/2 top-[57%] -translate-x-1/2 -translate-y-1/2 z-[32] pointer-events-none"
            style={{
              width: 24 + burstP * 92,
              height: 24 + burstP * 92,
              borderRadius: "50%",
              border: "2px solid rgba(255, 224, 180, 0.95)",
              boxShadow: "0 0 26px rgba(239, 66, 86, 0.95), inset 0 0 18px rgba(255, 210, 140, 0.8)",
              opacity: (1 - burstP) * 0.95,
            }}
          />
        )}

        {/* Layer 7: Glowing wavy Red Thread of Fate emerging from midway burst point to bottom center */}
        <svg
          className="absolute top-[57%] bottom-0 left-1/2 -translate-x-1/2 w-[72px] z-[30] pointer-events-none overflow-visible"
          viewBox="0 0 72 300"
          preserveAspectRatio="none"
          style={{ opacity: threadP > 0.01 ? 1 : 0 }}
        >
          <path
            ref={threadPathRef}
            d="M36 0 C36 52, 16 112, 36 168 C56 224, 36 266, 36 300"
            stroke="#df394c"
            strokeWidth="2.8"
            fill="none"
            strokeLinecap="round"
            style={{ filter: "drop-shadow(0 0 10px rgba(223,57,76,0.92))" }}
          />
        </svg>

        {/* Scroll Prompt */}
        <div
          className="absolute bottom-8 left-1/2 -translate-x-1/2 z-[35] flex flex-col items-center gap-2 text-[9.5px] tracking-[0.24em] uppercase text-[#fff8ec]/86 pointer-events-none"
          style={{ opacity: Math.max(0, 1 - progress * 5.2) }}
        >
          <span>Scroll slowly</span>
          <span className="block w-px h-9 bg-gradient-to-b from-[#fff8ec]/90 to-transparent animate-pulse" />
        </div>
      </div>
    </section>
  );
}
