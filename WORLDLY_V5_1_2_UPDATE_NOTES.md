# Worldly V5.1.2 — Home, Speaking Practice and Daily Goal Refinement

## Changes

1. **Home word layout:** the complete word-content group (category/difficulty labels through Similar/Opposite) is lowered by approximately 18 px. The Save and Known action buttons are not repositioned or resized.
2. **Speaking Practice:** replaced the previous speaking-practice layout with a focused pronunciation workspace: word/category/difficulty, phonetic spelling, syllable guide, normal/slow playback, and a clear speak action. Browser capability and microphone-recognition footnotes have been removed from the screen. Browser permission or unsupported-recognition errors still surface when the user attempts recording.
3. **Daily goal accuracy:** the daily goal now counts words explicitly marked as known today or correctly recalled through practice. Merely displaying a word no longer advances the goal counter. Undoing a Known action on the same day also removes that day's learning-log entry.
4. **Daily goal completion:** after the remembered-word goal is met, reaching the final word in the Home reel opens a completion dialog. The dialog offers direct navigation to Explore and Practice.
5. **Refresh indicator:** the page refresh pill is positioned independently above page content with spacing reserved beneath it, preventing it from touching the first card.
6. **Loader:** removed the loader capsule, background and border. Only the three animated dots remain.

## Validation

- All TS/TSX files passed TypeScript transpilation syntax checks.
- CSS braces are balanced.
- Service-worker JavaScript passed `node --check`.
- ZIP integrity check passed.
- A full Vite production build and device/browser visual test were not run in this environment because project dependencies were not installed here. Run the app locally on the target phone to confirm browser-specific rendering and microphone support.

## Data behaviour

The app remains local-first. Daily remembered-word progress is derived from the existing local learning log, including Known actions and successful practice recall. No backend or cloud sync has been added.
