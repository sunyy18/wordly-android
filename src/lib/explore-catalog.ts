import type { VocabularyCategory, VocabularyWord } from "@/lib/worldly-data";

export interface ExploreCardDef {
  id: string;
  kicker: string;
  title: string;
  subtitle: string;
  iconSrc: string;
  bgColor: string;
  textColor: string;
  mutedColor: string;
  badgeBg: string;
  categories: readonly VocabularyCategory[];
  featuredWordIds?: readonly string[];
}

export interface ExploreShelfDef {
  id: string;
  title: string;
  cards: readonly ExploreCardDef[];
}

export const EXPLORE_SHELVES: readonly ExploreShelfDef[] = [
  {
    id: "top-picks",
    title: "Top Picks for You",
    cards: [
      {
        id: "daily-talk",
        kicker: "Made for You",
        title: "Daily Talk",
        subtitle: "Candid · Genuine · Rapport",
        iconSrc: "/explore-icons/daily-talk.png",
        bgColor: "#6BB1AD",
        textColor: "#103533",
        mutedColor: "#1A4A47",
        badgeBg: "rgba(16, 53, 51, 0.11)",
        categories: ["Everyday English", "Communication & Speaking"],
        featuredWordIds: ["candid", "genuine", "rapport", "effortless", "reliable", "practical", "convey", "clarify"],
      },
      {
        id: "slang-vibes",
        kicker: "Trending",
        title: "Slang & Vibes",
        subtitle: "Lowkey · Vibe · Sonder",
        iconSrc: "/explore-icons/slang-vibes.png",
        bgColor: "#A7BCBD",
        textColor: "#1B3236",
        mutedColor: "#2B464B",
        badgeBg: "rgba(27, 50, 54, 0.10)",
        categories: ["Modern Slang & Expressions"],
        featuredWordIds: ["lowkey", "vibe", "sonder", "ghosting", "legit", "nonchalant"],
      },
      {
        id: "career-interviews",
        kicker: "Sound Sharp",
        title: "Career & Calls",
        subtitle: "Pragmatic · Leverage · Concise",
        iconSrc: "/explore-icons/career-interviews.png",
        bgColor: "#EDECDB",
        textColor: "#2A5C59",
        mutedColor: "#456F6C",
        badgeBg: "rgba(42, 92, 89, 0.10)",
        categories: ["Professional English"],
        featuredWordIds: ["pragmatic", "leverage", "concise", "articulate", "initiative", "versatile", "tactful", "diligent"],
      },
      {
        id: "cold-sharp",
        kicker: "Level Up",
        title: "Cold & Sharp",
        subtitle: "Lucid · Subtle · Ephemeral",
        iconSrc: "/explore-icons/cold-sharp.png",
        bgColor: "#E5A9A9",
        textColor: "#541E25",
        mutedColor: "#6E3239",
        badgeBg: "rgba(84, 30, 37, 0.10)",
        categories: ["Advanced English", "Creative & Literary Words"],
        featuredWordIds: ["ephemeral", "lucid", "subtle", "succinct", "perspicacious", "ubiquitous", "eloquence", "luminous"],
      },
    ],
  },
  {
    id: "informative",
    title: "Informative",
    cards: [
      {
        id: "exams-ielts",
        kicker: "High Score",
        title: "Exams & IELTS",
        subtitle: "Nuance · Pivotal · Coherent",
        iconSrc: "/explore-icons/exams-ielts.png",
        bgColor: "#E6748E",
        textColor: "#4A1020",
        mutedColor: "#631D30",
        badgeBg: "rgba(74, 16, 32, 0.11)",
        categories: ["IELTS Vocabulary", "Academic Vocabulary", "Competitive Exams"],
        featuredWordIds: ["nuance", "pivotal", "coherent", "substantial", "mitigate", "exacerbate", "inevitable", "prevalent"],
      },
      {
        id: "debate-logic",
        kicker: "Hold the Room",
        title: "Debate & Logic",
        subtitle: "Cogent · Persuasive · Tactful",
        iconSrc: "/explore-icons/debate-logic.png",
        bgColor: "#FFF2B2",
        textColor: "#2C4B59",
        mutedColor: "#446473",
        badgeBg: "rgba(44, 75, 89, 0.10)",
        categories: ["Communication & Speaking", "Academic Vocabulary"],
        featuredWordIds: ["cogent", "persuasive", "eloquence", "forthright", "diplomatic", "impartial", "evaluate", "infer"],
      },
      {
        id: "tech-strategy",
        kicker: "Smart Thinking",
        title: "Work & Strategy",
        subtitle: "Feasible · Allocate · Efficient",
        iconSrc: "/explore-icons/tech-strategy.png",
        bgColor: "#A8C6E7",
        textColor: "#193554",
        mutedColor: "#2B4D73",
        badgeBg: "rgba(25, 53, 84, 0.10)",
        categories: ["Professional English", "Competitive Exams"],
        featuredWordIds: ["feasible", "allocate", "efficient", "accountable", "priority", "collaborate", "obsolete", "pragmatic"],
      },
      {
        id: "word-origins",
        kicker: "Rare Finds",
        title: "Rare & Vivid",
        subtitle: "Serendipity · Mellifluous",
        iconSrc: "/explore-icons/word-origins.png",
        bgColor: "#FFE08A",
        textColor: "#2B4756",
        mutedColor: "#425F6E",
        badgeBg: "rgba(43, 71, 86, 0.10)",
        categories: ["Creative & Literary Words", "Advanced English"],
        featuredWordIds: ["serendipity", "mellifluous", "wanderlust", "resonance", "idyllic", "evocative", "fastidious", "taciturn"],
      },
    ],
  },
  {
    id: "mood-mindset",
    title: "Mood & Mindset",
    cards: [
      {
        id: "mindset-stoic",
        kicker: "Stay Calm",
        title: "Stoic Mindset",
        subtitle: "Equanimity · Solitude · Placid",
        iconSrc: "/explore-icons/mindset-stoic.png",
        bgColor: "#FFF7D6",
        textColor: "#2E4D5C",
        mutedColor: "#486878",
        badgeBg: "rgba(46, 77, 92, 0.10)",
        categories: ["Personality & Emotions"],
        featuredWordIds: ["equanimity", "solitude", "placid", "composed", "prudent", "mindful", "resilient", "tenacious"],
      },
      {
        id: "confidence-edge",
        kicker: "Sharp Energy",
        title: "Bold Presence",
        subtitle: "Resolute · Decisive · Driven",
        iconSrc: "/explore-icons/confidence-edge.png",
        bgColor: "#7FA8D6",
        textColor: "#102947",
        mutedColor: "#1E3D63",
        badgeBg: "rgba(16, 41, 71, 0.11)",
        categories: ["Personality & Emotions", "Communication & Speaking"],
        featuredWordIds: ["resolute", "decisive", "tenacious", "zealous", "forthright", "articulate", "candid", "perceptive"],
      },
      {
        id: "real-feelings",
        kicker: "Mood Check",
        title: "Real Feelings",
        subtitle: "Empathy · Vulnerable · Aware",
        iconSrc: "/explore-icons/real-feelings.png",
        bgColor: "#6BB1AD",
        textColor: "#103533",
        mutedColor: "#1A4A47",
        badgeBg: "rgba(16, 53, 51, 0.11)",
        categories: ["Personality & Emotions"],
        featuredWordIds: ["empathy", "ambivalent", "vulnerable", "overwhelmed", "hesitant", "considerate", "benevolent", "elated"],
      },
      {
        id: "deep-focus",
        kicker: "Locked In",
        title: "Deep Focus",
        subtitle: "Meticulous · Diligent · Clear",
        iconSrc: "/explore-icons/deep-focus.png",
        bgColor: "#A7BCBD",
        textColor: "#1B3236",
        mutedColor: "#2B464B",
        badgeBg: "rgba(27, 50, 54, 0.10)",
        categories: ["Academic Vocabulary", "Professional English"],
        featuredWordIds: ["meticulous", "diligent", "prudent", "composed", "coherent", "efficient", "priority", "accountable"],
      },
    ],
  },
  {
    id: "everyday-upgrades",
    title: "Everyday Upgrades",
    cards: [
      {
        id: "stop-saying-very",
        kicker: "Power Swap",
        title: "No More “Very”",
        subtitle: "Vivid · Elated · Essential",
        iconSrc: "/explore-icons/stop-saying-very.png",
        bgColor: "#EDECDB",
        textColor: "#2A5C59",
        mutedColor: "#456F6C",
        badgeBg: "rgba(42, 92, 89, 0.10)",
        categories: ["Everyday English", "Advanced English"],
        featuredWordIds: ["meticulous", "vivid", "resolute", "elated", "pivotal", "concise", "ephemeral", "essential"],
      },
      {
        id: "smooth-texting",
        kicker: "Zero Dry Texts",
        title: "Smooth Texting",
        subtitle: "Effortless · Nonchalant · Legit",
        iconSrc: "/explore-icons/smooth-texting.png",
        bgColor: "#E5A9A9",
        textColor: "#541E25",
        mutedColor: "#6E3239",
        badgeBg: "rgba(84, 30, 37, 0.10)",
        categories: ["Modern Slang & Expressions", "Everyday English"],
        featuredWordIds: ["effortless", "nonchalant", "legit", "lowkey", "vibe", "candid", "genuine", "rapport"],
      },
      {
        id: "storytelling",
        kicker: "Cinematic",
        title: "Storytelling",
        subtitle: "Evocative · Radiant · Idyllic",
        iconSrc: "/explore-icons/storytelling.png",
        bgColor: "#E6748E",
        textColor: "#4A1020",
        mutedColor: "#631D30",
        badgeBg: "rgba(74, 16, 32, 0.11)",
        categories: ["Creative & Literary Words"],
        featuredWordIds: ["evocative", "radiant", "idyllic", "luminous", "mellifluous", "wanderlust", "resonance", "serendipity"],
      },
      {
        id: "quick-essentials",
        kicker: "Daily Wins",
        title: "Quick Essentials",
        subtitle: "Reliable · Practical · Clarify",
        iconSrc: "/explore-icons/quick-essentials.png",
        bgColor: "#FFF2B2",
        textColor: "#2C4B59",
        mutedColor: "#446473",
        badgeBg: "rgba(44, 75, 89, 0.10)",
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
