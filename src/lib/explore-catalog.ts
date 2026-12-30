import type { VocabularyCategory, VocabularyWord } from "@/lib/worldly-data";

export interface WalletSpotlightItem {
  wordId: string;
  word: string;
  hint: string;
}

export interface ExploreCardDef {
  id: string;
  deckNumber: string;
  title: string;
  subtitle: string;
  watermark: string;
  spotlights: readonly WalletSpotlightItem[];
  bgTop: string;
  bgBottom: string;
  textColor: string;
  mutedColor: string;
  hairlineColor: string;
  surfaceTint: string;
  ctaBg: string;
  ctaFg: string;
  watermarkColor: string;
  categories: readonly VocabularyCategory[];
  featuredWordIds: readonly string[];
}

export const EXPLORE_WALLET_DECKS: readonly ExploreCardDef[] = [
  {
    id: "daily-talk",
    deckNumber: "01",
    title: "Daily Talk",
    subtitle: "Honest, never blunt",
    watermark: "Aa",
    spotlights: [
      { wordId: "candid", word: "Candid", hint: "Honest & direct" },
      { wordId: "genuine", word: "Genuine", hint: "Sincere & real" },
      { wordId: "rapport", word: "Rapport", hint: "Warm natural trust" },
    ],
    bgTop: "#BC452E",
    bgBottom: "#94301D",
    textColor: "#FFF9F2",
    mutedColor: "#FDE3D1",
    hairlineColor: "rgba(255, 249, 242, 0.22)",
    surfaceTint: "rgba(255, 249, 242, 0.12)",
    ctaBg: "#FFF9F2",
    ctaFg: "#8D2A18",
    watermarkColor: "rgba(255, 249, 242, 0.10)",
    categories: ["Everyday English", "Communication & Speaking"],
    featuredWordIds: ["candid", "genuine", "rapport", "effortless", "reliable", "practical", "convey", "clarify"],
  },
  {
    id: "slang-vibes",
    deckNumber: "02",
    title: "Slang & Vibes",
    subtitle: "What people actually say",
    watermark: "“",
    spotlights: [
      { wordId: "sonder", word: "Sonder", hint: "Everyone has a vivid life" },
      { wordId: "lowkey", word: "Lowkey", hint: "Quietly & subtly" },
      { wordId: "vibe", word: "Vibe", hint: "Mood of a room" },
    ],
    bgTop: "#F2BE4F",
    bgBottom: "#DDA632",
    textColor: "#1E160D",
    mutedColor: "#4A3618",
    hairlineColor: "rgba(30, 22, 13, 0.16)",
    surfaceTint: "rgba(30, 22, 13, 0.08)",
    ctaBg: "#1E160D",
    ctaFg: "#FFF8EB",
    watermarkColor: "rgba(30, 22, 13, 0.08)",
    categories: ["Modern Slang & Expressions"],
    featuredWordIds: ["sonder", "lowkey", "vibe", "ghosting", "legit", "nonchalant"],
  },
  {
    id: "career-interviews",
    deckNumber: "03",
    title: "Career & Calls",
    subtitle: "Sound sharp in any room",
    watermark: "§",
    spotlights: [
      { wordId: "pragmatic", word: "Pragmatic", hint: "Focused on what works" },
      { wordId: "leverage", word: "Leverage", hint: "Smart advantage" },
      { wordId: "concise", word: "Concise", hint: "Clear in few words" },
    ],
    bgTop: "#2650D4",
    bgBottom: "#19379E",
    textColor: "#F5F8FF",
    mutedColor: "#D5E2FF",
    hairlineColor: "rgba(245, 248, 255, 0.22)",
    surfaceTint: "rgba(245, 248, 255, 0.12)",
    ctaBg: "#F5F8FF",
    ctaFg: "#173396",
    watermarkColor: "rgba(245, 248, 255, 0.10)",
    categories: ["Professional English"],
    featuredWordIds: ["pragmatic", "leverage", "concise", "articulate", "initiative", "versatile", "tactful", "diligent"],
  },
  {
    id: "mindset-stoic",
    deckNumber: "04",
    title: "Stoic Mindset",
    subtitle: "Calm under heavy pressure",
    watermark: "Ω",
    spotlights: [
      { wordId: "equanimity", word: "Equanimity", hint: "Mental balance in stress" },
      { wordId: "resilient", word: "Resilient", hint: "Quick bounce back" },
      { wordId: "solitude", word: "Solitude", hint: "Peaceful alone time" },
    ],
    bgTop: "#25594A",
    bgBottom: "#183D32",
    textColor: "#F2F9F6",
    mutedColor: "#CBE6DC",
    hairlineColor: "rgba(242, 249, 246, 0.22)",
    surfaceTint: "rgba(242, 249, 246, 0.11)",
    ctaBg: "#F2F9F6",
    ctaFg: "#163B30",
    watermarkColor: "rgba(242, 249, 246, 0.10)",
    categories: ["Personality & Emotions"],
    featuredWordIds: ["equanimity", "resilient", "solitude", "composed", "placid", "prudent", "mindful", "tenacious"],
  },
  {
    id: "exams-ielts",
    deckNumber: "05",
    title: "Exams & IELTS",
    subtitle: "High-band essay winners",
    watermark: "¶",
    spotlights: [
      { wordId: "nuance", word: "Nuance", hint: "Subtle shade of meaning" },
      { wordId: "pivotal", word: "Pivotal", hint: "Crucial turning point" },
      { wordId: "cogent", word: "Cogent", hint: "Logically convincing" },
    ],
    bgTop: "#7E2D54",
    bgBottom: "#5A1B39",
    textColor: "#FDF4F8",
    mutedColor: "#F2D2E1",
    hairlineColor: "rgba(253, 244, 248, 0.22)",
    surfaceTint: "rgba(253, 244, 248, 0.12)",
    ctaBg: "#FDF4F8",
    ctaFg: "#581937",
    watermarkColor: "rgba(253, 244, 248, 0.10)",
    categories: ["IELTS Vocabulary", "Academic Vocabulary", "Competitive Exams"],
    featuredWordIds: ["nuance", "pivotal", "coherent", "cogent", "mitigate", "substantial", "inevitable", "prevalent"],
  },
  {
    id: "stop-saying-very",
    deckNumber: "06",
    title: "No More “Very”",
    subtitle: "1-word power swaps",
    watermark: "→",
    spotlights: [
      { wordId: "elated", word: "Elated", hint: "instead of very happy" },
      { wordId: "lucid", word: "Lucid", hint: "instead of very clear" },
      { wordId: "ephemeral", word: "Ephemeral", hint: "instead of very brief" },
    ],
    bgTop: "#EADCC6",
    bgBottom: "#D9C4A4",
    textColor: "#241B12",
    mutedColor: "#574431",
    hairlineColor: "rgba(36, 27, 18, 0.16)",
    surfaceTint: "rgba(36, 27, 18, 0.075)",
    ctaBg: "#241B12",
    ctaFg: "#FAF4EA",
    watermarkColor: "rgba(36, 27, 18, 0.08)",
    categories: ["Advanced English", "Creative & Literary Words"],
    featuredWordIds: ["elated", "lucid", "ephemeral", "meticulous", "vivid", "resolute", "succinct", "mellifluous"],
  },
];

export const ALL_EXPLORE_CARDS: readonly ExploreCardDef[] = EXPLORE_WALLET_DECKS;

const LEGACY_DECK_ALIAS: Record<string, string> = {
  "cold-sharp": "stop-saying-very",
  "debate-logic": "exams-ielts",
  "tech-strategy": "career-interviews",
  "word-origins": "stop-saying-very",
  "confidence-edge": "mindset-stoic",
  "real-feelings": "mindset-stoic",
  "deep-focus": "exams-ielts",
  "smooth-texting": "slang-vibes",
  "storytelling": "stop-saying-very",
  "quick-essentials": "daily-talk",
};

export function findExploreCard(selected: string | null): ExploreCardDef | null {
  if (!selected) return null;
  const resolvedId = LEGACY_DECK_ALIAS[selected] ?? selected;
  return (
    EXPLORE_WALLET_DECKS.find((card) => card.id === resolvedId) ??
    EXPLORE_WALLET_DECKS.find((card) => card.categories.includes(selected as VocabularyCategory)) ??
    null
  );
}

export function getExploreCardWords(
  card: ExploreCardDef,
  catalogue: readonly VocabularyWord[],
  catalogueById: ReadonlyMap<string, VocabularyWord>,
  difficulty: string,
): VocabularyWord[] {
  const seen = new Set<string>();
  const prioritized: VocabularyWord[] = [];

  for (const wid of card.featuredWordIds) {
    const found = catalogueById.get(wid);
    if (!found || seen.has(found.id)) continue;
    if (difficulty !== "All levels" && found.difficulty !== difficulty) continue;
    seen.add(found.id);
    prioritized.push(found);
  }

  const catSet = new Set<string>(card.categories);
  const rest: VocabularyWord[] = [];
  for (let i = 0; i < catalogue.length; i += 1) {
    const word = catalogue[i]!;
    if (seen.has(word.id) || !catSet.has(word.category)) continue;
    if (difficulty !== "All levels" && word.difficulty !== difficulty) continue;
    seen.add(word.id);
    rest.push(word);
  }

  return [...prioritized, ...rest];
}

export const TONE_DIAL_LABELS = ["Casual", "Sharp", "Formal", "Cold", "Rare"] as const;
export type ToneDialLabel = (typeof TONE_DIAL_LABELS)[number];

export interface ToneDialLadder {
  id: string;
  baseWord: string;
  /** Exactly 5 real CORE_VOCABULARY word IDs aligned to Casual, Sharp, Formal, Cold, Rare */
  wordIds: readonly [string, string, string, string, string];
}

export const TONE_DIAL_LADDERS: readonly ToneDialLadder[] = [
  { id: "honest",    baseWord: "Honest",    wordIds: ["genuine", "candid", "transparent", "forthright", "diplomatic"] },
  { id: "clear",     baseWord: "Clear",     wordIds: ["clarify", "vivid", "coherent", "lucid", "cogent"] },
  { id: "calm",      baseWord: "Calm",      wordIds: ["placid", "composed", "poised", "stoic", "equanimity"] },
  { id: "smart",     baseWord: "Smart",     wordIds: ["practical", "pragmatic", "perceptive", "prudent", "perspicacious"] },
  { id: "strong",    baseWord: "Strong",    wordIds: ["reliable", "assertive", "resilient", "resolute", "tenacious"] },
  { id: "short",     baseWord: "Short",     wordIds: ["crisp", "concise", "succinct", "laconic", "ephemeral"] },
  { id: "smooth",    baseWord: "Smooth",    wordIds: ["vibe", "effortless", "polished", "charismatic", "mellifluous"] },
  { id: "careful",   baseWord: "Careful",   wordIds: ["mindful", "attentive", "diligent", "meticulous", "fastidious"] },
  { id: "important", baseWord: "Important", wordIds: ["essential", "substantial", "pivotal", "paramount", "inevitable"] },
  { id: "happy",     baseWord: "Happy",     wordIds: ["upbeat", "radiant", "elated", "jubilant", "serendipity"] },
];
