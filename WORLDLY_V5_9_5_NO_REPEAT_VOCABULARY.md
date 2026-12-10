# Wordly V5.9.5 — Lifetime no-repeat vocabulary

## Behaviour
- A Home word is added to the learner's lifetime discovery history when it becomes visibly active.
- Future daily Home assignments filter out discovered word IDs and recorded word forms.
- Known direct synonyms are added to the excluded-term history, reducing repeated concepts when dictionary synonym data is available.
- Current-day assigned words remain pinned so the feed does not change underneath the learner.
- Online daily discovery asks Datamuse for up to 1,000 candidates per selected category query before excluding words already in the learner's history and enriching the fresh candidates.
- When no fresh candidates remain in the available catalogue, Home shows an explicit empty state rather than cycling through old words.

## Data and account scope
- Signed-in users store this history in their existing app state, which is synced to their private Firestore user document.
- Guest users store the history locally on the current device/browser only.
- Explore search is intentionally not filtered by discovery history; users can search and revisit any word.

## Honest limitation
This release prevents exact repeats and direct synonyms that are known to the app. It cannot promise that no future word will ever be semantically related to a previous word. Public word indexes and dictionary synonym lists are incomplete, and there is no universal objective definition of “similar.” A strict cross-device, multi-device allocation guarantee would require a server-side transaction/allocator rather than only client-side state.

## Manual checks
- [ ] View several Home words, close the app, and reopen it: those exact words do not appear in a later daily assignment.
- [ ] A direct synonym recorded from a viewed word is not assigned to Home later when synonym metadata is available.
- [ ] Current-day assigned words remain in the same order while the user scrolls and the history is saved.
- [ ] A second signed-in device loads the same Firestore account history before assigning new words.
- [ ] Guest mode retains no-repeat history on the same device/browser.
- [ ] Explore search can still find a previously discovered word.
- [ ] When the supplied catalogue is exhausted, Home displays the no-fresh-words state instead of recycling words.
