import { useMemo, useRef, useState } from "react";
import { Check, ChevronLeft, Layers, RotateCcw, Trophy, Volume2, X } from "lucide-react";
import type { VocabularyWord } from "@/lib/worldly-data";

export type FlashcardPoolKind = "today" | "saved" | "weak";

export function FlashcardSwipeDeck({
  todayWords,
  savedWords,
  weakWords,
  initialPool = "today",
  showHindi = true,
  onGradeWord,
  onSpeak,
  onEarnXp,
  onBack,
}: {
  todayWords: VocabularyWord[];
  savedWords: VocabularyWord[];
  weakWords: VocabularyWord[];
  initialPool?: FlashcardPoolKind;
  showHindi?: boolean;
  onGradeWord: (word: VocabularyWord, gotIt: boolean) => void;
  onSpeak: (word: VocabularyWord, rate?: number) => void;
  onEarnXp?: (eventId: string, amount: number) => void;
  onBack: () => void;
}) {
  const [poolKind, setPoolKind] = useState<FlashcardPoolKind>(initialPool);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [gotItCount, setGotItCount] = useState(0);
  const [learningCount, setLearningCount] = useState(0);
  const [dragX, setDragX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [exitDir, setExitDir] = useState<"left" | "right" | null>(null);
  const startRef = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const completedAwardedRef = useRef(false);

  const deck = useMemo(() => {
    const source =
      poolKind === "saved" ? savedWords :
      poolKind === "weak" ? weakWords :
      todayWords;
    return source.slice(0, 20);
  }, [poolKind, todayWords, savedWords, weakWords]);

  const currentWord = deck[index];
  const finished = deck.length > 0 && index >= deck.length;

  function switchPool(nextPool: FlashcardPoolKind) {
    setPoolKind(nextPool);
    setIndex(0);
    setFlipped(false);
    setGotItCount(0);
    setLearningCount(0);
    setDragX(0);
    setDragging(false);
    setExitDir(null);
    completedAwardedRef.current = false;
  }

  function restart() {
    setIndex(0);
    setFlipped(false);
    setGotItCount(0);
    setLearningCount(0);
    setDragX(0);
    setDragging(false);
    setExitDir(null);
    completedAwardedRef.current = false;
  }

  function commitSwipe(gotIt: boolean) {
    if (!currentWord || exitDir) return;
    setExitDir(gotIt ? "right" : "left");
    onGradeWord(currentWord, gotIt);
    const nextGotIt = gotItCount + (gotIt ? 1 : 0);
    const nextLearning = learningCount + (gotIt ? 0 : 1);
    setGotItCount(nextGotIt);
    setLearningCount(nextLearning);

    window.setTimeout(() => {
      const nextIndex = index + 1;
      setIndex(nextIndex);
      setFlipped(false);
      setDragX(0);
      setDragging(false);
      setExitDir(null);
      if (nextIndex >= deck.length && !completedAwardedRef.current) {
        completedAwardedRef.current = true;
        const today = new Date().toISOString().slice(0, 10);
        onEarnXp?.(`flashcards:${poolKind}:${today}`, 15);
      }
    }, 230);
  }

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if ((event.target as HTMLElement | null)?.closest("button")) return;
    if (exitDir) return;
    startRef.current = { x: event.clientX, y: event.clientY, moved: false };
    setDragging(true);
    try { event.currentTarget.setPointerCapture(event.pointerId); } catch { /* optional */ }
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!startRef.current || exitDir) return;
    const dx = event.clientX - startRef.current.x;
    const dy = event.clientY - startRef.current.y;
    if (Math.abs(dx) > 8 || Math.abs(dy) > 8) startRef.current.moved = true;
    setDragX(dx);
  }

  function handlePointerUp(event: React.PointerEvent<HTMLDivElement>) {
    if (!startRef.current) return;
    const moved = startRef.current.moved;
    startRef.current = null;
    setDragging(false);
    try {
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
    } catch { /* optional */ }

    if (!moved) {
      setDragX(0);
      setFlipped((value) => !value);
      return;
    }
    if (dragX > 88) {
      commitSwipe(true);
    } else if (dragX < -88) {
      commitSwipe(false);
    } else {
      setDragX(0);
    }
  }

  const rotation = Math.max(-14, Math.min(14, dragX * 0.065));
  const rightStampOpacity = Math.max(0, Math.min(1, (dragX - 24) / 72));
  const leftStampOpacity = Math.max(0, Math.min(1, (-dragX - 24) / 72));

  return (
    <div className="worldly-section worldly-flashcards-page">
      <button type="button" className="worldly-conversation-back" onClick={onBack}>
        <ChevronLeft size={17} strokeWidth={2.1} /> Practice
      </button>

      <div className="worldly-flashcards-head">
        <div>
          <h1 className="worldly-page-heading">Flashcards</h1>
          <p className="worldly-card-copy">Tap to flip · swipe right if you know it</p>
        </div>
        <span className="worldly-tag">
          {deck.length ? `${Math.min(index + 1, deck.length)} / ${deck.length}` : "0"}
        </span>
      </div>

      <div className="worldly-seg-control is-cols-3 worldly-flashcards-pools" role="tablist" aria-label="Flashcard deck">
        <span
          className="worldly-seg-indicator"
          aria-hidden="true"
          style={{ transform: `translate3d(${(poolKind === "today" ? 0 : poolKind === "saved" ? 1 : 2) * 100}%, 0, 0)` }}
        />
        <button type="button" role="tab" aria-selected={poolKind === "today"} className={poolKind === "today" ? "is-active" : ""} onClick={() => switchPool("today")}>
          Today ({Math.min(20, todayWords.length)})
        </button>
        <button type="button" role="tab" aria-selected={poolKind === "saved"} className={poolKind === "saved" ? "is-active" : ""} onClick={() => switchPool("saved")}>
          Saved ({Math.min(20, savedWords.length)})
        </button>
        <button type="button" role="tab" aria-selected={poolKind === "weak"} className={poolKind === "weak" ? "is-active" : ""} onClick={() => switchPool("weak")}>
          Weak ({Math.min(20, weakWords.length)})
        </button>
      </div>

      {deck.length === 0 ? (
        <div className="worldly-flashcards-empty">
          <span className="worldly-flashcards-empty-icon"><Layers size={26} /></span>
          <h2>No cards in this deck yet</h2>
          <p>{poolKind === "saved" ? "Double-tap or bookmark words on Home to build your Saved deck." : poolKind === "weak" ? "Words you miss in quizzes will show up here for quick revision." : "Open Home to load today's words."}</p>
          {poolKind !== "today" && todayWords.length > 0 && (
            <button type="button" className="worldly-flashcards-primary" onClick={() => switchPool("today")}>
              Switch to Today's deck
            </button>
          )}
        </div>
      ) : finished ? (
        <div className="worldly-flashcards-done">
          <span className="worldly-flashcards-trophy"><Trophy size={30} /></span>
          <h2>Deck complete!</h2>
          <p>Your spaced-repetition schedule has been updated from this round.</p>
          <div className="worldly-flashcards-summary">
            <div className="is-good"><strong>{gotItCount}</strong><span>Got it</span></div>
            <div className="is-review"><strong>{learningCount}</strong><span>Still learning</span></div>
          </div>
          <div className="worldly-flashcards-done-actions">
            <button type="button" className="worldly-flashcards-primary" onClick={restart}>
              <RotateCcw size={16} /> Practice again
            </button>
            <button type="button" className="worldly-flashcards-secondary" onClick={onBack}>
              Back to Practice
            </button>
          </div>
        </div>
      ) : currentWord ? (
        <>
          <div className="worldly-flashcards-progress">
            <span style={{ width: `${((index) / Math.max(1, deck.length)) * 100}%` }} />
          </div>

          <div className="worldly-flashcard-stage">
            {deck[index + 1] && (
              <div className="worldly-flashcard-under" aria-hidden="true">
                <span>{deck[index + 1]!.word}</span>
              </div>
            )}

            <div
              className={`worldly-flashcard ${flipped ? "is-flipped" : ""} ${dragging ? "is-dragging" : ""} ${exitDir ? `is-exit-${exitDir}` : ""}`}
              style={
                exitDir
                  ? undefined
                  : { transform: `translate3d(${dragX}px, 0, 0) rotate(${rotation}deg)` }
              }
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={() => { startRef.current = null; setDragging(false); setDragX(0); }}
              role="button"
              tabIndex={0}
              aria-label={`Flashcard for ${currentWord.word}. Tap to flip.`}
              onKeyDown={(event) => {
                if (event.key === " " || event.key === "Enter") { event.preventDefault(); setFlipped((v) => !v); }
                if (event.key === "ArrowRight") commitSwipe(true);
                if (event.key === "ArrowLeft") commitSwipe(false);
              }}
            >
              <span className="worldly-flashcard-stamp is-right" style={{ opacity: rightStampOpacity }}>GOT IT</span>
              <span className="worldly-flashcard-stamp is-left" style={{ opacity: leftStampOpacity }}>REVIEW</span>

              <div className="worldly-flashcard-inner">
                <div className="worldly-flashcard-face is-front">
                  <div className="worldly-flashcard-tags">
                    <span>{currentWord.difficulty}</span>
                    <span>{currentWord.category}</span>
                  </div>
                  <h2 className="worldly-flashcard-word">{currentWord.word}</h2>
                  {currentWord.pronunciation && <p className="worldly-flashcard-phonetic">{currentWord.pronunciation}</p>}
                  <div className="worldly-flashcard-audio">
                    <button type="button" onClick={() => onSpeak(currentWord, 1)} aria-label={`Listen to ${currentWord.word}`}>
                      <Volume2 size={17} /> Listen
                    </button>
                    <button type="button" onClick={() => onSpeak(currentWord, 0.7)} aria-label={`Listen slowly to ${currentWord.word}`}>
                      0.7×
                    </button>
                  </div>
                  <span className="worldly-flashcard-hint">Tap card to see meaning</span>
                </div>

                <div className="worldly-flashcard-face is-back">
                  <span className="worldly-kicker">{currentWord.word.toUpperCase()}</span>
                  <p className="worldly-flashcard-meaning">{currentWord.english}</p>
                  {showHindi && currentWord.hindi && (
                    <p className="worldly-flashcard-hindi" lang="hi">{currentWord.hindi}</p>
                  )}
                  {currentWord.example && (
                    <blockquote className="worldly-flashcard-example">“{currentWord.example}”</blockquote>
                  )}
                  {currentWord.synonyms.length > 0 && (
                    <div className="worldly-flashcard-syns">
                      {currentWord.synonyms.slice(0, 3).map((syn) => <span key={syn}>{syn}</span>)}
                    </div>
                  )}
                  <span className="worldly-flashcard-hint">Swipe left to review · right if you know it</span>
                </div>
              </div>
            </div>
          </div>

          <div className="worldly-flashcard-controls">
            <button type="button" className="worldly-fc-btn is-learning" onClick={() => commitSwipe(false)}>
              <X size={20} />
              <span>Still learning</span>
            </button>
            <button type="button" className="worldly-fc-btn is-gotit" onClick={() => commitSwipe(true)}>
              <Check size={20} />
              <span>Got it</span>
            </button>
          </div>
        </>
      ) : null}
    </div>
  );
}
