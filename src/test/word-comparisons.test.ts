import { describe, expect, it } from "vitest";
import { compareCustomWords, findPreloadedComparison, PRELOADED_COMPARISONS } from "@/lib/word-comparisons";
import { VOCABULARY } from "@/lib/worldly-data";

describe("Wordly word comparisons", () => {
  it("provides at least 12 complete preloaded comparison pairs with easy common examples", () => {
    expect(PRELOADED_COMPARISONS.length).toBeGreaterThanOrEqual(12);
    for (const pair of PRELOADED_COMPARISONS) {
      expect(pair.left.length).toBeGreaterThan(1);
      expect(pair.right.length).toBeGreaterThan(1);
      expect(pair.leftMeaning.length).toBeGreaterThan(8);
      expect(pair.rightMeaning.length).toBeGreaterThan(8);
      expect(pair.keyDifference.length).toBeGreaterThan(10);
      expect(pair.easyCommonExample.length).toBeGreaterThan(15);
    }
  });

  it("finds preloaded comparisons regardless of word order", () => {
    const forward = findPreloadedComparison("Empathy", "Sympathy");
    const reverse = findPreloadedComparison("sympathy", "empathy");
    expect(forward?.left).toBe("Empathy");
    expect(reverse?.left).toBe("Sympathy");
    expect(reverse?.right).toBe("Empathy");
  });

  it("compares any two local catalogue words offline", async () => {
    const result = await compareCustomWords("Lucid", "Ephemeral", VOCABULARY);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.pair.left).toBe("Lucid");
      expect(result.pair.right).toBe("Ephemeral");
      expect(result.pair.keyDifference.length).toBeGreaterThan(12);
      expect(result.pair.easyCommonExample.length).toBeGreaterThan(12);
    }
  });
});
