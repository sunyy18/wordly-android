# Wordly 5.9.7 — Android widget, daily curiosity notifications and haptics

## What's included

- A native Android home-screen widget (`WordlyWidgetProvider`) that displays the current daily word and can be pinned from Wordly on supported launchers (Android 8.0+ pin shortcut support).
- Widget controls in **Settings → Widget**: add widget, background, content, text size, light/dark/system theme and date label.
- The app pushes updated word data and appearance settings to the Android widget whenever the relevant app state changes. The native widget also keeps a local candidate list and rotates to a different word on a new local date while Wordly is closed; it refreshes on Android's widget update cycle (up to about 30 minutes).
- A first-run widget invitation appears after the app's streak sheet and onboarding tour, only on native Android and only when the launcher does not already have a Wordly widget.
- A single **Allow haptics in app** preference controls touch feedback across main app interactions and onboarding goal selection.
- **Settings → Notifications** schedules daily local notifications with meaning, real-life usage or comparison curiosity prompts; it supports a custom time, daily / weekdays / weekends frequency, and optional meaning text.

## Android build setup

This source archive contains the native widget source and an automated setup script. It does **not** include a compiled Android APK or a generated `android/` Gradle project.

1. Install Node.js 22 and Android Studio with the Android SDK on a computer.
2. In the project folder, run:

   ```bash
   npm install
   npm run android:sync
   npm run android:open
   ```

3. In Android Studio, build **Build → Build Bundle(s) / APK(s) → Build APK(s)**.

The `android:sync` command builds the bundled app assets, creates the Capacitor Android project if needed, copies the widget provider/resources and adds the widget receiver to the manifest, then syncs Capacitor plugins.

A GitHub Actions workflow is included at `.github/workflows/android-apk.yml`. Push the project to the `main` branch or run the workflow manually from the Actions tab. It uploads `wordly-debug-apk` as a workflow artifact. To enable Firebase login in a GitHub Actions build, add the existing Firebase web-config values as repository Actions secrets named `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, and `VITE_FIREBASE_APP_ID`, then pass those secrets into the build step. Do not add Firebase Admin credentials or service-account private keys to the Android app.

## Platform behaviour and limits

- A home-screen widget is an Android native component; the browser/PWA build cannot provide this launcher widget. Android's pin prompt is available only on Android 8.0+ launchers that support it. Other launchers require adding Wordly manually from their Widgets picker.
- Android controls the notification shade's final visual style. Wordly sends a plain text title and one-word body (or an optional short meaning); it cannot force every Android skin to use an identical solid background.
- Local notifications are scheduled on-device for a rolling 30-day window and refreshed when Wordly is opened or notification settings change. Delivery time can be delayed by Android power-management settings; this implementation does not request exact-alarm access.
- The widget's saved candidate pool contains up to 180 words from the currently available local catalogue, plus the current word. It can rotate while the app is closed, but it cannot fetch new remote vocabulary while the app is not running. Opening Wordly syncs the current day's live Home word back into the widget.
- Guest settings and widget snapshots are local to the device. Signed-in settings continue to use the app's existing account-sync behaviour; each Android device maintains its own launcher widget and scheduled notifications.

## Verification status

Completed static checks in this environment: 85 TypeScript/TSX files parsed without syntax diagnostics, the package manifest parsed as JSON, all 13 Android XML resources parsed, Java-to-resource references were checked, and the Capacitor asset-copy script passed a simulated output-folder test. This is not a full type-check or production build.

The full Vite build, npm test suite and Android Gradle build were not run because project dependencies were not installed and this environment has no Android SDK/Gradle. A real install/run test on a device or emulator is still required. This archive is source code, not a tested APK.
