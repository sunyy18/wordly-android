# Wordly V4.1 — mobile layout fixes

This update is based on the V4 source and preserves its existing data model and learning interactions.

## Fixed

- The streak panel now uses a fixed, full-screen backdrop and a centred, bounded dialog. It no longer renders as normal page content below Profile or Settings.
- The streak dialog has a seven-column date layout, internal overflow handling for short screens, a working close control, Escape-key dismissal, and temporary background scroll lock.
- The bottom navigation wrapper no longer inherits the old horizontal `translateX(-50%)` transform. The full four-item navigation bar is centred and all tabs remain tappable.
- Explore, Practice and Profile/Settings now use a viewport-height internal scroll container. The fixed navigation is kept clear by bottom padding.
- Onboarding now has a true viewport-height flex layout. The question/goal content column owns vertical scrolling while the header, progress indicator and Back/Continue controls remain visible.
- Onboarding resets its scroll position to the top whenever the user moves to another step.
- The viewport declaration includes `viewport-fit=cover` for safe-area handling.
- Added scroll locking and Escape-key handling while the streak dialog is open.

## Preserved

Saved words, collections, Known/undo actions, learning history, daily and weekly goals, user profile, theme preferences, and the existing vocabulary dataset remain in the source. No local storage is cleared by this layout repair.

## Install in Termux

1. Stop the previous development server with `Ctrl + C`.
2. Extract this ZIP over the existing `~/wordly-v4` directory.
3. In `~/wordly-v4/wordly-source`, run `npm install` if dependencies are not already installed.
4. Start with `npm run dev -- --host 0.0.0.0` and open `http://127.0.0.1:5173/`.

## Verification

TypeScript/TSX files were transpile-parsed without syntax diagnostics. The CSS parsed successfully with PostCSS. The dependency installation did not complete within the available environment window, so a production Vite build and Android visual test are not claimed as passed.

# Wordly V4.2 — visual hierarchy and touch-scroll repair

## Additional fixes

- Onboarding now has exactly one vertical scroll owner. The content section no longer creates a nested scroller, and the Back/Continue capsule is in the onboarding flex layout rather than fixed over the questions.
- The onboarding container is pinned to the dynamic viewport with safe-area padding, and the content scroller uses touch scrolling with `overscroll-behavior` and a bounded flex height for Android Chrome.
- Settings Appearance options no longer render radio dots/circles. The selected option is shown only by its violet border; icon and label remain centred in the option tile.
- Removed the decorative search glyph from Settings and set the actual search icon to a fixed 19px size with consistent alignment.
- Removed visible “Save” and “Known” text from the Home action tiles. Both actions are now icon-only, with descriptive accessible labels retained.
- Home word content now uses one consistent centred typographic rhythm for the word, pronunciation, definition, Hindi meaning, example, related words and details link.
- Streak control uses a fixed square box with its flame and count centred as a single unit.
- Reduced the global minimum size imposed on every SVG; individual controls now use explicit icon dimensions so small arrows and search icons do not expand unexpectedly.
- Profile and Settings use consistent vertical section gaps, and scrollable pages reserve more room below the fixed navigation so the final rows can be reached without the tab bar covering them.

## Verification for V4.2

- TypeScript/TSX source transpile-parsed without syntax diagnostics.
- Stylesheet parsed successfully with PostCSS.
- `package.json`, `tsconfig.json` and PWA manifest parsed as valid JSON.
- Dependency installation timed out in the build environment, so Vite production build, automated app tests and real-device visual testing are not claimed as passed.
