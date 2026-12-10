# Worldly 5.7.0 — Personalised daily learning workflow

## Daily word engine
- Expanded the built-in curated vocabulary from 27 to 77 entries across the existing category set.
- A persistent local learner profile ID and local calendar date seed each daily assignment.
- The assignment is stable during the day and refreshes at the local date boundary (the app checks the date every minute while open).
- Category, learning-purpose mappings and the learner's selected level influence word ranking.
- A dated assignment log helps avoid repeating recent words until the curated catalogue has been used, after which the catalogue can cycle.
- Home reel receives the daily goal's word set. Explore's Word of the Day and daily recommendations use the same personalised daily selection.

## Explore search
- Search covers the complete in-app vocabulary catalogue, including words currently assigned to Home and words outside the visible category list.
- Search from inside a category also searches the complete catalogue rather than hiding matches from other categories.
- The New words filter shows the current daily assignment when no search text is entered.

## Practice workflow
- Today's practice pool is the union of words actually viewed in the Home reel today and eight additional words assigned for practice.
- Meaning, Hindi, fill-in, matching and daily quizzes use this pool; answer choices also come from the same pool.
- Conversation practice generates short word missions from the current daily practice pool.
- Sentence Builder receives the current daily practice pool and changes its word arrangement with the daily learner/date seed.
- Word Mastery questions use the current daily practice pool; comparison pairs are deterministically selected and ordered by the daily learner/date seed.
- Pronunciation starts with a word from the current daily practice pool and includes Previous/Next navigation through the full daily pool.

## Local-profile and backend boundary
- The daily profile identifier is generated and stored in this browser's local storage. Different browser installations therefore receive different daily sequences.
- This release does **not** add user registration, login, server-side accounts, or cloud synchronisation. It cannot provide separate accounts on one device or sync the same account across devices.
- The 77-word catalogue is bundled with the app. Daily selection rotates and personalises those entries; it does not fetch an unlimited new word from a server each morning. A live account-specific catalogue requires a configured backend and a maintained content feed.

## Validation boundary
- Added unit tests for repeatable daily sets, profile-specific sets, date changes, preference weighting and immutable seeded shuffles.
- Source-level TS/TSX syntax checks and ZIP integrity are expected to be run before delivery.
- A dependency-backed build and interactive Android device test are only claimed if completed in the current environment.
