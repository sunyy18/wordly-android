import { describe, expect, it } from "vitest";
import { buildWordlyBackup, parseWordlyBackup } from "@/lib/backup";

describe("Wordly JSON backup export & import", () => {
  it("builds and parses a valid backup payload cleanly", () => {
    const payload = buildWordlyBackup(
      { name: "Sunny", xp: 140, saved: ["ephemeral", "lucid"], streakFreezes: 2 },
      "6.4.0",
      [{ id: "j1", word: "Lucid", note: "Clear explanation" }],
      ["lucid", "serene"],
    );
    const parsed = parseWordlyBackup(JSON.stringify(payload));
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.data.app).toBe("wordly");
      expect(parsed.data.appState.name).toBe("Sunny");
      expect(parsed.data.appState.xp).toBe(140);
      expect(parsed.data.journalEntries).toHaveLength(1);
      expect(parsed.data.searchHistory).toEqual(["lucid", "serene"]);
    }
  });

  it("rejects corrupted or non-Wordly JSON files", () => {
    expect(parseWordlyBackup("not json").ok).toBe(false);
    expect(parseWordlyBackup(JSON.stringify({ app: "other", appState: {} })).ok).toBe(false);
    expect(parseWordlyBackup(JSON.stringify({ app: "wordly" })).ok).toBe(false);
  });
});
