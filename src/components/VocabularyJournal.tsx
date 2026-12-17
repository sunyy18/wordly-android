import { useMemo, useState } from "react";
import { BookMarked, Check, ChevronLeft, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import type { VocabularyWord } from "@/lib/worldly-data";
import { OptionPicker } from "@/components/OptionPicker";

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
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setEntries(next);
      setSaveError("");
      return true;
    } catch {
      setSaveError("Couldn't save this entry. Check available device storage and try again.");
      return false;
    }
  };

  const resetForm = () => {
    setEditingId(null);
    setFormOpen(false);
    setPersonalMeaning("");
    setMySentence("");
    setNotes("");
    setWordId(words[0]?.id ?? "");
    setSaveError("");
  };

  const openNew = () => {
    resetForm();
    setFormOpen(true);
  };

  const openEdit = (entry: JournalEntry) => {
    setEditingId(entry.id);
    setWordId(entry.wordId);
    setPersonalMeaning(entry.personalMeaning);
    setMySentence(entry.mySentence);
    setNotes(entry.notes);
    setFormOpen(true);
    setSaveError("");
  };

  const save = () => {
    const selectedWord = words.find((word) => word.id === wordId);
    if (!selectedWord || !personalMeaning.trim()) {
      setSaveError("Choose a word and add your own meaning before saving.");
      return;
    }
    const now = new Date().toISOString();
    const existing = entries.find((entry) => entry.id === editingId);
    const entry: JournalEntry = {
      id: existing?.id ?? makeId(),
      wordId: selectedWord.id,
      word: selectedWord.word,
      personalMeaning: personalMeaning.trim(),
      mySentence: mySentence.trim(),
      notes: notes.trim(),
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    };
    const next = existing ? entries.map((item) => (item.id === existing.id ? entry : item)) : [entry, ...entries];
    if (persist(next)) resetForm();
  };

  const remove = (id: string) => {
    if (typeof window !== "undefined" && window.confirm("Delete this journal entry? This cannot be undone.")) {
      persist(entries.filter((entry) => entry.id !== id));
    }
  };

  const autoGrow = (element: HTMLTextAreaElement) => {
    element.style.height = "auto";
    element.style.height = `${Math.max(82, element.scrollHeight)}px`;
  };

  const selectedWord = words.find((word) => word.id === wordId);

  return (
    <div className="worldly-section worldly-journal worldly-journal-v2">
      <button type="button" className="worldly-mastery-back" onClick={formOpen ? resetForm : onBack}>
        <ChevronLeft size={17} strokeWidth={2.1} /> {formOpen ? "Journal" : "Practice"}
      </button>

      {!formOpen ? (
        <>
          <header className="worldly-clean-page-head worldly-journal-v2-head">
            <div>
              <h1 className="worldly-page-heading">Word journal</h1>
              <p className="worldly-journal-v2-sub">
                {entries.length} {entries.length === 1 ? "entry" : "entries"} · Saved on device
              </p>
            </div>
            <button
              type="button"
              className="worldly-header-icon-btn"
              aria-label="New journal entry"
              title="Add entry"
              onClick={openNew}
            >
              <Plus size={20} />
            </button>
          </header>

          <label className="worldly-journal-search">
            <Search size={17} />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search your notes…"
              aria-label="Search your journal"
            />
            {query && (
              <button type="button" onClick={() => setQuery("")} aria-label="Clear search">
                <X size={16} />
              </button>
            )}
          </label>

          {filtered.length > 0 ? (
            <div className="worldly-journal-v2-list">
              {filtered.map((entry) => (
                <article className="worldly-journal-v2-card" key={entry.id}>
                  <div className="worldly-journal-v2-card-top">
                    <h2>{entry.word}</h2>
                    <div className="worldly-journal-v2-actions">
                      <button type="button" onClick={() => openEdit(entry)} aria-label={`Edit ${entry.word}`}>
                        <Pencil size={15} />
                      </button>
                      <button type="button" onClick={() => remove(entry.id)} aria-label={`Delete ${entry.word}`}>
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                  <p className="worldly-journal-v2-meaning">{entry.personalMeaning}</p>
                  {entry.mySentence && <blockquote className="worldly-journal-v2-quote">“{entry.mySentence}”</blockquote>}
                  {entry.notes && <p className="worldly-journal-v2-note">{entry.notes}</p>}
                  <small className="worldly-journal-v2-date">
                    {new Date(entry.updatedAt).toLocaleDateString(undefined, {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </small>
                </article>
              ))}
            </div>
          ) : (
            <div className="worldly-journal-v2-empty">
              <span className="worldly-journal-v2-empty-icon">
                <BookMarked size={22} />
              </span>
              <strong>{query ? "No matching notes" : "Your journal is empty"}</strong>
              <p>
                {query
                  ? "Try searching another word or phrase."
                  : "Write meanings and sentences in your own words to remember them longer."}
              </p>
              {!query && (
                <button type="button" className="worldly-ink-cta" onClick={openNew}>
                  <Plus size={16} /> New entry
                </button>
              )}
            </div>
          )}
        </>
      ) : (
        <>
          <header className="worldly-clean-page-head worldly-journal-v2-head">
            <div>
              <h1 className="worldly-page-heading">{editingId ? "Edit entry" : "New entry"}</h1>
              <p className="worldly-journal-v2-sub">Write how this word feels in your own voice.</p>
            </div>
          </header>

          <div className="worldly-journal-v2-form">
            <div className="worldly-journal-v2-field">
              <span>Word</span>
              <OptionPicker
                title="Choose word"
                ariaLabel="Choose vocabulary word"
                value={wordId}
                variant="field"
                searchable
                options={words.map((word) => ({ value: word.id, label: word.word, note: word.category }))}
                onChange={(next) => setWordId(next)}
              />
            </div>

            {selectedWord && (
              <div className="worldly-journal-v2-ref">
                <span className="worldly-subtle-label">Dictionary meaning</span>
                <p>{selectedWord.english}</p>
                {selectedWord.hindi && <small lang="hi">{selectedWord.hindi}</small>}
              </div>
            )}

            <label className="worldly-journal-v2-field">
              <span>Your meaning *</span>
              <textarea
                value={personalMeaning}
                onChange={(event) => {
                  setPersonalMeaning(event.target.value);
                  autoGrow(event.currentTarget);
                }}
                placeholder="Explain it in your own simple words…"
                rows={3}
                maxLength={500}
              />
            </label>

            <label className="worldly-journal-v2-field">
              <span>Your sentence</span>
              <textarea
                value={mySentence}
                onChange={(event) => {
                  setMySentence(event.target.value);
                  autoGrow(event.currentTarget);
                }}
                placeholder="Write a real sentence using this word…"
                rows={2}
                maxLength={500}
              />
            </label>

            <label className="worldly-journal-v2-field">
              <span>Memory tip or note</span>
              <textarea
                value={notes}
                onChange={(event) => {
                  setNotes(event.target.value);
                  autoGrow(event.currentTarget);
                }}
                placeholder="Optional note or reminder…"
                rows={2}
                maxLength={500}
              />
            </label>

            {saveError && (
              <div className="worldly-inline-banner is-error" role="alert">
                <span>{saveError}</span>
              </div>
            )}

            <div className="worldly-journal-v2-form-actions">
              <button type="button" className="worldly-tonal-btn" onClick={resetForm}>
                Cancel
              </button>
              <button type="button" className="worldly-ink-cta" onClick={save}>
                <Check size={16} /> Save entry
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
