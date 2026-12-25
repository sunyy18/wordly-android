import { memo, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  CheckCircle2,
  Info,
  RotateCcw,
  Volume2,
} from "lucide-react";
import type { VocabularyWord } from "@/lib/worldly-data";

const PACK_SIZE = 12;

export const TopicSwipeDeck = memo(function TopicSwipeDeck({
  words,
  topicTitle,
  savedIds,
  learnedIds,
  showHindi,
  onSpeak,
  onToggleSave,
  onMarkKnown,
  onOpenDetails,
  onSwitchToList,
}: {
  words: VocabularyWord[];
  topicTitle: string;
  savedIds: readonly string[];
  learnedIds: readonly string[];
  showHindi: boolean;
  onSpeak: (word: VocabularyWord) => void;
  onToggleSave: (word: VocabularyWord) => void;
  onMarkKnown: (word: VocabularyWord) => void;
  onOpenDetails: (word: VocabularyWord) => void;
  onSwitchToList: () => void;
}) {
  const [packOffset, setPackOffset] = useState(0);
  const [cardIndex, setCardIndex] = useState(0);
  const [dragX, setDragX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [exitDir, setExitDir] = useState<"left" | "right" | null>(null);
  const touchStartRef = useRef<{ x: number; y: number; locked: "h" | "v" | null } | null>(null);
  const exitTimerRef = useRef<number | null>(null);

  // Reset pack cleanly when topic or difficulty filter changes
  const firstWordId = words[0]?.id ?? "";
  useEffect(() => {
    setPackOffset(0);
    setCardIndex(0);
    setDragX(0);
    setDragging(false);
    setExitDir(null);
  }, [topicTitle, firstWordId, words.length]);

  useEffect(() => () => {
    if (exitTimerRef.current !== null) window.clearTimeout(exitTimerRef.current);
  }, []);

  if (!words.length) {
    return <div className="worldly-empty">No words in this level yet.</div>;
  }

  const totalPacks = Math.max(1, Math.ceil(words.length / PACK_SIZE));
  const safeOffset = packOffset >= words.length ? 0 : packOffset;
  const packWords = words.slice(safeOffset, safeOffset + PACK_SIZE);
  const packNumber = Math.floor(safeOffset / PACK_SIZE) + 1;
  const isDone = cardIndex >= packWords.length;
  const currentWord = !isDone ? packWords[cardIndex] : null;
  const nextWord = !isDone && cardIndex + 1 < packWords.length ? packWords[cardIndex + 1] : null;

  const isSaved = currentWord ? savedIds.includes(currentWord.id) : false;
  const isLearned = currentWord ? learnedIds.includes(currentWord.id) : false;

  const stepCard = (direction: 1 | -1) => {
    if (exitDir) return;
    if (direction === -1 && cardIndex <= 0) return;
    if (direction === 1 && cardIndex >= packWords.length) return;
    setExitDir(direction === 1 ? "left" : "right");
    setDragX(0);
    setDragging(false);
    if (exitTimerRef.current !== null) window.clearTimeout(exitTimerRef.current);
    exitTimerRef.current = window.setTimeout(() => {
      exitTimerRef.current = null;
      setCardIndex((idx) => Math.max(0, Math.min(packWords.length, idx + direction)));
      setExitDir(null);
    }, 150);
  };

  const loadNextPack = () => {
    const nextStart = safeOffset + PACK_SIZE < words.length ? safeOffset + PACK_SIZE : 0;
    setPackOffset(nextStart);
    setCardIndex(0);
    setDragX(0);
    setExitDir(null);
  };

  const handleTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    if (exitDir || isDone) return;
    const t = event.touches[0];
    if (!t) return;
    touchStartRef.current = { x: t.clientX, y: t.clientY, locked: null };
  };

  const handleTouchMove = (event: React.TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current;
    const t = event.touches[0];
    if (!start || !t) return;
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (!start.locked) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      start.locked = Math.abs(dx) >= Math.abs(dy) ? "h" : "v";
    }
    if (start.locked === "h") {
      setDragging(true);
      const clamped = Math.max(-180, Math.min(180, dx));
      setDragX(clamped);
    }
  };

  const handleTouchEnd = () => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start || start.locked !== "h") {
      setDragging(false);
      setDragX(0);
      return;
    }
    const finalDx = dragX;
    setDragging(false);
    if (finalDx <= -56) {
      stepCard(1);
    } else if (finalDx >= 56 && cardIndex > 0) {
      stepCard(-1);
    } else {
      setDragX(0);
    }
  };

  const progressPct = Math.min(100, Math.round((Math.min(cardIndex + (isDone ? 0 : 1), packWords.length) / Math.max(1, packWords.length)) * 100));

  if (isDone) {
    const hasMore = safeOffset + PACK_SIZE < words.length;
    return (
      <section className="worldly-topic-swipe-done" aria-live="polite">
        <div className="worldly-topic-swipe-done-badge" aria-hidden="true">
          <CheckCircle2 size={28} strokeWidth={2.1} />
        </div>
        <h2>Pack {packNumber} complete</h2>
        <p>You swiped through {packWords.length} words in {topicTitle}.</p>
        <div className="worldly-topic-swipe-done-actions">
          <button type="button" className="worldly-ink-cta" onClick={loadNextPack}>
            {hasMore ? (
              <>
                <span>Next {Math.min(PACK_SIZE, words.length - (safeOffset + PACK_SIZE))} words</span>
                <ArrowRight size={16} />
              </>
            ) : (
              <>
                <RotateCcw size={15} />
                <span>Start over</span>
              </>
            )}
          </button>
          <button type="button" className="worldly-tonal-btn" onClick={onSwitchToList}>
            Browse full list
          </button>
        </div>
      </section>
    );
  }

  const cardStyle: React.CSSProperties = exitDir
    ? {
        transform: `translate3d(${exitDir === "left" ? -120 : 120}px, 0, 0) rotate(${exitDir === "left" ? -5 : 5}deg)`,
        opacity: 0,
        transition: "transform 0.15s ease-out, opacity 0.15s ease-out",
      }
    : {
        transform: `translate3d(${dragX}px, 0, 0) rotate(${dragX * 0.032}deg)`,
        transition: dragging ? "none" : "transform 0.22s cubic-bezier(0.2, 0.88, 0.25, 1)",
      };

  return (
    <div className="worldly-topic-swipe-wrap">
      <div className="worldly-topic-swipe-meta">
        <span>Pack {packNumber} of {totalPacks}</span>
        <strong>{cardIndex + 1} / {packWords.length}</strong>
      </div>
      <div className="worldly-topic-swipe-progress" aria-hidden="true">
        <span style={{ width: `${progressPct}%` }} />
      </div>

      <div className="worldly-topic-swipe-stack">
        {nextWord && (
          <div className="worldly-topic-swipe-peek" aria-hidden="true">
            <strong>{nextWord.word}</strong>
          </div>
        )}

        {currentWord && (
          <article
            key={currentWord.id}
            className="worldly-topic-swipe-card"
            style={cardStyle}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            onTouchCancel={handleTouchEnd}
          >
            <div className="worldly-topic-swipe-card-top">
              <span className="worldly-tag">{currentWord.difficulty}</span>
              <button
                type="button"
                className="worldly-topic-swipe-audio"
                aria-label={`Listen to ${currentWord.word}`}
                onClick={() => onSpeak(currentWord)}
              >
                <Volume2 size={17} strokeWidth={2.1} />
              </button>
            </div>

            <div className="worldly-topic-swipe-body">
              <h2 className="worldly-topic-swipe-word">{currentWord.word}</h2>
              {currentWord.pronunciation && (
                <span className="worldly-topic-swipe-pron">{currentWord.pronunciation}</span>
              )}
              <p className="worldly-topic-swipe-meaning">{currentWord.english}</p>
              {showHindi && currentWord.hindi && (
                <p className="worldly-topic-swipe-hindi">{currentWord.hindi}</p>
              )}
              {currentWord.example && (
                <blockquote className="worldly-topic-swipe-example">
                  “{currentWord.example}”
                </blockquote>
              )}
            </div>

            <div className="worldly-topic-swipe-actions">
              <button
                type="button"
                className={`worldly-topic-action-pill ${isSaved ? "is-active" : ""}`}
                aria-pressed={isSaved}
                onClick={() => onToggleSave(currentWord)}
              >
                <Bookmark size={15} fill={isSaved ? "currentColor" : "none"} />
                <span>{isSaved ? "Saved" : "Save"}</span>
              </button>
              <button
                type="button"
                className={`worldly-topic-action-pill ${isLearned ? "is-known" : ""}`}
                aria-pressed={isLearned}
                onClick={() => onMarkKnown(currentWord)}
              >
                <Check size={15} strokeWidth={2.4} />
                <span>{isLearned ? "Known" : "Know it"}</span>
              </button>
              <button
                type="button"
                className="worldly-topic-action-pill"
                onClick={() => onOpenDetails(currentWord)}
              >
                <Info size={15} />
                <span>Details</span>
              </button>
            </div>
          </article>
        )}
      </div>

      <div className="worldly-topic-swipe-controls">
        <button
          type="button"
          className="worldly-topic-nav-btn"
          disabled={cardIndex === 0}
          aria-label="Previous word"
          onClick={() => stepCard(-1)}
        >
          <ArrowLeft size={18} />
          <span>Prev</span>
        </button>
        <span className="worldly-topic-swipe-hint">Swipe card</span>
        <button
          type="button"
          className="worldly-topic-nav-btn is-primary"
          aria-label={cardIndex + 1 === packWords.length ? "Finish pack" : "Next word"}
          onClick={() => stepCard(1)}
        >
          <span>{cardIndex + 1 === packWords.length ? "Finish" : "Next"}</span>
          <ArrowRight size={18} />
        </button>
      </div>
    </div>
  );
});
