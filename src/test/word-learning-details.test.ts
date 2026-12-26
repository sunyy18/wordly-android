import { describe, expect, it } from "vitest";

import { getWordUsageDetails } from "@/lib/word-learning-details";
import { VOCABULARY } from "@/lib/worldly-data";

describe("Wordly real-life usage notes", () => {
  it("provides collocations, word forms, register and common mistakes for each vocabulary entry", () => {
    for (const word of VOCABULARY) {
      const details = getWordUsageDetails(word.id);
      expect(details).not.toBeNull();
      expect(details?.collocations.length).toBeGreaterThan(0);
      expect(details?.forms.length).toBeGreaterThan(0);
      expect(details?.register.length).toBeGreaterThan(10);
      expect(details?.commonMistake.length).toBeGreaterThan(10);
    }
  });
});
