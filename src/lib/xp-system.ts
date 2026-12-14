export const XP_AWARDS = {
  discoverWord: 5,
  completeQuiz: 10,
  correctAnswer: 2,
  completeConversation: 20,
  completeSentence: 10,
  completeMastery: 15,
} as const;

export type XpRank = { level: number; title: string; minXp: number; nextXp: number | null };

export const XP_RANKS: XpRank[] = [
  { level: 1, title: "Word Starter", minXp: 0, nextXp: 100 },
  { level: 2, title: "Word Explorer", minXp: 100, nextXp: 250 },
  { level: 3, title: "Word Builder", minXp: 250, nextXp: 500 },
  { level: 4, title: "Word Enthusiast", minXp: 500, nextXp: 850 },
  { level: 5, title: "Word Expert", minXp: 850, nextXp: 1300 },
  { level: 6, title: "Word Master", minXp: 1300, nextXp: null },
];

export function getXpRank(xp: number): XpRank {
  const safeXp = Math.max(0, Math.trunc(Number(xp) || 0));
  return [...XP_RANKS].reverse().find((rank) => safeXp >= rank.minXp) ?? XP_RANKS[0]!;
}

export function getXpProgress(xp: number) {
  const safeXp = Math.max(0, Math.trunc(Number(xp) || 0));
  const rank = getXpRank(safeXp);
  if (rank.nextXp === null) return { current: safeXp - rank.minXp, needed: 0, remaining: 0, percent: 100 };
  const needed = rank.nextXp - rank.minXp;
  const current = safeXp - rank.minXp;
  return {
    current,
    needed,
    remaining: Math.max(0, rank.nextXp - safeXp),
    percent: Math.max(0, Math.min(100, (current / needed) * 100)),
  };
}
