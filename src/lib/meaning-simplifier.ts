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
  early: { short: "Near the start or early", clear: "Happening near the beginning or sooner than expected." },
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
  broken: { short: "Cracked or not working", clear: "Damaged into pieces or no longer working properly." },
  individual: { short: "For one single person", clear: "Separate and meant for one person rather than a group." },
  normal: { short: "Usual, everyday, and typical", clear: "Matching what is ordinary or commonly expected." },
  wide: { short: "Broad from side to side", clear: "Having plenty of space or distance across." },
  beautiful: { short: "Very pleasing to look at", clear: "Attractive in a way that delights your eyes or feelings." },
  multiple: { short: "More than one; several", clear: "Involving or made up of many different parts or items." },
  personal: { short: "Private and just for you", clear: "Connected to your own private life, feelings, or identity." },
  huge: { short: "Extremely large or massive", clear: "Far bigger in size, scale, or impact than usual." },
  surprised: { short: "Caught off guard in wonder", clear: "Feeling sudden amazement because something unexpected happened." },
  white: { short: "Pure bright color like snow", clear: "The lightest, brightest color, like fresh snow or milk." },
  black: { short: "Darkest color with no light", clear: "The darkest color, like the night sky with no light." },
  yellow: { short: "Bright color like sun or lemons", clear: "A bright, warm color between green and orange, like sunlight." },
  cold: { short: "Having a very low temperature", clear: "Chilly or lacking warmth, either in temperature or emotion." },
  warm: { short: "Pleasantly heated and cozy", clear: "Comfortably warm in temperature, or friendly and welcoming." },
  happy: { short: "Feeling joyful and cheerful", clear: "Experiencing genuine pleasure, gladness, or contentment." },
  silent: { short: "Completely quiet with no sound", clear: "Totally still and free from any noise or speech." },
  foreign: { short: "From another country", clear: "Coming from outside your own country, or strange and unfamiliar." },
  political: { short: "Related to government and laws", clear: "Connected with public affairs, leadership, or governing a country." },
  fresh: { short: "New, clean, or recently made", clear: "Recently made, clean, crisp, or original and different." },
  firm: { short: "Solid, steady, and decisive", clear: "Not easily moved or shaken; steady, strong, and resolute." },
  evident: { short: "Clear and easy to see", clear: "Plainly visible or obvious without needing extra proof." },
  fluid: { short: "Smooth, flowing, and adaptable", clear: "Able to flow smoothly like water, or change easily as needed." },
  active: { short: "Full of energy and movement", clear: "Busy, lively, and regularly taking part in motion or action." },
  brilliant: { short: "Exceptionally bright or clever", clear: "Shining vividly, or impressively smart and outstanding." },
  splendid: { short: "Magnificent and impressive", clear: "Very grand, admirable, or wonderfully good." },
  social: { short: "Friendly and enjoying company", clear: "Relating to people living together, or enjoying time with others." },
  opposite: { short: "Completely different or facing", clear: "Placed directly across from something, or totally contrary in nature." },
  immense: { short: "Vast and extremely large", clear: "Unusually huge in size, scale, amount, or impact." },
  enormous: { short: "Extremely huge in size or scale", clear: "Far bigger than normal in size, amount, or importance." },
  useful: { short: "Helpful for getting things done", clear: "Practical and able to help achieve a real purpose." },
  commercial: { short: "Related to business or selling", clear: "Connected with buying, selling, trade, or making a profit." },
  loud: { short: "Making a strong loud sound", clear: "Producing a strong, easily heard sound or bold impression." },
  charming: { short: "Delightful, warm, and attractive", clear: "Naturally pleasing, likable, and winning people over easily." },
  smooth: { short: "Even, flat, with no bumps", clear: "Free of bumps or roughness, or happening effortlessly." },
  advanced: { short: "Far ahead in skill or progress", clear: "At a higher, more developed stage of learning or technology." },
  distant: { short: "Far away in space or time", clear: "Located a long way off, or emotionally reserved." },
  caustic: { short: "Burning or sharply sarcastic", clear: "Able to burn chemically, or sharply biting and sarcastic in speech." },
  frustrating: { short: "Annoying and blocking progress", clear: "Causing stress or irritation because things won't go smoothly." },
  ephemeral: { short: "Lasting for a very short time", clear: "Brief and passing quickly, like a sunset or fleeting trend." },
  serendipity: { short: "Finding something good by chance", clear: "Making a happy, lucky discovery when you weren't expecting it." },
  resilient: { short: "Quick to bounce back strongly", clear: "Able to recover fast from setbacks, stress, or hard times." },
  articulate: { short: "Speaking thoughts clearly", clear: "Speaking or expressing ideas smoothly, clearly, and effectively." },
  solitude: { short: "Peaceful alone time by choice", clear: "Calm, restorative time spent alone without feeling lonely." },
  eloquence: { short: "Smooth, moving, graceful speech", clear: "Fluent, persuasive speaking or writing that moves listeners." },
  prudent: { short: "Smart and careful with choices", clear: "Thinking ahead and acting wisely to avoid unnecessary risks." },
  mellifluous: { short: "Sweet, smooth, pleasant to hear", clear: "Flowing like honey—soft, rich, and soothing to listen to." },
  ubiquitous: { short: "Found everywhere at once", clear: "Found or noticed everywhere you look in everyday life." },
  empathy: { short: "Sharing another's feelings", clear: "Understanding and sharing someone else's emotions deeply." },
  pragmatic: { short: "Practical and realistic", clear: "Practical and realistic rather than purely theoretical." },
  ambivalent: { short: "Having mixed feelings", clear: "Pulled in two directions at once, unsure which way to feel." },
  meticulous: { short: "Very careful with every detail", clear: "Giving thorough, exact attention to even the smallest details." },
  luminous: { short: "Glowing brightly from within", clear: "Radiating soft light, or shining with clarity and brilliance." },
  sonder: { short: "Seeing every life is deep", clear: "The sudden feeling that every stranger has a life as vivid as yours." },
  perceptive: { short: "Quick to notice subtle details", clear: "Sharp at observing and understanding things others miss." },
  candid: { short: "Honest, open, and direct", clear: "Speaking truthfully and openly without hiding anything." },
  wanderlust: { short: "Strong urge to travel", clear: "A deep, restless urge to see new places around the world." },
  nuance: { short: "A subtle, key difference", clear: "A subtle shade of meaning, tone, or feeling that matters." },
  tenacious: { short: "Never giving up easily", clear: "Holding firm and staying determined even when things get hard." },
  idyllic: { short: "Peaceful and picture-perfect", clear: "Calm, picturesque, and wonderfully serene like a postcard." },
  radiant: { short: "Glowing with joy or light", clear: "Glowing with warmth, beauty, or unmistakable happiness." },
  placid: { short: "Calm, still, and unbothered", clear: "Peaceful and quiet, like a still lake with no ripples." },
  zealous: { short: "Deeply passionate and energetic", clear: "Filled with strong enthusiasm and devotion for a goal." },
  ghosting: { short: "Suddenly cutting off all contact", clear: "Stopping all replies and disappearing without any explanation." },
  leverage: { short: "Use an advantage to get more", clear: "Using a skill, tool, or edge smartly to achieve a bigger result." },
  resonance: { short: "Deep emotional echo or impact", clear: "The power to strike a chord and stay meaningful in someone's mind." },
};

const BOILERPLATE_PREFIXES: Array<[RegExp, string]> = [
  [/^common english\s+(noun|verb|adjective|adverb|word)\s*[—-]\s*tap to load.*$/i, "Everyday $1 — tap Dive Deeper"],
  [/^extended meanings\.?$/i, "Used with broader everyday meaning"],
  [/^being or located on or directed toward\s+/i, "Toward "],
  [/^being or occurring at an? advanced period of time or\s+/i, "Happening "],
  [/^being or occurring at\s+/i, "Happening at "],
  [/^being of the achromatic color of\s+/i, "Pure color of "],
  [/^being of use or service\.?$/i, "Helpful and practical"],
  [/^being of\s+/i, "Of "],
  [/^having or demonstrating (?:an? )?ability to\s+/i, "Able to "],
  [/^having or producing (?:an? )?/i, "Giving "],
  [/^having or showing (?:an? )?/i, "Showing "],
  [/^having or involving or consisting of\s+/i, "Made of "],
  [/^having or characterized by\s+/i, "Marked by "],
  [/^having a surface free from\s+/i, "Smooth and free of "],
  [/^having every necessary or normal\s+/i, "Having every "],
  [/^enjoying or showing or marked by\s+/i, "Full of "],
  [/^enjoying or showing\s+/i, "Showing "],
  [/^possessing or using or characteristic of\s+/i, "Full of "],
  [/^possessing or using\s+/i, "Having "],
  [/^connected with or engaged in (?:or sponsored by )?(?:or used in )?/i, "Related to "],
  [/^conforming with or constituting (?:an? )?/i, "Matching "],
  [/^characteristic of or meant for\s+/i, "Meant for "],
  [/^characteristic of\s+/i, "Typical of "],
  [/^characterized by or producing\s+/i, "Making "],
  [/^characterized by\s+/i, "Full of "],
  [/^marked by absence of\s+/i, "Completely without "],
  [/^marked by\s+/i, "Showing "],
  [/^capable of being\s+/i, "Easy to be "],
  [/^tending to\s+/i, "Likely to "],
  [/^concerning or affecting\s+/i, "About "],
  [/^of or relating to the study of\s+/i, "About "],
  [/^of or relating to the profession of\s+/i, "About "],
  [/^of or relating to\s+/i, "Related to "],
  [/^of or pertaining to\s+/i, "About "],
  [/^pertaining to\s+/i, "About "],
  [/^relating to or characteristic of\s+/i, "Related to "],
  [/^relating to\s+/i, "About "],
  [/^in an? early period of\s+/i, "Early in "],
  [/^in a manner that is\s+/i, "In a way that is "],
  [/^to a distinctly greater extent or degree than\s+/i, "Much more than "],
  [/^to a great degree or extent;?\s*/i, "Very much "],
  [/^the trait of being\s+/i, "Being "],
  [/^the quality,?\s*state,?\s*or condition of\s+/i, "State of "],
  [/^the quality of being\s+/i, "Being "],
  [/^the state of being\s+/i, "Being "],
  [/^the condition of being\s+/i, "Being "],
  [/^the act or process of\s+/i, "Act of "],
  [/^the act of\s+/i, "Act of "],
  [/^no longer having or seeming to have or expecting to have\s+/i, "No longer having "],
  [/^extraordinarily large in size or extent\b[^.,;]*/i, "Extremely huge in size or scale"],
  [/^unusually great in size or amount or degree\b[^.,;]*/i, "Very large in size or amount"],
  [/^large or relatively large in number or amount\b[^.,;]*/i, "Noticeably large in amount"],
  [/^not far distant in time or space\b[^.,;]*/i, "Close in distance or time"],
  [/^located far away spatially\.?$/i, "Far away in distance"],
  [/^physically and forcibly separated into\s+/i, "Split or broken into "],
  [/^taken unawares or suddenly and feeling\s+/i, "Suddenly feeling "],
  [/^delighting the senses or exciting\s+/i, "Deeply pleasing and inspiring "],
  [/^a person or thing that\s+/i, "Someone or something that "],
  [/^a person who\s+/i, "Someone who "],
  [/^an individual who\s+/i, "Someone who "],
  [/^one who\s+/i, "Someone who "],
  [/^not belonging to that in which it is contained\.?$/i, "From outside or unfamiliar"],
];

function cleanDictionaryText(raw: string): string {
  let text = (raw ?? "").trim();
  if (!text) return "";

  text = text.replace(/\s*\([^)]*\)/g, " ").replace(/\s+/g, " ").trim();

  for (const [pattern, replacement] of BOILERPLATE_PREFIXES) {
    if (pattern.test(text)) {
      text = text.replace(pattern, replacement).trim();
      break;
    }
  }

  text = text.replace(/\b([a-z]+)\s+or\s+([a-z]+)\s+or\s+([a-z]+)(?:\s+or\s+[a-z]+)*/gi, "$1 or $2");
  text = text.replace(/\b([a-z]+)\s+and\s+([a-z]+)\s+and\s+([a-z]+)/gi, "$1 and $2");

  text = text
    .replace(/\birrevocably\b/gi, "permanently")
    .replace(/\bdistinctly\b/gi, "clearly")
    .replace(/\bprecisely\b/gi, "exactly")
    .replace(/\bspatially\b/gi, "in distance")
    .replace(/\bachromatic\b/gi, "neutral")
    .replace(/\bexhibiting\b/gi, "showing")
    .replace(/\bpossessing\b/gi, "having")
    .replace(/\butilizing\b/gi, "using")
    .replace(/\butilized\b/gi, "used")
    .replace(/\bsufficiently\b/gi, "enough")
    .replace(/\bexceedingly\b/gi, "very")
    .replace(/\bintellectual or emotional admiration\b/gi, "admiration")
    .replace(/\bhis or her\b/gi, "their")
    .replace(/\bhe or she\b/gi, "they")
    .replace(/\s+/g, " ")
    .trim();

  if (!text) return raw.trim();
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function shortenToOneLine(cleaned: string, maxChars = 68): string {
  let text = cleaned.replace(/[.!?\s]+$/, "").trim();
  if (!text) return "";

  const semiIdx = text.search(/[;:]/);
  if (semiIdx >= 14) {
    text = text.slice(0, semiIdx).trim();
  }
  if (text.length <= maxChars) return text;

  const clauseBreak = text.search(/,\s|\s(?:as opposed to|which|who|where|when|especially|such as|in order to)\b/i);
  if (clauseBreak >= 18 && clauseBreak <= maxChars) {
    return text.slice(0, clauseBreak).replace(/[,;:\s]+$/, "").trim();
  }

  const cut = text.slice(0, maxChars - 1);
  const lastSpace = cut.lastIndexOf(" ");
  let safe = (lastSpace > 18 ? cut.slice(0, lastSpace) : cut).replace(/[,;:\s]+$/, "");

  // Never end with a dangling connector, preposition, or possessive pronoun
  const dangling = /\s+(?:of|to|in|for|or|and|with|by|at|on|a|an|the|that|from|as|into|than|your|my|his|her|its|their|our|this|these|those|not|very|more|most|some|any)$/i;
  for (let pass = 0; pass < 3; pass += 1) {
    const next = safe.replace(dangling, "").trim();
    if (next === safe) break;
    safe = next;
  }
  return safe;
}

const shortCache = new Map<string, string>();
const basicCache = new Map<string, string>();
const clearCache = new Map<string, string>();

/**
 * Returns a complete, crisp meaning for Home reel Basic View:
 * stays on 1 line when concise and wraps gracefully to 2 lines when longer — NEVER cuts off!
 */
export function getBasicViewMeaning(word: Pick<VocabularyWord, "id" | "word" | "english">): string {
  const cacheKey = `${word.id}:${word.english}`;
  const cached = basicCache.get(cacheKey);
  if (cached) return cached;

  const override = SIMPLE_OVERRIDES[word.word.trim().toLowerCase()];
  let result = override ? override.short : cleanDictionaryText(word.english);
  if (!override) {
    // Only split at an explicit semicolon if the first complete thought is already self-contained
    const semiIdx = result.indexOf(";");
    if (semiIdx >= 18) {
      result = result.slice(0, semiIdx).trim();
    }
  }
  result = result.trim();
  if (result && !/[.!?]$/.test(result)) result += ".";
  if (basicCache.size > 3000) basicCache.clear();
  basicCache.set(cacheKey, result || word.english);
  return result || word.english;
}

/**
 * Returns a clean, complete concise meaning for Explore rows & Word of the Day.
 */
export function getOneLineSimpleMeaning(word: Pick<VocabularyWord, "id" | "word" | "english">): string {
  const cacheKey = `${word.id}:${word.english}`;
  const cached = shortCache.get(cacheKey);
  if (cached) return cached;

  const override = SIMPLE_OVERRIDES[word.word.trim().toLowerCase()];
  const result = override
    ? override.short
    : shortenToOneLine(cleanDictionaryText(word.english), 68);
  if (shortCache.size > 3000) shortCache.clear();
  shortCache.set(cacheKey, result || word.english);
  return result || word.english;
}

/**
 * Returns a clearer, fuller plain-English explanation for Dive Deeper & card backs.
 */
export function getExpandedSimpleMeaning(word: Pick<VocabularyWord, "id" | "word" | "english">): string {
  const cacheKey = `${word.id}:${word.english}`;
  const cached = clearCache.get(cacheKey);
  if (cached) return cached;

  const override = SIMPLE_OVERRIDES[word.word.trim().toLowerCase()];
  let result = override ? override.clear : cleanDictionaryText(word.english);
  if (result && !/[.!?]$/.test(result)) result += ".";
  if (clearCache.size > 3000) clearCache.clear();
  clearCache.set(cacheKey, result || word.english);
  return result || word.english;
}
