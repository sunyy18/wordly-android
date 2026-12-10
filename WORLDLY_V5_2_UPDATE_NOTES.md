# Worldly V5.2.0 — Customisation, Settings and Daily Goal

## Daily goal now has one explicit meaning
- The Home goal pill displays digits only, in the form `0/10`.
- A word counts when the learner taps the double-check **Known** action on that word in Home.
- Each word ID can count only once per local calendar day.
- Quiz and Smart Revision answers do not change this goal counter.
- Tapping Known again undoes that word's mark for the current day.
- The goal-complete dialog opens after the count reaches the selected goal and the learner reaches the final word in the Home reel.
- The dialog offers direct navigation to Explore and Practice.

## Explore
- Category paths now use an editorial chapter-cover composition, category tints, numbering and a decorative ring.
- Phone layout has been adjusted to avoid spanning implicit grid columns.
- Dark mode uses deeper colour surfaces with readable text.
- Explore search remains vocabulary-only.

## Settings
- Settings now opens with category navigation: Account, Learning preferences, Appearance & customisation, Offline & storage, Privacy & safety, and About & support.
- Each category opens its own page.
- Settings search filters setting categories and controls only; it does not show vocabulary results.
- Searching for a specific appearance option, such as a font or a reel background, filters to that option inside the Appearance page.

## Appearance & customisation
- Seven reel backgrounds are available. Warm paper remains the default.
- Six accent palettes are available: Violet (default), Indigo, Rose, Teal, Amber and Ocean.
- Five font styles are available: Editorial (default), Modern, Rounded, Classic and Clean.
- Text size can be Small, Medium (default) or Large. The scale applies to the main reading content, headings and supporting copy.
- Preferences are stored with the existing local app state.
- Light mode surfaces and Explore category colours have stronger contrast.

## Privacy and information
- Added in-app Data Safety, Privacy Policy and Terms & Conditions pages.
- These pages describe the actual local-first behavior of this source version: preferences and learning progress stay in browser storage on the device; there is no Wordly account or automatic cloud sync.
- Speaking practice uses browser speech recognition when available; the browser/device provider controls its handling.
- Added Contact Us, which opens a Gmail compose URL addressed to `contactus.sunyy@gmail.com`.
- Settings displays app version **5.2.0**.

## Validation and limitations
- All TypeScript/TSX files passed TypeScript transpile syntax checks.
- Service-worker JavaScript syntax passed `node --check`.
- CSS brace balance and ZIP integrity are checked for this release.
- A full Vite production build and Vitest run were not performed in this environment because project dependencies are not installed here. Run them in the user's Termux environment only if needed.
- This policy text is product information, not a legal review by counsel.
