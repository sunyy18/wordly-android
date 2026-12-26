import { describe, expect, it } from "vitest";
import { assessConversationReply } from "@/lib/conversation-practice";

describe("real-life conversation reply checks", () => {
  it("accepts a relevant answer even when punctuation and case differ", () => {
    expect(assessConversationReply("Could I get a COFFEE, please?!", ["could i get", "coffee"])).toBe(true);
  });

  it("does not accept an unrelated answer", () => {
    expect(assessConversationReply("I like watching films", ["could i have", "coffee", "tea"])).toBe(false);
  });

  it("accepts natural alternatives for an introduction", () => {
    expect(assessConversationReply("I'm a student.", ["my name", "i'm", "i am"])).toBe(true);
  });
});
