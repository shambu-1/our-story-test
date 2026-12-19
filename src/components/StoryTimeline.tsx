import { useEffect, useRef } from "react";
import { motion } from "motion/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { MemoryItem } from "../data/story";

gsap.registerPlugin(ScrollTrigger);

interface Props {
  memories: MemoryItem[];
  onSelect: (memory: MemoryItem) => void;
  onChapterChange: (memory: MemoryItem) => void;
}

function ThreadSegment({ heightClass = "h-24", curve = "right" }: { heightClass?: string; curve?: "right" | "left" }) {
  const d =
    curve === "right"
      ? "M24 0 C24 22, 40 36, 24 62 C12 82, 24 92, 24 100"
      : "M24 0 C24 22, 8 36, 24 62 C36 82, 24 92, 24 100";

  return (
    <div className={`relative w-12 ${heightClass} flex-shrink-0 pointer-events-none z-[3]`}>
      <svg
        className="w-full h-full overflow-visible"
        viewBox="0 0 48 100"
        preserveAspectRatio="none"
      >
        <path
          d={d}
          stroke="#df394c"
          strokeWidth="2.6"
          fill="none"
          strokeLinecap="round"
          style={{ filter: "drop-shadow(0 0 7px rgba(223,57,76,0.75))" }}
        />
      </svg>
    </div>
  );
}

export function StoryTimeline({ memories, onSelect, onChapterChange }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const steps = gsap.utils.toArray<HTMLElement>(".memory-step");
      steps.forEach((step, idx) => {
        ScrollTrigger.create({
          trigger: step,
          start: "top 45%",
          end: "bottom 55%",
          onEnter: () => onChapterChange(memories[idx]),
          onEnterBack: () => onChapterChange(memories[idx]),
        });
      });
    }, containerRef);
    return () => ctx.revert();
  }, [memories, onChapterChange]);

  return (
    <section ref={containerRef} className="relative max-w-[500px] mx-auto px-5 pb-16 flex flex-col items-center">
      {/* Seamless vertical lead-in thread connecting from bottom of NightSky3D directly to Photo #1 */}
      <div className="relative w-12 h-24 -mt-2 pointer-events-none z-[3]">
        <svg className="w-full h-full overflow-visible" viewBox="0 0 48 100" preserveAspectRatio="none">
          <path
            d="M24 0 L24 100"
            stroke="#df394c"
            strokeWidth="2.8"
            fill="none"
            strokeLinecap="round"
            style={{ filter: "drop-shadow(0 0 8px rgba(223,57,76,0.82))" }}
          />
        </svg>
      </div>

      {memories.map((m, idx) => {
        const initial =
          m.fx === "unfurl"
            ? { opacity: 0, y: 36, scale: 0.94, rotate: -2 }
            : m.fx === "drift"
              ? { opacity: 0, y: 54, rotate: 2.6 }
              : { opacity: 0, y: 24, scale: 1.06, filter: "blur(6px)" };

        return (
          <div key={m.id} className="w-full flex flex-col items-center">
            <article className="memory-step relative z-[5] w-full flex flex-col items-center">
              <span className="relative z-[6] mb-5 px-4 py-1.5 rounded-full bg-[#0a0c16]/55 border border-[#fff4e0]/22 backdrop-blur-md text-[9.5px] tracking-[0.24em] uppercase text-[#fff4e0]/92 shadow-[0_6px_18px_rgba(0,0,0,0.28)]">
                {m.chapter}
              </span>

              <motion.div
                layoutId={`polaroid-${m.id}`}
                initial={initial}
                whileInView={{ opacity: 1, y: 0, scale: 1, rotate: m.tiltDeg, filter: "blur(0px)" }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
                onClick={() => onSelect(m)}
                className="thread-knot relative w-[min(82vw,316px)] cursor-pointer active:scale-[0.98]"
              >
                <div className="bg-[#faf4ea] p-3 pb-6 rounded-[3px] shadow-[0_28px_65px_rgba(0,0,0,0.48),0_6px_16px_rgba(0,0,0,0.24)] text-[#221916]">
                  <div className="w-full aspect-[3/3.7] overflow-hidden rounded-[2px] bg-[#1a1820]">
                    <img
                      src={m.image}
                      alt={m.caption}
                      loading={idx < 3 ? "eager" : "lazy"}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="mt-3 flex justify-between items-baseline gap-2 px-0.5">
                    <span className="font-hand text-[1.52rem] font-semibold text-[#281d19] leading-none">
                      {m.caption}
                    </span>
                    <span className="font-serif-editorial text-xs uppercase tracking-[0.14em] text-[#7c665b] whitespace-nowrap">
                      {m.date}
                    </span>
                  </div>
                </div>
              </motion.div>

              <span className="mt-4 px-2 py-0.5 rounded-full bg-[#070d1b]/30 text-[9.5px] tracking-[0.18em] uppercase text-[#fff5e6]/65">
                Tap to inspect &amp; flip
              </span>
            </article>

            {/* Self-contained wavy red thread connector linking bottom knot of this photo to top knot of the next */}
            {idx < memories.length - 1 && (
              <ThreadSegment heightClass="h-24" curve={idx % 2 === 0 ? "right" : "left"} />
            )}
          </div>
        );
      })}
    </section>
  );
}
