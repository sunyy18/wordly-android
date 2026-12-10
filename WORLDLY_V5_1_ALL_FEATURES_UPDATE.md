# Worldly V5.1 — All learning recommendations in one release

This release is based on the V5.0 editorial Home redesign. It keeps the four-tab structure and excludes Learning Calendar as requested.

## Implemented

### Learning intelligence
- **Smart Revision:** A local spaced-review scheduler uses Again / Hard / Good / Easy ratings to set the next review date.
- **Word Mastery:** New → Learning → Familiar → Mastered is calculated from recall attempts, accuracy and recent successful streaks. Tapping Known alone does not mark a word Mastered.
- **Weak Words:** Incorrect quiz answers and low recall accuracy place words in a focused revision pool.
- **Adaptive Difficulty:** A suggested challenge level is calculated from recall accuracy and feeds into word recommendations. The user's chosen learning level is not silently changed.
- **Smart Recommendations:** Home feed ranking and Explore suggestions consider learning interests, learning purpose, prior discovery, mastery, weak-word status and due reviews.
- **Personal Learning Path:** The learner's chosen interest/focus categories are used to recommend a path and show category mastery progress.
- **Learning Insights:** Profile shows recall accuracy, mastery breakdown, strongest category and category needing more practice.

### Practice and vocabulary knowledge
- **Daily Vocabulary Test:** Tests only the distinct words seen in the Home reel on the current local date. Results are saved in local learning history.
- **Daily Recap:** Practice shows words seen today, words marked known and the daily test result.
- **Real-life Usage:** All 27 current vocabulary entries include curated collocations, word forms, register/context and a common-mistake note.
- **Pronunciation Practice:** Text-to-speech plus browser microphone speech recognition where supported. Recognition checks whether the target word was heard; it does not grade accent or phoneme quality.
- **Word of the Day:** A deterministic daily featured word appears in Explore and Practice.
- **Search Suggestions:** Explore returns ranked vocabulary suggestions. Settings search remains restricted to Settings options, not vocabulary.

### Sharing and offline
- **Shareable Word Cards:** Create a downloadable PNG card, with native file sharing where the browser/device supports it.
- **Offline Learning:** Service worker caches the app shell and same-origin assets; selected category packs are saved in Cache Storage. Offline installation requires the app to be opened online once in a secure context (localhost or HTTPS).

## Preserved foundations
- Home / Explore / Practice / Profile four-tab navigation.
- Existing Home daily word goal and reel limit.
- Existing saved and known words, collections, onboarding, themes, preferences, streaks, quizzes and page-specific search.
- Local-first persistence in the browser.

## Explicitly excluded
- **Learning Calendar** is not included.

## Compatibility and verification notes
- Microphone speech recognition depends on browser Web Speech API support and user permission. Text-to-speech is separate and may be available when microphone recognition is not.
- Offline caching depends on browser Cache Storage / service-worker support and available device storage. Clearing browser site data can remove cached packs and local progress.
- The full npm dependency installation did not complete in the build environment. TypeScript/JSX transpile checks, the standalone learning-engine compile and its runtime assertions, CSS brace checks and service-worker syntax checks were completed; a full Vite production build still needs to be run in Termux after `npm install`.


## V5.1.1 hotfix

Fixed a React Invalid Hook Call that prevented the app from loading. A duplicate service-worker registration `useEffect` had accidentally been placed at module scope; it has been removed. The valid registration effect remains inside the `Index` component. No learning data or feature behavior was changed.
