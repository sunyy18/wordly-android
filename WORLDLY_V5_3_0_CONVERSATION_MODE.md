# Worldly V5.3.0 — Real-life Conversation Mode

## Added
- A new Real-life Conversation activity inside the Practice tab.
- Four guided situations: meeting someone new, ordering at a café, asking for directions, and a simple interview.
- Three response turns per situation, with a text reply field, a situation-specific intent, and a natural example answer.
- Short coaching notes explain how to make a reply sound more natural.
- Completed situations and best session scores are stored locally in the browser.
- A dedicated regression test covers the deterministic response-check helper.

## Important behaviour and limitations
- This is a guided, scripted practice activity, not a live AI chat.
- Replies are evaluated with transparent keyword/phrase matching against the turn's learning goal. This checks relevance, not grammar quality, fluency, or pronunciation.
- No audio is recorded and no external API is called.
- Conversation progress uses localStorage on this device and is not synchronised across devices.

## Scope protection
- Existing Home, Explore, Profile, settings, daily goal, and bottom navigation implementations were not redesigned.
- The new entry point is added only inside Practice.
