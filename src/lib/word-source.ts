import { seededShuffle } from "@/lib/daily-learning";
import {
  VOCABULARY_CATEGORIES,
  type Difficulty,
  type VocabularyCategory,
  type VocabularyWord,
} from "@/lib/worldly-data";

const DATAMUSE_BASE = "https://api.datamuse.com";
const DICTIONARY_BASE = "https://api.dictionaryapi.dev/api/v2/entries/en";
const TRANSLATION_BASE = "https://api.mymemory.translated.net/get";
const MAX_SEARCH_WORDS = 12;
const MAX_DAILY_WORDS = 18;
const REQUEST_TIMEOUT_MS = 9000;

interface DatamuseWord {
  word?: string;
  score?: number;
  defs?: string[];
  tags?: string[];
}

interface DictionaryDefinition {
  definition?: string;
  example?: string;
  synonyms?: string[];
  antonyms?: string[];
}

interface DictionaryMeaning {
  definitions?: DictionaryDefinition[];
  synonyms?: string[];
  antonyms?: string[];
}

interface DictionaryPhonetic {
  text?: string;
  audio?: string;
}

interface DictionaryEntry {
  word?: string;
  phonetic?: string;
  phonetics?: DictionaryPhonetic[];
  meanings?: DictionaryMeaning[];
}

interface TranslationResponse {
  responseStatus?: number;
  responseData?: { translatedText?: string; match?: number };
  quotaFinished?: boolean;
}

export interface WordSearchOptions {
  category?: VocabularyCategory;
  preferredCategories?: string[];
  limit?: number;
}

const categoryTopics: Record<VocabularyCategory, string> = {
  "Everyday English": "common everyday English conversation",
  "Advanced English": "advanced English vocabulary",
  "Communication & Speaking": "communication and spoken English",
  "Personality & Emotions": "personality feelings and emotions",
  "Professional English": "business workplace and professional English",
  "Academic Vocabulary": "academic English vocabulary",
  "IELTS Vocabulary": "IELTS English vocabulary",
  "Competitive Exams": "competitive examination English vocabulary",
  "Modern Slang & Expressions": "modern English slang expressions",
  "Creative & Literary Words": "literary expressive creative English words",
};

const translationCache = new Map<string, string>();
const dictionaryCache = new Map<string, Promise<DictionaryEntry | null>>();
const searchCache = new Map<string, VocabularyWord[]>();

function cleanText(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

function normaliseId(value: string): string {
  return value.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function timeoutSignal(timeoutMs = REQUEST_TIMEOUT_MS): { signal: AbortSignal; clear: () => void } {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  return { signal: controller.signal, clear: () => window.clearTimeout(timer) };
}

async function getJson<T>(url: string): Promise<T> {
  const timed = timeoutSignal();
  try {
    const response = await fetch(url, { signal: timed.signal, headers: { Accept: "application/json" } });
    if (!response.ok) throw new Error(`Word source returned ${response.status}.`);
    return await response.json() as T;
  } finally {
    timed.clear();
  }
}

function getCategory(text: string, options: WordSearchOptions): VocabularyCategory {
  if (options.category) return options.category;
  const normalised = text.toLowerCase();
  const preferred = (options.preferredCategories ?? []).filter((category): category is VocabularyCategory =>
    VOCABULARY_CATEGORIES.some((item) => item.name === category),
  );
  if (/ielts|band score|academic writing|task 1|task 2/.test(normalised)) return "IELTS Vocabulary";
  if (/exam|entrance|competitive|aptitude|civil service/.test(normalised)) return "Competitive Exams";
  if (/meeting|interview|office|business|career|workplace|client|professional/.test(normalised)) return "Professional English";
  if (/speak|conversation|communicat|articulat|eloquen|persua/.test(normalised)) return "Communication & Speaking";
  if (/emotion|feeling|personality|kind|confiden|anxious|empathy/.test(normalised)) return "Personality & Emotions";
  if (/poem|literary|creative|metaphor|imagery|aesthetic/.test(normalised)) return "Creative & Literary Words";
  if (/slang|meme|internet|trending|informal/.test(normalised)) return "Modern Slang & Expressions";
  if (/study|science|research|essay|thesis|theory|academic/.test(normalised)) return "Academic Vocabulary";
  if (/advanced|rare|nuance|sophisticated/.test(normalised)) return "Advanced English";
  if (preferred.length) {
    const seed = `${normalised}:${preferred.join("|")}`;
    const position = Array.from(seed).reduce((total, character) => total + character.charCodeAt(0), 0) % preferred.length;
    return preferred[position] ?? "Everyday English";
  }
  return "Everyday English";
}

function getDifficulty(word: string, frequencyTag?: string): Difficulty {
  const frequency = frequencyTag ? Number(frequencyTag.replace("f:", "")) : NaN;
  if (Number.isFinite(frequency)) {
    if (frequency >= 8) return "Beginner";
    if (frequency >= 1.5) return "Intermediate";
    return "Advanced";
  }
  if (word.length <= 6) return "Beginner";
  if (word.length >= 11) return "Advanced";
  return "Intermediate";
}

function splitDatamuseDefinition(definitions: string[] | undefined): string {
  if (!definitions?.length) return "";
  const first = definitions
    .map((item) => cleanText(item.replace(/^[a-z]+\t/i, "")))
    .find(Boolean);
  return first ?? "";
}

async function getDictionaryEntry(word: string): Promise<DictionaryEntry | null> {
  const key = word.toLowerCase();
  const cached = dictionaryCache.get(key);
  if (cached) return cached;
  const request = getJson<DictionaryEntry[]>(`${DICTIONARY_BASE}/${encodeURIComponent(key)}`)
    .then((result) => result[0] ?? null)
    .catch(() => null);
  dictionaryCache.set(key, request);
  return request;
}

async function translateText(text: string, from: "en" | "hi", to: "en" | "hi"): Promise<string> {
  const source = cleanText(text).slice(0, 460);
  if (!source) return "";
  const cacheKey = `${from}|${to}|${source.toLowerCase()}`;
  const cached = translationCache.get(cacheKey);
  if (cached) return cached;
  try {
    const params = new URLSearchParams({ q: source, langpair: `${from}|${to}` });
    const response = await getJson<TranslationResponse>(`${TRANSLATION_BASE}?${params.toString()}`);
    const translated = cleanText(response.responseData?.translatedText ?? "");
    if (response.responseStatus !== 200 || response.quotaFinished || !translated || /MYMEMORY WARNING/i.test(translated)) return "";
    translationCache.set(cacheKey, translated);
    return translated;
  } catch {
    return "";
  }
}

async function translateDefinitionToHindi(definition: string): Promise<string> {
  return translateText(definition, "en", "hi");
}

async function enrichWithLimit(
  candidates: DatamuseWord[],
  options: WordSearchOptions,
  concurrency = 3,
): Promise<VocabularyWord[]> {
  const results: VocabularyWord[] = [];
  for (let offset = 0; offset < candidates.length; offset += concurrency) {
    const batch = candidates.slice(offset, offset + concurrency);
    const enriched = await Promise.all(batch.map((candidate) => enrichCandidate(candidate, options)));
    results.push(...enriched.filter((word): word is VocabularyWord => word !== null));
  }
  return results;
}

async function enrichCandidate(candidate: DatamuseWord, options: WordSearchOptions): Promise<VocabularyWord | null> {
  const word = cleanText(candidate.word ?? "");
  if (!word || word.length > 48 || /\s{2,}/.test(word)) return null;

  const dictionary = await getDictionaryEntry(word);
  const definitions = (dictionary?.meanings ?? []).flatMap((meaning) => meaning.definitions ?? []);
  const firstDefinition = definitions.find((item) => Boolean(item.definition?.trim()));
  const datamuseDefinition = splitDatamuseDefinition(candidate.defs);
  const english = cleanText(firstDefinition?.definition ?? datamuseDefinition);
  if (!english) return null;

  const category = getCategory(`${options.category ?? ""} ${word} ${english}`, options);
  const meaningSyns = (dictionary?.meanings ?? []).flatMap((meaning) => meaning.synonyms ?? []);
  const meaningAnts = (dictionary?.meanings ?? []).flatMap((meaning) => meaning.antonyms ?? []);
  let synonyms = normaliseRelationWords([
    ...meaningSyns,
    ...(firstDefinition?.synonyms ?? []),
    ...definitions.flatMap((item) => item.synonyms ?? []),
  ], word, 4);
  let antonyms = normaliseRelationWords([
    ...meaningAnts,
    ...(firstDefinition?.antonyms ?? []),
    ...definitions.flatMap((item) => item.antonyms ?? []),
  ], word, 4);
  if (synonyms.length === 0 || antonyms.length === 0) {
    const extra = await fetchWordRelations(word, synonyms.length === 0, antonyms.length === 0);
    if (synonyms.length === 0) synonyms = extra.synonyms;
    if (antonyms.length === 0) antonyms = extra.antonyms;
  }
  const phonetic = dictionary?.phonetic
    ?? dictionary?.phonetics?.find((item) => item.text)?.text
    ?? candidate.tags?.find((tag) => tag.startsWith("pron:"))?.replace("pron:", "")
    ?? "";
  const example = definitions.find((item) => item.example?.trim())?.example?.trim() ?? "";
  const hindi = await translateDefinitionToHindi(english);
  const frequencyTag = candidate.tags?.find((tag) => tag.startsWith("f:"));
  const score = candidate.score ?? 50_000;

  return {
    id: normaliseId(word),
    word: word.charAt(0).toUpperCase() + word.slice(1),
    pronunciation: phonetic,
    english,
    hindi,
    example,
    synonyms,
    antonyms,
    category,
    difficulty: getDifficulty(word, frequencyTag),
    daysAgo: 0,
    popularity: Math.max(1, Math.min(100, Math.round((score / 100_000) * 100))),
  };
}

function uniqueCandidates(items: DatamuseWord[]): DatamuseWord[] {
  const byWord = new Map<string, DatamuseWord>();
  for (const item of items) {
    const word = cleanText(item.word ?? "");
    if (!word) continue;
    const key = word.toLowerCase();
    const existing = byWord.get(key);
    if (!existing || (item.score ?? 0) > (existing.score ?? 0)) byWord.set(key, item);
  }
  return [...byWord.values()];
}

/** Search a large English word-finding vocabulary and enrich matches with dictionary meanings. */
export async function searchOnlineVocabulary(query: string, options: WordSearchOptions = {}): Promise<VocabularyWord[]> {
  const cleanQuery = cleanText(query);
  if (cleanQuery.length < 2) return [];
  const cacheKey = `${cleanQuery.toLowerCase()}|${options.category ?? ""}|${(options.preferredCategories ?? []).join(",")}`;
  const cached = searchCache.get(cacheKey);
  if (cached) return cached;

  // Hindi meaning searches are translated to English before querying the English word index.
  const isHindiQuery = /[\u0900-\u097F]/.test(cleanQuery);
  const englishQuery = isHindiQuery
    ? await translateText(cleanQuery, "hi", "en")
    : cleanQuery;
  const queryTerms = Array.from(new Set([englishQuery].filter((item) => item.length >= 2)));
  const queryResults = await Promise.all(queryTerms.map(async (term) => {
    const [suggestions, semanticMatches, exactDictionary] = await Promise.all([
      getJson<DatamuseWord[]>(`${DATAMUSE_BASE}/sug?${new URLSearchParams({ s: term, max: "30" })}`).catch(() => []),
      getJson<DatamuseWord[]>(`${DATAMUSE_BASE}/words?${new URLSearchParams({ ml: term, max: "30", md: "dpfr", ipa: "1" })}`).catch(() => []),
      /^[a-z][a-z'-]{1,47}$/i.test(term) ? getDictionaryEntry(term) : Promise.resolve(null),
    ]);
    const exactCandidate: DatamuseWord[] = exactDictionary?.word
      ? [{ word: exactDictionary.word, score: 100_000 }]
      : [];
    return [...exactCandidate, ...suggestions, ...semanticMatches];
  }));

  const limit = Math.max(1, Math.min(options.limit ?? MAX_SEARCH_WORDS, MAX_SEARCH_WORDS));
  const candidates = uniqueCandidates(queryResults.flat()).slice(0, limit);
  if (!candidates.length) return [];
  const enriched = await enrichWithLimit(candidates, options, 3);
  searchCache.set(cacheKey, enriched);
  if (searchCache.size > 80) searchCache.delete(searchCache.keys().next().value as string);
  return enriched;
}

/** Fetches a small, new daily batch from the selected learning topics. */
export async function fetchDailyVocabularyWords(
  categories: string[],
  learnerSeed: string,
  excludedIds: string[] = [],
): Promise<VocabularyWord[]> {
  const validCategories = categories.filter((category): category is VocabularyCategory =>
    VOCABULARY_CATEGORIES.some((item) => item.name === category),
  );
  const selectedCategories = validCategories.length ? validCategories.slice(0, 4) : ["Everyday English" as const];
  const excluded = new Set(excludedIds.map(normaliseId));

  const baseQuota = Math.floor(MAX_DAILY_WORDS / selectedCategories.length);
  const extraSlots = MAX_DAILY_WORDS % selectedCategories.length;
  const topicResults = await Promise.all(selectedCategories.map(async (category, index) => {
    const params = new URLSearchParams({ ml: categoryTopics[category], max: "1000", md: "dpfr", ipa: "1" });
    try {
      const results = await getJson<DatamuseWord[]>(`${DATAMUSE_BASE}/words?${params.toString()}`);
      const shuffled = seededShuffle(results, `${learnerSeed}:${category}`);
      return shuffled.filter((item) => {
        const word = cleanText(item.word ?? "");
        return word && !excluded.has(normaliseId(word));
      }).map((item) => ({ item, category }));
    } catch {
      return [];
    }
  }));

  const unique = new Map<string, { item: DatamuseWord; category: VocabularyCategory }>();
  // First honour the per-category quotas, then fill unused slots from any
  // selected category if semantic results overlap.
  topicResults.forEach((categoryResults, index) => {
    const categoryQuota = baseQuota + (index < extraSlots ? 1 : 0);
    let addedForCategory = 0;
    for (const candidate of categoryResults) {
      const key = cleanText(candidate.item.word ?? "").toLowerCase();
      if (!key || unique.has(key)) continue;
      unique.set(key, candidate);
      addedForCategory += 1;
      if (addedForCategory >= categoryQuota || unique.size >= MAX_DAILY_WORDS) break;
    }
  });
  if (unique.size < MAX_DAILY_WORDS) {
    for (const categoryResults of topicResults) {
      for (const candidate of categoryResults) {
        const key = cleanText(candidate.item.word ?? "").toLowerCase();
        if (key && !unique.has(key)) unique.set(key, candidate);
        if (unique.size >= MAX_DAILY_WORDS) break;
      }
      if (unique.size >= MAX_DAILY_WORDS) break;
    }
  }

  const entries = [...unique.values()];
  const enriched: VocabularyWord[] = [];
  for (let offset = 0; offset < entries.length; offset += 3) {
    const batch = entries.slice(offset, offset + 3);
    const result = await Promise.all(batch.map(({ item, category }) => enrichCandidate(item, { category })));
    enriched.push(...result.filter((word): word is VocabularyWord => word !== null));
  }
  return enriched;
}

export function mergeVocabularyWords(...groups: readonly VocabularyWord[][]): VocabularyWord[] {
  const words = new Map<string, VocabularyWord>();
  for (const group of groups) {
    for (const word of group) {
      const key = word.id.toLowerCase();
      const existing = words.get(key);
      if (!existing || (word.hindi && !existing.hindi) || (word.example && !existing.example)) words.set(key, { ...existing, ...word });
    }
  }
  return [...words.values()];
}

const audioUrlCache = new Map<string, string | null>();

function normaliseAudioUrl(raw: string | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith("//")) return `https:${trimmed}`;
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) return trimmed;
  return null;
}

/**
 * Look up a real human pronunciation audio clip URL from Free Dictionary API.
 * Returns null gracefully when offline or when no clip exists for the word.
 */
export async function fetchPronunciationAudioUrl(word: string): Promise<string | null> {
  const key = cleanText(word).toLowerCase();
  if (!key || /\s/.test(key)) return null;
  if (audioUrlCache.has(key)) return audioUrlCache.get(key) ?? null;
  if (typeof navigator !== "undefined" && !navigator.onLine) return null;
  try {
    const entry = await getDictionaryEntry(key);
    const candidates = (entry?.phonetics ?? [])
      .map((item) => normaliseAudioUrl(item.audio))
      .filter((url): url is string => Boolean(url));
    const preferred =
      candidates.find((url) => /-us\.(mp3|ogg|wav)/i.test(url)) ??
      candidates.find((url) => /-uk\.(mp3|ogg|wav)/i.test(url)) ??
      candidates[0] ??
      null;
    audioUrlCache.set(key, preferred);
    return preferred;
  } catch {
    return null;
  }
}

export interface CustomWordAutofill {
  word: string;
  pronunciation: string;
  english: string;
  hindi: string;
  example: string;
  synonyms: string[];
  antonyms: string[];
}

/**
 * Fetch definition, phonetic, Hindi meaning, example, and synonyms for a custom user-entered word.
 */
export async function lookupCustomWordDetails(rawWord: string): Promise<CustomWordAutofill | null> {
  const cleaned = cleanText(rawWord);
  if (!cleaned) return null;
  const entry = await getDictionaryEntry(cleaned);
  const meanings = entry?.meanings ?? [];
  const definitions = meanings.flatMap((meaning) => meaning.definitions ?? []);
  const firstDef = definitions.find((item) => Boolean(item.definition?.trim()));
  const english = cleanText(firstDef?.definition ?? "");
  if (!english) return null;

  const phonetic =
    cleanText(entry?.phonetic ?? "") ||
    cleanText(entry?.phonetics?.find((item) => Boolean(item.text?.trim()))?.text ?? "");
  const example = cleanText(
    definitions.find((item) => Boolean(item.example?.trim()))?.example ?? "",
  );
  let synonyms = normaliseRelationWords([
    ...meanings.flatMap((m) => m.synonyms ?? []),
    ...definitions.flatMap((item) => item.synonyms ?? []),
  ], cleaned, 4);
  let antonyms = normaliseRelationWords([
    ...meanings.flatMap((m) => m.antonyms ?? []),
    ...definitions.flatMap((item) => item.antonyms ?? []),
  ], cleaned, 3);
  if (synonyms.length === 0 || antonyms.length === 0) {
    const extra = await fetchWordRelations(cleaned, synonyms.length === 0, antonyms.length === 0);
    if (synonyms.length === 0) synonyms = extra.synonyms.slice(0, 4);
    if (antonyms.length === 0) antonyms = extra.antonyms.slice(0, 3);
  }
  const hindi = await translateDefinitionToHindi(english);
  const displayWord = cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
  return {
    word: displayWord,
    pronunciation: phonetic,
    english,
    hindi,
    example,
    synonyms,
    antonyms,
  };
}

const relationsCache = new Map<string, { synonyms: string[]; antonyms: string[] }>();

function normaliseRelationWords(rawList: string[], excludeWord: string, limit: number): string[] {
  const excluded = cleanText(excludeWord).toLowerCase();
  const seen = new Set<string>();
  const output: string[] = [];
  for (const raw of rawList) {
    const item = cleanText(raw);
    if (!item || item.length > 32) continue;
    const key = item.toLowerCase();
    if (key === excluded || seen.has(key)) continue;
    seen.add(key);
    output.push(item.charAt(0).toUpperCase() + item.slice(1));
    if (output.length >= limit) break;
  }
  return output;
}

/**
 * Fetch real synonyms & antonyms for a word via Datamuse (rel_syn / rel_ant + ml fallback).
 */
export async function fetchWordRelations(
  rawWord: string,
  needSynonyms = true,
  needAntonyms = true,
): Promise<{ synonyms: string[]; antonyms: string[] }> {
  const key = cleanText(rawWord).toLowerCase();
  if (!key || (typeof navigator !== "undefined" && !navigator.onLine)) {
    return { synonyms: [], antonyms: [] };
  }
  const cached = relationsCache.get(key);
  if (cached && (!needSynonyms || cached.synonyms.length > 0) && (!needAntonyms || cached.antonyms.length > 0)) {
    return cached;
  }

  const [synRes, antRes] = await Promise.all([
    needSynonyms
      ? getJson<DatamuseWord[]>(`${DATAMUSE_BASE}/words?${new URLSearchParams({ rel_syn: key, max: "8" })}`).catch(() => [])
      : Promise.resolve([]),
    needAntonyms
      ? getJson<DatamuseWord[]>(`${DATAMUSE_BASE}/words?${new URLSearchParams({ rel_ant: key, max: "8" })}`).catch(() => [])
      : Promise.resolve([]),
  ]);

  let synonyms = normaliseRelationWords(synRes.map((item) => item.word ?? ""), key, 4);
  const antonyms = normaliseRelationWords(antRes.map((item) => item.word ?? ""), key, 4);

  // If rel_syn returned nothing (common for gerunds/derived words like "grouping"), fall back to Datamuse means-like (ml).
  if (needSynonyms && synonyms.length === 0) {
    const mlRes = await getJson<DatamuseWord[]>(
      `${DATAMUSE_BASE}/words?${new URLSearchParams({ ml: key, max: "8" })}`,
    ).catch(() => []);
    synonyms = normaliseRelationWords(mlRes.map((item) => item.word ?? ""), key, 4);
  }

  const merged = {
    synonyms: synonyms.length ? synonyms : (cached?.synonyms ?? []),
    antonyms: antonyms.length ? antonyms : (cached?.antonyms ?? []),
  };
  relationsCache.set(key, merged);
  return merged;
}
