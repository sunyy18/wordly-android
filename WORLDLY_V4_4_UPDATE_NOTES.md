# Worldly V4.4 — Reel Goal & Explore Update

Built from the supplied Worldly V4.3 source archive.

## Changes
- Word-detail actions use circular icon-only controls; the Save word label is removed.
- Removed the Word details CTA and back-to-top control from the Home reel.
- Added compact difficulty and category chips to Home reel words.
- Daily word goal is the Home reel's daily unique-word viewing limit (1–30 words).
- A word is counted once per local day when it becomes the active displayed word; revisiting it does not increase the counter.
- The daily reel selection rotates by date. Explore remains unlimited and uses the full vocabulary.
- Removed weekly word-goal selection.
- Explore uses rounded, softly coloured category tiles and relevance-sorted vocabulary search.
- Settings search also returns matching vocabulary entries.
- Removed introductory hero copy from Explore, Practice, Profile, and Settings.
- Normalized repeated spacing and slightly increased splash wordmark letter spacing without changing its animation.

## Run in Termux (Android)
Do not install dependencies inside shared storage such as `/storage/emulated/0/`. Extract and run inside Termux's private home directory.

```bash
cd ~
mkdir -p projects
cp ~/storage/downloads/wordly_v4_4_daily_goal_explore_update.zip ~/projects/
cd ~/projects
unzip -o wordly_v4_4_daily_goal_explore_update.zip
cd wordly-source
npm install
npm run dev -- --host 0.0.0.0
```

Open `http://localhost:5173` in Chrome.

## Verification
TSX/TypeScript syntax checks and CSS brace-balance checks passed. A full Vite production build was not run in the packaging environment because dependency installation timed out; run `npm install` and `npm run build` in Termux to verify the complete dependency-backed build.
