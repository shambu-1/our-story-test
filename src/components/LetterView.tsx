import { motion } from "motion/react";
import { STORY_CONFIG } from "../data/story";

interface Props {
  revealed: boolean;
  onReplay: () => void;
}

export function LetterView({ revealed, onReplay }: Props) {
  return (
    <section id="letter-section" className="relative z-10 min-h-[92vh] flex items-center justify-center px-5 pt-10 pb-28">
      <motion.article
        initial={{ opacity: 0, y: 36 }}
        animate={revealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 36 }}
        transition={{ duration: 0.95, ease: [0.22, 0.61, 0.36, 1] }}
        className="paper-lined relative w-[min(92vw,440px)] px-8 pt-12 pb-10 rounded shadow-[0_36px_90px_rgba(0,0,0,0.52)] text-[#291d19]"
      >
        <div className="absolute inset-2.5 border border-[#aa8660]/30 pointer-events-none" />
        <p className="text-center text-[9.5px] tracking-[0.26em] uppercase text-[#9e3f4d] mb-5">
          {STORY_CONFIG.letter.dateLabel}
        </p>
        <h3 className="font-hand text-[2.15rem] font-bold text-[#261a16] mb-3.5">
          {STORY_CONFIG.letter.salutation}
        </h3>
        <div className="space-y-3.5 font-serif-editorial text-[1.18rem] leading-[1.7] text-[#362721]">
          {STORY_CONFIG.letter.paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
        <p className="mt-6 text-right font-hand text-[1.8rem] text-[#943442]">
          {STORY_CONFIG.letter.signoff}
        </p>
        <button
          type="button"
          onClick={onReplay}
          className="block mx-auto mt-7 px-5 py-2 rounded-full border border-[#943442]/35 text-[10px] tracking-[0.18em] uppercase text-[#943442] cursor-pointer hover:bg-[#943442]/5"
        >
          ↺ Replay from the sky
        </button>
      </motion.article>
    </section>
  );
}
