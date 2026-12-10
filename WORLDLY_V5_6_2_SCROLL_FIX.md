# Worldly V5.6.2 — Scroll and Explore Typography Fix

## Fixes
- Restores native vertical touch scrolling in onboarding, Home reel, and all non-Home pages. Earlier `touch-action: none` declarations blocked Android touch scrolling despite `overflow-y: auto`.
- Keeps Home as a vertically snapping word feed while allowing touch gestures to move between words.
- Gives onboarding content a bounded, independently scrollable region above its footer, including the diagnostic step with multiple questions.
- Keeps non-Home content inside a viewport-height scroll container so long pages remain reachable above the floating navigation.
- Reworks Explore category word entries into clean editorial rows with left-aligned word title, meaning and metadata rather than tall, awkwardly centered boxes.
- Updates the displayed app version to 5.6.2.

## Android verification checklist
1. On onboarding step 3, scroll down to the second diagnostic question and back up; footer controls remain accessible.
2. On Home, swipe up/down to move between word slides; the feed snaps one word at a time.
3. Open Explore > a category; scroll the word list and check word title, meaning and metadata alignment.
4. Scroll long Practice and Profile pages to their bottom content.
5. Open a nested screen from a scrolled parent and go Back; the parent should retain its prior scroll position.

## Test status
CSS parser check and ZIP integrity check are run for this package. Physical Android touch testing and a dependency-backed production build still need confirmation on-device.
