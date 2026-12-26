/** Local calendar date in YYYY-MM-DD format (not UTC). */
export function getLocalDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/** Local week identifier (Monday-based YYYY-MM-DD of week start) for weekly streak freeze refills. */
export function getLocalWeekKey(date = new Date()) {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = copy.getDay();
  const diffToMonday = day === 0 ? -6 : 1 - day;
  copy.setDate(copy.getDate() + diffToMonday);
  return getLocalDateKey(copy);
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

/**
 * Count consecutive active calendar days, allowing an unfinished current day.
 * Optional frozenDates bridge missed days protected by a Streak Freeze without inflating active count.
 */
export function getLearningStreak(learningLog: string[], today = new Date(), frozenDates: string[] = []) {
  const activeDates = new Set(learningLog.map((entry) => entry.slice(entry.lastIndexOf("@") + 1)));
  const frozenSet = new Set(frozenDates);
  const cursor = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const todayKey = getLocalDateKey(cursor);
  if (!activeDates.has(todayKey) && !frozenSet.has(todayKey)) {
    cursor.setDate(cursor.getDate() - 1);
  }
  let streak = 0;
  let guard = 0;
  while (guard < 3650) {
    const key = getLocalDateKey(cursor);
    if (activeDates.has(key)) {
      streak += 1;
    } else if (frozenSet.has(key)) {
      // Frozen day keeps the chain intact without adding an extra active day.
    } else {
      break;
    }
    cursor.setDate(cursor.getDate() - 1);
    guard += 1;
  }
  return streak;
}

/**
 * Check if yesterday was missed while the day before had an active streak.
 * Returns the date key to freeze if a freeze should be auto-applied, else null.
 */
export function getAutoFreezeDate(learningLog: string[], frozenDates: string[], freezesAvailable: number, today = new Date()): string | null {
  if (freezesAvailable <= 0) return null;
  const activeDates = new Set(learningLog.map((entry) => entry.slice(entry.lastIndexOf("@") + 1)));
  const frozenSet = new Set(frozenDates);
  const yesterday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1);
  const dayBefore = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 2);
  const yKey = getLocalDateKey(yesterday);
  const dbKey = getLocalDateKey(dayBefore);
  if (activeDates.has(yKey) || frozenSet.has(yKey)) return null;
  if (activeDates.has(dbKey) || frozenSet.has(dbKey)) return yKey;
  return null;
}
