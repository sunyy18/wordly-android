import { memo, useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Info,
  RotateCcw,
  Volume2,
} from "lucide-react";
import type { VocabularyWord } from "@/lib/worldly-data";
import { getExpandedSimpleMeaning, getOneLineSimpleMeaning } from "@/lib/meaning-simplifier";
import { BackpackIcon, type BackpackMood } from "@/components/BackpackIcon";

const PACK_SIZE = 12;

export const TopicSwipeDeck = memo(function TopicSwipeDeck({
  words,
  topicTitle,
  savedIds,
  onSpeak,
  onToggleSave,
  onMarkKnown,
  onOpenDetails,
  onSwitchToList,
}: {
  words: VocabularyWord[];
  topicTitle: string;
  savedIds: readonly string[];
  onSpeak: (word: VocabularyWord) => void;
  onToggleSave: (word: VocabularyWord) => void;
  onMarkKnown: (word: VocabularyWord) => void;
  onOpenDetails: (word: VocabularyWord) => void;
  onSwitchToList: () => void;
}) {
  const [packOffset, setPackOffset] = useState(0);
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [dragX, setDragX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [exitDir, setExitDir] = useState<"left" | "right" | null>(null);
  const [bpMood, setBpMood] = useState<BackpackMood>("idle");
  const bpTimerRef = useRef<number | null>(null);

  const gestureRef = useRef<{
    startX: number;
    startY: number;
    startTime: number;
    lastX: number;
    moved: boolean;
    locked: "h" | "v" | null;
    fromButton: boolean;
  } | null>(null);
  const exitTimerRef = useRef<number | null>(null);

  const firstWordId = words[0]?.id ?? "";
  useEffect(() => {
    setPackOffset(0);
    setCardIndex(0);
    setFlipped(false);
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
  useEffect(() => () => {
    if (bpTimerRef.current !== null) window.clearTimeout(bpTimerRef.current);
  }, []);

  const commitSwipe = (dir: "left" | "right") => {
    if (exitDir || !currentWord) return;
    if (dir === "right") {
      onMarkKnown(currentWord);
    }
    setExitDir(dir);
    setDragging(false);
    if (exitTimerRef.current !== null) window.clearTimeout(exitTimerRef.current);
    exitTimerRef.current = window.setTimeout(() => {
      exitTimerRef.current = null;
      setCardIndex((idx) => Math.min(packWords.length, idx + 1));
      setFlipped(false);
      setDragX(0);
      setExitDir(null);
    }, 200);
  };

  const loadNextPack = () => {
    const nextStart = safeOffset + PACK_SIZE < words.length ? safeOffset + PACK_SIZE : 0;
    setPackOffset(nextStart);
    setCardIndex(0);
    setFlipped(false);
    setDragX(0);
    setExitDir(null);
  };

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (exitDir || isDone) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    const target = event.target as HTMLElement | null;
    const fromButton = Boolean(target?.closest("button"));
    gestureRef.current = {
      startX: event.clientX,
      startY: event.clientY,
      startTime: performance.now(),
      lastX: event.clientX,
      moved: false,
      locked: null,
      fromButton,
    };
  };

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const g = gestureRef.current;
    if (!g || g.fromButton) return;
    const dx = event.clientX - g.startX;
    const dy = event.clientY - g.startY;
    g.lastX = event.clientX;
    if (!g.locked) {
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
      g.locked = Math.abs(dx) >= Math.abs(dy) ? "h" : "v";
      if (g.locked === "h") {
        g.moved = true;
        try { event.currentTarget.setPointerCapture(event.pointerId); } catch { /* optional */ }
      }
    }
    if (g.locked === "h") {
      g.moved = true;
      setDragging(true);
      // Smooth elastic resistance curve at far edges
      const clamped = Math.max(-210, Math.min(210, dx));
      setDragX(clamped);
    }
  };

  const finishGesture = (event?: React.PointerEvent<HTMLDivElement>, cancelled = false) => {
    const g = gestureRef.current;
    gestureRef.current = null;
    if (!g || g.fromButton) {
      setDragging(false);
      setDragX(0);
      return;
    }
    if (event) {
      try {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
          event.currentTarget.releasePointerCapture(event.pointerId);
        }
      } catch { /* optional */ }
    }

    if (cancelled) {
      setDragging(false);
      setDragX(0);
      return;
    }

    // Clean tap -> smooth 3D card flip reveal!
    if (!g.moved && g.locked !== "v") {
      setDragging(false);
      setDragX(0);
      setFlipped((prev) => !prev);
      return;
    }

    if (g.locked !== "h") {
      setDragging(false);
      setDragX(0);
      return;
    }

    const elapsed = Math.max(16, performance.now() - g.startTime);
    const dx = g.lastX - g.startX;
    const velocity = dx / elapsed; // px per ms
    setDragging(false);

    if (dx >= 74 || (dx >= 36 && velocity > 0.42)) {
      commitSwipe("right");
    } else if (dx <= -74 || (dx <= -36 && velocity < -0.42)) {
      commitSwipe("left");
    } else {
      setDragX(0);
    }
  };

  const progressPct = Math.min(
    100,
    Math.round((Math.min(cardIndex + (isDone ? 0 : 1), packWords.length) / Math.max(1, packWords.length)) * 100),
  );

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

  // Smooth whole-card directional glow intensity (0..1): Green on right, Orange on left
  const activeSwipeX = exitDir === "right" ? 130 : exitDir === "left" ? -130 : dragX;
  const rightGlowOpacity = activeSwipeX > 4 ? Math.min(1, (activeSwipeX - 4) / 105) : 0;
  const leftGlowOpacity = activeSwipeX < -4 ? Math.min(1, (-activeSwipeX - 4) / 105) : 0;

  const wrapperStyle: React.CSSProperties = exitDir
    ? {
        transform: `translate3d(${exitDir === "right" ? 260 : -260}px, 10px, 0) rotate(${exitDir === "right" ? 9 : -9}deg)`,
        opacity: 0,
        transition: "transform 0.21s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.2s ease-out",
      }
    : {
        transform: `translate3d(${dragX}px, ${Math.abs(dragX) * 0.04}px, 0) rotate(${dragX * 0.04}deg)`,
        transition: dragging ? "none" : "transform 0.28s cubic-bezier(0.2, 0.88, 0.24, 1)",
      };

  const frontOneLine = currentWord ? getOneLineSimpleMeaning(currentWord) : "";
  const backClearMeaning = currentWord ? getExpandedSimpleMeaning(currentWord) : "";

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
          <div className="worldly-topic-swipe-peek" aria-hidden="true" />
        )}

        {currentWord && (
          <div
            key={currentWord.id}
            className="worldly-topic-card-motion"
            style={wrapperStyle}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={(event) => finishGesture(event, false)}
            onPointerCancel={(event) => finishGesture(event, true)}
          >
            <div className={`worldly-topic-flip-inner ${flipped ? "is-flipped" : ""}`}>
              {/* FRONT FACE: Centered large word + 1-line simple meaning (NO pronunciation) */}
              <article
                className="worldly-topic-flip-face worldly-topic-flip-front"
                aria-hidden={flipped}
              >
                <span
                  className="worldly-swipe-inner-glow is-right-green"
                  style={{ opacity: rightGlowOpacity }}
                  aria-hidden="true"
                />
                <span
                  className="worldly-swipe-inner-glow is-left-orange"
                  style={{ opacity: leftGlowOpacity }}
                  aria-hidden="true"
                />

                <div className="worldly-topic-card-top">
                  <span className="worldly-tag">{currentWord.difficulty}</span>
                  <button
                    type="button"
                    className="worldly-topic-swipe-audio"
                    aria-label={`Listen to ${currentWord.word}`}
                    onClick={(event) => {
                      event.stopPropagation();
                      onSpeak(currentWord);
                    }}
                  >
                    <Volume2 size={17} strokeWidth={2.1} />
                  </button>
                </div>

                <div className="worldly-topic-front-center">
                  <h2 className="worldly-topic-front-word">{currentWord.word}</h2>
                  <p className="worldly-topic-front-meaning">{frontOneLine}</p>
                </div>

                <span className="worldly-topic-flip-cue" aria-hidden="true">
                  Tap card to reveal
                </span>
              </article>

              {/* BACK FACE: Clearer simple meaning + Hindi + Pronunciation */}
              <article
                className="worldly-topic-flip-face worldly-topic-flip-back"
                aria-hidden={!flipped}
              >
                <span
                  className="worldly-swipe-inner-glow is-right-green"
                  style={{ opacity: rightGlowOpacity }}
                  aria-hidden="true"
                />
                <span
                  className="worldly-swipe-inner-glow is-left-orange"
                  style={{ opacity: leftGlowOpacity }}
                  aria-hidden="true"
                />

                <div className="worldly-topic-card-top">
                  <span className="worldly-topic-back-word-label">{currentWord.word}</span>
                  <button
                    type="button"
                    className="worldly-topic-swipe-audio"
                    aria-label={`Listen to ${currentWord.word}`}
                    onClick={(event) => {
                      event.stopPropagation();
                      onSpeak(currentWord);
                    }}
                  >
                    <Volume2 size={17} strokeWidth={2.1} />
                  </button>
                </div>

                <div className="worldly-topic-back-details">
                  <div className="worldly-topic-back-block">
                    <span className="worldly-topic-back-kicker">Simple meaning</span>
                    <p className="worldly-topic-back-meaning">{backClearMeaning}</p>
                  </div>

                  {currentWord.hindi && (
                    <div className="worldly-topic-back-block">
                      <span className="worldly-topic-back-kicker">Hindi</span>
                      <p className="worldly-topic-back-hindi">{currentWord.hindi}</p>
                    </div>
                  )}

                  {currentWord.pronunciation && (
                    <div className="worldly-topic-back-block">
                      <span className="worldly-topic-back-kicker">Pronunciation</span>
                      <p className="worldly-topic-back-pron">{currentWord.pronunciation}</p>
                    </div>
                  )}
                </div>

                <div className="worldly-topic-back-actions">
                  <button
                    type="button"
                    className={`worldly-topic-action-pill ${isSaved ? "is-active" : ""}`}
                    aria-pressed={isSaved}
                    onClick={(event) => {
                      event.stopPropagation();
                      setBpMood(isSaved ? "sad" : "happy");
                      if (bpTimerRef.current !== null) window.clearTimeout(bpTimerRef.current);
                      bpTimerRef.current = window.setTimeout(() => {
                        setBpMood("idle");
                        bpTimerRef.current = null;
                      }, 1100);
                      onToggleSave(currentWord);
                    }}
                  >
                    <BackpackIcon size={18} mood={bpMood} packed={isSaved} variant="minimal" />
                    <span>{isSaved ? "In backpack" : "Backpack"}</span>
                  </button>
                  <button
                    type="button"
                    className="worldly-topic-action-pill"
                    onClick={(event) => {
                      event.stopPropagation();
                      onOpenDetails(currentWord);
                    }}
                  >
                    <Info size={15} />
                    <span>Details</span>
                  </button>
                </div>
              </article>
            </div>
          </div>
        )}
      </div>

      <p className="worldly-topic-swipe-foot-hint" aria-hidden="true">
        Swipe right if known · left to skip
      </p>
    </div>
  );
});
