export interface ReplyEvaluation {
  passed: boolean;
  headline: string;
  reason: string;
  rating: "Great" | "Good" | "Try again";
}

function normaliseText(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[“”"]/g, "")
    .replace(/[^a-z0-9\s']/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tokenize(raw: string): string[] {
  return normaliseText(raw).split(" ").filter(Boolean);
}

const FUNCTION_WORDS = new Set([
  "i", "you", "we", "they", "he", "she", "it", "this", "that", "my", "your", "our", "the", "a", "an",
  "is", "am", "are", "was", "were", "be", "been", "will", "would", "can", "could", "should", "have",
  "has", "had", "do", "did", "to", "for", "with", "in", "on", "at", "about", "because", "so", "when",
  "if", "not", "very", "really", "just", "please", "thank", "thanks", "sorry", "think", "feel", "try",
  "let", "make", "get", "give", "say", "tell", "use", "like", "want", "need", "help", "work", "go",
]);

function matchesKeywordOrStem(norm: string, tokens: string[], keyword: string): boolean {
  const cleanKw = normaliseText(keyword);
  if (!cleanKw) return false;
  if (cleanKw.includes(" ")) return norm.includes(cleanKw);
  if (tokens.includes(cleanKw)) return true;
  // Accept close inflections (e.g. articulate -> articulated, resilient -> resilience)
  const stem = cleanKw.length >= 6 ? cleanKw.slice(0, -1) : cleanKw;
  return tokens.some((tok) => tok === cleanKw || (stem.length >= 4 && tok.startsWith(stem) && tok.length <= cleanKw.length + 4));
}

/**
 * Deterministic check for a typed role-play reply.
 * Rejects bare single-word dumps while remaining backwards-compatible with concise valid replies.
 */
export function assessConversationReply(reply: string, keywords: string[]): boolean {
  const norm = normaliseText(reply);
  const tokens = tokenize(reply);
  if (tokens.length < 3) return false;
  return keywords.some((kw) => matchesKeywordOrStem(norm, tokens, kw));
}

/**
 * Deep local evaluation for Guided Conversation replies:
 * checks sentence completeness, target word usage, question/context relevance, and natural tone.
 */
export function evaluateConversationReply(
  reply: string,
  options: {
    targetWord: string;
    keywords: string[];
    prompt: string;
    contextHints?: string[];
    turnKind?: "context" | "example" | "related";
  },
): ReplyEvaluation {
  const norm = normaliseText(reply);
  const tokens = tokenize(reply);
  const uniqueTokens = new Set(tokens);
  const targetClean = normaliseText(options.targetWord);

  if (!tokens.length) {
    return {
      passed: false,
      rating: "Try again",
      headline: "Write a short reply first",
      reason: "Type a natural sentence answering the prompt.",
    };
  }

  // Reject typing only the target word or 1-3 bare words
  const minWords = options.turnKind === "related" ? 3 : 4;
  if (tokens.length < minWords || (uniqueTokens.size <= 2 && tokens.length <= 4)) {
    return {
      passed: false,
      rating: "Try again",
      headline: "Too short for a real reply",
      reason: `Don't just type “${options.targetWord}” alone — reply in a full, natural sentence (at least ${minWords} words).`,
    };
  }

  // Reject copy-pasting the prompt text verbatim
  const promptNorm = normaliseText(options.prompt);
  if (norm.length > 20 && promptNorm.includes(norm)) {
    return {
      passed: false,
      rating: "Try again",
      headline: "Reply in your own words",
      reason: "Respond naturally as yourself instead of repeating the prompt.",
    };
  }

  // Verify the required word (or accepted related keyword) is actually included
  const hasTarget = options.keywords.some((kw) => matchesKeywordOrStem(norm, tokens, kw));
  if (!hasTarget) {
    return {
      passed: false,
      rating: "Try again",
      headline: `Missing “${options.targetWord}”`,
      reason:
        options.turnKind === "related"
          ? `Include a related or opposite word (like ${options.keywords.slice(0, 2).join(" / ")}) in your reply.`
          : `Work “${options.targetWord}” naturally into your reply.`,
    };
  }

  // Reject bare "the word is X" / repeating X three times with no real sentence structure
  const nonTargetTokens = tokens.filter((t) => !matchesKeywordOrStem(t, [t], targetClean));
  const hasSentenceGlue = nonTargetTokens.some((t) => FUNCTION_WORDS.has(t));
  if (nonTargetTokens.length < 2 || (!hasSentenceGlue && tokens.length < 5)) {
    return {
      passed: false,
      rating: "Try again",
      headline: "Make it sound like a real sentence",
      reason: "Add a clear subject and action so your reply feels like natural spoken English.",
    };
  }

  // Check contextual/emotional fit for situation prompts
  const hints = options.contextHints ?? [];
  const hasContextFit = hints.length === 0 || hints.some((h) => norm.includes(normaliseText(h)));
  const isStrong = tokens.length >= 6 && hasContextFit;

  if (options.turnKind === "context" && hints.length > 0 && !hasContextFit && tokens.length < 7) {
    return {
      passed: false,
      rating: "Try again",
      headline: "Connect it to the situation",
      reason: "Your sentence has the word, but respond directly to the person and feeling in the prompt.",
    };
  }

  return {
    passed: true,
    rating: isStrong ? "Great" : "Good",
    headline: isStrong ? "Natural, well-framed reply" : "Good reply",
    reason: isStrong
      ? "Clear sentence, right tone, and smooth use of the word."
      : "Good sentence. Adding a quick personal detail makes it sound even more natural.",
  };
}
