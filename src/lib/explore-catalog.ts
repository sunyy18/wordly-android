import type { VocabularyCategory, VocabularyWord } from "@/lib/worldly-data";

export type InterestGlyphKey =
  | "everyday"
  | "feelings"
  | "conversations"
  | "confidence"
  | "social"
  | "work"
  | "slang"
  | "writing"
  | "culture";

export interface ExploreSubtopic {
  id: string;
  title: string;
  note: string;
  wordIds: readonly string[];
  fallbackCategories?: readonly VocabularyCategory[];
}

export interface ExploreInterest {
  id: string;
  title: string;
  subtitle: string;
  glyph: InterestGlyphKey;
  categories: readonly VocabularyCategory[];
  subtopics: readonly ExploreSubtopic[];
}

export interface ExploreMomentCollection {
  id: string;
  title: string;
  description: string;
  featured: boolean;
  wordIds: readonly string[];
  fallbackCategories?: readonly VocabularyCategory[];
}

export const EXPLORE_INTERESTS: readonly ExploreInterest[] = [
  {
    id: "everyday",
    title: "Everyday",
    subtitle: "Natural, crisp vocabulary for daily life and routines.",
    glyph: "everyday",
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
    subtitle: "Precise language for inner states, moods, and calm.",
    glyph: "feelings",
    categories: ["Personality & Emotions"],
    subtopics: [
      {
        id: "quiet-calm",
        title: "Quiet calm",
        note: "Stillness, balance, and mental steadiness",
        wordIds: ["solitude", "composed", "mindful", "contentment", "stoic", "equanimity", "placid", "serene"],
      },
      {
        id: "joy-elation",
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
        id: "inner-strength",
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
    id: "conversations",
    title: "Conversations",
    subtitle: "Words that sharpen dialogue, listening, and persuasion.",
    glyph: "conversations",
    categories: ["Communication & Speaking"],
    subtopics: [
      {
        id: "clear-speaking",
        title: "Clear speaking",
        note: "Put thoughts into sharp, clean words",
        wordIds: ["articulate", "clarify", "succinct", "convey", "elucidate", "enunciate", "lucidity", "paraphrase"],
      },
      {
        id: "listening-rapport",
        title: "Listening & rapport",
        note: "Warm connection and open dialogue",
        wordIds: ["rapport", "approachable", "receptive", "candid", "elaborate", "reiterate", "resonant", "chitchat"],
      },
      {
        id: "persuasion-rhetoric",
        title: "Persuasion & rhetoric",
        note: "Make an idea land with conviction",
        wordIds: ["persuasive", "eloquence", "eloquent", "rhetoric", "cogent", "compelling", "forthright", "assertive"],
      },
      {
        id: "tact-diplomacy",
        title: "Tact & diplomacy",
        note: "Handle delicate moments smoothly",
        wordIds: ["tactful", "diplomatic", "cadence", "inflection", "hesitant", "subtle", "nuance", "impartial"],
      },
      {
        id: "wit-repartee",
        title: "Wit & repartee",
        note: "Quick, clever, memorable exchanges",
        wordIds: ["repartee", "witty", "charismatic", "laconic", "verve", "humorous", "sarcastic", "expressive"],
      },
    ],
  },
  {
    id: "confidence-expression",
    title: "Confidence & Expression",
    subtitle: "Presence, poise, and owning your voice in any room.",
    glyph: "confidence",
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
    id: "social-life",
    title: "Social Life",
    subtitle: "Warmth, presence, charm, and modern human connection.",
    glyph: "social",
    categories: ["Everyday English", "Modern Slang & Expressions", "Personality & Emotions"],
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
        id: "modern-connections",
        title: "Modern connections",
        note: "How people bond, drift, and talk today",
        wordIds: ["rapport", "vibe", "ghosting", "fomo", "gaslight", "genuine", "vulnerable", "candid"],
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
    id: "work-study",
    title: "Work & Study",
    subtitle: "Sharp language for careers, strategy, exams, and research.",
    glyph: "work",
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
  {
    id: "slang-vibes",
    title: "Slang & Vibes",
    subtitle: "Contemporary expressions, digital culture, and modern moods.",
    glyph: "slang",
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
    subtitle: "Evocative, luminous words for prose, journals, and essays.",
    glyph: "writing",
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
    id: "culture-travel",
    title: "Culture & Travel",
    subtitle: "Places, perspectives, heritage, and the wider world.",
    glyph: "culture",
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
];

// Curated editorial collections — ZERO duplicate words across all 7 collections!
export const EXPLORE_MOMENT_COLLECTIONS: readonly ExploreMomentCollection[] = [
  {
    id: "sound-more-natural",
    title: "Sound More Natural",
    description: "Everyday phrasing that flows without trying too hard.",
    featured: true,
    wordIds: [
      "effortless", "genuine", "breezy", "crisp", "reliable", "practical",
      "heartfelt", "adaptable", "attentive", "resourceful", "wholesome", "unassuming",
    ],
  },
  {
    id: "better-conversations",
    title: "Better Conversations",
    description: "Speak with clarity, warmth, and effortless presence.",
    featured: true,
    wordIds: [
      "candid", "rapport", "articulate", "tactful", "diplomatic", "receptive",
      "repartee", "clarify", "convey", "approachable", "eloquent", "persuasive",
    ],
  },
  {
    id: "express-yourself",
    title: "Express Yourself",
    description: "Exact language for subtle thoughts and shifting moods.",
    featured: true,
    wordIds: [
      "nuance", "ambivalent", "wistful", "sonder", "evocative", "nostalgic",
      "introspective", "earnest", "vulnerable", "elated", "empathy", "catharsis",
    ],
  },
  {
    id: "art-of-confidence",
    title: "The Art of Confidence",
    description: "Composure, quiet authority, and decisive presence.",
    featured: true,
    wordIds: [
      "poised", "composed", "assertive", "forthright", "resolute", "charismatic",
      "decisive", "intrepid", "steadfast", "fortitude", "nonchalant", "initiative",
    ],
  },
  {
    id: "beyond-basic-english",
    title: "Beyond Basic English",
    description: "Sharp single-word upgrades for overused expressions.",
    featured: true,
    wordIds: [
      "ephemeral", "lucid", "succinct", "pragmatic", "meticulous", "pivotal",
      "ubiquitous", "cogent", "tenacious", "perspicacious", "paramount", "inevitable",
    ],
  },
  {
    id: "quiet-clarity",
    title: "Quiet Clarity",
    description: "Unhurried words for reflection, calm, and deep focus.",
    featured: false,
    wordIds: [
      "equanimity", "solitude", "stoic", "mindful", "placid", "serene",
      "tranquil", "solace", "contentment", "prudent", "diligent", "clarity",
    ],
  },
  {
    id: "sharp-writing",
    title: "Sharp Writing",
    description: "Precision vocabulary for essays, emails, and stories.",
    featured: false,
    wordIds: [
      "coherent", "mellifluous", "luminous", "vivid", "synthesize", "scrutinize",
      "substantiate", "salient", "concise", "resonant", "quintessential", "veracity",
    ],
  },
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

export function getMomentWords(
  collection: ExploreMomentCollection,
  catalogueById: ReadonlyMap<string, VocabularyWord>,
  catalogue: readonly VocabularyWord[],
): VocabularyWord[] {
  return resolveWordsByIds(collection.wordIds, catalogueById, catalogue);
}

export function getPopularRightNowWords(
  catalogueById: ReadonlyMap<string, VocabularyWord>,
  catalogue: readonly VocabularyWord[],
): VocabularyWord[] {
  return resolveWordsByIds(POPULAR_RIGHT_NOW_IDS, catalogueById, catalogue);
}
