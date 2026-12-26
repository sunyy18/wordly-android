import { describe, expect, it } from "vitest";
import { getXpProgress, getXpRank } from "@/lib/xp-system";

describe("Wordly XP progression", () => {
  it("starts every learner at Word Starter", () => {
    expect(getXpRank(0).title).toBe("Word Starter");
  });
  it("promotes learners at the configured XP thresholds", () => {
    expect(getXpRank(100).title).toBe("Word Explorer");
    expect(getXpRank(250).title).toBe("Word Builder");
    expect(getXpRank(500).title).toBe("Word Enthusiast");
    expect(getXpRank(850).title).toBe("Word Expert");
    expect(getXpRank(1300).title).toBe("Word Master");
  });
  it("calculates progress to the next rank", () => {
    expect(getXpProgress(50)).toMatchObject({ current: 50, needed: 100, remaining: 50, percent: 50 });
  });
});
