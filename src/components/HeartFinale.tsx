import { useRef, useState } from "react";
import type { MemoryItem } from "../data/story";

const HEART_COORDS: [number, number][] = [
  [50, 26], [38, 16], [25, 16], [15, 26], [13, 38], [17, 50], [25, 62], [35, 72],
  [44, 81], [50, 87], [62, 16], [75, 16], [85, 26], [87, 38], [83, 50], [75, 62],
  [65, 72], [56, 81], [36, 34], [50, 42], [64, 34], [42, 56], [58, 56], [50, 69],
];

interface Props {
  memories: MemoryItem[];
  burstDone: boolean;
  onBurst: (cx: number, cy: number) => void;
}

export function HeartFinale({ memories, burstDone, onBurst }: Props) {
  const hitRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const [holdP, setHoldP] = useState(0);
  const [holding, setHolding] = useState(false);

  const startHold = () => {
    if (burstDone) return;
    setHolding(true);
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / 1050);
      setHoldP(p);
      if (p >= 1) {
        setHolding(false);
        const r = hitRef.current?.getBoundingClientRect();
        onBurst(r ? r.left + r.width / 2 : window.innerWidth / 2, r ? r.top + r.height / 2 : window.innerHeight / 2);
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  const cancelHold = () => {
    if (burstDone) return;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    setHolding(false);
    setHoldP(0);
  };

  return (
    <section className="relative z-10 min-h-[92vh] flex flex-col items-center justify-center px-5 py-20 text-center">
      <h2 className="font-serif-editorial text-[clamp(2.2rem,8.5vw,3rem)] font-normal text-[#fff8ef] mb-2">
        Every moment led here.
      </h2>
      <p className="text-[10.5px] tracking-[0.22em] uppercase text-[#e6c68f]/85 mb-9">
        Press &amp; hold the heart to unlock your letter
      </p>

      <div
        ref={hitRef}
        role="button"
        tabIndex={0}
        onPointerDown={startHold}
        onPointerUp={cancelHold}
        onPointerLeave={cancelHold}
        onPointerCancel={cancelHold}
        className="relative w-[min(86vw,336px)] h-[min(80vw,314px)] cursor-pointer touch-none"
      >
        <svg className="absolute -inset-4 w-[calc(100%+32px)] h-[calc(100%+32px)] pointer-events-none" viewBox="0 0 120 120">
          <circle cx="60" cy="60" r="56" stroke="rgba(255,220,225,0.18)" strokeWidth="1.2" fill="none" />
          <circle
            cx="60"
            cy="60"
            r="56"
            stroke="#ff6176"
            strokeWidth="2.4"
            fill="none"
            strokeLinecap="round"
            strokeDasharray="352"
            strokeDashoffset={352 * (1 - holdP)}
            transform="rotate(-90 60 60)"
          />
        </svg>

        <div
          className="relative w-full h-full transition-all duration-700"
          style={{
            transform: burstDone ? "scale(1.24)" : `scale(${1 + holdP * 0.08})`,
            opacity: burstDone ? 0 : 1,
          }}
        >
          {HEART_COORDS.map(([x, y], i) => {
            const m = memories[i % memories.length];
            const rot = ((i * 23) % 14) - 7;
            return (
              <div
                key={i}
                className="absolute w-[46px] h-[46px] -ml-[23px] -mt-[23px] p-[2.5px] rounded-[3px] bg-[#faf4ea] shadow-[0_10px_26px_rgba(0,0,0,0.48)]"
                style={{ left: `${x}%`, top: `${y}%`, transform: `rotate(${rot}deg)` }}
              >
                <img src={m.thumb} alt="" className="w-full h-full object-cover rounded-[1px]" />
              </div>
            );
          })}
        </div>
      </div>

      <span className="mt-7 px-5 py-2.5 rounded-full bg-[#d9384a]/22 border border-[#ff96a5]/45 text-[10.5px] tracking-[0.2em] uppercase text-[#ffecef]">
        {burstDone ? "♡ Opening your letter…" : holding ? "Keep holding…" : "♡ Hold to burst open"}
      </span>
    </section>
  );
}
