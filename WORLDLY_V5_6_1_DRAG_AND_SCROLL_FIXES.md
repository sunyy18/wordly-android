# Worldly V5.6.1 — Drag-and-drop and nested scroll restoration

- Sentence Builder word tiles can be dragged into the answer area on touch and pointer devices; dropping onto an existing answer tile inserts at that position. Dragging an answer tile back to the word bank removes it from the sentence. Tapping remains available as an accessible fallback.
- Nested pages open at their own top. Returning to a parent section restores its previous scroll position. Scroll positions are held in memory for the current app session.
- Learning data and existing local-storage keys are unchanged.

## QA notes
- Source syntax and archive integrity checks are run for this package. A full browser/device interaction test is still required on the user's phone.
