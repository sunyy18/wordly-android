# Worldly V5.9.0 — Firebase backend migration

## Changes
- Replaced Supabase Auth with Firebase Authentication.
- Added Firebase Email/Password account creation and sign-in.
- Added Google sign-in through Firebase's Google provider.
- Added Firebase password-reset email flow.
- Added email-change verification and password update using Firebase Auth.
- Replaced the Supabase user-data row with a private Firestore document at `users/{uid}`.
- Added Firestore security rules so users can access only their own document.
- Preserved guest mode and local browser persistence.
- Removed Supabase SDK, client configuration, SQL schema, and Supabase Edge Function source from the active project.
- Added `FIREBASE_SETUP_GUIDE.md` and `.env.example` Firebase configuration.

## Required setup
1. Create/select a Firebase project.
2. Enable Email/Password and Google providers in Firebase Authentication.
3. Create Firestore and publish `firestore.rules`.
4. Configure the six `VITE_FIREBASE_*` variables locally and in hosting.
5. Add the production hostname to Firebase Authentication authorized domains.
6. Build, deploy, and test all authentication and sync flows.

## Migration warning
This code replacement does not migrate existing Supabase users, password hashes, or cloud learning documents. Export/migrate any required data before deleting the Supabase project.

## Verification status
Source files and configuration have been updated. A production build and live Firebase sign-in cannot be certified until dependencies are installed and the user's Firebase project configuration is supplied.
