import { useMemo, useState } from "react";
import { ArrowLeft, BookMarked, Check, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import type { VocabularyWord } from "@/lib/worldly-data";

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
    return parsed.filter((item): item is JournalEntry => Boolean(item && typeof item === "object" && typeof item.id === "string" && typeof item.word === "string" && typeof item.wordId === "string"));
  } catch { return []; }
}
function makeId() { return globalThis.crypto?.randomUUID?.() ?? `journal-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`; }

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
    return [...entries].filter((entry) => !term || [entry.word, entry.personalMeaning, entry.mySentence, entry.notes].some((value) => value.toLocaleLowerCase().includes(term))).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }, [entries, query]);
  const persist = (next: JournalEntry[]) => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); setEntries(next); setSaveError(""); return true; }
    catch { setSaveError("Your browser couldn't save this entry. Check available device storage and try again."); return false; }
  };
  const resetForm = () => { setEditingId(null); setFormOpen(false); setPersonalMeaning(""); setMySentence(""); setNotes(""); setWordId(words[0]?.id ?? ""); setSaveError(""); };
  const openNew = () => { resetForm(); setFormOpen(true); };
  const openEdit = (entry: JournalEntry) => { setEditingId(entry.id); setWordId(entry.wordId); setPersonalMeaning(entry.personalMeaning); setMySentence(entry.mySentence); setNotes(entry.notes); setFormOpen(true); setSaveError(""); };
  const save = () => {
    const selectedWord = words.find((word) => word.id === wordId);
    if (!selectedWord || !personalMeaning.trim()) { setSaveError("Choose a word and add your own meaning before saving."); return; }
    const now = new Date().toISOString();
    const existing = entries.find((entry) => entry.id === editingId);
    const entry: JournalEntry = { id: existing?.id ?? makeId(), wordId: selectedWord.id, word: selectedWord.word, personalMeaning: personalMeaning.trim(), mySentence: mySentence.trim(), notes: notes.trim(), createdAt: existing?.createdAt ?? now, updatedAt: now };
    const next = existing ? entries.map((item) => item.id === existing.id ? entry : item) : [entry, ...entries];
    if (persist(next)) resetForm();
  };
  const remove = (id: string) => { if (typeof window !== "undefined" && window.confirm("Delete this journal entry? This cannot be undone.")) persist(entries.filter((entry) => entry.id !== id)); };

  const autoGrow = (element: HTMLTextAreaElement) => {
    element.style.height = "auto";
    element.style.height = `${Math.max(84, element.scrollHeight)}px`;
  };

  return <div className="worldly-section worldly-journal">
    <button type="button" className="worldly-mastery-back" onClick={formOpen ? resetForm : onBack}><ArrowLeft size={16} /> {formOpen ? "Journal" : "Practice"}</button>
    {!formOpen ? <>
      <div className="worldly-journal-heading-row"><div><h1 className="worldly-page-heading">Word journal</h1><p className="worldly-mastery-lead">Your own notes and sentences.</p></div><span className="worldly-journal-mark"><BookMarked size={23}/></span></div>
      <div className="worldly-journal-summary"><strong>{entries.length}</strong><span>{entries.length === 1 ? "entry" : "entries"}</span><span className="worldly-journal-private">On device</span></div>
      <button type="button" className="worldly-journal-add" onClick={openNew}><Plus size={17}/> Add entry</button>
      <label className="worldly-journal-search"><Search size={16}/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search journal" aria-label="Search your journal"/>{query && <button type="button" onClick={() => setQuery("")} aria-label="Clear search"><X size={15}/></button>}</label>
      {filtered.length ? <div className="worldly-journal-list">{filtered.map((entry) => <article className="worldly-journal-entry" key={entry.id}>
        <div className="worldly-journal-entry-head"><div><h2>{entry.word}</h2></div><div className="worldly-journal-entry-actions"><button type="button" onClick={() => openEdit(entry)} aria-label={`Edit ${entry.word}`}><Pencil size={15}/></button><button type="button" onClick={() => remove(entry.id)} aria-label={`Delete ${entry.word}`}><Trash2 size={15}/></button></div></div>
        <p className="worldly-journal-label">Meaning</p><p className="worldly-journal-copy">{entry.personalMeaning}</p>
        {entry.mySentence && <><p className="worldly-journal-label">Sentence</p><p className="worldly-journal-sentence">“{entry.mySentence}”</p></>}
        {entry.notes && <><p className="worldly-journal-label">Notes</p><p className="worldly-journal-copy">{entry.notes}</p></>}
        <small className="worldly-journal-date">{new Date(entry.updatedAt).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })}</small>
      </article>)}</div> : <div className="worldly-journal-empty"><BookMarked size={25}/><strong>{query ? "No matches" : "No entries yet"}</strong><p>{query ? "Try another word." : "Save a word with your own meaning."}</p>{!query && <button type="button" onClick={openNew}>Add first entry <Plus size={15}/></button>}</div>}
    </> : <>
      <h1 className="worldly-page-heading">{editingId ? "Edit entry" : "New entry"}</h1>
      <div className="worldly-journal-form"><label>Word<select value={wordId} onChange={(event) => setWordId(event.target.value)}>{words.map((word) => <option key={word.id} value={word.id}>{word.word}</option>)}</select></label>
        {words.find((word) => word.id === wordId) && <div className="worldly-journal-official"><span>DEFINITION</span><p>{words.find((word) => word.id === wordId)?.english}</p><small lang="hi">{words.find((word) => word.id === wordId)?.hindi}</small></div>}
        <label>Your meaning <textarea value={personalMeaning} onChange={(event) => { setPersonalMeaning(event.target.value); autoGrow(event.currentTarget); }} placeholder="Write it in your own words…" rows={3} maxLength={500}/></label>
        <label>Your sentence <textarea value={mySentence} onChange={(event) => { setMySentence(event.target.value); autoGrow(event.currentTarget); }} placeholder="Use it in a sentence…" rows={3} maxLength={500}/></label>
        <label>Notes <textarea value={notes} onChange={(event) => { setNotes(event.target.value); autoGrow(event.currentTarget); }} placeholder="Memory tip or phrase…" rows={3} maxLength={500}/></label>
        {saveError && <p className="worldly-journal-error" role="alert">{saveError}</p>}
        <div className="worldly-journal-form-actions"><button type="button" className="worldly-journal-cancel" onClick={resetForm}><X size={15}/> Cancel</button><button type="button" className="worldly-journal-save" onClick={save}><Check size={16}/> Save</button></div>
      </div>
    </>}
  </div>;
}
