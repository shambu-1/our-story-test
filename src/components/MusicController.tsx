import { useEffect, useRef, useState } from "react";
import { Howl } from "howler";
import { STORY_CONFIG } from "../data/story";

export function MusicController() {
  const [playing, setPlaying] = useState(false);
  const howlRef = useRef<Howl | null>(null);

  useEffect(() => {
    if (!STORY_CONFIG.songUrl) return;
    howlRef.current = new Howl({
      src: [STORY_CONFIG.songUrl],
      loop: true,
      volume: 0.65,
    });
    return () => {
      howlRef.current?.unload();
    };
  }, []);

  const toggle = () => {
    if (!howlRef.current) {
      setPlaying((p) => !p);
      return;
    }
    if (playing) {
      howlRef.current.pause();
      setPlaying(false);
    } else {
      howlRef.current.play();
      setPlaying(true);
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      className="pointer-events-auto inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#080c18]/45 border border-[#fff4e0]/20 backdrop-blur-md text-[10.5px] tracking-[0.16em] uppercase text-[#fff8ee]/90 cursor-pointer"
    >
      <span>♪</span>
      <span>{playing ? "Sound On" : "Sound Off"}</span>
    </button>
  );
}
