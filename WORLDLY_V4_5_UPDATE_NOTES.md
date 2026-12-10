# Worldly V4.5 — Reel layout, profile header and loading states

Base: `wordly_v4_4_daily_goal_explore_update.zip`

## Changes

- Added a clear **Profile** heading at the upper-left of the Profile page; the Settings shortcut remains on the right.
- Rebalanced the Home reel layout upward and reserved a dedicated right-side lane for the circular bookmark/known controls so they no longer cover Similar/Opposite content.
- The top-center daily goal counter now fades in for each newly selected reel word and fades out after approximately 1.5 seconds.
- Added a compact connection-status notice based on browser `online` / `offline` events. It shows **Disconnected** while offline and briefly shows **Connected** after the browser reports the connection is back.
- Added a blurred loading overlay with a pulsing three-dot indicator for the pull-to-refresh operation.
- Added pull-to-refresh at the top of the Home reel. While refreshing, an animated skeleton is shown only inside the Home reel.

## Notes

- Word data and progress remain local to the browser; this update does not introduce a remote data-fetch service.
- The connection notice reflects the browser's network-online signal. It cannot guarantee that a particular website or remote service is reachable.
- Existing routes, daily-goal selection, word data, saved words, collections, learning progress and theme settings are retained.
- Reduced-motion preferences disable the new decorative motion.

## Validation

- TSX transpilation syntax check passed.
- CSS brace-balance check passed.
- A full Vite build / TypeScript project check could not be completed in the build environment because project dependencies were not present and `npm install` timed out. Run `npm install` and `npm run build` in Termux to verify on-device.
