/** Local calendar date in YYYY-MM-DD format (not UTC). */
export function getLocalDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/** Count distinct words learned on a local calendar date. Log entries use `wordId@YYYY-MM-DD`. */
export function countLearnedOnDate(learningLog: string[], date: string) {
  return new Set(
    learningLog
      .filter((entry) => entry.endsWith(`@${date}`))
      .map((entry) => entry.slice(0, entry.lastIndexOf("@"))),
  ).size;
}

/** Count unique vocabulary words displayed in the reel on a local calendar date. */
export function countReelViewsOnDate(reelLog: string[], date: string) {
  return new Set(
    reelLog
      .filter((entry) => entry.endsWith(`@${date}`))
      .map((entry) => entry.slice(0, entry.lastIndexOf("@"))),
  ).size;
}

/** Count consecutive active calendar days, allowing an unfinished current day. */
export function getLearningStreak(learningLog: string[], today = new Date()) {
  const activeDates = new Set(learningLog.map((entry) => entry.slice(entry.lastIndexOf("@") + 1)));
  const cursor = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  if (!activeDates.has(getLocalDateKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  let streak = 0;
  while (activeDates.has(getLocalDateKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}
