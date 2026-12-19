export type EntranceEffect = "unfurl" | "drift" | "focus";

export interface MemoryItem {
  id: number;
  image: string;
  thumb: string;
  chapter: string;
  date: string;
  caption: string;
  note: string;
  voiceUrl?: string;
  fx: EntranceEffect;
  tiltDeg: number;
  sky: {
    top: string;
    mid: string;
    bot: string;
    glow: string;
  };
}

export const STORY_CONFIG = {
  herName: "Parvathy",
  petName: "Paru",
  yourName: "Shambu",
  // Set to false to disable the pre-birthday countdown lock (or append ?preview to URL)
  enableCountdownLock: false,
  birthdayISO: "2026-12-29T00:00:00+05:30",
  togetherSinceISO: "2025-06-08",
  // Exact date/time/location used by astronomy-engine to compute the opening night sky
  meetingSky: {
    label: "Chengannur, Kerala · Dec 2024",
    coordsLabel: "9.317° N · 76.614° E",
    dateISO: "2024-12-29T21:00:00+05:30",
    latitude: 9.317,
    longitude: 76.614,
  },
  // Place your MP3 at public/music/song.mp3 and set to "/music/song.mp3"
  songUrl: "",
  letter: {
    dateLabel: "December 29, 2026",
    salutation: "My dearest Paru,",
    paragraphs: [
      "Happy birthday, my love. Before you read any further, know that I sat with this letter for a long time, trying to find words big enough for you.",
      "From the night sky where our story started to June 8, 2025—the day you became my wife—you have filled every ordinary day with warmth, laughter, and calm.",
      "Here is to every road still left to drive, every monsoon morning, and every quiet evening left to make beautiful together."
    ],
    signoff: "Forever yours, Shambu",
  },
};

// Public-repo safe demo memories using included generated film plates.
// When deploying privately with your real photos, replace these paths with /photos/1.jpg ... /photos/49.jpg
export const DEMO_MEMORIES: MemoryItem[] = [
  {
    id: 1,
    image: "./demo/demo1.jpg",
    thumb: "./demo/demo1.jpg",
    chapter: "Chapter I · The Beginning",
    date: "Dec 2024",
    caption: "Where everything slowed down",
    note: "We had no idea one quiet evening looking out over the hills was the start of my favourite life.",
    fx: "unfurl",
    tiltDeg: -1.8,
    sky: { top: "#0f172a", mid: "#272d46", bot: "#4b3938", glow: "rgba(255, 196, 148, 0.24)" },
  },
  {
    id: 2,
    image: "./demo/demo2.jpg",
    thumb: "./demo/demo2.jpg",
    chapter: "Chapter II · By The Sea",
    date: "Apr 2025",
    caption: "Salt air & your laugh",
    note: "Still my favourite moment in my head—barefoot by the waves while the sky turned rose-gold.",
    fx: "drift",
    tiltDeg: 2.0,
    sky: { top: "#1d1a2e", mid: "#4b3248", bot: "#8a5c63", glow: "rgba(255, 168, 178, 0.26)" },
  },
  {
    id: 3,
    image: "./demo/demo3.jpg",
    thumb: "./demo/demo3.jpg",
    chapter: "Chapter III · June 8, 2025",
    date: "Jun 2025",
    caption: "The day you became mine",
    note: "Jasmine, warm brass lamps, and the happiest smile I have ever seen—still love saying 'my wife'.",
    fx: "focus",
    tiltDeg: -1.4,
    sky: { top: "#1f1812", mid: "#3d2f1e", bot: "#694d2c", glow: "rgba(244, 204, 128, 0.28)" },
  },
  {
    id: 4,
    image: "./demo/demo1.jpg",
    thumb: "./demo/demo1.jpg",
    chapter: "Chapter IV · Misty Mornings",
    date: "Aug 2025",
    caption: "Nowhere else to be",
    note: "Every ordinary weekend feels like a holiday whenever you are my co-pilot.",
    fx: "unfurl",
    tiltDeg: 1.6,
    sky: { top: "#111f24", mid: "#1d383d", bot: "#36544e", glow: "rgba(130, 196, 172, 0.22)" },
  },
  {
    id: 5,
    image: "./demo/demo2.jpg",
    thumb: "./demo/demo2.jpg",
    chapter: "Chapter V · Drives & Rain",
    date: "Mar 2026",
    caption: "Windows down, sunset on",
    note: "Same playlists, better memories, and still laughing at the exact same jokes.",
    fx: "drift",
    tiltDeg: -2.0,
    sky: { top: "#24172b", mid: "#522b44", bot: "#945458", glow: "rgba(255, 145, 138, 0.25)" },
  },
  {
    id: 6,
    image: "./demo/demo3.jpg",
    thumb: "./demo/demo3.jpg",
    chapter: "Chapter VI · Right Now",
    date: "Nov 2026",
    caption: "Still my favourite view",
    note: "Two years in and I still catch myself smiling just looking across the room at you.",
    fx: "focus",
    tiltDeg: 1.2,
    sky: { top: "#1d0f1a", mid: "#3e1b2d", bot: "#160d18", glow: "rgba(235, 110, 140, 0.26)" },
  },
];
