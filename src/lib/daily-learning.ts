import type { Difficulty, VocabularyWord } from "@/lib/worldly-data";

export const LEARNER_PROFILE_KEY = "worldly-local-learner-id-v1";

export function getOrCreateLearnerId(): string {
  if (typeof window === "undefined") return "worldly-server-profile";
  try {
    const saved = window.localStorage.getItem(LEARNER_PROFILE_KEY);
    if (saved && saved.length >= 8) return saved;
    const created = typeof window.crypto?.randomUUID === "function"
      ? window.crypto.randomUUID()
      : `learner-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
    window.localStorage.setItem(LEARNER_PROFILE_KEY, created);
    return created;
  } catch {
    return `temporary-${Date.now().toString(36)}`;
  }
}

function hashText(value: string): number {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function seededShuffle<T>(items: readonly T[], seed: string): T[] {
  const result = [...items];
  let state = hashText(seed) || 1;
  for (let index = result.length - 1; index > 0; index -= 1) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const swapIndex = state % (index + 1);
    [result[index], result[swapIndex]] = [result[swapIndex]!, result[index]!];
  }
  return result;
}

export interface DailyLearningOptions {
  learnerId: string;
  dateKey: string;
  dailyGoal: number;
  interests: string[];
  level: Difficulty;
  discoveredIds?: string[];
  discoveredTerms?: string[];
  assignedIds?: string[];
  extraPracticeCount?: number;
}

export interface DailyLearningSet {
  reelWords: VocabularyWord[];
  extraPracticeWords: VocabularyWord[];
  exploreWords: VocabularyWord[];
  seed: string;
}

/**
 * Creates a repeatable daily assignment for one local learner profile.
 * The same learner sees the same set throughout a calendar day; another
 * profile or a new day receives a different order and, when possible, new words.
 */
export function createDailyLearningSet(
  catalogue: readonly VocabularyWord[],
  options: DailyLearningOptions,
): DailyLearningSet {
  if (catalogue.length === 0) return { reelWords: [], extraPracticeWords: [], exploreWords: [], seed: `${options.learnerId}:${options.dateKey}` };

  const seed = `${options.learnerId}:${options.dateKey}`;
  const preferred = new Set(options.interests);
  const discovered = new Set((options.discoveredIds ?? []).map((id) => id.toLowerCase()));
  const discoveredTerms = new Set((options.discoveredTerms ?? []).map((term) => term.toLowerCase().replace(/[^a-z0-9]+/g, "").trim()).filter(Boolean));
  const pinnedIds = new Set((options.assignedIds ?? []).map((id) => id.toLowerCase()));
  const pinned = [...pinnedIds]
    .map((id) => catalogue.find((word) => word.id.toLowerCase() === id))
    .filter((word): word is VocabularyWord => Boolean(word));

  // Never recycle a word already discovered by this learner. Today's pinned
  // assignment is the only exception, so viewing a word does not reshuffle the
  // remaining cards during the same session/day.
  const available = catalogue.filter((word) => {
    const wordKey = word.word.toLowerCase().replace(/[^a-z0-9]+/g, "").trim();
    const alreadyDiscovered = discovered.has(word.id.toLowerCase()) || discoveredTerms.has(wordKey);
    return !alreadyDiscovered || pinnedIds.has(word.id.toLowerCase());
  });
  const shuffled = seededShuffle(available, seed);
  const order = new Map(shuffled.map((word, index) => [word.id, index]));

  const ranked = [...available].sort((left, right) => {
    const isDailyFriendly = (cat: string) =>
      cat === "Everyday English" || cat === "Communication & Speaking" || cat === "Modern Slang & Expressions";
    const score = (word: VocabularyWord) =>
      (preferred.has(word.category) ? 100 : 0)
      + (word.difficulty === options.level ? 24 : 0)
      + (word.hindi && word.example ? 18 : word.english && !word.english.includes("— tap to load") ? 6 : 0)
      + (word.popularity >= 89 ? 14 : word.popularity >= 84 ? 6 : 0)
      + (isDailyFriendly(word.category) ? 8 : 0);
    const difference = score(right) - score(left);
    return difference || (order.get(left.id) ?? 0) - (order.get(right.id) ?? 0);
  });

  const requestedReelCount = Math.max(1, Math.trunc(options.dailyGoal) || 1);
  const requestedExtraCount = Math.max(0, Math.min(12, Math.trunc(options.extraPracticeCount ?? 6)));
  const targetCount = Math.min(available.length, requestedReelCount + requestedExtraCount);
  const assigned = [...pinned, ...ranked.filter((word) => !pinnedIds.has(word.id.toLowerCase()))].slice(0, targetCount);
  const reelWords = assigned.slice(0, requestedReelCount);
  const extraPracticeWords = assigned.slice(requestedReelCount);

  return {
    reelWords,
    extraPracticeWords,
    exploreWords: assigned,
    seed,
  };
}
