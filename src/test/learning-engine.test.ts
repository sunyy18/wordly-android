import { describe, expect, it } from "vitest";

import {
  createNextReviewEntry,
  getAdaptiveDifficulty,
  getMasteryLevel,
  getRecallAccuracy,
  type RecallStat,
} from "@/lib/learning-engine";

const day = new Date(2026, 11, 3, 12, 0, 0);

describe("Worldly learning engine", () => {
  it("schedules a missed word for the next day and resets the repetition streak", () => {
    const entry = createNextReviewEntry(
      { intervalDays: 8, ease: 2.4, repetitions: 3, dueDate: "2026-12-03", lastGrade: "good" },
      "again",
      day,
    );
    expect(entry.intervalDays).toBe(1);
    expect(entry.repetitions).toBe(0);
    expect(entry.dueDate).toBe("2026-12-04");
  });

  it("uses a short first interval for Good and a longer first interval for Easy", () => {
    expect(createNextReviewEntry(undefined, "good", day).intervalDays).toBe(1);
    expect(createNextReviewEntry(undefined, "easy", day).intervalDays).toBe(3);
  });

  it("keeps mastery New until there is recall evidence", () => {
    expect(getMasteryLevel(undefined)).toBe("New");
    expect(getMasteryLevel({ attempts: 1, correct: 1, streak: 1, lastOutcome: "correct", lastReviewed: "2026-12-03" })).toBe("Learning");
  });

  it("moves from Familiar to Mastered only after repeated successful recall", () => {
    expect(getMasteryLevel({ attempts: 3, correct: 3, streak: 2, lastOutcome: "correct", lastReviewed: "2026-12-03" })).toBe("Familiar");
    expect(getMasteryLevel({ attempts: 5, correct: 5, streak: 4, lastOutcome: "correct", lastReviewed: "2026-12-03" })).toBe("Mastered");
  });

  it("adapts the suggested challenge from enough recall attempts", () => {
    const strong: RecallStat = { attempts: 6, correct: 6, streak: 6, lastOutcome: "correct", lastReviewed: "2026-12-03" };
    const weak: RecallStat = { attempts: 8, correct: 2, streak: 0, lastOutcome: "incorrect", lastReviewed: "2026-12-03" };
    expect(getAdaptiveDifficulty({ a: strong, b: strong }, "Beginner")).toBe("Intermediate");
    expect(getAdaptiveDifficulty({ a: weak }, "Advanced")).toBe("Intermediate");
    expect(getAdaptiveDifficulty({}, "Intermediate")).toBe("Intermediate");
  });

  it("summarises accuracy by recall attempts rather than words marked known", () => {
    const summary = getRecallAccuracy({
      a: { attempts: 3, correct: 2, streak: 1, lastOutcome: "correct", lastReviewed: "2026-12-03" },
      b: { attempts: 1, correct: 1, streak: 1, lastOutcome: "correct", lastReviewed: "2026-12-03" },
    });
    expect(summary).toEqual({ attempts: 4, correct: 3, accuracy: 75 });
  });
});
