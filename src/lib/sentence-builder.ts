export function normaliseSentence(value: string): string {
  return value.toLowerCase().replace(/[“”"]/g, "").replace(/\s+([.,!?;:])/g, "$1").replace(/\s+/g, " ").trim();
}

export function shuffleSentenceTokens<T>(items: T[], seed: number): T[] {
  const result = [...items];
  let state = seed || 1;
  for (let i = result.length - 1; i > 0; i--) {
    state = (state * 9301 + 49297) % 233280;
    const j = Math.floor((state / 233280) * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function createSentencePool(tokens: string[], seed: number): string[] {
  const mixed = shuffleSentenceTokens(tokens, seed);
  return mixed.every((token, index) => token === tokens[index])
    ? [...mixed.slice(1), mixed[0]]
    : mixed;
}

export function isSentenceCorrect(answer: string, expected: string): boolean {
  return normaliseSentence(answer) === normaliseSentence(expected);
}
