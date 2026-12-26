import { describe, expect, it } from "vitest";
import { createDailyLearningSet, seededShuffle } from "@/lib/daily-learning";
import { VOCABULARY } from "@/lib/worldly-data";

describe("personalised daily learning set", () => {
  it("keeps a learner's daily set stable for the same profile and date", () => {
    const options = { learnerId: "learner-a", dateKey: "2026-12-05", dailyGoal: 8, interests: ["Everyday English"], level: "Beginner" as const, extraPracticeCount: 5 };
    const first = createDailyLearningSet(VOCABULARY, options);
    const second = createDailyLearningSet(VOCABULARY, options);
    expect(first.reelWords.map((word) => word.id)).toEqual(second.reelWords.map((word) => word.id));
    expect(first.extraPracticeWords.map((word) => word.id)).toEqual(second.extraPracticeWords.map((word) => word.id));
  });

  it("changes the assigned order across learner profiles", () => {
    const shared = { dateKey: "2026-12-05", dailyGoal: 8, interests: [], level: "Intermediate" as const, extraPracticeCount: 5 };
    const first = createDailyLearningSet(VOCABULARY, { ...shared, learnerId: "learner-a" });
    const second = createDailyLearningSet(VOCABULARY, { ...shared, learnerId: "learner-b" });
    expect(first.reelWords.map((word) => word.id)).not.toEqual(second.reelWords.map((word) => word.id));
  });


  it("keeps today's assigned reel stable when online words are added later", () => {
    const options = { learnerId: "learner-a", dateKey: "2026-12-08", dailyGoal: 8, interests: [], level: "Intermediate" as const, extraPracticeCount: 5 };
    const initial = createDailyLearningSet(VOCABULARY, options);
    const addedOnlineWord = { ...VOCABULARY[0]!, id: "online-extra", word: "Online Extra" };
    const expanded = createDailyLearningSet([...VOCABULARY, addedOnlineWord], {
      ...options,
      assignedIds: initial.exploreWords.map((word) => word.id),
    });
    expect(expanded.reelWords.map((word) => word.id)).toEqual(initial.reelWords.map((word) => word.id));
    expect(expanded.extraPracticeWords.map((word) => word.id)).toEqual(initial.extraPracticeWords.map((word) => word.id));
  });

  it("changes the daily set on a new date", () => {
    const shared = { learnerId: "learner-a", dailyGoal: 8, interests: [], level: "Intermediate" as const, extraPracticeCount: 5 };
    const first = createDailyLearningSet(VOCABULARY, { ...shared, dateKey: "2026-12-05" });
    const next = createDailyLearningSet(VOCABULARY, { ...shared, dateKey: "2026-12-06" });
    expect(first.reelWords.map((word) => word.id)).not.toEqual(next.reelWords.map((word) => word.id));
  });

  it("prefers selected categories and avoids previously assigned words when possible", () => {
    const first = createDailyLearningSet(VOCABULARY, {
      learnerId: "learner-a", dateKey: "2026-12-05", dailyGoal: 5,
      interests: ["Professional English"], level: "Intermediate",
      discoveredIds: VOCABULARY.filter((word) => word.category !== "Professional English").map((word) => word.id),
      extraPracticeCount: 3,
    });
    expect(first.exploreWords.every((word) => word.category === "Professional English")).toBe(true);
  });


  it("never reassigns a previously discovered word to a later day", () => {
    const discovered = VOCABULARY.slice(0, 12).map((word) => word.id);
    const next = createDailyLearningSet(VOCABULARY, {
      learnerId: "learner-no-repeat", dateKey: "2026-12-09", dailyGoal: 8,
      interests: [], level: "Intermediate", discoveredIds: discovered, extraPracticeCount: 5,
    });
    expect(next.exploreWords.some((word) => discovered.includes(word.id))).toBe(false);
  });

  it("avoids direct synonyms of words the learner has already discovered", () => {
    const firstWord = VOCABULARY[0]!;
    const synonym = firstWord.synonyms[0];
    if (!synonym) return;
    const catalogue = [
      ...VOCABULARY,
      { ...firstWord, id: "synonym-test-entry", word: synonym, synonyms: [] },
    ];
    const next = createDailyLearningSet(catalogue, {
      learnerId: "learner-synonym", dateKey: "2026-12-09", dailyGoal: 8,
      interests: [], level: "Intermediate", discoveredIds: [firstWord.id],
      discoveredTerms: [firstWord.word, ...firstWord.synonyms],
    });
    expect(next.exploreWords.some((word) => word.id === "synonym-test-entry")).toBe(false);
  });

  it("does not recycle any word when the learner has exhausted the supplied catalogue", () => {
    const exhausted = createDailyLearningSet(VOCABULARY, {
      learnerId: "learner-exhausted", dateKey: "2026-12-09", dailyGoal: 8,
      interests: [], level: "Intermediate", discoveredIds: VOCABULARY.map((word) => word.id),
    });
    expect(exhausted.reelWords).toHaveLength(0);
    expect(exhausted.extraPracticeWords).toHaveLength(0);
  });

  it("returns a new deterministic shuffle without mutating the input", () => {
    const input = ["a", "b", "c", "d"];
    const shuffled = seededShuffle(input, "seed");
    expect(input).toEqual(["a", "b", "c", "d"]);
    expect([...shuffled].sort()).toEqual([...input].sort());
  });
});
