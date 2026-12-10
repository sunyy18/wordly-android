# Worldly V5.8.0 — Account Access & Scroll Restoration

## Entry flow

- The existing animated splash screen remains first.
- A Wordly-themed sign-in / create-account screen fades in after the splash.
- A new account completes the existing seven-step introduction after authentication.
- Returning accounts load their saved learning preferences and progress.
- Guest mode remains available and keeps its data on the current device.

## Account settings

Profile → Settings → Account now includes profile information, email update, password update, cloud save status, sign-out and account deletion. Password reset is available from the sign-in screen. Account deletion calls the `delete-account` Supabase Edge Function.

## Data and security

- Signed-in learning data is stored in one `worldly_user_data` row per Supabase user.
- The included SQL enables Row Level Security and restricts each row to its owner.
- Guest data remains device-local and is not automatically merged into a signed-in account.
- The frontend only uses a public Supabase publishable/anon key. Privileged keys stay inside Supabase Edge Functions.
- The delete-account function uses Supabase-injected server key dictionaries and legacy fallbacks.

## Scroll restoration

- Newly opened nested Explore, Practice, Profile and Settings pages start at the top.
- The parent page's scroll offset is stored as the user scrolls.
- In-app Back returns to the exact parent offset captured before opening the child page.
- Settings category and policy-document navigation use the same behavior.

## Connection setup

Follow `SUPABASE_CONNECTION_GUIDE.md` in order. Create a Supabase project, run `supabase/schema.sql`, configure Email Auth and redirect URLs, create the local `.env` from `.env.example`, deploy the delete-account Edge Function, and publish the app to a stable HTTPS domain.

## Verification and limits

- TypeScript/TSX syntax transpilation: 81 files checked, zero syntax errors.
- Supabase Edge Function TypeScript transpilation: passed.
- `public/service-worker.js`: Node syntax check passed.
- CSS parse: zero top-level parse errors.
- `package.json`: valid JSON.
- RLS/setup guide static assertions: passed.
- ZIP archive integrity: checked after packaging.
- Full dependency-backed production build, database connection, email delivery and Android interaction tests were not run in this environment.

Supabase Authentication and cloud saving will remain inactive until the user completes the included setup guide and adds their own Project URL and public client key. Do not put a service-role/secret key in the frontend `.env`.
