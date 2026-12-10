# Wordly V5.9.4 — Manual test checklist

## Daily discovery goal
- [ ] Fresh guest profile enters Home and the first visible word changes the counter from `0/goal` to `1/goal`.
- [ ] Scroll to the next word; the counter increases by one after the slide becomes visible.
- [ ] Scroll backwards to a word already seen today; the count does not increase.
- [ ] Scroll through the full daily reel; the completion popup shows the exact distinct-word count and the selected daily goal.
- [ ] Close and reopen Wordly on the same local date; today's count is restored.
- [ ] Change the daily goal; the displayed denominator updates without duplicating viewed-word counts.
- [ ] Let a fresh online batch load while Home is open; the current day's assigned reel does not reshuffle.

## Account deletion
- [ ] Signed-in user opens Settings → Account → Delete account.
- [ ] The confirmation contains only Cancel and Continue; it does not ask for a password or open a Google account selector.
- [ ] A recently authenticated test account presses Continue; Firebase Auth account and its `/users/{uid}` Firestore document are removed.
- [ ] Test an old session that triggers `auth/requires-recent-login`; the app must show a clear message and must not claim that deletion succeeded.
- [ ] After successful deletion, the app returns to the first-run/auth flow and does not restore the deleted local account state.

## Word discovery and practice
- [ ] New user chooses categories; daily Home assignment reflects those interests and level.
- [ ] Two separate profiles receive stable but separately seeded daily assignments. Some overlap is possible because the public word index is shared.
- [ ] Word of the Day changes with the daily assignment.
- [ ] Explore category view includes category-matched bundled and remotely discovered words when online.
- [ ] Explore search checks local words plus online spelling/meaning suggestions.
- [ ] Search for a Hindi meaning; verify that online matching works when the translation service is available.
- [ ] Verify search results remain usable if online services fail, with local/cached words still available.
- [ ] Daily quiz and other word practice use the current assigned word bank.
- [ ] Conversation Practice shows 24 role-play options and uses words from the current daily practice bank.

## Validation status for this source package
- Targeted TypeScript checking passed for the new and modified vocabulary/daily-learning utility modules.
- TypeScript parser check passed for all 83 `.ts` and `.tsx` source files.
- Pure logic checks passed for unique daily-view counting, stable daily assignments after online vocabulary is added, and all 24 conversation templates.
- Full dependency installation timed out in this environment, so `npm test`, the complete project type-check and `npm run build` were not run. Complete those checks and the manual checklist before release.
