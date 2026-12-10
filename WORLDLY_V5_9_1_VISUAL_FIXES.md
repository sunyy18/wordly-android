# Worldly V5.9.1 — Visual and settings refinements

## Changes
- Reduced the onboarding daily-goal ruler to 1–40 words, with major labels at five-word intervals.
- Capped the Learning Preferences daily goal control at 40 to keep the setting consistent with onboarding.
- Refined Account settings typography, spacing, account status and action rows for mobile readability.
- Made setting rows with navigation actions clickable across the full row, including the trailing arrow area.
- Converted account actions (update email, change password, sign out and delete account) to full-width, clearly arranged action rows.
- Increased dark-mode accent brightness and muted-text contrast.
- Added an explicit Clear app cache action under Offline & Storage.
- Cache clearing deletes only browser Cache Storage entries whose names contain `worldly`; it does not clear local learning state, Firebase accounts, Firestore data or saved words.
- Resets offline-pack indicators after cache deletion.
- Bumped the service-worker shell cache version to `worldly-app-shell-v5-9-1`.

## Verification
- Source-level checks confirm the meter cap, cache action, whole-row click target and absence of Supabase references in the active route.
- A production build has not been run because dependencies are not installed in this environment.
