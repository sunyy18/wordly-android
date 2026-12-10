# Worldly V4.6 — Reel layout and page refresh

## Changes
- Reworked the Home word reel so the word, pronunciation, definitions, Hindi translation, example, and related words share a centred content column.
- Moved Save and Known controls into normal document flow beneath the word content. They no longer float over or cover Similar/Opposite content.
- Added responsive spacing and typography for shorter Android screens.
- Added pull-to-refresh to Explore, Practice, and Profile. The Home reel retains its own pull-to-refresh skeleton loader.
- Page refresh preserves each page's search/filter/learning state and scrolls that page to the top.

## Run
Use the Termux commands supplied with this release. Keep the project in Termux private storage (`~/projects`), not Android shared storage.
