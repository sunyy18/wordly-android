# Worldly V5.4 — Sentence Builder

## Added
- Added a Sentence Builder activity to the Practice hub.
- Uses the app's existing vocabulary example sentences; it does not invent new example content.
- Learners tap word tiles to arrange a sentence, can clear their choices, reveal a first-word hint, and check the result.
- Shows the source word's English and Hindi meaning while practising.
- Saves completed sentence IDs locally in the browser.
- Includes responsive styling and a dark-theme treatment.

## Behaviour and boundaries
- Sentence checking compares the assembled sentence with the source example after normalising case, quotation marks and spacing before punctuation.
- This is a structured word-order exercise, not a grammar-generating AI tutor.
- Progress is stored on the current device/browser only; clearing browser site data removes it.
- Exercises are drawn from existing examples with 5–14 whitespace-separated tokens and terminal punctuation. If the source vocabulary changes, the exercise pool changes with it.

## Verification
- All TS/TSX files transpiled successfully in the available syntax check.
- Added unit tests for sentence normalisation, deterministic word shuffling, and correct/incorrect ordering.
- Full dependency-backed Vite build and Vitest execution still require `npm install` in the user's Termux environment.
