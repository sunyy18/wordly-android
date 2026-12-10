# Worldly V5.2.4 — Explore Card and Practice Navigation Fix

## Explore category cards
- Replaced chapter card styling with full-width, single-column rows.
- Solid cool muted colour fills only; no gradients, decorative circles, borders, separators or shadows.
- Kept the category icon, category title, learning intention and chevron with a consistent mobile hierarchy.
- Added matching dark-mode solid fills.

## Practice root-cause hardening
- Browser SpeechRecognition.stop() could throw when called on an already-ended session. The exception occurred before tab state was changed, interrupting Practice navigation.
- Added safe cleanup that clears the stale ref and catches already-stopped session errors. Tab selection is committed before cleanup.
- Closed blocking sheets/dialogs on tab navigation.
- Speech recognition result/error/end callbacks now release the stored reference.
- Fixed quiz completion branch ordering so a completed quiz is rendered before an out-of-range question guard. Invalid/restored quiz state now shows a recoverable message instead of returning a blank screen.
- Added defensive handling for legacy learningStyle state.

Version: 5.2.4
