# Worldly V5.6 — Final Release Candidate

## Included scope
- Core Home / Explore / Practice / Profile experience and existing onboarding, themes, local learning progress, saved/known words and collections.
- Smart revision, daily vocabulary test, mastery tracking, weak words, adaptive difficulty, daily recap, learning insights, word details, pronunciation, word of the day, scoped search, shareable word cards and offline app-shell/category caching.
- Real-life Conversation Mode.
- Sentence Builder.
- Word Comparison & Mastery Test.
- Personal Vocabulary Journal.

## Explicitly excluded
- Learning Calendar, per the agreed product scope.

## Final audit work
- Confirmed feature routes and Practice entry points are wired in `src/routes/index.tsx`.
- Confirmed settings/About version is `5.6.0`.
- Fixed Vocabulary Journal's initial local-storage read so it safely returns an empty list during server rendering, then reads persisted entries in the browser.
- Ran TypeScript/TSX syntax transpilation over 75 source files: zero syntax diagnostics.
- Verified source archive integrity after packaging.

## Verification limits
- A dependency install was attempted but timed out in this environment. Therefore a dependency-backed Vite production build, ESLint run, Vitest run, and real browser/mobile interaction test were not completed here.
- Manual device checks are still required for onboarding, Home reel actions, Explore search, Practice feature navigation, daily goal/revision, Conversation Mode, Sentence Builder, Word Mastery Studio, Journal CRUD/search/persistence, Profile, theme switching and offline behavior.

## Data and compatibility notes
- This release is local-first. It does not include account login, cloud sync, or automatic cross-device migration.
- Clearing browser/site data can remove locally stored learning progress and journal entries.
- Speech recognition and speech synthesis depend on browser/device support and permissions.
- Offline caching requires an initial online load and a browser that supports service workers; secure-context requirements apply outside localhost.
- Conversation reply evaluation and mastery questions are deterministic/local logic, not an AI tutor or AI grammar evaluator.
