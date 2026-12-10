# Worldly V5.2.3 — Card redesign and Practice navigation fix

- Fixed Explore mobile grid: every chapter card now occupies the full available width; the old first-card span no longer creates an implicit empty grid column.
- Replaced decorative gradient/orb chapter covers with editorial full-width cards, a left colour rule, simple icon tile, chapter number, title, and word count.
- Explore card fills are solid colours in light and dark themes. Decorative large circles and gradients were removed.
- Harmonised major app cards with a consistent solid-surface design language; legacy daily-word and profile-overview card gradients are flattened too.
- Practice tab now opens its hub immediately. The delayed full-screen practice intro overlay was removed so it cannot cover or delay the destination.
- Entering Practice clears stale quiz, revision, and speaking-session state so a prior activity cannot prevent the Practice hub from appearing.
- Local persisted-state hydration now normalises arrays and object records to safe defaults to avoid render crashes from malformed/legacy saved data.
- App version marker updated to 5.2.3.
