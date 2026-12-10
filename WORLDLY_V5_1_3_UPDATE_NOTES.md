# Worldly V5.1.3 — focused UI and daily-goal correction

## Included changes
- Home word stage translated 22px downward as a single group, from difficulty/category through similar/opposite words. The Save and Known action sibling is not targeted by this rule.
- Speaking Practice receives a cleaner, dedicated layout with word meaning, phonetic spelling, syllable guide, listen/slow controls and a speak action. No browser-support disclaimer is shown in the page.
- Daily goal is calculated from distinct words marked as known or correctly recalled today, not from reel views. The counter label now says `remembered`.
- Goal completion dialog is shown only when the remembered-word target is reached and the learner is on the final Home reel item. It offers Explore and Practice navigation.
- Daily-goal selection is capped at the current local vocabulary size so the selected target is always achievable with available words. Previously saved values above that limit are normalised on load.
- Other-page refresh status is an absolute floating overlay; it does not occupy layout space or attach to the border of the first card.
- Global loading indicator has no panel or capsule: only three animated dots remain visible.
- Localhost development unregisters and clears the previous cache-first service worker once, and development module requests bypass service-worker caches so updated Vite source files are visible immediately. Production offline caching is retained.

## Boundaries preserved
- The Home Save and Known buttons are not repositioned or resized.
- The bottom navigation, theme system, Explore, Profile and other Practice tools are retained.

## Validation
- Run the app locally with `npm run dev -- --host 0.0.0.0`.
- Test both light and dark themes, and a short and tall phone viewport.
- Mark known words until the goal is met, then scroll to the last Home item to check the completion dialog.
- Verify pull-to-refresh on Explore, Practice and Profile.
- Full production build should be run on the target Termux installation after dependencies are installed.
