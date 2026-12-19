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

export function StoryTimeline({ memories, onSelect, onChapterChange }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const steps = gsap.utils.toArray<HTMLElement>(".memory-step");
      steps.forEach((step, idx) => {
        ScrollTrigger.create({
          trigger: step,
          start: "top 65%",
          end: "bottom 35%",
          onEnter: () => onChapterChange(memories[idx]),
          onEnterBack: () => onChapterChange(memories[idx]),
        });
      });
    }, containerRef);
    return () => ctx.revert();
  }, [memories, onChapterChange]);

  return (
    <section ref={containerRef} className="relative max-w-[500px] mx-auto -mt-6 px-5 pb-16">
      {/* Static wavy Red Thread of Fate connecting every Polaroid */}
      <svg
        className="absolute top-0 bottom-14 left-1/2 -translate-x-1/2 w-12 z-[2] pointer-events-none"
        viewBox="0 0 48 1000"
        preserveAspectRatio="none"
      >
        <path
          d="M24 0 C40 90, 8 190, 24 290 C40 390, 8 490, 24 590 C40 690, 8 790, 24 890 C36 945, 16 975, 24 1000"
          stroke="#df394c"
          strokeWidth="2.4"
          fill="none"
          strokeLinecap="round"
          style={{ filter: "drop-shadow(0 0 8px rgba(223,57,76,0.75))" }}
        />
      </svg>

      {memories.map((m, idx) => {
        const initial =
          m.fx === "unfurl"
            ? { opacity: 0, y: 36, scale: 0.94, rotate: -2 }
            : m.fx === "drift"
              ? { opacity: 0, y: 54, rotate: 2.6 }
              : { opacity: 0, y: 24, scale: 1.06, filter: "blur(6px)" };

        return (
          <article key={m.id} className="memory-step relative z-[5] py-12 flex flex-col items-center">
            <span className="mb-4 px-3.5 py-1.5 rounded-full bg-[#0a0c16]/40 border border-[#fff4e0]/20 backdrop-blur-md text-[9.5px] tracking-[0.24em] uppercase text-[#fff4e0]/90">
              {m.chapter}
            </span>

            <motion.div
              layoutId={`polaroid-${m.id}`}
              initial={initial}
              whileInView={{ opacity: 1, y: 0, scale: 1, rotate: m.tiltDeg, filter: "blur(0px)" }}
              viewport={{ once: true, amount: 0.35 }}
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

            <span className="mt-3 text-[9.5px] tracking-[0.18em] uppercase text-[#fff5e6]/55">
              Tap to inspect &amp; flip
            </span>
          </article>
        );
      })}
    </section>
  );
}
