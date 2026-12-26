import { describe, expect, it } from "vitest";
import { getDailyKnownWordIds, getDailyViewedWordIds } from "@/lib/daily-goal";

describe("daily goal tracking", () => {
  it("counts each different viewed word once per local day", () => {
    expect(getDailyViewedWordIds([
      "articulate@2026-12-04",
      "articulate@2026-12-04",
      "radiant@2026-12-04",
      "ephemeral@2026-12-03",
    ], "2026-12-04")).toEqual(["articulate", "radiant"]);
  });

  it("does not count empty or malformed word IDs", () => {
    expect(getDailyViewedWordIds(["@2026-12-04", "candid@2026-12-04"], "2026-12-04")).toEqual(["candid"]);
  });

  it("keeps Known marks separate from viewed-word goal tracking", () => {
    const seen = ["articulate@2026-12-04", "radiant@2026-12-04"];
    const known = ["articulate@2026-12-04"];
    expect(getDailyViewedWordIds(seen, "2026-12-04")).toHaveLength(2);
    expect(getDailyKnownWordIds(known, "2026-12-04")).toHaveLength(1);
  });
});
