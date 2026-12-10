# Wordly

**Current source release: V5.9.8** · React 19 · TypeScript · TanStack Start · Firebase Authentication + Cloud Firestore · Capacitor 8 Android shell

The current source includes the V5.9.5 no-repeat vocabulary update, V5.9.6 XP progression and simplified onboarding, and V5.9.7 Android widget, daily curiosity notifications and haptics. V5.9.8 adds edge-to-edge Android system bars with blurred safe areas, responsive tablet/desktop sizing, a native signed-APK update prompt and Android release automation. See `WORDLY_V5_9_8_ANDROID_APP_RELEASE.md` for the Android build, signing and update setup. Firebase account setup is documented in `FIREBASE_SETUP_GUIDE.md`. The old Supabase integration described in early historical release notes is not used by the active source.

## Overview

Wordly is a mobile-first vocabulary learning app built with React, TypeScript and TanStack Start. The main experience presents one English word at a time, with English and Hindi meanings, pronunciation, examples, saving and learning actions.

## Design direction

- Modern, minimal and youthful; typography-first word discovery.
- Violet is the restrained brand accent.
- Appearance defaults to System and follows Android/browser light or dark mode. Light and dark themes can also be selected manually in Settings.
- Body text follows the selected system-friendly sans-serif stack; the main word uses an editorial serif by default. Hindi uses a Devanagari-capable system font.
- Standard readable text sizes and 48px touch targets for primary controls.
- Reduced-motion preferences are respected.

## Functionality

- Six-step onboarding with short questions, a direct Beginner / Intermediate / Advanced word-level choice, personalized word direction, a daily goal and a final name step.
- Vertical swipe/scroll word discovery, with keyboard navigation.
- Browser speech synthesis for word pronunciation when supported by the device/browser.
- Save/unsave, mark learned/undo, and expanded word details.
- Explore search across the bundled vocabulary plus online spelling suggestions, meaning-related English words and Hindi query translations when online sources are available.
- Personalised daily word assignment based on selected interests and level, with a daily Word of the Day and daily word-driven Practice sets.
- Twenty-four conversation role-play situations built around the current daily words.
- Six practice modes with answer feedback and a timed challenge.
- XP progression: earn XP for discovering new words and completing quizzes, conversation practice, sentence building and mastery tests; rank up through six learner levels.
- Local learning history for daily progress, weekly activity and streak calculations.
- Saved words, locally stored collections, profile and settings.
- Guest learning data stays in local browser storage; signed-in learning data is synchronised to the owner's private Firestore document after Firebase setup.
- First-run splash animation, GSAP navigation transitions and a daily streak summary.
- The Home discovery counter advances once per distinct word that becomes visibly active in the feed; the Known action is tracked separately.
- One app-wide haptics preference controls subtle feedback across supported native Android interactions and onboarding controls. Browser preview uses vibration only where available.
- Native Android home-screen widget with a daily word, live appearance/content customisation, first-run add invitation and a launcher pin flow.
- Native daily local notifications with configurable time, prompt style, frequency and optional meaning. They are device-scheduled rather than server push notifications.
- Onboarding personalization is local and adaptive. No external AI service or AI API key is configured; online vocabulary discovery uses the third-party endpoints documented in the privacy policy.


## V4.3 interface update

- Rebuilt Explore as a readable word atlas with a responsive category grid, separated title/description/count typography, all vocabulary categories, search and word recommendations.
- Replaced the main Profile screen with a new learning dashboard while keeping existing progress, streak, saved-word, collection, interest and settings actions connected to the same local data.
- Applied a consistent card/section spacing rhythm across the app.
- Removed the purple onboarding scrollbar rail while preserving touch scrolling.
- Added a floating Back to Top control after scrolling down a page; it returns the current page/feed to its beginning.
- Kept the splash animation intact and slightly loosened only the `wordly` letter spacing.

## Run locally

Requires Node.js 22+ and npm. On Android, install Node.js in Termux and run these commands from the extracted project folder:

```sh
npm install
npm run dev -- --host 0.0.0.0
```

Then open `http://127.0.0.1:5173/` in your phone browser. Keep the Termux server running while previewing.

Run the tests:

```sh
npm test
```

For a production web bundle:

```sh
npm run build
```

For the standalone Android app (requires Android SDK/Android Studio and network access to install Capacitor dependencies):

```sh
npm install
npm run android:sync
npm run android:open
```

The `android-native/` source and `.github/workflows/android-apk.yml` / `android-release.yml` workflows contain the widget provider, local notification integration, updater plugin, safe-area setup and APK build/release steps. The Gradle `android/` project is generated reproducibly by Capacitor during `android:setup`; it is not a hand-maintained folder in this source ZIP.

## Notes

- Pronunciation uses the browser/device speech synthesis engine. Actual voice availability depends on the installed browser voices.
- Home-screen widgets and scheduled daily notifications are available in the native Android build; they do not run in the ordinary browser preview. Android controls the final notification-card styling and may delay delivery under battery-saving modes. See `WORDLY_V5_9_7_WIDGET_NOTIFICATIONS.md`.
- Native APK update prompts require the release workflow, a public raw-content update manifest and a persistent signing key. Android always asks the user to confirm installation; apps cannot silently self-install APK updates. See `WORDLY_V5_9_8_ANDROID_APP_RELEASE.md`.
- Guest mode remains available locally; signed-in cloud account features require Firebase configuration. Follow `FIREBASE_SETUP_GUIDE.md`.


## V5.0 Home editorial redesign

See `WORLDLY_PRODUCT_ROADMAP_AGREED.md` for the full approved feature scope. The Learning Calendar is intentionally excluded. V5.0 updates the Home reel's visual language first; learning-intelligence features will be introduced in coherent releases without replacing the current working foundations.


## V5.1 — complete learning feature release

This source includes all of the agreed recommendations except Learning Calendar. Review `WORLDLY_V5_1_ALL_FEATURES_UPDATE.md` for feature behavior and browser compatibility, and `WORLDLY_PRODUCT_ROADMAP_AGREED.md` for the retained scope.


### V5.1.1 hotfix
This release removes a duplicate service-worker hook that had been accidentally placed outside the React component and caused the app to fail during route loading. The valid in-component registration remains.

### V5.1.2 layout and daily-goal refinement

- Home daily progress now counts words the learner marks as known or correctly recalls in practice, not words merely viewed.
- The completion dialog appears after the learner has met the remembered-word goal and reaches the end of the Home reel. It links directly to Explore and Practice.
- Home word content is lowered slightly while the Save and Known action rail remains fixed in its existing position.
- Speaking Practice has a focused pronunciation layout without browser capability footnotes.
- The page-refresh pill now floats separately above page content, and the global loader displays only three dots.


## Wordly V5.1.3 update
See `WORLDLY_V5_1_3_UPDATE_NOTES.md` for the focused Home spacing, Speaking Practice, remembered-word goal, refresh-indicator and three-dot loader changes.

Localhost development in V5.1.3 clears the previous service-worker cache so recent source and CSS edits are not masked by stale cached files. Production service-worker offline support remains enabled.


## V5.2.4
Explore category cards now use plain cool colour blocks with no gradients or decorative lines. Practice navigation now safely handles already-ended browser speech sessions and invalid restored quiz state. See `WORLDLY_V5_2_4_EXPLORE_PRACTICE_FIX.md`.


Worldly V5.2.5: fixes Practice rendering crash caused by an undefined daily recap variable; adds safe Practice render recovery; redesigns Explore recommended word cards.


Worldly V5.3.0: adds Real-life Conversation Mode to Practice with four guided everyday scenarios, typed response coaching, natural example replies, and on-device completion/best-score progress. Reply checks are deterministic keyword rubrics; this feature does not claim to use AI or grade spoken pronunciation.

## V5.5.0 — Word Comparison & Mastery Studio
Practice now includes a Word Mastery Studio with five confusing-word comparisons and a local multiple-choice mastery test generated from the existing vocabulary dataset. Attempt count, best score and latest score are stored locally and remain separate from the daily Known-word goal.


## V5.7.0 — Personalised daily learning workflow

- Expanded the bundled vocabulary catalogue to 77 curated words.
- Home assigns a daily reel based on the learner's selected topics, learning purpose, level and goal.
- Explore's search covers the complete bundled catalogue, including words outside today's feed and the currently selected category.
- Practice combines words actually viewed in today's reel with eight additional words selected for the learner. Daily tests, sentence arranging, conversation missions, pronunciation and mastery practice use that daily pool. Sentence arrangements and conversation missions are seeded for the learner/date, and pronunciation supports moving through today's set.
- Daily assignments are stable during one local calendar day and rotate toward unassigned words on later days.
- The learner identifier is local to this browser installation. This release does not include real sign-in, multiple accounts on one device, or cloud sync.
- The catalogue is bundled with the app; daily rotation is not an unlimited server-fed word subscription.


## V5.8.0 — Accounts, sign-in and scroll restoration

- Added an animated Wordly-themed sign-in / create-account screen immediately after the existing splash animation.
- Preserved the original seven-step introduction; new accounts complete it after authentication, while returning accounts load their saved preferences.
- Added Firebase Auth email/password sign-in, signup, email confirmation, password reset, email change and password change.
- Added a private per-user Firebase Firestore document at `users/{uid}`.
- Added account settings for account status, email, password, sync status, sign out and account deletion through Firebase Authentication.
- Added a guest path that retains existing device-local learning data.
- Changed page scroll tracking to save positions continuously before content changes; nested Explore, Practice and Settings pages restore their parent scroll positions on Back.
- Firebase setup instructions and Firestore rules are in `FIREBASE_SETUP_GUIDE.md` and `firestore.rules`.

**Backend setup required:** Account authentication and cloud sync are inactive until the user creates a Firebase project, adds `VITE_FIREBASE_* variables from `.env.example`.


## V5.8.1 — Google sign-in

- Added a Google OAuth sign-in button to the existing authentication screen using Firebase Auth.
- Google sign-in returns to the current app origin; that exact origin must be allow-listed in Firebase Authentication URL Configuration.
- Google sign-in must be enabled in Firebase Authentication. See `FIREBASE_SETUP_GUIDE.md`.
- Existing email/password sign-in, account creation, password reset and guest access are preserved.


## Firebase backend (V5.9.0)

The current source uses Firebase Authentication (Email/Password and Google) and Cloud Firestore for account learning data. Follow `FIREBASE_SETUP_GUIDE.md`, configure the six `VITE_FIREBASE_*` variables, and publish `firestore.rules` before testing sign-in and cloud sync.

The previous Supabase integration has been removed from the active application source. Existing Supabase accounts and data are not automatically migrated. Keep the old project until you have verified Firebase and exported anything you need.


## V5.9.4 — Daily goal, account deletion and word source

- Daily goal progress is based on distinct words that become visibly active in the Home feed; marking a word Known is separate.
- The account deletion confirmation uses Cancel / Continue and does not open a Google account picker. Firebase can still require a recent sign-in for a stale session.
- Online word discovery uses Datamuse's 550,000-term English word-finding index; definitions and Hindi translations are enriched through separate third-party services when available. This is not a bundled offline dictionary containing millions of complete bilingual entries.
- Daily word batches are personalised by learner profile, date, selected category and level. The same public source is shared, so user word sets can overlap.
- Explore search supports prefix/spelling suggestions, related meanings, and Hindi query translation where available. Conversation practice contains 24 role-play options.


## V5.9.5 — Lifetime no-repeat vocabulary

- Home daily assignments exclude words the learner has already discovered in their account history.
- Direct dictionary synonyms of previously discovered words are also excluded from future Home assignments when synonym data is available.
- The learner's discovered word IDs and excluded terms are stored in the existing app state, so signed-in accounts carry the history through the existing Firestore sync. Guest history remains local to that device/browser.
- Today's already-assigned words stay pinned, preventing the reel from reshuffling as each word is recorded.
- Datamuse candidate retrieval per selected topic was expanded from 60 to up to 1,000 candidates before filtering and enrichment.
- If the available source has no unseen matches, Home shows an empty-state message rather than deliberately recycling an old word.
- Explore search remains unrestricted: learners can still search for a word they have already discovered.

**Scope:** Wordly can reliably block exact repeats and known direct synonyms. It cannot mathematically guarantee that two different words will never express a related idea, because semantic similarity is contextual and the public dictionary/index data is incomplete. Guest mode cannot sync no-repeat history between devices.


## V5.9.7 Android app build

The native Android widget provider, launcher resources, Capacitor plugin bridge, local notification integration and GitHub Actions APK workflow are included in this source. The source archive is not itself a compiled APK. Follow `WORDLY_V5_9_7_WIDGET_NOTIFICATIONS.md` to generate the Android project and build or download the APK artifact. The Android app bundles its built assets locally and does not require a hosted website URL.
