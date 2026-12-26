import { describe, expect, it } from "vitest";
import { makeDailyScenarios } from "@/components/ConversationPractice";
import { VOCABULARY } from "@/lib/worldly-data";

describe("daily conversation practice", () => {
  it("provides at least twenty distinct role-play options", () => {
    const scenarios = makeDailyScenarios(VOCABULARY.slice(0, 8), "2026-12-08");
    expect(scenarios).toHaveLength(24);
    expect(new Set(scenarios.map((scenario) => scenario.id)).size).toBe(24);
  });

  it("creates new daily option IDs for a new date", () => {
    const first = makeDailyScenarios(VOCABULARY.slice(0, 8), "2026-12-08");
    const next = makeDailyScenarios(VOCABULARY.slice(0, 8), "2026-12-09");
    expect(first[0]?.id).not.toBe(next[0]?.id);
  });
});
