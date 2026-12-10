# Worldly V5.9.3 — Account deletion and first-run guide

## Account deletion
- Replaced browser `confirm()` / `prompt()` with an in-app confirmation dialog.
- Email/password accounts must enter their current password; Google accounts must confirm through a Google re-authentication popup.
- Re-authenticates immediately before destructive operations.
- Reads and temporarily retains the user's Firestore document, deletes `/users/{uid}`, then deletes the Firebase Authentication user.
- If Auth deletion fails after the Firestore document was removed, attempts to restore the previous Firestore document.
- Cleans only the deleted user's local learning, onboarding and tutorial keys. Other account and guest data remain separate.
- Displays actionable Firebase permission and recent-login errors in the dialog.

## First-run onboarding and guided tour
- Guest and Firebase UID profiles have separate onboarding and tutorial completion keys.
- A first-time guest profile or a new Firebase account follows the existing introduction questionnaire before Home.
- Completing the introduction opens the existing five-step guided tour automatically.
- Tutorial completion is stored locally per profile and in the signed-in user's Firestore document (`tutorialComplete`) when cloud sync is available, so returning accounts do not repeatedly see the tour across devices.
- Replay the introduction remains available in Settings.

## Preserved
- `src/lib/firebase.ts` is byte-for-byte unchanged from V5.9.2.
- Existing Firestore `/users/{uid}` document structure and security rules are unchanged; `tutorialComplete` is an optional additional field.
- `.env` / `.env.local` are intentionally excluded from the ZIP. Copy the local `.env` into the extracted project before building.

## Verification limits
- TypeScript/TSX syntax and CSS parsing were checked successfully.
- A production build could not be run in this environment because `npm install` timed out.
- Actual Firebase account deletion must still be tested with a signed-in test account in the browser. The deployed Firestore rules must allow the authenticated owner to delete `/users/{uid}`.
