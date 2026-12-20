import { useMemo, useRef, useState, type PointerEvent } from "react";
import { ArrowRight, CheckCircle2, ChevronLeft, Lightbulb, RotateCcw, Undo2 } from "lucide-react";
import type { VocabularyWord } from "@/lib/worldly-data";
import { createSentencePool, isSentenceCorrect } from "@/lib/sentence-builder";

const STORAGE_KEY = "worldly-sentence-builder-v1";
type SavedState = { completed: string[]; best: number };
function readSaved(): SavedState {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
    return { completed: Array.isArray(value.completed) ? value.completed : [], best: Number(value.best) || 0 };
  } catch { return { completed: [], best: 0 }; }
}
function saveState(value: SavedState) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(value)); } catch { /* storage may be unavailable */ }
}
export function SentenceBuilder({ words, dailySeed, onBack, onEarnXp }: { words: VocabularyWord[]; dailySeed: string; onBack: () => void; onEarnXp?: (eventId: string, amount: number) => void }) {
  const exercises = useMemo(() => words
    .filter((word) => {
      const count = word.example.trim().split(/\s+/).length;
      return count >= 5 && count <= 14 && /[.!?]$/.test(word.example.trim());
    })
    .map((word) => {
      // Remove trailing sentence periods from word chips so the last word is not a giveaway.
      const tokens = word.example
        .trim()
        .split(/\s+/)
        .map((part) => part.replace(/\.+$/g, ""))
        .filter(Boolean);
      const dailyWordSeed = `${dailySeed}:${word.id}`.split("").reduce((sum, char) => (Math.imul(sum, 31) + char.charCodeAt(0)) >>> 0, 7);
      const pool = createSentencePool(tokens, dailyWordSeed);
      const expected = tokens.join(" ");
      return { word, tokens, pool, expected };
    }), [words, dailySeed]);
  const [saved, setSaved] = useState<SavedState>(readSaved);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);
  const [hint, setHint] = useState(false);
  const suppressNextClick = useRef(false);
  const dragRef = useRef<{ tokenIndex: number; source: "pool" | "answer"; pointerId: number; startX: number; startY: number; moved: boolean } | null>(null);
  const [draggingToken, setDraggingToken] = useState<number | null>(null);
  const exercise = exercises.length ? exercises[index % exercises.length] : null;
  const answer = selected.map((tokenIndex) => exercise?.pool[tokenIndex] ?? "").join(" ");
  const correct = Boolean(exercise && isSentenceCorrect(answer, exercise.expected));
  const finished = Boolean(checked && correct);

  const addToken = (tokenIndex: number) => {
    if (checked || selected.includes(tokenIndex)) return;
    setSelected((current) => [...current, tokenIndex]);
  };
  const beginDrag = (event: PointerEvent<HTMLButtonElement>, tokenIndex: number, source: "pool" | "answer") => {
    if (checked || (source === "pool" && selected.includes(tokenIndex))) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = { tokenIndex, source, pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, moved: false };
  };
  const finishDrag = (event: PointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const moved = drag.moved || Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) > 8;
    const target = moved ? document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>("[data-sentence-dropzone]") : null;
    suppressNextClick.current = moved;
    if (moved && target?.dataset.sentenceDropzone === "answer") {
      setSelected((current) => {
        const withoutDragged = drag.source === "answer" ? current.filter((item) => item !== drag.tokenIndex) : [...current];
        const targetToken = target.dataset.tokenIndex;
        const insertAt = targetToken == null ? withoutDragged.length : Math.max(0, withoutDragged.indexOf(Number(targetToken)));
        withoutDragged.splice(insertAt < 0 ? withoutDragged.length : insertAt, 0, drag.tokenIndex);
        return withoutDragged;
      });
    } else if (moved && target?.dataset.sentenceDropzone === "pool" && drag.source === "answer") {
      setSelected((current) => current.filter((item) => item !== drag.tokenIndex));
    }
    dragRef.current = null;
    setDraggingToken(null);
  };
  const checkAnswer = () => {
    if (!exercise || selected.length !== exercise.pool.length) return;
    setChecked(true);
    if (isSentenceCorrect(answer, exercise.expected)) {
      const next = { completed: saved.completed.includes(exercise.word.id) ? saved.completed : [...saved.completed, exercise.word.id], best: Math.max(saved.best, saved.completed.length + (saved.completed.includes(exercise.word.id) ? 0 : 1)) };
      onEarnXp?.(`sentence:${exercise.word.id}`, 10);
      setSaved(next);
      saveState(next);
    }
  };
  const nextExercise = () => {
    setIndex((value) => (value + 1) % Math.max(exercises.length, 1));
    setSelected([]);
    setChecked(false);
    setHint(false);
  };

  if (!exercise) return <div className="worldly-section worldly-sentence-builder"><button className="worldly-conversation-back" onClick={onBack}><ChevronLeft size={17} strokeWidth={2.1} /> Practice</button><h1 className="worldly-page-heading">Sentence builder</h1><p>There aren't enough example sentences available for this activity yet.</p></div>;

  return <div className="worldly-section worldly-sentence-builder">
    <button type="button" className="worldly-conversation-back" onClick={onBack}><ChevronLeft size={17} strokeWidth={2.1} /> Practice</button>
    <div className="worldly-sentence-intro"><h1 className="worldly-page-heading">Sentence builder</h1><p>Tap or drag words into order.</p></div>
    <div className="worldly-sentence-stats"><div><strong>{saved.completed.length}</strong><span>Built</span></div><div><strong>{exercises.length}</strong><span>Total</span></div><div><strong>{Math.round((saved.completed.length / Math.max(exercises.length, 1)) * 100)}%</strong><span>Explored</span></div></div>
    <section className="worldly-sentence-word"><span className="worldly-kicker">TODAY'S WORD</span><h2>{exercise.word.word}</h2><p>{exercise.word.english}</p><small>{exercise.word.hindi}</small></section>
    <div className="worldly-sentence-task-head"><span>Arrange the words</span><span>{index + 1} / {exercises.length}</span></div>
    <div className="worldly-sentence-answer" aria-live="polite" data-sentence-dropzone="answer">
      {selected.length ? selected.map((tokenIndex, position) => <button type="button" key={`${tokenIndex}-${position}`} data-sentence-dropzone="answer" data-token-index={tokenIndex} className={draggingToken === tokenIndex ? "is-dragging" : ""} disabled={checked} onClick={() => { if (suppressNextClick.current) { suppressNextClick.current = false; return; } setSelected((current) => current.filter((_, itemIndex) => itemIndex !== position)); }} onPointerDown={(event) => beginDrag(event, tokenIndex, "answer")} onPointerMove={(event) => { const drag = dragRef.current; if (drag?.pointerId === event.pointerId && Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) > 8) { drag.moved = true; setDraggingToken(tokenIndex); } }} onPointerUp={finishDrag} onPointerCancel={() => { dragRef.current = null; setDraggingToken(null); }}>{exercise.pool[tokenIndex]}</button>) : <span>Tap or drag words here…</span>}
    </div>
    <div className="worldly-sentence-pool" data-sentence-dropzone="pool">{exercise.pool.map((token, tokenIndex) => <button type="button" key={`${tokenIndex}-${token}`} disabled={selected.includes(tokenIndex) || checked} className={draggingToken === tokenIndex ? "is-dragging" : ""} onClick={() => { if (suppressNextClick.current) { suppressNextClick.current = false; return; } addToken(tokenIndex); }} onPointerDown={(event) => beginDrag(event, tokenIndex, "pool")} onPointerMove={(event) => { const drag = dragRef.current; if (drag?.pointerId === event.pointerId && Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) > 8) { drag.moved = true; setDraggingToken(tokenIndex); } }} onPointerUp={finishDrag} onPointerCancel={() => { dragRef.current = null; setDraggingToken(null); }}>{token}</button>)}</div>
    {hint && <p className="worldly-sentence-hint"><Lightbulb size={15} /> Start with: <strong>{exercise.tokens[0]}</strong></p>}
    {!checked ? <div className="worldly-sentence-controls"><button type="button" className="worldly-sentence-secondary" onClick={() => { setSelected([]); setHint(false); }}><Undo2 size={15} /> Clear</button><button type="button" className="worldly-sentence-secondary" onClick={() => setHint(true)}><Lightbulb size={15} /> Hint</button><button type="button" className="worldly-sentence-primary" disabled={selected.length !== exercise.pool.length} onClick={checkAnswer}>Check sentence <ArrowRight size={16} /></button></div> : <section className={`worldly-sentence-result ${finished ? "is-correct" : "is-incorrect"}`}><div><CheckCircle2 size={18} /><strong>{finished ? "Correct!" : "Close — see the right order"}</strong></div><p>{exercise.word.example}</p><small>{finished ? "Nice job." : "Check the order and try the next one."}</small><button type="button" onClick={nextExercise}>{finished ? "Next sentence" : "Try another sentence"} <ArrowRight size={16} /></button></section>}
    <div className="worldly-sentence-footer"><span>Saved on device</span><button type="button" onClick={() => { setIndex(0); setSelected([]); setChecked(false); setHint(false); }}><RotateCcw size={14} /> Start over</button></div>
  </div>;
}
