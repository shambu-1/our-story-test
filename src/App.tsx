import { useCallback, useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import { MotionConfig } from "motion/react";
import { DEMO_MEMORIES, type MemoryItem } from "./data/story";
import { CupidThreadIntro } from "./components/CupidThreadIntro";
import { StoryTimeline } from "./components/StoryTimeline";
import { PolaroidInspectModal } from "./components/PolaroidInspectModal";
import { HeartFinale } from "./components/HeartFinale";
import { LetterView } from "./components/LetterView";
import { PetalOverlay, type PetalHandle } from "./components/PetalOverlay";
import { MusicController } from "./components/MusicController";

export default function App() {
  const [selected, setSelected] = useState<MemoryItem | null>(null);
  const [activeDate, setActiveDate] = useState("Dec 2024");
  const [burstDone, setBurstDone] = useState(false);
  const petalsRef = useRef<PetalHandle>(null);

  // Smooth scrolling via Lenis
  useEffect(() => {
    const lenis = new Lenis({ lerp: 0.08, smoothWheel: true });
    let raf = 0;
    const loop = (t: number) => {
      lenis.raf(t);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
    };
  }, []);

  const handleChapterChange = useCallback((m: MemoryItem) => {
    const r = document.documentElement;
    r.style.setProperty("--bg-a", m.sky.top);
    r.style.setProperty("--bg-b", m.sky.mid);
    r.style.setProperty("--bg-c", m.sky.bot);
    r.style.setProperty("--glow", m.sky.glow);
    setActiveDate(m.date);
  }, []);

  const handleBurst = useCallback((cx: number, cy: number) => {
    setBurstDone(true);
    petalsRef.current?.burst(cx, cy, 120);
    setTimeout(() => {
      document.getElementById("letter-section")?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 520);
  }, []);

  const handleReplay = useCallback(() => {
    setBurstDone(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="ambient-bg" />
      <div className="ambient-glow" />
      <div className="film-grain" />
      <PetalOverlay ref={petalsRef} />

      <header className="fixed top-0 inset-x-0 z-50 px-4 pt-[max(14px,env(safe-area-inset-top))] pb-4 flex justify-between items-center pointer-events-none bg-gradient-to-b from-[#070d1b]/55 via-[#070d1b]/20 to-transparent">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#080c18]/55 border border-[#fff4e0]/22 backdrop-blur-md text-[10.5px] tracking-[0.16em] uppercase text-[#fff8ee]/92">
          <span className="w-1.5 h-1.5 rounded-full bg-[#e6c68f] shadow-[0_0_8px_#e6c68f]" />
          <span>{activeDate}</span>
        </div>
        <MusicController />
      </header>

      <main className="relative z-[5]">
        <CupidThreadIntro />
        <StoryTimeline
          memories={DEMO_MEMORIES}
          onSelect={setSelected}
          onChapterChange={handleChapterChange}
        />
        <HeartFinale
          memories={DEMO_MEMORIES}
          burstDone={burstDone}
          onBurst={handleBurst}
        />
        <LetterView revealed={burstDone} onReplay={handleReplay} />
      </main>

      <PolaroidInspectModal memory={selected} onClose={() => setSelected(null)} />
    </MotionConfig>
  );
}
