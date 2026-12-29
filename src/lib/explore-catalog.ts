import type { VocabularyCategory, VocabularyWord } from "@/lib/worldly-data";

export interface ExploreCardDef {
  id: string;
  kicker: string;
  title: string;
  subtitle: string;
  artSrc: string;
  iconSrc: string;
  fallbackGradient: string;
  categories: readonly VocabularyCategory[];
  featuredWordIds?: readonly string[];
}

export interface ExploreShelfDef {
  id: string;
  title: string;
  variant: "hero" | "poster";
  cards: readonly ExploreCardDef[];
}

export const EXPLORE_SHELVES: readonly ExploreShelfDef[] = [
  {
    id: "top-picks",
    title: "Top Picks for You",
    variant: "hero",
    cards: [
      {
        id: "daily-talk",
        kicker: "Made for You",
        title: "Daily Talk",
        subtitle: "Candid · Genuine · Rapport",
        artSrc: "/explore-art/daily-talk.png",
        iconSrc: "/explore-icons/daily-talk.png",
        fallbackGradient: "linear-gradient(145deg, #2563EB 0%, #1D4ED8 100%)",
        categories: ["Everyday English", "Communication & Speaking"],
        featuredWordIds: ["candid", "genuine", "rapport", "effortless", "reliable", "practical", "convey", "clarify"],
      },
      {
        id: "slang-vibes",
        kicker: "Trending",
        title: "Slang & Vibes",
        subtitle: "Lowkey · Vibe · Sonder",
        artSrc: "/explore-art/slang-vibes.png",
        iconSrc: "/explore-icons/slang-vibes.png",
        fallbackGradient: "linear-gradient(145deg, #F97316 0%, #EA580C 100%)",
        categories: ["Modern Slang & Expressions"],
        featuredWordIds: ["lowkey", "vibe", "sonder", "ghosting", "legit", "nonchalant"],
      },
      {
        id: "career-interviews",
        kicker: "Sound Sharp",
        title: "Career & Calls",
        subtitle: "Pragmatic · Leverage · Concise",
        artSrc: "/explore-art/career-interviews.png",
        iconSrc: "/explore-icons/career-interviews.png",
        fallbackGradient: "linear-gradient(145deg, #4F46E5 0%, #312E81 100%)",
        categories: ["Professional English"],
        featuredWordIds: ["pragmatic", "leverage", "concise", "articulate", "initiative", "versatile", "tactful", "diligent"],
      },
      {
        id: "cold-sharp",
        kicker: "Level Up",
        title: "Cold & Sharp",
        subtitle: "Lucid · Subtle · Ephemeral",
        artSrc: "/explore-art/cold-sharp.png",
        iconSrc: "/explore-icons/cold-sharp.png",
        fallbackGradient: "linear-gradient(145deg, #10B981 0%, #047857 100%)",
        categories: ["Advanced English", "Creative & Literary Words"],
        featuredWordIds: ["ephemeral", "lucid", "subtle", "succinct", "perspicacious", "ubiquitous", "eloquence", "luminous"],
      },
    ],
  },
  {
    id: "informative",
    title: "Informative",
    variant: "poster",
    cards: [
      {
        id: "exams-ielts",
        kicker: "High Score",
        title: "Exams & IELTS",
        subtitle: "Nuance · Pivotal · Coherent",
        artSrc: "/explore-art/exams-ielts.png",
        iconSrc: "/explore-icons/exams-ielts.png",
        fallbackGradient: "linear-gradient(145deg, #06B6D4 0%, #0E7490 100%)",
        categories: ["IELTS Vocabulary", "Academic Vocabulary", "Competitive Exams"],
        featuredWordIds: ["nuance", "pivotal", "coherent", "substantial", "mitigate", "exacerbate", "inevitable", "prevalent"],
      },
      {
        id: "debate-logic",
        kicker: "Hold the Room",
        title: "Debate & Logic",
        subtitle: "Cogent · Persuasive · Tactful",
        artSrc: "/explore-art/debate-logic.png",
        iconSrc: "/explore-icons/debate-logic.png",
        fallbackGradient: "linear-gradient(145deg, #8B5CF6 0%, #5B21B6 100%)",
        categories: ["Communication & Speaking", "Academic Vocabulary"],
        featuredWordIds: ["cogent", "persuasive", "eloquence", "forthright", "diplomatic", "impartial", "evaluate", "infer"],
      },
      {
        id: "tech-strategy",
        kicker: "Smart Thinking",
        title: "Work & Strategy",
        subtitle: "Feasible · Allocate · Efficient",
        artSrc: "/explore-art/tech-strategy.png",
        iconSrc: "/explore-icons/tech-strategy.png",
        fallbackGradient: "linear-gradient(145deg, #0284C7 0%, #1E3A8A 100%)",
        categories: ["Professional English", "Competitive Exams"],
        featuredWordIds: ["feasible", "allocate", "efficient", "accountable", "priority", "collaborate", "obsolete", "pragmatic"],
      },
      {
        id: "word-origins",
        kicker: "Rare Finds",
        title: "Rare & Vivid",
        subtitle: "Serendipity · Mellifluous",
        artSrc: "/explore-art/word-origins.png",
        iconSrc: "/explore-icons/word-origins.png",
        fallbackGradient: "linear-gradient(145deg, #F59E0B 0%, #B45309 100%)",
        categories: ["Creative & Literary Words", "Advanced English"],
        featuredWordIds: ["serendipity", "mellifluous", "wanderlust", "resonance", "idyllic", "evocative", "fastidious", "taciturn"],
      },
    ],
  },
  {
    id: "mood-mindset",
    title: "Mood & Mindset",
    variant: "poster",
    cards: [
      {
        id: "mindset-stoic",
        kicker: "Stay Calm",
        title: "Stoic Mindset",
        subtitle: "Equanimity · Solitude · Placid",
        artSrc: "/explore-art/mindset-stoic.png",
        iconSrc: "/explore-icons/mindset-stoic.png",
        fallbackGradient: "linear-gradient(145deg, #14B8A6 0%, #115E59 100%)",
        categories: ["Personality & Emotions"],
        featuredWordIds: ["equanimity", "solitude", "placid", "composed", "prudent", "mindful", "resilient", "tenacious"],
      },
      {
        id: "confidence-edge",
        kicker: "Sharp Energy",
        title: "Bold Presence",
        subtitle: "Resolute · Decisive · Driven",
        artSrc: "/explore-art/confidence-edge.png",
        iconSrc: "/explore-icons/confidence-edge.png",
        fallbackGradient: "linear-gradient(145deg, #EF4444 0%, #991B1B 100%)",
        categories: ["Personality & Emotions", "Communication & Speaking"],
        featuredWordIds: ["resolute", "decisive", "tenacious", "zealous", "forthright", "articulate", "candid", "perceptive"],
      },
      {
        id: "real-feelings",
        kicker: "Mood Check",
        title: "Real Feelings",
        subtitle: "Empathy · Vulnerable · Aware",
        artSrc: "/explore-art/real-feelings.png",
        iconSrc: "/explore-icons/real-feelings.png",
        fallbackGradient: "linear-gradient(145deg, #EC4899 0%, #9D174D 100%)",
        categories: ["Personality & Emotions"],
        featuredWordIds: ["empathy", "ambivalent", "vulnerable", "overwhelmed", "hesitant", "considerate", "benevolent", "elated"],
      },
      {
        id: "deep-focus",
        kicker: "Locked In",
        title: "Deep Focus",
        subtitle: "Meticulous · Diligent · Clear",
        artSrc: "/explore-art/deep-focus.png",
        iconSrc: "/explore-icons/deep-focus.png",
        fallbackGradient: "linear-gradient(145deg, #3B82F6 0%, #1E40AF 100%)",
        categories: ["Academic Vocabulary", "Professional English"],
        featuredWordIds: ["meticulous", "diligent", "prudent", "composed", "coherent", "efficient", "priority", "accountable"],
      },
    ],
  },
  {
    id: "everyday-upgrades",
    title: "Everyday Upgrades",
    variant: "poster",
    cards: [
      {
        id: "stop-saying-very",
        kicker: "Power Swap",
        title: "No More “Very”",
        subtitle: "Vivid · Elated · Essential",
        artSrc: "/explore-art/stop-saying-very.png",
        iconSrc: "/explore-icons/stop-saying-very.png",
        fallbackGradient: "linear-gradient(145deg, #FB923C 0%, #C2410C 100%)",
        categories: ["Everyday English", "Advanced English"],
        featuredWordIds: ["meticulous", "vivid", "resolute", "elated", "pivotal", "concise", "ephemeral", "essential"],
      },
      {
        id: "smooth-texting",
        kicker: "Zero Dry Texts",
        title: "Smooth Texting",
        subtitle: "Effortless · Nonchalant · Legit",
        artSrc: "/explore-art/smooth-texting.png",
        iconSrc: "/explore-icons/smooth-texting.png",
        fallbackGradient: "linear-gradient(145deg, #0EA5E9 0%, #0369A1 100%)",
        categories: ["Modern Slang & Expressions", "Everyday English"],
        featuredWordIds: ["effortless", "nonchalant", "legit", "lowkey", "vibe", "candid", "genuine", "rapport"],
      },
      {
        id: "storytelling",
        kicker: "Cinematic",
        title: "Storytelling",
        subtitle: "Evocative · Radiant · Idyllic",
        artSrc: "/explore-art/storytelling.png",
        iconSrc: "/explore-icons/storytelling.png",
        fallbackGradient: "linear-gradient(145deg, #A855F7 0%, #6B21A8 100%)",
        categories: ["Creative & Literary Words"],
        featuredWordIds: ["evocative", "radiant", "idyllic", "luminous", "mellifluous", "wanderlust", "resonance", "serendipity"],
      },
      {
        id: "quick-essentials",
        kicker: "Daily Wins",
        title: "Quick Essentials",
        subtitle: "Reliable · Practical · Clarify",
        artSrc: "/explore-art/quick-essentials.png",
        iconSrc: "/explore-icons/quick-essentials.png",
        fallbackGradient: "linear-gradient(145deg, #22C55E 0%, #15803D 100%)",
        categories: ["Everyday English"],
        featuredWordIds: ["reliable", "practical", "clarify", "dependable", "courteous", "curious", "essential", "paraphrase"],
      },
    ],
  },
];

export const ALL_EXPLORE_CARDS: readonly ExploreCardDef[] = EXPLORE_SHELVES.flatMap((shelf) => shelf.cards);

export function findExploreCard(selected: string | null): ExploreCardDef | null {
  if (!selected) return null;
  return (
    ALL_EXPLORE_CARDS.find((card) => card.id === selected) ??
    ALL_EXPLORE_CARDS.find((card) => card.categories.includes(selected as VocabularyCategory)) ??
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

  if (card.featuredWordIds?.length) {
    for (const wid of card.featuredWordIds) {
      const found = catalogueById.get(wid);
      if (!found || seen.has(found.id)) continue;
      if (difficulty !== "All levels" && found.difficulty !== difficulty) continue;
      seen.add(found.id);
      prioritized.push(found);
    }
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
