export const BACKUP_SCHEMA_VERSION = 1;
export const JOURNAL_STORAGE_KEY = "worldly-personal-vocabulary-journal-v1";
export const SEARCH_HISTORY_STORAGE_KEY = "worldly-search-history-v1";

export interface WordlyBackupPayload<TAppState = Record<string, unknown>> {
  app: "wordly";
  schemaVersion: number;
  exportedAt: string;
  appVersion: string;
  appState: TAppState;
  journalEntries: unknown[];
  searchHistory: string[];
}

export function buildWordlyBackup<TAppState>(
  appState: TAppState,
  appVersion: string,
  journalEntries: unknown[] = [],
  searchHistory: string[] = [],
): WordlyBackupPayload<TAppState> {
  return {
    app: "wordly",
    schemaVersion: BACKUP_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    appVersion,
    appState,
    journalEntries: Array.isArray(journalEntries) ? journalEntries.slice(0, 1000) : [],
    searchHistory: Array.isArray(searchHistory)
      ? searchHistory.filter((item): item is string => typeof item === "string" && item.trim().length > 0).slice(0, 20)
      : [],
  };
}

export function parseWordlyBackup(rawJson: string):
  | { ok: true; data: WordlyBackupPayload<Record<string, unknown>> }
  | { ok: false; error: string } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { ok: false, error: "This file could not be read." };
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return { ok: false, error: "Invalid Wordly backup file." };
  }

  const record = parsed as Record<string, unknown>;
  if (record.app !== "wordly") {
    return { ok: false, error: "This is not a valid Wordly backup file." };
  }

  const appState = record.appState;
  if (!appState || typeof appState !== "object" || Array.isArray(appState)) {
    return { ok: false, error: "Backup is missing learning progress data." };
  }

  const journalEntries = Array.isArray(record.journalEntries) ? record.journalEntries : [];
  const searchHistory = Array.isArray(record.searchHistory)
    ? record.searchHistory.filter((item): item is string => typeof item === "string" && item.trim().length > 0).slice(0, 8)
    : [];

  return {
    ok: true,
    data: {
      app: "wordly",
      schemaVersion: typeof record.schemaVersion === "number" ? record.schemaVersion : BACKUP_SCHEMA_VERSION,
      exportedAt: typeof record.exportedAt === "string" ? record.exportedAt : new Date().toISOString(),
      appVersion: typeof record.appVersion === "string" ? record.appVersion : "unknown",
      appState: appState as Record<string, unknown>,
      journalEntries,
      searchHistory,
    },
  };
}

export function readStoredJournalEntries(): unknown[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(JOURNAL_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function writeStoredJournalEntries(entries: unknown[]): void {
  if (typeof window === "undefined" || !Array.isArray(entries)) return;
  try {
    window.localStorage.setItem(JOURNAL_STORAGE_KEY, JSON.stringify(entries.slice(0, 1000)));
  } catch {
    // Storage quota exceeded or unavailable; ignore gracefully.
  }
}

export async function downloadOrShareBackupFile(
  payload: WordlyBackupPayload<unknown>,
  dateKey: string,
): Promise<{ shared: boolean }> {
  const jsonText = JSON.stringify(payload, null, 2);
  const filename = `wordly-backup-${dateKey}.json`;
  const blob = new Blob([jsonText], { type: "application/json" });
  const file = new File([blob], filename, { type: "application/json" });

  if (typeof navigator !== "undefined" && navigator.share && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ title: "Wordly Backup", files: [file] });
      return { shared: true };
    } catch {
      // Fall back to direct download.
    }
  }

  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
  return { shared: false };
}
