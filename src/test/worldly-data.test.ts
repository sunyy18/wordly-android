import { describe, expect, it } from "vitest";

import { getWordAt, VOCABULARY } from "@/lib/worldly-data";

describe("worldly sample vocabulary", () => {
  it("includes at least 20 vocabulary words for discovery", () => {
    expect(VOCABULARY.length).toBeGreaterThanOrEqual(75);
  });

  it("keeps each sample word unique in the feed", () => {
    expect(new Set(VOCABULARY.map(({ id }) => id)).size).toBe(VOCABULARY.length);
  });

  it("looks up words with wrapping in either direction", () => {
    expect(getWordAt(0).id).toBe("ephemeral");
    expect(getWordAt(VOCABULARY.length).id).toBe("ephemeral");
    expect(getWordAt(-1).id).toBe(VOCABULARY[VOCABULARY.length - 1]?.id);
  });
});