import type { Difficulty } from "./worldly-data";
import { getLocalDateKey } from "./learning-stats";

export type ReviewGrade = "again" | "hard" | "good" | "easy";
export type RecallStat = {
  attempts: number;
  correct: number;
  streak: number;
  lastOutcome: "correct" | "incorrect";
  lastReviewed: string;
};
export type ReviewScheduleEntry = {
  intervalDays: number;
  ease: number;
  repetitions: number;
  dueDate: string;
  lastGrade: ReviewGrade | "quiz" | "known";
};
export type MasteryLevel = "New" | "Learning" | "Familiar" | "Mastered";

export function addDaysToLocalKey(days: number, fromDate = new Date()) {
  const date = new Date(fromDate);
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + days);
  return getLocalDateKey(date);
}

export function getMasteryLevel(stat?: RecallStat): MasteryLevel {
  if (!stat || stat.attempts <= 0) return "New";
  const accuracy = stat.correct / Math.max(1, stat.attempts);
  if (stat.streak >= 4 && stat.attempts >= 5 && accuracy >= 0.85) return "Mastered";
  if (stat.streak >= 2 && stat.attempts >= 3 && accuracy >= 0.72) return "Familiar";
  return "Learning";
}

export function getAdaptiveDifficulty(stats: Record<string, RecallStat>, preferred: Difficulty): Difficulty {
  const entries = Object.values(stats);
  const attempts = entries.reduce((total, item) => total + item.attempts, 0);
  const correct = entries.reduce((total, item) => total + item.correct, 0);
  if (attempts < 8) return preferred;
  const accuracy = correct / attempts;
  const levels: Difficulty[] = ["Beginner", "Intermediate", "Advanced"];
  const current = Math.max(0, levels.indexOf(preferred));
  if (accuracy >= 0.86 && attempts >= 12) return levels[Math.min(2, current + 1)]!;
  if (accuracy < 0.48 && attempts >= 8) return levels[Math.max(0, current - 1)]!;
  return preferred;
}

export function getRecallAccuracy(stats: Record<string, RecallStat>) {
  const entries = Object.values(stats);
  const attempts = entries.reduce((total, item) => total + item.attempts, 0);
  const correct = entries.reduce((total, item) => total + item.correct, 0);
  return { attempts, correct, accuracy: attempts ? Math.round((correct / attempts) * 100) : 0 };
}

export function createNextReviewEntry(
  previous: ReviewScheduleEntry | undefined,
  grade: ReviewGrade,
  fromDate = new Date(),
): ReviewScheduleEntry {
  const ease = Math.min(2.8, Math.max(1.3, (previous?.ease ?? 2.35) + (grade === "easy" ? 0.18 : grade === "hard" ? -0.12 : grade === "again" ? -0.2 : 0)));
  const repetitions = grade === "again" ? 0 : (previous?.repetitions ?? 0) + 1;
  const oldInterval = previous?.intervalDays ?? 0;
  const intervalDays = grade === "again" ? 1
    : grade === "hard" ? Math.max(1, Math.round(Math.max(1, oldInterval) * 1.2))
    : grade === "easy" ? (oldInterval <= 0 ? 3 : Math.max(3, Math.round(oldInterval * ease * 1.3)))
    : (oldInterval <= 0 ? 1 : Math.max(2, Math.round(oldInterval * ease)));
  return { intervalDays, ease, repetitions, dueDate: addDaysToLocalKey(intervalDays, fromDate), lastGrade: grade };
}
