# Wordly — Firebase setup guide (current V5.9.8 source)

The active application uses Firebase Authentication and Cloud Firestore. Supabase is not required by the current source. If you have old Supabase data you still need, export it separately before deleting the old project; otherwise, configure only Firebase for this release.

## 1. Create a Firebase project

1. Open https://console.firebase.google.com/
2. Create a project named `Worldly` (or select the Firebase project you already own).
3. In Project Overview, add a **Web app**.
4. Register it as `Worldly Web`.
5. Copy the Firebase web configuration values.

## 2. Enable Authentication providers

1. Open **Build → Authentication → Get started**.
2. Open **Sign-in method**.
3. Enable **Email/Password**.
4. Enable **Google** and select a support email.
5. Save both providers.
6. In Authentication → Settings → Authorized domains, add your deployed website hostname. Add `localhost` for local development if it is not already listed.

Google OAuth is configured by enabling the Google provider in Firebase. You do not paste a Google OAuth client secret into this app. Firebase manages the provider configuration for the web SDK.

## 3. Create Firestore

1. Open **Build → Firestore Database**.
2. Create a database.
3. Choose a region close to your primary users. The region cannot easily be changed later.
4. Start in production mode.
5. Open the **Rules** tab and replace the starter rules with the contents of `firestore.rules`.
6. Publish the rules.

Worldly stores one document per account at `users/{Firebase Auth UID}`. It contains `appState`, `onboardingComplete`, and account metadata. The rules ensure a signed-in user can only read or write their own document.

## 4. Configure the app

Copy `.env.example` to `.env` and fill in the six values from Firebase Console → Project settings → General → Your apps → SDK setup and configuration.

- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`

These are Firebase web-app configuration values. Never add a Firebase Admin SDK service-account key to frontend environment variables or commit it to source control.

## 5. Configure hosting

Add the same six `VITE_FIREBASE_*` variables to your hosting provider's environment-variable settings for Production and any Preview environment you use. Redeploy after changing environment variables.

Add the deployed hostname to Firebase Authentication → Settings → Authorized domains. For example, add `your-domain.example` (hostname only, not a path).

## 6. Firebase account and data smoke test

Use a fresh test account and verify each item:

- Email/password account creation.
- Email verification email delivery.
- Email/password sign-in.
- Google sign-in.
- Forgot-password email.
- Sign out and sign back in.
- Complete onboarding and change learning preferences.
- Confirm the user's document appears at `users/{uid}` in Firestore.
- Refresh the page and confirm progress restores.
- Sign in on another browser/device and confirm the same account data loads.
- Confirm a second account cannot read the first account's Firestore document.
- Test account deletion. Firebase may require a recent sign-in before it permits deletion.

## 7. Existing Supabase users and data

This source migration does not automatically transfer existing Supabase Auth accounts or `worldly_user_data` rows.

- Firebase cannot import existing Supabase password hashes as ordinary Firebase passwords.
- Existing users may need to create or link a Firebase account.
- If you have real Supabase users or saved learning data, export and migrate that data before deleting the Supabase project.
- The current app will not read the old Supabase table after this migration.

The current Wordly source does not connect to Supabase. Keep any old Supabase project only if you still need its historic account or learning data.

## Notes and limitations

- Guest mode remains local to the current browser/device.
- Signed-in learning state syncs to Firestore.
- Profile image data is currently stored as part of the app state document; Firebase Storage is not required by this version.
- Account deletion removes the user's Firestore document and then deletes the Firebase Auth user. Firebase can require recent reauthentication; if that happens, sign in again and retry.
- This is a client-side web integration. It must be tested in the actual deployed domain and on the target Android browser/device.
