# Worldly 5.6.3 — In-app update system

## Learner experience
- A waiting service-worker update triggers an in-app "A Wordly update is available" dialog.
- The learner can choose **Update now** or **Maybe later**.
- Update now tells the waiting worker to activate; when the browser changes controller, Wordly reloads into the new release.
- The dialog is also available during onboarding.
- Saved learning state remains in the browser's local storage and is not intentionally cleared by app updates.

## Update detection
- Production HTTPS/PWA only. The Vite development server on localhost intentionally unregisters service workers to avoid stale dev modules.
- Checks immediately after registration, on tab focus/visibility, and every five minutes while visible and online.
- Service-worker script requests bypass HTTP cache (`updateViaCache: none`).
- New worker waits for explicit user approval. It no longer calls `skipWaiting()` during install.
- App-shell cache name is release-versioned. Old Wordly app-shell caches are removed on activation; the separate vocabulary pack cache is retained.

## Release procedure for future updates
1. Update `SETTINGS_VERSION` in `src/routes/index.tsx`.
2. Bump `APP_CACHE` in `public/service-worker.js` for every published release. This changes the service-worker script and causes browsers to detect the new worker.
3. Build and deploy the updated app to the same HTTPS origin / PWA URL.
4. Existing installed/open clients detect the waiting worker and show the update dialog. The user taps **Update now** to activate and reload.

## Important deployment limitation
A source ZIP running with `npm run dev` on a user's own `localhost` is not remotely updateable: that dev server is local to that device and the app intentionally does not register a service worker in development. The automatic update feature works after the app is built and published to a stable HTTPS URL (for example, a Vercel deployment with the same project domain). If the source ZIP itself changes but is not deployed to that URL, existing clients cannot receive it.

## Validation
- Service-worker JavaScript syntax checked with `node --check`.
- ZIP archive integrity checked after packaging.
- End-to-end update prompt cannot be validated against a real hosted origin from this local source build; it must be confirmed after deployment by publishing a second release and testing the waiting-worker flow.
