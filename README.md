# Our Story — React + Three.js + GSAP + Motion

Hybrid birthday scrollytelling prototype built for a **single NFC sticker** opening straight into the full experience. Safe to push to a public GitHub repo (uses included demo assets in `public/demo/`—none of your personal photos are bundled).

## Stack
- **Vite + React 19 + TypeScript + Tailwind CSS v4**
- **Three.js + React Three Fiber + `astronomy-engine`** — real 3D night sky starfield anchored to your meeting date & coordinates, drifting volumetric cloud layers, scroll/pointer camera tilt
- **GSAP (`ScrollTrigger`)** — chapter sky mood crossfades
- **Motion (Framer Motion)** — Kenta Toshikura-style smooth `layoutId` Polaroid zoom-in, 3D hand-tilt & `180°` card flip
- **Lenis** — smooth mobile scrolling
- **Howler** — background song controller (drop your MP3 in `public/music/song.mp3`)

## Run locally
```bash
npm install
npm run dev
```

## Deploy to Cloudflare Pages
- Build command: `npm run build`
- Build output directory: `dist`

## Swap in your real 49 photos later
1. Copy `photos/1.jpg`–`49.jpg` and `photos/thumbs/` into `public/photos/`.
2. Update `DEMO_MEMORIES` and `STORY_CONFIG` inside `src/data/story.ts` (including your exact meeting `dateISO`, `latitude`, and `longitude`).
3. Put your song at `public/music/song.mp3` and set `songUrl: "./music/song.mp3"`.
