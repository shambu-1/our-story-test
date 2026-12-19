import { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { MemoryItem } from "../data/story";
import { STORY_CONFIG } from "../data/story";

interface Props {
  memory: MemoryItem | null;
  onClose: () => void;
}

export function PolaroidInspectModal({ memory, onClose }: Props) {
  const [flipped, setFlipped] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, sx: 40, sy: 25 });
  const dragStart = useRef<{ x: number; y: number } | null>(null);

  const handleClose = () => {
    setFlipped(false);
    setTilt({ rx: 0, ry: 0, sx: 40, sy: 25 });
    onClose();
  };

  return (
    <AnimatePresence>
      {memory && (
        <motion.div
          className="fixed inset-0 z-[90] flex flex-col items-center justify-center p-6 bg-[#050812]/80 backdrop-blur-xl"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleClose}
        >
          <motion.div
            layoutId={`polaroid-${memory.id}`}
            className="w-[min(86vw,344px)] touch-none"
            style={{ perspective: 1300 }}
            onClick={(e) => e.stopPropagation()}
            onPointerDown={(e) => {
              dragStart.current = { x: e.clientX, y: e.clientY };
            }}
            onPointerMove={(e) => {
              if (!dragStart.current) return;
              const ry = Math.max(-18, Math.min(18, (e.clientX - dragStart.current.x) * 0.14));
              const rx = Math.max(-18, Math.min(18, (dragStart.current.y - e.clientY) * 0.14));
              setTilt({ rx, ry, sx: 50 + ry * 2, sy: 50 - rx * 2 });
            }}
            onPointerUp={() => {
              dragStart.current = null;
              setTilt({ rx: 0, ry: 0, sx: 40, sy: 25 });
            }}
            onPointerCancel={() => {
              dragStart.current = null;
              setTilt({ rx: 0, ry: 0, sx: 40, sy: 25 });
            }}
          >
            <div
              className="transition-transform duration-150 ease-out"
              style={{
                transformStyle: "preserve-3d",
                transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
              }}
            >
              <motion.div
                className="relative"
                animate={{ rotateY: flipped ? 180 : 0 }}
                transition={{ duration: 0.72, ease: [0.22, 0.9, 0.28, 1] }}
                style={{ transformStyle: "preserve-3d" }}
              >
                {/* FRONT */}
                <div
                  className="bg-[#faf4ea] p-3.5 pb-7 rounded shadow-[0_38px_95px_rgba(0,0,0,0.65)] text-[#221916] relative"
                  style={{ backfaceVisibility: "hidden" }}
                >
                  <div
                    className="absolute inset-0 rounded pointer-events-none mix-blend-soft-light"
                    style={{
                      background: `radial-gradient(circle at ${tilt.sx}% ${tilt.sy}%, rgba(255,255,255,0.38), transparent 55%)`,
                    }}
                  />
                  <div className="w-full aspect-[3/3.7] overflow-hidden rounded-[2px] bg-[#1a1820]">
                    <img src={memory.image} alt={memory.caption} className="w-full h-full object-cover" />
                  </div>
                  <div className="mt-3.5 flex justify-between items-baseline gap-2 px-1">
                    <span className="font-hand text-2xl font-semibold text-[#281d19] leading-none">
                      {memory.caption}
                    </span>
                    <span className="font-serif-editorial text-xs uppercase tracking-[0.14em] text-[#7c665b] whitespace-nowrap">
                      {memory.date}
                    </span>
                  </div>
                </div>

                {/* BACK (SECRET NOTE) */}
                <div
                  className="paper-lined absolute inset-0 rounded p-8 flex flex-col items-center justify-center text-center shadow-[0_38px_95px_rgba(0,0,0,0.65)] text-[#2b1d19]"
                  style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
                >
                  <p className="text-[10px] tracking-[0.24em] uppercase text-[#9e3f4d] mb-4">
                    {memory.chapter} · {memory.date}
                  </p>
                  <p className="font-hand text-[1.7rem] leading-snug">{memory.note}</p>
                  <p className="mt-5 font-serif-editorial italic text-base text-[#7c564a]">
                    — Yours {STORY_CONFIG.yourName}
                  </p>
                </div>
              </motion.div>
            </div>
          </motion.div>

          <div className="mt-6 flex gap-2.5" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setFlipped((f) => !f)}
              className="px-5 py-2.5 rounded-full text-[11px] tracking-[0.14em] uppercase text-[#fffaf2] bg-gradient-to-br from-[#de4356] to-[#aa293e] cursor-pointer"
            >
              ↺ {flipped ? "Show Photo" : "Flip Photo"}
            </button>
            <button
              type="button"
              onClick={handleClose}
              className="px-5 py-2.5 rounded-full text-[11px] tracking-[0.14em] uppercase text-[#fffaf2] bg-white/10 border border-white/25 cursor-pointer"
            >
              Close
            </button>
          </div>
          <p className="mt-3 text-[10px] tracking-[0.12em] text-[#fff6e8]/55">
            Drag with your finger to tilt in 3D · Tap Flip to read the note behind
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
