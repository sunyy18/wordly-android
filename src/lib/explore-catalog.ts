import type { VocabularyCategory, VocabularyWord } from "@/lib/worldly-data";

export type InterestVisualKind = "photo" | "illustrated" | "solid";
export type InterestArtKind = "none" | "botanical" | "manuscript" | "urban" | "desk";

export interface ExploreSubtopic {
  id: string;
  title: string;
  note: string;
  wordIds: readonly string[];
}

export interface ExploreInterest {
  id: string;
  title: string;
  shortDesc: string;
  subtitle: string;
  visualKind: InterestVisualKind;
  artKind: InterestArtKind;
  imageSrc?: string;
  surfaceColor: string;
  surfaceLight: string;
  accentColor: string;
  accentSoft: string;
  categories: readonly VocabularyCategory[];
  subtopics: readonly ExploreSubtopic[];
}

export interface ExploreMomentCollection {
  id: string;
  title: string;
  description: string;
  surfaceColor: string;
  surfaceLight: string;
  accentColor: string;
  accentSoft: string;
  motif: "sand" | "terracotta" | "rose" | "olive" | "blue" | "lavender";
  wordIds: readonly string[];
}

export const EXPLORE_INTERESTS: readonly ExploreInterest[] = [
  {
    id: "everyday",
    title: "Everyday",
    shortDesc: "Natural & familiar daily life",
    subtitle: "Warm, comfortable words that elevate ordinary moments and routines.",
    visualKind: "photo",
    artKind: "none",
    imageSrc: "/explore-media/everyday.webp",
    surfaceColor: "#2C241B",
    surfaceLight: "#EFE8DC",
    accentColor: "#D1BE9F",
    accentSoft: "rgba(209, 190, 159, 0.16)",
    categories: ["Everyday English"],
    subtopics: [
      {
        id: "daily-essentials",
        title: "Daily essentials",
        note: "Reliable words you reach for every day",
        wordIds: ["essential", "reliable", "practical", "convenient", "familiar", "consistent", "dependable", "handy"],
      },
      {
        id: "natural-flow",
        title: "Natural flow",
        note: "Effortless, light, unforced phrasing",
        wordIds: ["effortless", "breezy", "crisp", "nimble", "brisk", "spontaneous", "whimsical", "snug"],
      },
      {
        id: "practical-clarity",
        title: "Practical clarity",
        note: "Clear thinking and smart problem-solving",
        wordIds: ["clarity", "efficient", "priority", "resourceful", "thorough", "adaptable", "versatility", "tidy"],
      },
      {
        id: "warmth-gratitude",
        title: "Warmth & gratitude",
        note: "Sincere everyday kindness",
        wordIds: ["genuine", "grateful", "heartfelt", "wholesome", "generous", "courteous", "attentive", "unassuming"],
      },
      {
        id: "momentum-craft",
        title: "Momentum & craft",
        note: "Steady progress and quiet skill",
        wordIds: ["momentum", "thrive", "craft", "knack", "keen", "curious", "upbeat", "radiant"],
      },
    ],
  },
  {
    id: "feelings-emotions",
    title: "Feelings & Emotions",
    shortDesc: "Moods, calm & inner depth",
    subtitle: "Expressive, nuanced language for stillness, warmth, and shifting moods.",
    visualKind: "illustrated",
    artKind: "botanical",
    surfaceColor: "#2B1E22",
    surfaceLight: "#F2E6E9",
    accentColor: "#D49DA6",
    accentSoft: "rgba(212, 157, 166, 0.16)",
    categories: ["Personality & Emotions"],
    subtopics: [
      {
        id: "quiet-calm",
        title: "Quiet calm",
        note: "Stillness, balance, and mental steadiness",
        wordIds: ["solitude", "composed", "mindful", "contentment", "stoic", "equanimity", "placid", "serene"],
      },
      {
        id: "joy-warmth",
        title: "Joy & warmth",
        note: "Bright, uplifted emotional states",
        wordIds: ["elated", "jubilant", "euphoria", "buoyant", "exuberant", "optimistic", "ardent", "effervescent"],
      },
      {
        id: "longing-depth",
        title: "Depth & longing",
        note: "Reflective, nuanced, bittersweet feelings",
        wordIds: ["nostalgia", "nostalgic", "wistful", "ambivalent", "introspective", "apprehensive", "overwhelmed", "vulnerable"],
      },
      {
        id: "inner-resilience",
        title: "Inner resilience",
        note: "Steadfastness through tough moments",
        wordIds: ["resilient", "steadfast", "valiant", "fortitude", "tenacity", "catharsis", "solace", "humble"],
      },
      {
        id: "empathy-care",
        title: "Empathy & care",
        note: "Understanding others deeply",
        wordIds: ["empathy", "empathetic", "compassion", "considerate", "altruistic", "gracious", "benevolent", "amiable"],
      },
    ],
  },
  {
    id: "confidence-expression",
    title: "Confidence & Expression",
    shortDesc: "Poise, voice & presence",
    subtitle: "Strong, sophisticated vocabulary for owning your voice in any room.",
    visualKind: "photo",
    artKind: "none",
    imageSrc: "/explore-media/confidence.webp",
    surfaceColor: "#1D2419",
    surfaceLight: "#E8EDE3",
    accentColor: "#94A682",
    accentSoft: "rgba(148, 166, 130, 0.17)",
    categories: ["Communication & Speaking", "Personality & Emotions", "Professional English"],
    subtopics: [
      {
        id: "self-confidence",
        title: "Self-confidence",
        note: "Quiet assurance without arrogance",
        wordIds: ["poised", "composed", "resolute", "intrepid", "steadfast", "equanimity", "nonchalant", "valiant"],
      },
      {
        id: "assertive-communication",
        title: "Assertive communication",
        note: "Direct, calm, unmistakably clear",
        wordIds: ["assertive", "forthright", "candid", "decisive", "succinct", "concise", "transparent", "clarify"],
      },
      {
        id: "personality",
        title: "Personality",
        note: "Distinctive traits that stand out",
        wordIds: ["charismatic", "affable", "gregarious", "perceptive", "ebullient", "magnanimous", "taciturn", "unassuming"],
      },
      {
        id: "leadership",
        title: "Leadership",
        note: "Guiding people with clarity and trust",
        wordIds: ["initiative", "integrity", "accountable", "mentor", "catalyst", "pragmatic", "prudent", "proactive"],
      },
      {
        id: "public-speaking",
        title: "Public speaking",
        note: "Command attention and rhythm on stage",
        wordIds: ["articulate", "eloquence", "cadence", "enunciate", "resonant", "persuasive", "rhetoric", "inflection"],
      },
      {
        id: "self-expression",
        title: "Self-expression",
        note: "Say exactly what you mean with style",
        wordIds: ["evocative", "vivid", "lucid", "earnest", "nuanced", "verve", "expressive", "passionate"],
      },
    ],
  },
  {
    id: "slang-vibes",
    title: "Slang & Vibes",
    shortDesc: "Modern tone & urban culture",
    subtitle: "Youthful, expressive vocabulary for contemporary conversations.",
    visualKind: "solid",
    artKind: "urban",
    surfaceColor: "#211D2B",
    surfaceLight: "#ECE8F4",
    accentColor: "#B4A4D4",
    accentSoft: "rgba(180, 164, 212, 0.16)",
    categories: ["Modern Slang & Expressions"],
    subtopics: [
      {
        id: "everyday-slang",
        title: "Everyday slang",
        note: "What people actually say out loud",
        wordIds: ["lowkey", "vibe", "legit", "cringe", "clout", "hustle"],
      },
      {
        id: "digital-culture",
        title: "Digital culture",
        note: "Online life, scrolling, and modern habits",
        wordIds: ["ghosting", "fomo", "binge", "unplug", "rabbit-hole", "gaslight"],
      },
      {
        id: "mindset-reset",
        title: "Mindset & reset",
        note: "Energy, ambition, and avoiding burnout",
        wordIds: ["mindset", "burnout", "level-up", "game-changer", "no-brainer", "momentum"],
      },
      {
        id: "aesthetic-mood",
        title: "Aesthetic & mood",
        note: "Atmosphere, taste, and quiet presence",
        wordIds: ["sonder", "aesthetic", "curate", "polished", "nonchalant", "effortless"],
      },
    ],
  },
  {
    id: "writing-stories",
    title: "Writing & Stories",
    shortDesc: "Prose, imagery & rhythm",
    subtitle: "Literary, atmospheric words crafted for stories, journals, and essays.",
    visualKind: "illustrated",
    artKind: "manuscript",
    surfaceColor: "#261E18",
    surfaceLight: "#F0E9E2",
    accentColor: "#C4A181",
    accentSoft: "rgba(196, 161, 129, 0.16)",
    categories: ["Creative & Literary Words", "Advanced English"],
    subtopics: [
      {
        id: "vivid-imagery",
        title: "Vivid imagery",
        note: "Paint crisp scenes in a single word",
        wordIds: ["luminous", "vivid", "evocative", "iridescent", "chiaroscuro", "gossamer", "diaphanous", "velvety"],
      },
      {
        id: "atmosphere-mood",
        title: "Atmosphere & mood",
        note: "Quiet worlds, stillness, and memory",
        wordIds: ["ethereal", "idyllic", "tranquil", "halcyon", "liminal", "reverie", "nocturne", "ephemeral"],
      },
      {
        id: "poetic-rhythm",
        title: "Poetic rhythm",
        note: "Sound, musicality, and flow",
        wordIds: ["mellifluous", "sonorous", "lilt", "resonance", "cascade", "zephyr", "ineffable", "touchstone"],
      },
      {
        id: "voice-nuance",
        title: "Voice & precision",
        note: "Sharp literary control",
        wordIds: ["earnest", "verisimilitude", "quintessential", "esoteric", "epiphany", "luminary", "labyrinth", "zenith"],
      },
      {
        id: "rare-literary",
        title: "Rare literary gems",
        note: "Collectible words for texture and wonder",
        wordIds: ["petrichor", "vellichor", "apricity", "verdant", "solstice", "aurora", "serendipity", "quixotic"],
      },
    ],
  },
  {
    id: "social-life",
    title: "Social Life",
    shortDesc: "Warmth, charm & banter",
    subtitle: "Friendly, conversational words for connection, wit, and social grace.",
    visualKind: "photo",
    artKind: "none",
    imageSrc: "/explore-media/social.webp",
    surfaceColor: "#2D1C17",
    surfaceLight: "#F3E7E2",
    accentColor: "#D48B73",
    accentSoft: "rgba(212, 139, 115, 0.16)",
    categories: ["Communication & Speaking", "Everyday English", "Modern Slang & Expressions"],
    subtopics: [
      {
        id: "warmth-charm",
        title: "Warmth & charm",
        note: "Easygoing magnetism in company",
        wordIds: ["affable", "amiable", "gracious", "approachable", "charismatic", "wholesome", "radiant", "sincere"],
      },
      {
        id: "reading-the-room",
        title: "Reading the room",
        note: "Social awareness and sharp intuition",
        wordIds: ["perceptive", "tactful", "diplomatic", "sonder", "empathy", "nuance", "attentive", "receptive"],
      },
      {
        id: "wit-banter",
        title: "Wit & banter",
        note: "Playful, memorable exchanges",
        wordIds: ["rapport", "repartee", "witty", "humorous", "chitchat", "eloquent", "candid", "verve"],
      },
      {
        id: "style-taste",
        title: "Style & taste",
        note: "Personal aesthetic and refinement",
        wordIds: ["aesthetic", "polished", "curate", "stylish", "exquisite", "ostentatious", "tasteless", "subtle"],
      },
      {
        id: "social-grace",
        title: "Social grace",
        note: "Poise and manners that feel natural",
        wordIds: ["courteous", "mannerly", "humble", "considerate", "generous", "ethical", "rude", "alienating"],
      },
    ],
  },
  {
    id: "culture-travel",
    title: "Culture & Travel",
    shortDesc: "Places, art & horizons",
    subtitle: "Exploratory words for journeys, cities, heritage, and the wider world.",
    visualKind: "photo",
    artKind: "none",
    imageSrc: "/explore-media/culture.webp",
    surfaceColor: "#162230",
    surfaceLight: "#E4ECF4",
    accentColor: "#80A6CC",
    accentSoft: "rgba(128, 166, 204, 0.17)",
    categories: ["IELTS Vocabulary", "Creative & Literary Words", "Academic Vocabulary"],
    subtopics: [
      {
        id: "wanderlust-places",
        title: "Wanderlust & places",
        note: "Movement, discovery, and far horizons",
        wordIds: ["wanderlust", "cosmopolitan", "exotic", "serendipity", "idyllic", "labyrinth", "aurora", "zephyr"],
      },
      {
        id: "global-society",
        title: "Global society",
        note: "Cities, equity, and modern shifts",
        wordIds: ["urbanisation", "infrastructure", "disparity", "affluent", "sustainable", "proliferate", "prevalent", "ubiquitous"],
      },
      {
        id: "heritage-classics",
        title: "Heritage & classics",
        note: "History, tradition, and enduring craft",
        wordIds: ["cultural", "traditional", "classical", "historic", "vellichor", "touchstone", "tenet", "nostalgic"],
      },
      {
        id: "nature-seasons",
        title: "Nature & seasons",
        note: "Weather, earth, and quiet light",
        wordIds: ["petrichor", "apricity", "verdant", "solstice", "tranquil", "serene", "cascade", "abundant"],
      },
      {
        id: "change-progress",
        title: "Change & progress",
        note: "How societies adapt and evolve",
        wordIds: ["unprecedented", "foster", "bolster", "incentive", "adversity", "inevitable", "dilemma", "fluctuate"],
      },
    ],
  },
  {
    id: "work-study",
    title: "Work & Study",
    shortDesc: "Strategy, focus & rigour",
    subtitle: "Focused, professional vocabulary for careers, research, and exams.",
    visualKind: "solid",
    artKind: "desk",
    surfaceColor: "#191C22",
    surfaceLight: "#E8EBF0",
    accentColor: "#9CA6B5",
    accentSoft: "rgba(156, 166, 181, 0.16)",
    categories: ["Professional English", "Academic Vocabulary", "IELTS Vocabulary", "Competitive Exams"],
    subtopics: [
      {
        id: "workplace-strategy",
        title: "Workplace strategy",
        note: "Sound sharp on calls and projects",
        wordIds: ["leverage", "pragmatic", "feasible", "scalable", "roadmap", "synergy", "consensus", "benchmark"],
      },
      {
        id: "execution-focus",
        title: "Execution & focus",
        note: "Precision, ownership, and shipping work",
        wordIds: ["meticulous", "diligent", "streamline", "delegate", "deliverable", "iterate", "agile", "adept"],
      },
      {
        id: "academic-rigour",
        title: "Academic rigour",
        note: "Structured, credible analytical writing",
        wordIds: ["empirical", "hypothesis", "methodology", "synthesize", "correlate", "paradigm", "criterion", "rigour"],
      },
      {
        id: "ielts-essays",
        title: "IELTS & exams",
        note: "High-band connectors and precision words",
        wordIds: ["pivotal", "substantial", "mitigate", "exacerbate", "alleviate", "detrimental", "paramount", "comprehensive"],
      },
      {
        id: "critical-thinking",
        title: "Critical thinking",
        note: "Evaluate claims and reason cleanly",
        wordIds: ["scrutinize", "deduce", "infer", "discern", "substantiate", "plausible", "skeptical", "acumen"],
      },
    ],
  },
];

// 6 Curated "Made for Moments" collections — ZERO duplicate words across all 6!
export const EXPLORE_MOMENT_COLLECTIONS: readonly ExploreMomentCollection[] = [
  {
    id: "sound-more-natural",
    title: "Sound More Natural",
    description: "Everyday phrasing that flows without trying too hard.",
    surfaceColor: "#241F19",
    surfaceLight: "#F2ECE3",
    accentColor: "#D1BE9F",
    accentSoft: "rgba(209, 190, 159, 0.16)",
    motif: "sand",
    wordIds: [
      "effortless", "genuine", "breezy", "crisp", "reliable", "practical",
      "heartfelt", "adaptable", "attentive", "resourceful", "wholesome", "unassuming",
    ],
  },
  {
    id: "better-conversations",
    title: "Better Conversations",
    description: "Speak with clarity, warmth, and effortless presence.",
    surfaceColor: "#261915",
    surfaceLight: "#F4E9E5",
    accentColor: "#D48B73",
    accentSoft: "rgba(212, 139, 115, 0.16)",
    motif: "terracotta",
    wordIds: [
      "candid", "rapport", "articulate", "tactful", "diplomatic", "receptive",
      "repartee", "clarify", "convey", "approachable", "eloquent", "persuasive",
    ],
  },
  {
    id: "express-yourself",
    title: "Express Yourself",
    description: "Exact language for subtle thoughts and shifting moods.",
    surfaceColor: "#251B1E",
    surfaceLight: "#F4E8EB",
    accentColor: "#D49DA6",
    accentSoft: "rgba(212, 157, 166, 0.16)",
    motif: "rose",
    wordIds: [
      "nuance", "ambivalent", "wistful", "evocative", "nostalgic", "introspective",
      "earnest", "vulnerable", "elated", "empathy", "catharsis", "equanimity",
    ],
  },
  {
    id: "art-of-confidence",
    title: "The Art of Confidence",
    description: "Composure, quiet authority, and decisive presence.",
    surfaceColor: "#1B2118",
    surfaceLight: "#EAF0E6",
    accentColor: "#94A682",
    accentSoft: "rgba(148, 166, 130, 0.17)",
    motif: "olive",
    wordIds: [
      "poised", "composed", "assertive", "forthright", "resolute", "charismatic",
      "decisive", "intrepid", "steadfast", "fortitude", "initiative", "stoic",
    ],
  },
  {
    id: "beyond-basic-english",
    title: "Beyond Basic English",
    description: "Sharp single-word upgrades for overused expressions.",
    surfaceColor: "#151F2B",
    surfaceLight: "#E6EEF6",
    accentColor: "#80A6CC",
    accentSoft: "rgba(128, 166, 204, 0.17)",
    motif: "blue",
    wordIds: [
      "ephemeral", "lucid", "succinct", "pragmatic", "meticulous", "pivotal",
      "ubiquitous", "cogent", "tenacious", "perspicacious", "paramount", "inevitable",
    ],
  },
  {
    id: "words-that-hit-different",
    title: "Words That Hit Different",
    description: "Rare, atmospheric words that linger in memory.",
    surfaceColor: "#1F1B28",
    surfaceLight: "#EEEAF6",
    accentColor: "#B4A4D4",
    accentSoft: "rgba(180, 164, 212, 0.16)",
    motif: "lavender",
    wordIds: [
      "sonder", "petrichor", "vellichor", "ineffable", "liminal", "halcyon",
      "apricity", "chiaroscuro", "nonchalant", "solace", "epiphany", "luminous",
    ],
  },
];

export const UNEXPECTED_FINDS_IDS: readonly string[] = [
  "petrichor",
  "vellichor",
  "apricity",
  "sonder",
  "mellifluous",
  "ineffable",
  "chiaroscuro",
  "halcyon",
  "liminal",
  "reverie",
  "zephyr",
  "iridescent",
  "epiphany",
  "luminary",
  "serendipity",
  "equanimity",
];

export const POPULAR_RIGHT_NOW_IDS: readonly string[] = [
  "candid",
  "serendipity",
  "nonchalant",
  "articulate",
  "nostalgic",
  "ephemeral",
  "sonder",
  "resilient",
];

export function findExploreInterest(id: string | null): ExploreInterest | null {
  if (!id) return null;
  return EXPLORE_INTERESTS.find((item) => item.id === id) ?? null;
}

export function findExploreSubtopic(
  interestId: string | null,
  subtopicId: string | null,
): { interest: ExploreInterest; subtopic: ExploreSubtopic } | null {
  if (!interestId || !subtopicId) return null;
  const interest = findExploreInterest(interestId);
  if (!interest) return null;
  const subtopic = interest.subtopics.find((s) => s.id === subtopicId) ?? null;
  return subtopic ? { interest, subtopic } : null;
}

export function findExploreMoment(id: string | null): ExploreMomentCollection | null {
  if (!id) return null;
  return EXPLORE_MOMENT_COLLECTIONS.find((item) => item.id === id) ?? null;
}

export function resolveWordsByIds(
  wordIds: readonly string[],
  catalogueById: ReadonlyMap<string, VocabularyWord>,
  catalogue: readonly VocabularyWord[],
): VocabularyWord[] {
  const seen = new Set<string>();
  const resolved: VocabularyWord[] = [];
  for (const wid of wordIds) {
    const low = wid.toLowerCase();
    const direct = catalogueById.get(wid) ?? catalogueById.get(low);
    const match = direct ?? catalogue.find((w) => w.id.toLowerCase() === low || w.word.toLowerCase() === low);
    if (match && !seen.has(match.id)) {
      seen.add(match.id);
      resolved.push(match);
    }
  }
  return resolved;
}

export function getSubtopicWords(
  subtopic: ExploreSubtopic,
  catalogueById: ReadonlyMap<string, VocabularyWord>,
  catalogue: readonly VocabularyWord[],
): VocabularyWord[] {
  return resolveWordsByIds(subtopic.wordIds, catalogueById, catalogue);
}

export function getInterestWords(
  interest: ExploreInterest,
  catalogueById: ReadonlyMap<string, VocabularyWord>,
  catalogue: readonly VocabularyWord[],
): VocabularyWord[] {
  const seen = new Set<string>();
  const list: VocabularyWord[] = [];
  for (const sub of interest.subtopics) {
    for (const w of resolveWordsByIds(sub.wordIds, catalogueById, catalogue)) {
      if (seen.has(w.id)) continue;
      seen.add(w.id);
      list.push(w);
    }
  }
  return list;
}

export function getInterestWordCount(interest: ExploreInterest): number {
  const seen = new Set<string>();
  for (const sub of interest.subtopics) {
    for (const wid of sub.wordIds) seen.add(wid);
  }
  return seen.size;
}

export function getMomentWords(
  collection: ExploreMomentCollection,
  catalogueById: ReadonlyMap<string, VocabularyWord>,
  catalogue: readonly VocabularyWord[],
): VocabularyWord[] {
  return resolveWordsByIds(collection.wordIds, catalogueById, catalogue);
}

export function getUnexpectedFindsWords(
  catalogueById: ReadonlyMap<string, VocabularyWord>,
  catalogue: readonly VocabularyWord[],
): VocabularyWord[] {
  return resolveWordsByIds(UNEXPECTED_FINDS_IDS, catalogueById, catalogue);
}

export function getPopularRightNowWords(
  catalogueById: ReadonlyMap<string, VocabularyWord>,
  catalogue: readonly VocabularyWord[],
): VocabularyWord[] {
  return resolveWordsByIds(POPULAR_RIGHT_NOW_IDS, catalogueById, catalogue);
}
