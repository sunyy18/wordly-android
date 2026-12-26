import { describe, expect, it } from "vitest";

import { countLearnedOnDate, countReelViewsOnDate, getLearningStreak, getLocalDateKey } from "@/lib/learning-stats";

describe("Wordly learning statistics", () => {
  it("uses local calendar dates", () => {
    expect(getLocalDateKey(new Date(2026, 10, 4))).toBe("2026-11-04");
  });

  it("counts distinct words learned on a day", () => {
    expect(countLearnedOnDate(["ephemeral@2026-11-04", "candid@2026-11-04", "ephemeral@2026-11-04", "candid@2026-11-03"], "2026-11-04")).toBe(2);
  });

  it("counts each reel word once per day even when revisited", () => {
    expect(countReelViewsOnDate(["ephemeral@2026-11-04", "candid@2026-11-04", "ephemeral@2026-11-04", "candid@2026-11-03"], "2026-11-04")).toBe(2);
  });

  it("calculates a consecutive streak including today", () => {
    const today = new Date(2026, 10, 4);
    expect(getLearningStreak(["ephemeral@2026-11-04", "candid@2026-11-03", "nuance@2026-11-02"], today)).toBe(3);
  });

  it("continues from yesterday when today has no activity yet", () => {
    const today = new Date(2026, 10, 4);
    expect(getLearningStreak(["candid@2026-11-03", "nuance@2026-11-02"], today)).toBe(2);
  });

  it("returns zero when there is no current streak", () => {
    expect(getLearningStreak(["old-word@2026-10-01"], new Date(2026, 10, 4))).toBe(0);
  });
});
