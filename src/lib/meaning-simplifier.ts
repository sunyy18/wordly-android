import type { VocabularyWord } from "@/lib/worldly-data";

const SIMPLE_OVERRIDES: Record<string, { short: string; clear: string }> = {
  general: { short: "Common or covering everything", clear: "Not limited to one specific group; applying broadly to most things." },
  left: { short: "The left-hand side", clear: "On or toward the left side of your body or direction." },
  right: { short: "Correct, true, or exact", clear: "Completely accurate, fair, or on the right-hand side." },
  young: { short: "Early in life or new", clear: "Having lived or existed for only a short time." },
  round: { short: "Shaped like a circle or ball", clear: "Curved smoothly like a circle, or rounded to a whole number." },
  love: { short: "Deep care and affection", clear: "Strong fondness, warmth, or great enjoyment for someone or something." },
  smile: { short: "A warm, happy expression", clear: "Curving your mouth upward to show happiness or friendliness." },
  especially: { short: "More than usual; mainly", clear: "Used to single out one thing that stands out above the rest." },
  certain: { short: "Completely sure and fixed", clear: "Known for sure without any doubt." },
  action: { short: "Doing something actively", clear: "Taking a step or moving with energy to make something happen." },
  near: { short: "Close by in distance or time", clear: "Only a short distance or short time away." },
  early: { short: "Near the start or ahead of time", clear: "Happening near the beginning or sooner than expected." },
  military: { short: "Related to armed forces", clear: "Connected with soldiers, defense, or the armed forces." },
  kind: { short: "Gentle, caring, and helpful", clear: "Showing genuine warmth, patience, and care toward others." },
  considerable: { short: "Noticeably large or big", clear: "Big enough in size or amount to really matter." },
  human: { short: "Relating to people", clear: "Belonging to or showing the qualities of people." },
  acute: { short: "Sharp, quick, or intense", clear: "Very sharp in noticing details, or strong and sudden." },
  strong: { short: "Powerful and solid", clear: "Having high physical strength, force, or firm resolve." },
  late: { short: "After the expected time", clear: "Arriving or happening after the usual or planned time." },
  dead: { short: "No longer alive or active", clear: "Without life, power, or activity." },
  complete: { short: "Whole and fully finished", clear: "Having every part needed, with nothing left out." },
  direct: { short: "Straight and clear", clear: "Going straight to the point without detours or confusion." },
  popular: { short: "Liked by many people", clear: "Widely enjoyed, trendy, or well known by lots of people." },
  broken: { short: "Cracked, split, or not working", clear: "Damaged into pieces or no longer working properly." },
  individual: { short: "For a single person or thing", clear: "Separate and meant for one person rather than a group." },
  normal: { short: "Usual, everyday, and typical", clear: "Matching what is ordinary or commonly expected." },
  wide: { short: "Broad from side to side", clear: "Having plenty of space or distance across." },
  beautiful: { short: "Very pleasing to look at", clear: "Attractive in a way that delights your eyes or feelings." },
  multiple: { short: "More than one; several", clear: "Involving or made up of many different parts or items." },
  personal: { short: "Private and just for you", clear: "Connected to your own private life, feelings, or identity." },
  huge: { short: "Extremely large or massive", clear: "Far bigger in size, scale, or impact than usual." },
  surprised: { short: "Caught off guard in wonder", clear: "Feeling sudden amazement because something unexpected happened." },
};

const BOILERPLATE_PREFIXES: Array<[RegExp, string]> = [
  [/^being or located on or directed toward\s+/i, "Toward "],
  [/^being or occurring at\s+/i, "Happening at "],
  [/^having or demonstrating (?:an? )?ability to\s+/i, "Able to "],
  [/^having or showing (?:an? )?/i, "Showing "],
  [/^having or involving or consisting of\s+/i, "Made of "],
  [/^having or characterized by\s+/i, "Marked by "],
  [/^conforming with or constituting (?:an? )?/i, "Matching "],
  [/^characteristic of or meant for\s+/i, "Meant for "],
  [/^concerning or affecting\s+/i, "About "],
  [/^of or relating to the study of\s+/i, "About "],
  [/^of or relating to\s+/i, "Related to "],
  [/^relating to or characteristic of\s+/i, "Related to "],
  [/^in an? early period of\s+/i, "Early in "],
  [/^to a distinctly greater extent or degree than\s+/i, "Much more than "],
  [/^to a great degree or extent;?\s*/i, "Very much "],
  [/^the trait of being\s+/i, "Being "],
  [/^the quality of being\s+/i, "Being "],
  [/^the state of being\s+/i, "Being "],
  [/^the condition of being\s+/i, "Being "],
  [/^the act of\s+/i, "Act of "],
  [/^no longer having or seeming to have or expecting to have\s+/i, "No longer having "],
  [/^unusually great in size or amount or degree\b[^.,;]*/i, "Very large in size or amount"],
  [/^large or relatively large in number or amount\b[^.,;]*/i, "Noticeably large in amount"],
  [/^not far distant in time or space\b[^.,;]*/i, "Close in distance or time"],
  [/^physically and forcibly separated into\s+/i, "Split or broken into "],
  [/^taken unawares or suddenly and feeling\s+/i, "Suddenly feeling "],
  [/^delighting the senses or exciting\s+/i, "Deeply pleasing and inspiring "],
  [/^a person who\s+/i, "Someone who "],
  [/^an individual who\s+/i, "Someone who "],
];

function cleanDictionaryText(raw: string): string {
  let text = (raw ?? "").trim();
  if (!text) return "";

  // Remove parenthetical dictionary notes like "(especially among young people)"
  text = text.replace(/\s*\([^)]*\)/g, " ").replace(/\s+/g, " ").trim();

  // Strip formal prefixes into plain everyday phrasing
  for (const [pattern, replacement] of BOILERPLATE_PREFIXES) {
    if (pattern.test(text)) {
      text = text.replace(pattern, replacement).trim();
      break;
    }
  }

  // Collapse clunky triple "A or B or C" chains into concise "A or B"
  text = text.replace(/\b([a-z]+)\s+or\s+([a-z]+)\s+or\s+([a-z]+)(?:\s+or\s+[a-z]+)*/gi, "$1 or $2");
  // Collapse clunky triple "A and B and C" chains into "A and B"
  text = text.replace(/\b([a-z]+)\s+and\s+([a-z]+)\s+and\s+([a-z]+)/gi, "$1 and $2");
  // Replace stiff words with everyday equivalents
  text = text
    .replace(/\birrevocably\b/gi, "permanently")
    .replace(/\bdistinctly\b/gi, "clearly")
    .replace(/\bprecisely\b/gi, "exactly")
    .replace(/\bintellectual or emotional admiration\b/gi, "admiration")
    .replace(/\bhis or her\b/gi, "their")
    .replace(/\s+/g, " ")
    .trim();

  if (!text) return raw.trim();
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function shortenToOneLine(cleaned: string, maxChars = 54): string {
  let text = cleaned.replace(/[.!?\s]+$/, "").trim();
  // Prefer the first crisp clause before a semicolon or colon
  const semiIdx = text.search(/[;:]/);
  if (semiIdx >= 14) {
    text = text.slice(0, semiIdx).trim();
  }
  if (text.length <= maxChars) return text;

  // Try breaking cleanly at a comma or "that / which / as opposed / than"
  const clauseBreak = text.search(/,\s|\s(?:as opposed to|which|who|where|when|especially)\b/i);
  if (clauseBreak >= 16 && clauseBreak <= maxChars) {
    return text.slice(0, clauseBreak).replace(/[,;\s]+$/, "").trim();
  }

  // Otherwise trim cleanly on a word boundary
  const cut = text.slice(0, maxChars - 1);
  const lastSpace = cut.lastIndexOf(" ");
  const safe = (lastSpace > 18 ? cut.slice(0, lastSpace) : cut).replace(/[,;:\s]+$/, "");
  // Drop dangling trailing prepositions/conjunctions
  return safe.replace(/\s+(?:of|to|in|for|or|and|with|by|at|on|a|an|the)$/i, "").trim();
}

const shortCache = new Map<string, string>();
const clearCache = new Map<string, string>();

/**
 * Returns a crisp, everyday 1-line meaning for the front of Explore cards and rows.
 */
export function getOneLineSimpleMeaning(word: Pick<VocabularyWord, "id" | "word" | "english">): string {
  const cacheKey = `${word.id}:${word.english}`;
  const cached = shortCache.get(cacheKey);
  if (cached) return cached;

  const override = SIMPLE_OVERRIDES[word.word.trim().toLowerCase()];
  const result = override
    ? override.short
    : shortenToOneLine(cleanDictionaryText(word.english), 54);
  if (shortCache.size > 2500) shortCache.clear();
  shortCache.set(cacheKey, result || word.english);
  return result || word.english;
}

/**
 * Returns a clearer, fuller plain-English explanation for the back of a flipped card.
 */
export function getExpandedSimpleMeaning(word: Pick<VocabularyWord, "id" | "word" | "english">): string {
  const cacheKey = `${word.id}:${word.english}`;
  const cached = clearCache.get(cacheKey);
  if (cached) return cached;

  const override = SIMPLE_OVERRIDES[word.word.trim().toLowerCase()];
  let result = override ? override.clear : cleanDictionaryText(word.english);
  if (result && !/[.!?]$/.test(result)) result += ".";
  if (clearCache.size > 2500) clearCache.clear();
  clearCache.set(cacheKey, result || word.english);
  return result || word.english;
}

const IPA_DETECT = /[ˈˌɪɛæɑɒɔʊʌəɚɝʃʒθðŋɡːt̬]/;
const pronCache = new Map<string, string>();

function convertIpaChunk(chunk: string): string {
  return chunk
    .replace(/t̬/g, "t")
    .replace(/juː/g, "yoo")
    .replace(/j/g, "y")
    .replace(/tʃ/g, "ch")
    .replace(/dʒ/g, "j")
    .replace(/aɪ/g, "y")
    .replace(/aʊ/g, "ow")
    .replace(/eɪ/g, "ay")
    .replace(/oʊ/g, "oh")
    .replace(/ɔɪ/g, "oy")
    .replace(/ɑːr/g, "ar")
    .replace(/ɔːr/g, "or")
    .replace(/ɜːr|ɝ/g, "er")
    .replace(/ər|ɚ/g, "er")
    .replace(/iː/g, "ee")
    .replace(/uː/g, "oo")
    .replace(/ɑː|ɒ/g, "ah")
    .replace(/ɔː|ɔ/g, "aw")
    .replace(/æ/g, "a")
    .replace(/ɪ/g, "ih")
    .replace(/ɛ/g, "eh")
    .replace(/ʊ/g, "oo")
    .replace(/ʌ/g, "uh")
    .replace(/ə/g, "uh")
    .replace(/ʃ/g, "sh")
    .replace(/ʒ/g, "zh")
    .replace(/θ|ð/g, "th")
    .replace(/ŋ/g, "ng")
    .replace(/ɡ/g, "g")
    .replace(/ː/g, "")
    .replace(/ti$/g, "tee")
    .replace(/di$/g, "dee")
    .replace(/i$/g, "ee")
    .replace(/^y([bcdfghjklmnpqrstvwxz])/g, "eye$1");
}

/**
 * Converts raw IPA (`/praɪˈɔːr.ə.t̬i/`) or syllable notation (`/gen·er·al/`)
 * into crisp, human-readable syllable cues (`pry · OR · uh · tee` / `gen · er · al`).
 */
export function formatReadablePronunciation(raw: string): string {
  const input = (raw ?? "").trim();
  if (!input) return "";
  const cached = pronCache.get(input);
  if (cached) return cached;

  const stripped = input.replace(/^\/+|\/+$/g, "").trim();
  if (!stripped) return "";

  let result = "";
  if (!IPA_DETECT.test(stripped)) {
    // Already human syllable format (e.g. `gen·er·al`) -> clean spaced dots
    result = stripped
      .split(/[·.]+/)
      .map((part) => part.trim())
      .filter(Boolean)
      .join(" · ");
  } else {
    // Split IPA into syllables while marking primary stress (`ˈ`)
    const withMarkers = stripped
      .replace(/ˌ/g, "")
      .replace(/ˈ/g, ".__STRESS__");
    const rawParts = withMarkers
      .split(/[.\s·]+/)
      .map((p) => p.trim())
      .filter(Boolean);

    const readableParts = rawParts.map((part) => {
      const stressed = part.startsWith("__STRESS__");
      const core = stressed ? part.slice("__STRESS__".length) : part;
      const converted = convertIpaChunk(core);
      return stressed ? converted.toUpperCase() : converted.toLowerCase();
    });

    result = readableParts.filter(Boolean).join(" · ");
  }

  if (pronCache.size > 2500) pronCache.clear();
  pronCache.set(input, result || stripped);
  return result || stripped;
}
