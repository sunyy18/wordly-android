# Worldly V5.9.2 — reliability fixes

## Changes
- Main navigation now uses the selected tab button itself as the active indicator. The separate animated indicator is disabled so a stale transform cannot leave Home highlighted while another tab is active.
- Settings controls are explicitly kept interactive above decorative layers and receive a visible keyboard/focus outline.
- Account startup is local-first: the app applies the current device's saved learning state immediately after Firebase auth resolves, then hydrates from Firestore in the background.
- Firestore hydration has a five-second startup timeout. A slow or unavailable cloud request no longer holds the app behind the splash screen.
- Cloud writes wait until the initial cloud hydration succeeds or fails, preventing the local-first startup from overwriting existing cloud data before it has been read.
- The existing `src/lib/firebase.ts` connection module is preserved unchanged, as requested.

## Important
- Firebase project settings, credentials, authentication providers, authorized domains and Firestore rules are not changed by this source update.
- The uploaded archive did not include `.env` or `.env.local`; copy the existing working `.env` into the new project folder locally. Do not upload it to GitHub or share it publicly.
- A production build and automated test run could not be completed in this environment because `npm install` timed out. The code must be built and tested on the user's Termux environment before deployment.
- This update does not prove that Firebase is reachable from the device. After deployment, verify account sign-in, Firestore sync and cross-device data access.
