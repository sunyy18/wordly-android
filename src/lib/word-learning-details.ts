import { VOCABULARY, type VocabularyCategory, type VocabularyWord } from "@/lib/worldly-data";

export type WordUsageDetails = {
  collocations: string[];
  forms: string[];
  register: string;
  commonMistake: string;
  memoryHook?: string;
};

export const WORD_USAGE_DETAILS: Record<string, WordUsageDetails> = {
  ephemeral: { collocations: ["ephemeral fame", "an ephemeral moment", "ephemeral beauty"], forms: ["ephemeral — adjective", "ephemerally — adverb", "ephemerality — noun"], register: "Neutral to literary; often used in reflective writing about time, beauty or change.", commonMistake: "Use it for something short-lived, not simply something that is unimportant." },
  serendipity: { collocations: ["a happy serendipity", "pure serendipity", "by serendipity"], forms: ["serendipity — noun"], register: "Warm, positive and slightly literary; common in storytelling and everyday conversation.", commonMistake: "Serendipity is a fortunate discovery by chance, not just any random event." },
  resilient: { collocations: ["resilient people", "a resilient community", "resilient to change"], forms: ["resilient — adjective", "resilience — noun", "resiliently — adverb"], register: "Neutral and useful in everyday, academic and professional contexts.", commonMistake: "Say “resilient to pressure”, not “resilient from pressure”." },
  articulate: { collocations: ["articulate an idea", "an articulate speaker", "clearly articulate"], forms: ["articulate — verb/adjective", "articulation — noun", "articulately — adverb"], register: "Neutral to formal; especially useful for communication, presentations and interviews.", commonMistake: "As a verb, it usually takes an object: “articulate your point”." },
  solitude: { collocations: ["seek solitude", "a moment of solitude", "enjoy solitude"], forms: ["solitude — noun", "solitary — adjective", "solitarily — adverb"], register: "Neutral and reflective; describes chosen time alone, often peacefully.", commonMistake: "Solitude is not necessarily loneliness; loneliness usually carries a negative feeling." },
  eloquence: { collocations: ["speak with eloquence", "quiet eloquence", "eloquence of expression"], forms: ["eloquence — noun", "eloquent — adjective", "eloquently — adverb"], register: "Formal or literary; often used to praise graceful, persuasive expression.", commonMistake: "Eloquence describes effective expression, not simply speaking with difficult words." },
  prudent: { collocations: ["a prudent decision", "prudent planning", "prudent use of money"], forms: ["prudent — adjective", "prudence — noun", "prudently — adverb"], register: "Neutral to formal; common in advice, finance and professional writing.", commonMistake: "Prudent means careful and sensible, not fearful or unwilling to take any risk." },
  mellifluous: { collocations: ["a mellifluous voice", "mellifluous tones", "mellifluous music"], forms: ["mellifluous — adjective", "mellifluously — adverb", "mellifluousness — noun"], register: "Uncommon and literary; usually describes pleasant sounds or voices.", commonMistake: "Use it for sound, not as a general synonym for beautiful." },
  ubiquitous: { collocations: ["ubiquitous technology", "become ubiquitous", "ubiquitous presence"], forms: ["ubiquitous — adjective", "ubiquitously — adverb", "ubiquity — noun"], register: "Formal and academic; useful when describing something found almost everywhere.", commonMistake: "It means widespread or seemingly everywhere, not literally present in every single place." },
  empathy: { collocations: ["show empathy", "have empathy for someone", "a sense of empathy"], forms: ["empathy — noun", "empathetic — adjective", "empathetically — adverb"], register: "Neutral; common in conversations about relationships, care and leadership.", commonMistake: "Empathy is understanding another person's feelings; sympathy is feeling concern for them." },
  pragmatic: { collocations: ["a pragmatic approach", "pragmatic solution", "be pragmatic about"], forms: ["pragmatic — adjective", "pragmatism — noun", "pragmatically — adverb"], register: "Neutral to formal; common in work, planning and problem-solving.", commonMistake: "Pragmatic means practical and reality-based, not automatically cynical or uncaring." },
  ambivalent: { collocations: ["feel ambivalent about", "ambivalent feelings", "remain ambivalent"], forms: ["ambivalent — adjective", "ambivalence — noun", "ambivalently — adverb"], register: "Neutral to formal; useful when describing mixed feelings.", commonMistake: "Use “ambivalent about something”; it means having conflicting feelings, not simply being unsure of a fact." },
  meticulous: { collocations: ["meticulous attention to detail", "meticulous planning", "meticulous records"], forms: ["meticulous — adjective", "meticulously — adverb", "meticulousness — noun"], register: "Neutral to formal; often a positive description of careful work.", commonMistake: "Meticulous is stronger than careful: it suggests attention to very small details." },
  luminous: { collocations: ["luminous glow", "luminous object", "luminous skin"], forms: ["luminous — adjective", "luminously — adverb", "luminosity — noun"], register: "Descriptive and literary, but also used in science and photography.", commonMistake: "Luminous means giving off or seeming to give off light; it is not the same as merely reflective." },
  sonder: { collocations: ["a feeling of sonder", "experience sonder", "a moment of sonder"], forms: ["sonder — noun (modern coined term)"], register: "Reflective and informal; a modern coined term rather than a standard academic vocabulary item.", commonMistake: "Because it is a modern coined term, avoid presenting it as a universally established technical term." },
  perceptive: { collocations: ["a perceptive observation", "perceptive question", "highly perceptive"], forms: ["perceptive — adjective", "perceptively — adverb", "perceptiveness — noun"], register: "Neutral to formal; often used to praise insight and careful observation.", commonMistake: "Perceptive means quick to notice or understand; it does not simply mean having good eyesight." },
  candid: { collocations: ["a candid conversation", "be candid with someone", "candid feedback"], forms: ["candid — adjective", "candidly — adverb", "candour — noun (British)", "candor — noun (American)"], register: "Neutral; common in workplace feedback and honest personal conversations.", commonMistake: "Candid means honest and direct; it does not necessarily mean rude." },
  wanderlust: { collocations: ["a sense of wanderlust", "satisfy your wanderlust", "feel wanderlust"], forms: ["wanderlust — noun"], register: "Informal to neutral; often used in travel writing and conversation.", commonMistake: "Wanderlust is a strong desire to travel, not the act of wandering without direction." },
  nuance: { collocations: ["a subtle nuance", "nuance of meaning", "appreciate the nuance"], forms: ["nuance — noun", "nuanced — adjective", "nuance — verb (less common)"], register: "Neutral to formal; useful in analysis, criticism and careful discussion.", commonMistake: "A nuance is a subtle distinction; avoid using it as a decorative synonym for detail." },
  tenacious: { collocations: ["tenacious effort", "tenacious grip", "tenacious pursuit"], forms: ["tenacious — adjective", "tenaciously — adverb", "tenacity — noun"], register: "Neutral to formal; usually complimentary when describing persistence.", commonMistake: "Tenacious means persistent or firmly holding on, not stubborn in every situation." },
  idyllic: { collocations: ["an idyllic setting", "idyllic countryside", "an idyllic afternoon"], forms: ["idyllic — adjective", "idyllically — adverb", "idyll — noun"], register: "Descriptive and literary; often used for peaceful, beautiful scenes.", commonMistake: "Idyllic suggests an almost ideal peaceful scene; it is stronger than simply pleasant." },
  radiant: { collocations: ["a radiant smile", "radiant beauty", "radiant light"], forms: ["radiant — adjective", "radiantly — adverb", "radiance — noun"], register: "Neutral and expressive; used for light, appearance and happiness.", commonMistake: "Radiant can describe literal light or a person's glowing appearance; context determines which." },
  placid: { collocations: ["a placid lake", "placid expression", "remain placid"], forms: ["placid — adjective", "placidly — adverb", "placidity — noun"], register: "Neutral to literary; describes calm surfaces, moods or temperaments.", commonMistake: "Placid means calm and undisturbed, not necessarily sleepy or lacking energy." },
  zealous: { collocations: ["a zealous supporter", "zealous advocacy", "zealous efforts"], forms: ["zealous — adjective", "zealously — adverb", "zeal — noun"], register: "Neutral to formal; can be positive or imply excessive enthusiasm depending on context.", commonMistake: "Zealous can sound overly intense; use enthusiastic when you want a softer tone." },
  ghosting: { collocations: ["ghost someone", "be left ghosted", "sudden ghosting"], forms: ["ghost — verb/noun", "ghosting — noun/gerund", "ghosted — past tense/past participle"], register: "Informal modern slang; common in conversations about messaging and dating.", commonMistake: "Ghosting means abruptly stopping communication without explanation, not simply replying late." },
  leverage: { collocations: ["leverage your skills", "gain leverage", "use something as leverage"], forms: ["leverage — noun/verb", "leveraged — past tense/past participle", "leveraging — gerund"], register: "Common in business and professional English; can sound corporate when overused.", commonMistake: "Use it to mean making effective use of an advantage; don't use it as a vague replacement for every form of “use”." },
  resonance: { collocations: ["emotional resonance", "resonance with an audience", "a sense of resonance"], forms: ["resonance — noun", "resonate — verb", "resonant — adjective", "resonantly — adverb"], register: "Neutral to formal; common in art, communication, science and emotional contexts.", commonMistake: "Say “resonate with someone”; the idea or story resonates, rather than “resonates to” someone." },
};


const REGISTER_BY_CATEGORY: Record<VocabularyCategory, string> = {
  "Everyday English": "Natural and versatile in everyday conversations, messages, and daily writing.",
  "Advanced English": "Refined and precise; fits thoughtful essays, articles, and articulate discussions.",
  "Communication & Speaking": "Clear and expressive; works especially well in talks, discussions, and interviews.",
  "Personality & Emotions": "Reflective and personal; useful when describing feelings, character, and relationships.",
  "Professional English": "Polished and workplace-ready; suited for meetings, emails, and career conversations.",
  "Academic Vocabulary": "Formal and structured; ideal for essays, research papers, and study notes.",
  "IELTS Vocabulary": "Formal to neutral; strengthens IELTS writing tasks and Band 7+ speaking answers.",
  "Competitive Exams": "High-value formal vocabulary frequently tested in reading comprehension and verbal exams.",
  "Modern Slang & Expressions": "Casual, contemporary English best suited for informal chats rather than formal reports.",
  "Creative & Literary Words": "Evocative and expressive; adds vivid imagery to stories, journals, and creative writing.",
};

const EXPLICIT_MEMORY_HOOKS: Record<string, string> = {
  ephemeral: "Greek 'epi' (on) + 'hemera' (day) — literally 'lasting only a single day'.",
  serendipity: "Coined from the fairy tale 'The Three Princes of Serendip', who constantly made lucky discoveries by accident.",
  resilient: "Latin 're-' (back) + 'salire' (to leap) — like a spring that leaps right back after pressure.",
  articulate: "Latin 'articulus' (joint) — ideas joined together cleanly and distinctly.",
  solitude: "Latin 'solus' (alone) — same root as 'solo'; peaceful solo time by choice.",
  eloquence: "Latin 'e-' (out) + 'loqui' (to speak) — speech that flows out gracefully.",
  prudent: "Shortened from Latin 'providens' (seeing ahead) — think 'looking forward before acting'.",
  mellifluous: "Latin 'mel' (honey) + 'fluere' (to flow) — literally 'flowing like honey' to the ears.",
  ubiquitous: "Latin 'ubique' (everywhere) — picture something popping up in every corner you look.",
  empathy: "Greek 'em-' (in) + 'pathos' (feeling) — stepping right inside another person's feeling.",
  pragmatic: "Greek 'pragma' (deed / practical action) — focused on deeds that actually work.",
  ambivalent: "Latin 'ambi-' (both) + 'valere' (strength) — pulled with equal strength in both directions.",
  meticulous: "Originally from Latin 'metus' (careful fear of making a mistake) — checking every tiny detail.",
  perspicacious: "Latin 'per-' (through) + 'specere' (to look) — seeing right through a complicated puzzle.",
  magnanimous: "Latin 'magnus' (great) + 'animus' (spirit/soul) — literally 'great-souled' and forgiving.",
  equanimity: "Latin 'aequus' (even) + 'animus' (mind) — keeping an even, steady mind under stress.",
  petrichor: "Greek 'petra' (stone) + 'ichor' (ethereal fluid) — the earthy scent rising from warm stones after rain.",
  lucid: "Latin 'lux' (light) — an explanation so clear it feels lit up with light.",
  alleviate: "Latin 'ad-' + 'levis' (light) — making a heavy burden feel lighter.",
  benevolent: "Latin 'bene' (well/good) + 'volens' (wishing) — genuinely wishing others well.",
  coherent: "Latin 'co-' (together) + 'haerere' (to stick) — ideas sticking together logically.",
  candid: "Latin 'candidus' (pure white / bright) — completely open and honest with nothing hidden.",
  tenacious: "Latin 'tenere' (to hold) — holding onto your goal tightly and refusing to let go.",
  catalyst: "Greek 'katalysis' (sparking a reaction) — one small spark that accelerates big change.",
  epiphany: "Greek 'epiphainein' (to reveal suddenly) — a sudden flash of clarity.",
  voracious: "Latin 'vorare' (to devour) — devouring books or knowledge eagerly.",
  taciturn: "Latin 'tacere' (to be silent) — naturally quiet and sparing with words.",
  cacophony: "Greek 'kakos' (bad) + 'phone' (sound) — harsh, clashing sounds.",
  ineffable: "Latin 'in-' (not) + 'effabilis' (speakable) — too wonderful to put into words.",
  halcyon: "From the mythic kingfisher bird ('halcyon') said to calm the ocean waves — peaceful golden days.",
  zenith: "From Arabic 'samt' (path overhead) — the very highest point directly above you.",
};

function buildSmartMemoryHook(word: string, english: string, synonyms: string[], antonyms: string[]): string {
  const lower = word.toLowerCase();
  if (EXPLICIT_MEMORY_HOOKS[lower]) return EXPLICIT_MEMORY_HOOKS[lower]!;
  if (lower.startsWith("re") && lower.length > 5) {
    return `Notice the prefix 're-' (again / back) in "${word}" — link it to "${synonyms[0] ?? "its core action"}" to remember it fast.`;
  }
  if (lower.startsWith("co") || lower.startsWith("con") || lower.startsWith("com")) {
    return `Prefix 'co-/con-' means 'together' — pair "${word}" with "${synonyms[0] ?? "connection"}" as a quick cue.`;
  }
  if (lower.startsWith("un") || lower.startsWith("in") || lower.startsWith("im") || lower.startsWith("dis")) {
    return `The negative prefix flips the root — contrast "${word}" with its opposite "${antonyms[0] ?? "the reverse"}" to lock it in.`;
  }
  const syn = synonyms[0];
  const ant = antonyms[0];
  if (syn && ant) {
    return `Anchor "${word}" between "${syn}" (similar) and "${ant}" (opposite), then picture one real situation where you'd say it.`;
  }
  return `Link "${word}" to "${english.replace(/\.$/, "").slice(0, 56)}" and try using it once in a message today.`;
}

export function getWordUsageDetails(wordId: string): WordUsageDetails | null {
  const entry = VOCABULARY.find((item) => item.id === wordId);
  const explicit = WORD_USAGE_DETAILS[wordId];
  if (explicit) {
    return {
      ...explicit,
      memoryHook:
        explicit.memoryHook ??
        buildSmartMemoryHook(
          entry?.word ?? wordId,
          entry?.english ?? "",
          entry?.synonyms ?? [],
          entry?.antonyms ?? [],
        ),
    };
  }
  if (!entry) return null;
  const lower = entry.word.toLowerCase();
  const syn0 = entry.synonyms[0]?.toLowerCase() ?? "clear";
  const ant0 = entry.antonyms[0]?.toLowerCase() ?? "opposite";
  return {
    collocations: [
      `use "${lower}" naturally`,
      `${lower} in context`,
      `truly ${lower}`,
    ],
    forms: [
      `${entry.word} — ${entry.difficulty.toLowerCase()} core word`,
      `Similar: ${entry.synonyms.slice(0, 2).join(", ") || syn0}`,
    ],
    register: REGISTER_BY_CATEGORY[entry.category] ?? "Neutral and useful across everyday and written English.",
    commonMistake: `Keep "${lower}" close to its core sense (${syn0}) and avoid mixing it up with its opposite (${ant0}).`,
    memoryHook: buildSmartMemoryHook(entry.word, entry.english, entry.synonyms, entry.antonyms),
  };
}

const SHORT_REGISTER_BY_CATEGORY: Record<VocabularyCategory, string> = {
  "Everyday English": "Everyday",
  "Advanced English": "Refined",
  "Communication & Speaking": "Speaking",
  "Personality & Emotions": "Emotions",
  "Professional English": "Workplace",
  "Academic Vocabulary": "Academic",
  "IELTS Vocabulary": "Formal",
  "Competitive Exams": "Core",
  "Modern Slang & Expressions": "Casual",
  "Creative & Literary Words": "Literary",
};

function inferPartOfSpeech(word: VocabularyWord): string {
  const explicit = WORD_USAGE_DETAILS[word.id];
  const firstForm = explicit?.forms?.[0]?.toLowerCase() ?? "";
  if (firstForm.includes("adjective")) return "Adjective";
  if (firstForm.includes("verb")) return "Verb";
  if (firstForm.includes("adverb")) return "Adverb";
  if (firstForm.includes("noun")) return "Noun";

  const def = word.english.trim().toLowerCase();
  if (/^to\s+[a-z]+/.test(def)) return "Verb";
  if (/^(a|an|the)\s+/.test(def) || /^(feeling|ability|state|quality|act|lack|fear|difference|standard|system|process|situation)\b/.test(def)) {
    return "Noun";
  }
  if (/^(able|having|showing|feeling|giving|causing|full|very|not|easily|quiet|calm|warm|smart|fair|clear|short|dry|lacking|willing|focused|present|pleasantly|extremely|serious|friendly|careful)\b/.test(def)) {
    return "Adjective";
  }
  if (/ly$/i.test(word.word) && !/friendly|lovely|lively|timely|costly/i.test(word.word)) return "Adverb";
  return "Adjective";
}

export function getWordGrammarLabel(word: VocabularyWord): string {
  const pos = inferPartOfSpeech(word);
  const reg = SHORT_REGISTER_BY_CATEGORY[word.category] ?? word.category;
  return `${pos} · ${reg}`;
}
