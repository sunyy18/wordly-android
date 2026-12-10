import { describe, expect, it } from "vitest";
import { createSentencePool, isSentenceCorrect, normaliseSentence } from "@/lib/sentence-builder";

describe("Sentence Builder", () => {
  it("normalises punctuation spacing and case without changing word order", () => {
    expect(normaliseSentence("Hello , WORLD !")).toBe("hello, world!");
    expect(isSentenceCorrect("Kindness leaves a mark.", "Kindness leaves a mark.")).toBe(true);
    expect(isSentenceCorrect("A mark leaves kindness.", "Kindness leaves a mark.")).toBe(false);
  });

  it("creates a repeatable shuffled word pool without leaving it in the original order", () => {
    const tokens = ["Learning", "takes", "time."];
    const first = createSentencePool(tokens, 42);
    const second = createSentencePool(tokens, 42);
    expect(first).toEqual(second);
    expect([...first].sort()).toEqual([...tokens].sort());
    expect(first).not.toEqual(tokens);
  });

  it("accepts a correctly reconstructed example sentence", () => {
    expect(isSentenceCorrect("A thoughtful answer can make a difference.", "A thoughtful answer can make a difference.")).toBe(true);
  });
});
