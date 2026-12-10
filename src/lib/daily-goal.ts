/** Return unique word IDs viewed on the requested local date. */
export function getDailyViewedWordIds(entries: readonly string[], dateKey: string): string[] {
  return getDailyWordIds(entries, dateKey);
}

/** Return unique word IDs explicitly marked Known on the requested local date. */
export function getDailyKnownWordIds(entries: readonly string[], dateKey: string): string[] {
  return getDailyWordIds(entries, dateKey);
}

function getDailyWordIds(entries: readonly string[], dateKey: string): string[] {
  const suffix = `@${dateKey}`;
  const ids = new Set<string>();
  for (const entry of entries) {
    if (!entry.endsWith(suffix)) continue;
    const id = entry.slice(0, -suffix.length);
    if (id) ids.add(id);
  }
  return [...ids];
}
