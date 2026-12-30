import type { VocabularyCategory, VocabularyWord } from "@/lib/worldly-data";

export interface ExploreCardDef {
  id: string;
  deckNumber: string;
  title: string;
  subtitle: string;
  watermark: string;
  /** Either "word" (spotlight word + phonetic) or "swap" ("very tired →" + "Drained.") */
  hookKind: "word" | "swap";
  hookMain: string;
  hookSub: string;
  bgTop: string;
  bgBottom: string;
  textColor: string;
  mutedColor: string;
  hairlineColor: string;
  watermarkColor: string;
  lipColor: string;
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
    id: "todays-decks",
    title: "Today's Decks",
    cards: [
      {
        id: "daily-talk",
        deckNumber: "01",
        title: "Daily Talk",
        subtitle: "Honest, never blunt",
        watermark: "Aa",
        hookKind: "word",
        hookMain: "Candid",
        hookSub: "/ˈkæn.dɪd/",
        bgTop: "#BC452E",
        bgBottom: "#98321F",
        textColor: "#FFF9F2",
        mutedColor: "#FDE3D1",
        hairlineColor: "rgba(255, 249, 242, 0.22)",
        watermarkColor: "rgba(255, 249, 242, 0.11)",
        lipColor: "rgba(188, 69, 46, 0.45)",
        categories: ["Everyday English", "Communication & Speaking"],
        featuredWordIds: ["candid", "genuine", "rapport", "effortless", "reliable", "practical", "convey", "clarify"],
      },
      {
        id: "slang-vibes",
        deckNumber: "02",
        title: "Slang & Vibes",
        subtitle: "What people actually say",
        watermark: "“",
        hookKind: "word",
        hookMain: "Sonder",
        hookSub: "/ˈsɒn.dər/",
        bgTop: "#F2BE4F",
        bgBottom: "#DFAA38",
        textColor: "#1E160D",
        mutedColor: "#4A3618",
        hairlineColor: "rgba(30, 22, 13, 0.16)",
        watermarkColor: "rgba(30, 22, 13, 0.09)",
        lipColor: "rgba(223, 170, 56, 0.48)",
        categories: ["Modern Slang & Expressions"],
        featuredWordIds: ["sonder", "lowkey", "vibe", "ghosting", "legit", "nonchalant"],
      },
      {
        id: "career-interviews",
        deckNumber: "03",
        title: "Career & Calls",
        subtitle: "Sound sharp in any room",
        watermark: "§",
        hookKind: "word",
        hookMain: "Pragmatic",
        hookSub: "/præɡˈmæt.ɪk/",
        bgTop: "#2650D4",
        bgBottom: "#1B3AA8",
        textColor: "#F5F8FF",
        mutedColor: "#D5E2FF",
        hairlineColor: "rgba(245, 248, 255, 0.22)",
        watermarkColor: "rgba(245, 248, 255, 0.11)",
        lipColor: "rgba(38, 80, 212, 0.46)",
        categories: ["Professional English"],
        featuredWordIds: ["pragmatic", "leverage", "concise", "articulate", "initiative", "versatile", "tactful", "diligent"],
      },
      {
        id: "cold-sharp",
        deckNumber: "04",
        title: "Cold & Sharp",
        subtitle: "Clean, effortless precision",
        watermark: "✦",
        hookKind: "word",
        hookMain: "Lucid",
        hookSub: "/ˈluː.sɪd/",
        bgTop: "#176B53",
        bgBottom: "#0F513E",
        textColor: "#F2FBF7",
        mutedColor: "#CBECE0",
        hairlineColor: "rgba(242, 251, 247, 0.22)",
        watermarkColor: "rgba(242, 251, 247, 0.11)",
        lipColor: "rgba(23, 107, 83, 0.45)",
        categories: ["Advanced English", "Creative & Literary Words"],
        featuredWordIds: ["lucid", "ephemeral", "subtle", "succinct", "perspicacious", "ubiquitous", "eloquence", "luminous"],
      },
    ],
  },
  {
    id: "sound-sharp",
    title: "Sound Sharp",
    cards: [
      {
        id: "exams-ielts",
        deckNumber: "05",
        title: "Exams & IELTS",
        subtitle: "High-band essay winners",
        watermark: "¶",
        hookKind: "word",
        hookMain: "Nuance",
        hookSub: "/ˈnjuː.ɑːns/",
        bgTop: "#156F7D",
        bgBottom: "#0E5561",
        textColor: "#F2FAFC",
        mutedColor: "#CBEBF0",
        hairlineColor: "rgba(242, 250, 252, 0.22)",
        watermarkColor: "rgba(242, 250, 252, 0.11)",
        lipColor: "rgba(21, 111, 125, 0.45)",
        categories: ["IELTS Vocabulary", "Academic Vocabulary", "Competitive Exams"],
        featuredWordIds: ["nuance", "pivotal", "coherent", "substantial", "mitigate", "exacerbate", "inevitable", "prevalent"],
      },
      {
        id: "debate-logic",
        deckNumber: "06",
        title: "Debate & Logic",
        subtitle: "Win any argument cleanly",
        watermark: "∴",
        hookKind: "word",
        hookMain: "Cogent",
        hookSub: "/ˈkoʊ.dʒənt/",
        bgTop: "#7E2D54",
        bgBottom: "#5F1E3E",
        textColor: "#FDF4F8",
        mutedColor: "#F2D2E1",
        hairlineColor: "rgba(253, 244, 248, 0.22)",
        watermarkColor: "rgba(253, 244, 248, 0.11)",
        lipColor: "rgba(126, 45, 84, 0.46)",
        categories: ["Communication & Speaking", "Academic Vocabulary"],
        featuredWordIds: ["cogent", "persuasive", "eloquence", "forthright", "diplomatic", "impartial", "evaluate", "infer"],
      },
      {
        id: "tech-strategy",
        deckNumber: "07",
        title: "Work & Strategy",
        subtitle: "Think like a builder",
        watermark: "#",
        hookKind: "word",
        hookMain: "Leverage",
        hookSub: "/ˈlev.ər.ɪdʒ/",
        bgTop: "#2A4A7C",
        bgBottom: "#1C355D",
        textColor: "#F3F7FD",
        mutedColor: "#D1E0F7",
        hairlineColor: "rgba(243, 247, 253, 0.22)",
        watermarkColor: "rgba(243, 247, 253, 0.11)",
        lipColor: "rgba(42, 74, 124, 0.46)",
        categories: ["Professional English", "Competitive Exams"],
        featuredWordIds: ["leverage", "feasible", "allocate", "efficient", "accountable", "priority", "collaborate", "obsolete"],
      },
      {
        id: "word-origins",
        deckNumber: "08",
        title: "Rare & Vivid",
        subtitle: "Unforgettable rare gems",
        watermark: "æ",
        hookKind: "word",
        hookMain: "Mellifluous",
        hookSub: "/məˈlɪf.lu.əs/",
        bgTop: "#EADCC6",
        bgBottom: "#DCC8AA",
        textColor: "#261D14",
        mutedColor: "#574431",
        hairlineColor: "rgba(38, 29, 20, 0.16)",
        watermarkColor: "rgba(38, 29, 20, 0.09)",
        lipColor: "rgba(220, 200, 170, 0.48)",
        categories: ["Creative & Literary Words", "Advanced English"],
        featuredWordIds: ["mellifluous", "serendipity", "wanderlust", "resonance", "idyllic", "evocative", "fastidious", "taciturn"],
      },
    ],
  },
  {
    id: "headspace",
    title: "Headspace",
    cards: [
      {
        id: "mindset-stoic",
        deckNumber: "09",
        title: "Stoic Mindset",
        subtitle: "Calm under heavy pressure",
        watermark: "Ω",
        hookKind: "word",
        hookMain: "Equanimity",
        hookSub: "/ˌek.wəˈnɪm.ə.ti/",
        bgTop: "#26594A",
        bgBottom: "#1A4035",
        textColor: "#F2F9F6",
        mutedColor: "#CBE6DC",
        hairlineColor: "rgba(242, 249, 246, 0.22)",
        watermarkColor: "rgba(242, 249, 246, 0.11)",
        lipColor: "rgba(38, 89, 74, 0.45)",
        categories: ["Personality & Emotions"],
        featuredWordIds: ["equanimity", "solitude", "placid", "composed", "prudent", "mindful", "resilient", "tenacious"],
      },
      {
        id: "confidence-edge",
        deckNumber: "10",
        title: "Bold Presence",
        subtitle: "Own your voice & stance",
        watermark: "!",
        hookKind: "word",
        hookMain: "Resolute",
        hookSub: "/ˈrez.ə.luːt/",
        bgTop: "#B3323E",
        bgBottom: "#8D222D",
        textColor: "#FFF5F6",
        mutedColor: "#FBD4D8",
        hairlineColor: "rgba(255, 245, 246, 0.22)",
        watermarkColor: "rgba(255, 245, 246, 0.11)",
        lipColor: "rgba(179, 50, 62, 0.46)",
        categories: ["Personality & Emotions", "Communication & Speaking"],
        featuredWordIds: ["resolute", "decisive", "tenacious", "zealous", "forthright", "articulate", "candid", "perceptive"],
      },
      {
        id: "real-feelings",
        deckNumber: "11",
        title: "Real Feelings",
        subtitle: "Name what you feel",
        watermark: "~",
        hookKind: "word",
        hookMain: "Ambivalent",
        hookSub: "/æmˈbɪv.ə.lənt/",
        bgTop: "#F2C5CE",
        bgBottom: "#E5B0BB",
        textColor: "#3B101C",
        mutedColor: "#662435",
        hairlineColor: "rgba(59, 16, 28, 0.16)",
        watermarkColor: "rgba(59, 16, 28, 0.09)",
        lipColor: "rgba(229, 176, 187, 0.48)",
        categories: ["Personality & Emotions"],
        featuredWordIds: ["ambivalent", "empathy", "vulnerable", "overwhelmed", "hesitant", "considerate", "benevolent", "elated"],
      },
      {
        id: "deep-focus",
        deckNumber: "12",
        title: "Deep Focus",
        subtitle: "Zero noise, locked in",
        watermark: "◎",
        hookKind: "word",
        hookMain: "Meticulous",
        hookSub: "/məˈtɪk.jə.ləs/",
        bgTop: "#353B8B",
        bgBottom: "#252A6B",
        textColor: "#F4F5FF",
        mutedColor: "#D5D9FA",
        hairlineColor: "rgba(244, 245, 255, 0.22)",
        watermarkColor: "rgba(244, 245, 255, 0.11)",
        lipColor: "rgba(53, 59, 139, 0.46)",
        categories: ["Academic Vocabulary", "Professional English"],
        featuredWordIds: ["meticulous", "diligent", "prudent", "composed", "coherent", "efficient", "priority", "accountable"],
      },
    ],
  },
  {
    id: "say-this-instead",
    title: "Say This Instead",
    cards: [
      {
        id: "stop-saying-very",
        deckNumber: "13",
        title: "No More “Very”",
        subtitle: "1-word power swaps",
        watermark: "→",
        hookKind: "swap",
        hookSub: "very happy →",
        hookMain: "Elated.",
        bgTop: "#B84D1B",
        bgBottom: "#953A11",
        textColor: "#FFF8F2",
        mutedColor: "#FDE0CE",
        hairlineColor: "rgba(255, 248, 242, 0.22)",
        watermarkColor: "rgba(255, 248, 242, 0.11)",
        lipColor: "rgba(184, 77, 27, 0.46)",
        categories: ["Everyday English", "Advanced English"],
        featuredWordIds: ["elated", "meticulous", "vivid", "resolute", "pivotal", "concise", "ephemeral", "essential"],
      },
      {
        id: "smooth-texting",
        deckNumber: "14",
        title: "Smooth Texting",
        subtitle: "Zero dry replies",
        watermark: "”",
        hookKind: "swap",
        hookSub: "so smooth →",
        hookMain: "Effortless.",
        bgTop: "#1C73AD",
        bgBottom: "#14598A",
        textColor: "#F3FAFF",
        mutedColor: "#CDE8FA",
        hairlineColor: "rgba(243, 250, 255, 0.22)",
        watermarkColor: "rgba(243, 250, 255, 0.11)",
        lipColor: "rgba(28, 115, 173, 0.45)",
        categories: ["Modern Slang & Expressions", "Everyday English"],
        featuredWordIds: ["effortless", "nonchalant", "legit", "lowkey", "vibe", "candid", "genuine", "rapport"],
      },
      {
        id: "storytelling",
        deckNumber: "15",
        title: "Storytelling",
        subtitle: "Paint pictures with words",
        watermark: "❦",
        hookKind: "swap",
        hookSub: "very vivid →",
        hookMain: "Evocative.",
        bgTop: "#643B8D",
        bgBottom: "#4A296C",
        textColor: "#FAF5FF",
        mutedColor: "#E5D4FA",
        hairlineColor: "rgba(250, 245, 255, 0.22)",
        watermarkColor: "rgba(250, 245, 255, 0.11)",
        lipColor: "rgba(100, 59, 141, 0.46)",
        categories: ["Creative & Literary Words"],
        featuredWordIds: ["evocative", "radiant", "idyllic", "luminous", "mellifluous", "wanderlust", "resonance", "serendipity"],
      },
      {
        id: "quick-essentials",
        deckNumber: "16",
        title: "Quick Essentials",
        subtitle: "Everyday clarity wins",
        watermark: "✓",
        hookKind: "swap",
        hookSub: "explain well →",
        hookMain: "Clarify.",
        bgTop: "#C9E3CA",
        bgBottom: "#B4D5B6",
        textColor: "#133322",
        mutedColor: "#2C5941",
        hairlineColor: "rgba(19, 51, 34, 0.16)",
        watermarkColor: "rgba(19, 51, 34, 0.09)",
        lipColor: "rgba(180, 213, 182, 0.48)",
        categories: ["Everyday English"],
        featuredWordIds: ["clarify", "reliable", "practical", "dependable", "courteous", "curious", "essential", "paraphrase"],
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
