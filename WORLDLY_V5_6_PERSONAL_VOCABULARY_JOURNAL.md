# Worldly V5.6 — Personal Vocabulary Journal

## What's new
- Added a Vocabulary Journal entry point in the Practice feature grid.
- Learners can attach a personal meaning, their own example sentence, and private notes/useful expressions to any word in the built-in vocabulary.
- The official Worldly English and Hindi definitions are shown separately from learner-written content.
- Entries can be searched, edited, and deleted.
- Journal data is stored locally in the browser under `worldly-personal-vocabulary-journal-v1`.
- The journal has empty, search-no-results, save-error, and populated states; inputs have length limits and accessible labels.

## Data and privacy
This release uses browser localStorage only. Entries do not sync between devices or accounts. Clearing browser site data can erase the journal. No cloud backup or AI-generated feedback is included.

## Test checklist
1. Open Practice → Vocabulary journal.
2. Add a word with a personal meaning; verify save is blocked if the meaning is empty.
3. Add an example and notes; save and confirm they appear separately from the official definition.
4. Search by word and by text inside an entry.
5. Edit an entry and confirm the updated content persists after refresh.
6. Delete an entry and confirm it disappears after refresh.
7. Check light and dark themes and narrow mobile widths.
8. Confirm Back to Practice returns to the Practice home without changing the selected main tab.
