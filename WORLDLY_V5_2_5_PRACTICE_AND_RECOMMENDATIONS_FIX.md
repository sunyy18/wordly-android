# Worldly V5.2.5 — Practice render fix and Explore recommendation cards

## Confirmed Practice root cause
The Practice recap referenced `todayLearnedCount`, but no variable with that name existed in the route. This caused a `ReferenceError` during `renderPractice()` and prevented the Practice tab from rendering.

The recap now uses the already-derived `todayGoalCount` (unique words explicitly marked Known today). A defensive render wrapper also displays a retry state instead of allowing an unexpected synchronous error in the Practice renderer to blank the application.

## Explore recommendation cards
The three “Recommended next” word rows are now dedicated cards with improved hierarchy: small index/category metadata, prominent word title, two-line definition, difficulty/mastery metadata and a consistent trailing arrow. The cards use three flat cool solid colours without gradients, borders or divider lines.

## Scope
Only the Explore recommended-word cards and Practice rendering were changed in this update. Other Explore category cards and the navigation bar were not redesigned.
