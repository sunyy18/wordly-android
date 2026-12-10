# Wordly V5.9.6 — XP progression and simpler onboarding

## Experience points
- First-time discovery of a word: +5 XP, once per learner per word.
- Complete a standard quiz: +10 XP, once per learner per quiz type per day.
- Each correct quiz answer: +2 XP, included in the quiz completion award.
- Complete a conversation scenario: +20 XP, once per learner per scenario.
- Complete a sentence-building exercise correctly: +10 XP, once per learner per word exercise.
- Score at least 70% in the Word Mastery test: +15 XP, once per learner per daily assignment.
- XP award event IDs are stored with learner state to prevent duplicate awards.
- XP ranks: Word Starter (0), Word Explorer (100), Word Builder (250), Word Enthusiast (500), Word Expert (850), Word Master (1300).
- XP total and next-rank progress are shown in Profile.

## Onboarding
- Replaced the two-question vocabulary diagnostic with a direct word-level choice: Beginner, Intermediate, Advanced.
- The selected level is saved to the learner profile and used by the existing daily vocabulary selection.
- Shortened onboarding headings, helper text, and choice labels.

## Validation notes
- Added unit tests for XP rank thresholds and progress calculations.
- Existing Firebase/local app-state persistence stores XP and its award log as part of learner state.
- Run the full test suite and production build before release.
