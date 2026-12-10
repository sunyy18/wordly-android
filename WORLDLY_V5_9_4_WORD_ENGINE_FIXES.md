# Wordly V5.9.4 — Daily goal, account deletion and vocabulary source

## Daily goal
- The Home daily goal now counts distinct words that become the active, visible word in the Home feed.
- Swiping to a new word advances the counter as the slide becomes visibly active; returning to a word already viewed today does not add another point.
- The daily word assignment is pinned after it is first created, so online words arriving later cannot reshuffle the current Home reel and invalidate scroll progress. They are available to the next daily assignment and Explore.
- The ✓✓ Known action remains a separate learning-status feature and no longer controls the daily discovery counter.
- The completion message and Settings help text now describe discovery progress.

## Account deletion
- The confirmation has one Cancel action and one Continue action.
- Continue attempts to delete the signed-in Firebase user and the owner's `/users/{uid}` Firestore document without opening a Google account picker or requesting a password in a second dialog.
- The Firestore document is removed while the user is still authenticated. If Firebase Authentication refuses deletion because the session is old (`auth/requires-recent-login`), Wordly reports that the user must sign out and sign in again; the app attempts to restore the Firestore document.
- Firebase's recent-login security requirement cannot safely be bypassed from client code. No client-side change can guarantee every account will be deleted in a few seconds when Firebase requires re-authentication.

## Online vocabulary source
- The existing bundled vocabulary remains available offline.
- Wordly can now discover words online using the Datamuse word-finding API and enrich them with definitions, phonetics, synonyms, antonyms and examples from the Free Dictionary API when available.
- English definitions are translated to Hindi through MyMemory when available. Translation results may be incomplete or machine-generated; unavailable fields are left empty instead of inventing definitions or examples.
- New daily vocabulary batches are requested using the learner's selected categories and saved into that learner's app state. Learner/date/category seeding gives different daily assignment ordering between profiles.
- Explore search checks local words plus online spelling suggestions, prefix suggestions and meaning-related matches. Hindi search text is translated to English for word discovery when the translation service is available. Repeated online queries and dictionary lookups are cached in memory; discovered words are also cached in the signed-in user's app state (or the local guest profile).
- Category discovery divides the daily online batch across up to four selected categories so one early category does not consume the entire batch.
- Explore category lists are shuffled consistently per learner, date and category. The same learner has a stable assignment on a given day, and different profiles are seeded differently; some overlap between users is still possible because they share a public word index. Guaranteed zero overlap across every account would require central server-side word allocation.
- Practice questions use the current daily word bank, and conversation practice now offers 24 role-play situations.

## Source coverage and limits
- Datamuse documents a default English vocabulary of approximately 550,000 words and multi-word expressions. This is a large searchable source, not a promise of millions of complete bilingual dictionary entries.
- Datamuse states that an API key will be required for all requests beginning February 1, 2027. A secure server-side proxy/key arrangement will be needed for continued production use after that date; do not put a private API key in the client bundle.
- Free Dictionary API and MyMemory are third-party services. Their availability, rate limits and translation quality are outside Wordly's control. MyMemory's free anonymous quota is 5,000 characters per day, so translated meanings can be missing after the provider limit is reached. Online discovery and translated fields require an internet connection.
- Wordly credits Datamuse, Free Dictionary API and MyMemory in Settings → Privacy policy.

## Firebase setup
- Existing Firebase app configuration and `firestore.rules` are unchanged.
- The deployed Firestore rules must continue to allow the signed-in owner to delete `/users/{uid}`.


## Validation status
- Targeted type-checking of the daily-learning and word-source utilities passed.
- All 83 TypeScript/TSX files passed a syntax parse.
- Pure logic checks passed for unique viewed-word counting, stable daily assignments after online data arrives and 24 conversation templates.
- Full installation of project dependencies timed out in this environment. `npm test`, complete project type-checking and `npm run build` remain to be run before release. See `WORLDLY_V5_9_4_TEST_CHECKLIST.md`.
