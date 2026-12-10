# Worldly V5.1 — QA checklist

Use this checklist on a device after opening the updated project.

## 1. Existing experience and migration
- Open V5.1 using a browser profile that already contains V5.0 Wordly data.
- Confirm the name, theme, daily goal, interests, saved words, Known words and collections remain.
- Confirm the four tabs remain Home, Explore, Practice and Profile.
- Confirm Home still stops at the selected daily reel goal and Explore still shows the full vocabulary.
- Confirm the warm paper light Home background and soft charcoal-plum dark Home background remain.
- Confirm Save and Known stay circular, vertically stacked at the lower-right, and do not overlap the word content.

## 2. Word of the Day and usage
- Open Explore and open the Word of the Day.
- Open different word details and confirm collocations, word forms, register/context and common mistake appear.
- Confirm the Usage section has content for all current 27 words.

## 3. Daily test and recap
- Swipe through some Home words.
- Open Practice and confirm Words seen matches the unique words viewed today.
- Start Daily Vocabulary Test and confirm its questions come only from words viewed in today's Home reel.
- Complete it and confirm the score appears in the Daily Recap.
- Try starting the daily test again on the same local date; the app should explain it has already been completed.

## 4. Smart Revision and mastery
- Mark a word Known. It should become due for a first review tomorrow, but it must not instantly become Mastered.
- Start Smart Revision when words are due, reveal the meaning, then choose Again / Hard / Good / Easy.
- Again should place the word in Weak Words and schedule it for the next day.
- Hard, Good and Easy count as successful recall; Good/Easy use longer intervals than a missed recall.
- After repeated successful recall, check that the word moves through Learning, Familiar and eventually Mastered.
- Confirm Profile insights change after quizzes and revision attempts.

## 5. Pronunciation
- Open Pronunciation Practice.
- Test Normal speed and Slow speed.
- Grant microphone permission and test recognition on browsers that support SpeechRecognition.
- If recognition is unsupported or permission is denied, confirm the app displays a useful message and text-to-speech still works.

## 6. Search, sharing and offline
- Search in Explore and confirm top suggestions contain vocabulary only.
- Search in Settings and confirm results are Settings options only; no vocabulary entries should appear.
- Open a word and create a shareable PNG card; verify it downloads or opens the native share sheet.
- Open Wordly online once on localhost or HTTPS, select offline packs in Settings, and save them.
- Turn off the network and reload. Confirm the cached app shell and assets open where browser storage permits.

## Notes
- All learning records are stored locally in this browser profile. Clearing site data can remove them.
- Microphone recognition varies by browser and is not accent or phoneme scoring.
- Offline support requires a secure context, first online load, browser service-worker support and available storage.

## V5.1.2 device verification

- [ ] Home word content sits slightly lower; category/difficulty labels do not overlap the streak control.
- [ ] Save and Known buttons remain at their existing bottom-right positions and do not shift.
- [ ] Speaking Practice shows the redesigned layout without browser-capability footnotes.
- [ ] Home daily goal remains `0 / selected goal` when words are only viewed.
- [ ] Marking a word Known increments remembered-word progress; undoing it decrements today's count.
- [ ] Correct practice answers increment remembered-word progress.
- [ ] After meeting the goal, reaching the final Home word opens the completion dialog.
- [ ] Explore and Practice buttons in the completion dialog navigate to the correct tabs.
- [ ] Pull-to-refresh indicator floats separately above content with a clear gap.
- [ ] Loader shows three dots with no surrounding capsule, tile or border.

## V5.1.3 focused regression checks
- [ ] Home word group (difficulty/category through Similar/Opposite) is visibly lower and remains horizontally centred.
- [ ] Save and Known circles remain in their previous bottom-right positions.
- [ ] Speaking Practice uses the redesigned clean screen and contains no microphone-support disclaimer paragraph.
- [ ] Home goal counter starts at 0 and increments only when a distinct word is marked Known or correctly recalled today; scrolling/viewing alone does not increment it.
- [ ] When the goal is met, the completion dialog appears after reaching the last Home word and its two actions open Explore and Practice respectively.
- [ ] Refresh indicator floats above content without taking up a row or touching the first card border.
- [ ] Global loader shows three dots with no surrounding panel.
- [ ] Daily goal cannot exceed the currently available vocabulary count.
