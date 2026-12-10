# Wordly V4 — Product & Implementation Spec

**Status:** Implemented source baseline; visual device validation still required.
**Product:** Mobile-first vocabulary learning, one word at a time.
**Brand:** Violet (`#7703FA`), adaptive System / Light / Dark appearance.

## Product promise

Wordly helps a learner discover, understand, remember and practise useful English vocabulary. Home is an immersive vertical word feed: one word per viewport, with a clear meaning, one contextual example, synonyms, antonyms and optional pronunciation/Hindi support. Wordly is a learning product, not a social network.

## Launch and onboarding

1. **Splash:** full-screen violet brand screen. The lowercase `wordly` wordmark reveals letter-by-letter with a short GSAP timeline; reduced-motion users receive a static reduced-motion fallback. The splash hands off only when its timeline completes.
2. **Learning context:** ask where stronger vocabulary would help (everyday conversation, study, work/interviews, reading, confidence or writing).
3. **Friction:** follow with a context-sensitive prompt about what gets in the learner's way (simple vocabulary, recall, Hindi-first thinking, hesitation or exact tone).
4. **Level signal:** use two short contextual vocabulary checks (reluctant and meticulous) to set an initial learning level; this is a starting estimate, not a formal proficiency test.
5. **Learning support:** ask which supports help (natural example, Hindi meaning, spoken pronunciation, similar/opposite words or recall challenge).
6. **Word direction:** ask which vocabulary types feel useful (everyday, expressive, professional, academic, feelings/people or modern expressions).
7. **Daily and weekly goals:** two separate tactile ruler meters. Daily goal is chosen first; the weekly meter opens with a suggested five-day target based on the daily choice and can be adjusted. The value capsule is editable. Pointer, touch and keyboard input are supported; vibration is attempted only when the browser exposes `navigator.vibrate` and the learner has enabled haptics.
8. **Name:** request the display name last, then open Home.

Questions use selectable rounded rectangles with a single filled dot for the selected state. Navigation is a plain left `← back` action and a violet right `Continue` button. The onboarding adapts recommendations locally from answers; this project does not contain a live AI service, remote model or API key.

## Navigation

A compact floating bottom capsule has four destinations: Home, Explore, Practice and Profile. The selected light square tile moves with GSAP. There is no top navigation bar. The selection icon has a clear touch target and reduced-motion handling.

## Home — word feed

- Vertical scroll-snap; one word per viewport. Swipe/scroll advances one word at a time.
- Main word is bold and centred slightly above the vertical midpoint.
- Supporting order: pronunciation, English meaning, Hindi meaning when enabled, one example, synonyms and antonyms.
- Save toggles a bookmark on tap; long-press opens the collection chooser.
- Known records the word in the dated learning log; tapping again lets the learner undo it.
- The lower-right corner contains the stacked Save and Known actions.
- A compact goal count shows today's learned count against the daily goal when a new word is reached, then fades out after two seconds. There is no bottom progress bar.
- The Home-only streak control opens a seven-day date sheet. The first Home visit on a local calendar day shows a dismissible streak summary once. Streaks and goals are derived from actual local learning-log entries.
- Soft blur/fade at the top and bottom edges supports the immersive page without obscuring controls.

## Explore

Explore is a word atlas: a search-first entry, personalised word paths and focused recommendations. Searching covers word text, English/Hindi meanings and categories; category pages include difficulty filters.

## Profile

Profile contains the learner's name, estimated level, learning direction, learning-support preferences, discovered/known/saved totals, streak, daily and weekly goal progress, seven-day activity, saved words and collections. Settings are not embedded in the profile content; the top-right settings icon opens them.

## Settings

Settings uses grouped rounded list rows and a search field. Sections cover Account, Learning preferences, Appearance and Data controls. System theme follows the device; Light and Dark can be selected manually. Haptics are optional. Data controls explain local storage and expose clear/reset actions. Scheduled notifications are not implemented and are not shown as an active setting.

## Data and privacy

The current app stores profile, saved words, collections, preferences and learning history in localStorage on the current browser/device. It does not sync to a server. Answers personalise word ordering through local category mappings; this is not live AI-generated content. A future hosted AI feature would require a server-side integration and credentials; secrets must not be placed in browser code.

## Quality requirements

- Mobile-first layout, safe-area awareness and no horizontal overflow.
- Body text remains readable and wraps within available space.
- Controls are keyboard reachable and labelled; the goal meter exposes slider semantics.
- Reduced-motion preferences are respected.
- GSAP animations are scoped/cleaned up to avoid stale React animations.
- No social feed actions (like, comment or share) are added to the Home word feed.

## Current validation boundary

TypeScript/TSX parser checks, JSON checks, CSS balance checks, asset checks and archive integrity can be run in the packaging environment. A full `npm install`, production build and visual Android test require the project dependencies and a device/browser session; do not treat those as passed unless actually run.
