import { useMemo, useState } from "react";
import { BookMarked, Check, ChevronLeft, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import type { VocabularyWord } from "@/lib/worldly-data";
import { OptionPicker } from "@/components/OptionPicker";
import { AutoGrowTextarea } from "@/components/AutoGrowTextarea";
import { ConfirmDialog } from "@/components/ConfirmDialog";

type JournalEntry = {
  id: string;
  wordId: string;
  word: string;
  personalMeaning: string;
  mySentence: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
};

const STORAGE_KEY = "worldly-personal-vocabulary-journal-v1";

function readEntries(): JournalEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is JournalEntry =>
        Boolean(
          item &&
          typeof item === "object" &&
          typeof item.id === "string" &&
          typeof item.word === "string" &&
          typeof item.wordId === "string",
        ),
    );
  } catch {
    return [];
  }
}

function makeId() {
  return globalThis.crypto?.randomUUID?.() ?? `journal-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function VocabularyJournal({ words, onBack }: { words: VocabularyWord[]; onBack: () => void }) {
  const [entries, setEntries] = useState<JournalEntry[]>(readEntries);
  const [query, setQuery] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [wordId, setWordId] = useState(words[0]?.id ?? "");
  const [personalMeaning, setPersonalMeaning] = useState("");
  const [mySentence, setMySentence] = useState("");
  const [notes, setNotes] = useState("");
  const [saveError, setSaveError] = useState("");
  const [pendingDelete, setPendingDelete] = useState<JournalEntry | null>(null);

  const filtered = useMemo(() => {
    const term = query.trim().toLocaleLowerCase();
    return [...entries]
      .filter(
        (entry) =>
          !term ||
          [entry.word, entry.personalMeaning, entry.mySentence, entry.notes].some((value) =>
            value.toLocaleLowerCase().includes(term),
          ),
      )
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }, [entries, query]);

  const persist = (next: JournalEntry[]) => {
    setEntries(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return true;
    } catch {
      return false;
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setWordId(words[0]?.id ?? "");
    setPersonalMeaning("");
    setMySentence("");
    setNotes("");
    setSaveError("");
    setFormOpen(false);
  };

  const openNew = () => {
    setEditingId(null);
    setWordId(words[0]?.id ?? "");
    setPersonalMeaning("");
    setMySentence("");
    setNotes("");
    setSaveError("");
    setFormOpen(true);
  };

  const openEdit = (entry: JournalEntry) => {
    setEditingId(entry.id);
    setWordId(entry.wordId);
    setPersonalMeaning(entry.personalMeaning);
    setMySentence(entry.mySentence);
    setNotes(entry.notes);
    setSaveError("");
    setFormOpen(true);
  };

  const saveEntry = () => {
    const chosen = words.find((word) => word.id === wordId);
    const meaning = personalMeaning.trim();
    const sentence = mySentence.trim();
    const extra = notes.trim();
    if (!chosen || (!meaning && !sentence && !extra)) {
      setSaveError("Write a meaning, sentence, or memory note before saving.");
      return;
    }
    const now = new Date().toISOString();
    const nextEntry: JournalEntry = {
      id: editingId ?? makeId(),
      wordId: chosen.id,
      word: chosen.word,
      personalMeaning: meaning || chosen.english,
      mySentence: sentence,
      notes: extra,
      createdAt: editingId ? entries.find((item) => item.id === editingId)?.createdAt ?? now : now,
      updatedAt: now,
    };
    const next = editingId
      ? entries.map((item) => (item.id === editingId ? nextEntry : item))
      : [nextEntry, ...entries];
    if (!persist(next)) {
      setSaveError("Could not save your note. Please try again.");
      return;
    }
    resetForm();
  };

  const remove = (id: string) => {
    persist(entries.filter((item) => item.id !== id));
    if (editingId === id) resetForm();
  };

  const selectedWord = words.find((word) => word.id === wordId);

  return (
    <div className="worldly-section worldly-journal worldly-journal-v3">
      <button type="button" className="worldly-mastery-back" onClick={formOpen ? resetForm : onBack}>
        <ChevronLeft size={17} strokeWidth={2.1} /> {formOpen ? "Journal" : "Practice"}
      </button>

      {!formOpen ? (
        <div className="worldly-journal-v3-shell" key="journal-list">
          <header className="worldly-journal-v3-head">
            <div>
              <h1 className="worldly-page-heading">Word journal</h1>
              <p className="worldly-journal-v2-sub">
                {entries.length} {entries.length === 1 ? "note" : "notes"} · Saved privately on device
              </p>
            </div>
            <button type="button" className="worldly-journal-v3-new-pill" onClick={openNew}>
              <Plus size={16} strokeWidth={2.4} />
              <span>Add note</span>
            </button>
          </header>

          {entries.length > 0 && (
            <label className="worldly-search">
              <Search size={17} />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search your notes…"
                aria-label="Search your journal"
              />
              {query && (
                <button type="button" className="worldly-search-clear-btn" onClick={() => setQuery("")} aria-label="Clear search">
                  <X size={15} />
                </button>
              )}
            </label>
          )}

          {filtered.length > 0 ? (
            <div className="worldly-journal-v3-list">
              {filtered.map((entry) => (
                <article className="worldly-journal-v3-card" key={entry.id}>
                  <div className="worldly-journal-v3-card-top">
                    <div className="worldly-journal-v3-title-wrap">
                      <h2>{entry.word}</h2>
                      <small className="worldly-journal-v2-date">
                        {new Date(entry.updatedAt).toLocaleDateString(undefined, {
                          day: "numeric",
                          month: "short",
                        })}
                      </small>
                    </div>
                    <div className="worldly-journal-v2-actions">
                      <button type="button" onClick={() => openEdit(entry)} aria-label={`Edit ${entry.word}`}>
                        <Pencil size={15} />
                      </button>
                      <button type="button" onClick={() => setPendingDelete(entry)} aria-label={`Delete ${entry.word}`}>
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                  <p className="worldly-journal-v2-meaning">{entry.personalMeaning}</p>
                  {entry.mySentence && <blockquote className="worldly-journal-v3-quote">“{entry.mySentence}”</blockquote>}
                  {entry.notes && <p className="worldly-journal-v3-note">{entry.notes}</p>}
                </article>
              ))}
            </div>
          ) : (
            <div className="worldly-journal-v3-empty">
              <span className="worldly-journal-v3-empty-badge">
                <BookMarked size={24} strokeWidth={1.8} />
              </span>
              <strong>{query ? "No matching notes" : "Your personal notebook"}</strong>
              <p>
                {query
                  ? "Try another word or phrase from your notes."
                  : "Save simple meanings and examples in your own words."}
              </p>
              {!query && (
                <button type="button" className="worldly-ink-cta" onClick={openNew}>
                  <Plus size={16} strokeWidth={2.2} /> Write first entry
                </button>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="worldly-journal-v3-composer" key="journal-form">
          <header className="worldly-journal-v3-head">
            <div>
              <h1 className="worldly-page-heading">{editingId ? "Edit note" : "Add journal note"}</h1>
              <p className="worldly-journal-v2-sub">Save a simple meaning and example.</p>
            </div>
          </header>

          <section className="worldly-journal-v3-word-picker">
            <span className="worldly-subtle-label">Choose word</span>
            <OptionPicker
              title="Choose word"
              ariaLabel="Choose vocabulary word"
              value={wordId}
              variant="field"
              searchable
              options={words.map((word) => ({ value: word.id, label: word.word, note: word.category }))}
              onChange={(nextValue) => {
                setWordId(nextValue);
                setSaveError("");
              }}
            />
            {selectedWord && (
              <div className="worldly-journal-v3-ref-pill">
                <div className="worldly-journal-v3-ref-top">
                  <strong>{selectedWord.word}</strong>
                  <span>{selectedWord.category}</span>
                </div>
                <p>{selectedWord.english}</p>
                {selectedWord.hindi && <small lang="hi">{selectedWord.hindi}</small>}
              </div>
            )}
          </section>

          <section className="worldly-journal-v3-fields">
            <label className="worldly-journal-v3-field-card">
              <span>Meaning in your own words</span>
              <AutoGrowTextarea
                minRows={2}
                maxHeight={180}
                value={personalMeaning}
                onChange={(event) => {
                  setPersonalMeaning(event.target.value);
                  setSaveError("");
                }}
                placeholder={selectedWord ? `How you explain "${selectedWord.word}" simply…` : "Write a simple meaning…"}
              />
            </label>

            <label className="worldly-journal-v3-field-card">
              <span>Your own sentence</span>
              <AutoGrowTextarea
                minRows={2}
                maxHeight={180}
                value={mySentence}
                onChange={(event) => {
                  setMySentence(event.target.value);
                  setSaveError("");
                }}
                placeholder="Use the word naturally in a sentence…"
              />
            </label>

            <label className="worldly-journal-v3-field-card">
              <span>Memory hook or note <small>(optional)</small></span>
              <AutoGrowTextarea
                minRows={2}
                maxHeight={180}
                value={notes}
                onChange={(event) => {
                  setNotes(event.target.value);
                  setSaveError("");
                }}
                placeholder="Any trick, context, or reminder…"
              />
            </label>
          </section>

          {saveError && <p className="worldly-inline-banner is-error" role="alert">{saveError}</p>}

          <div className="worldly-journal-v2-form-actions">
            <button type="button" className="worldly-tonal-btn" onClick={resetForm}>
              Cancel
            </button>
            <button type="button" className="worldly-ink-cta" onClick={saveEntry}>
              <Check size={16} strokeWidth={2.4} /> {editingId ? "Update note" : "Save note"}
            </button>
          </div>
        </div>
      )}
      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete note?"
        message={pendingDelete ? `Remove your journal note for “${pendingDelete.word}”?` : ""}
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) remove(pendingDelete.id);
          setPendingDelete(null);
        }}
      />
    </div>
  );
}
