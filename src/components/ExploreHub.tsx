import { memo, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  ChevronRight,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  Volume2,
  X,
} from "lucide-react";
import type { VocabularyWord } from "@/lib/worldly-data";
import { getOneLineSimpleMeaning } from "@/lib/meaning-simplifier";
import { EXPLORE_WALLET_DECKS, TONE_DIAL_LABELS, TONE_DIAL_LADDERS, type ExploreCardDef } from "@/lib/explore-catalog";
import { BackpackIcon, type BackpackMood } from "@/components/BackpackIcon";

export interface SearchHistoryEntry {
  term: string;
  searchedAt: number;
}

const ROTATING_SEARCH_TERMS = [
  "words",
  "phrases",
  "idioms",
  "slang",
  "synonyms",
  "meanings",
] as const;

function useRotatingSearchWord(active: boolean): string {
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    if (!active) return;
    const id = window.setInterval(() => {
      setIdx((prev) => (prev + 1) % ROTATING_SEARCH_TERMS.length);
    }, 2300);
    return () => window.clearInterval(id);
  }, [active]);
  return ROTATING_SEARCH_TERMS[idx] ?? "words";
}

function formatSearchAgo(searchedAt: number, nowMs: number): string {
  const diffSec = Math.max(0, Math.floor((nowMs - searchedAt) / 1000));
  if (diffSec < 45) return "Just now";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 7) return `${diffDay}d ago`;
  const diffWeek = Math.floor(diffDay / 7);
  if (diffWeek < 5) return `${diffWeek}w ago`;
  const diffMonth = Math.floor(diffDay / 30);
  return `${Math.max(1, diffMonth)}mo ago`;
}

function isPointStrictlyInside(
  event: React.MouseEvent<HTMLElement> | React.PointerEvent<HTMLElement>,
): boolean {
  // Preserve keyboard activation (Enter/Space synthesizes clientX=0, clientY=0, detail=0)
  if (event.clientX === 0 && event.clientY === 0 && ("detail" in event ? event.detail === 0 : true)) {
    return true;
  }
  const rect = event.currentTarget.getBoundingClientRect();
  return (
    event.clientX >= rect.left &&
    event.clientX <= rect.right &&
    event.clientY >= rect.top &&
    event.clientY <= rect.bottom
  );
}

export const ExploreHub = memo(function ExploreHub({
  savedCount,
  savedIds,
  progressIds,
  catalogueById,
  audioPlayingId,
  onOpenSearch,
  onOpenSaved,
  onSelectCard,
  onInspectWord,
  onSpeakWord,
  onToggleBackpack,
  onTickHaptic,
  onSurpriseSprint,
}: {
  savedCount: number;
  savedIds: readonly string[];
  progressIds: ReadonlySet<string>;
  catalogueById: ReadonlyMap<string, VocabularyWord>;
  audioPlayingId: string | null;
  onOpenSearch: () => void;
  onOpenSaved: () => void;
  onSelectCard: (card: ExploreCardDef) => void;
  onInspectWord: (word: VocabularyWord) => void;
  onSpeakWord: (word: VocabularyWord) => void;
  onToggleBackpack: (word: VocabularyWord) => void;
  onTickHaptic: () => void;
  onSurpriseSprint: () => void;
}) {
  const rotatingWord = useRotatingSearchWord(true);
  const [ladderIndex, setLadderIndex] = useState(0);
  const [toneIndex, setToneIndex] = useState(1); // Start on "Sharp" (e.g. Candid)
  const [dialDragging, setDialDragging] = useState(false);
  const [dragNorm, setDragNorm] = useState<number | null>(null); // continuous 0..1 while finger drags
  const [packMood, setPackMood] = useState<BackpackMood>("idle");
  const [packPulseKey, setPackPulseKey] = useState(0);
  const rulerRef = useRef<HTMLDivElement | null>(null);
  const lastNotchRef = useRef<number>(1);
  const moodTimerRef = useRef<number | null>(null);

  useEffect(() => () => {
    if (moodTimerRef.current !== null) window.clearTimeout(moodTimerRef.current);
  }, []);

  const activeLadder = TONE_DIAL_LADDERS[ladderIndex % TONE_DIAL_LADDERS.length]!;
  const activeWordId = activeLadder.wordIds[toneIndex] ?? activeLadder.wordIds[0];
  const activeWord = catalogueById.get(activeWordId) ?? null;
  const activeToneLabel = TONE_DIAL_LABELS[toneIndex] ?? "Sharp";
  const isPacked = Boolean(activeWord && savedIds.includes(activeWord.id));
  const isPlaying = Boolean(activeWord && audioPlayingId === activeWord.id);

  const selectToneNotch = (nextIdx: number) => {
    const clamped = Math.max(0, Math.min(4, nextIdx));
    if (clamped !== lastNotchRef.current) {
      lastNotchRef.current = clamped;
      onTickHaptic();
    }
    setToneIndex(clamped);
  };

  const updateFromPointer = (clientX: number) => {
    const el = rulerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const pad = 16;
    const usable = Math.max(1, rect.width - pad * 2);
    const norm = Math.max(0, Math.min(1, (clientX - (rect.left + pad)) / usable));
    setDragNorm(norm);
    const nearest = Math.round(norm * 4);
    selectToneNotch(nearest);
  };

  const handleRulerPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture?.(event.pointerId);
    setDialDragging(true);
    updateFromPointer(event.clientX);
  };

  const handleRulerPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!dialDragging) return;
    updateFromPointer(event.clientX);
  };

  const finishRulerDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!dialDragging) return;
    try {
      event.currentTarget.releasePointerCapture?.(event.pointerId);
    } catch { /* optional */ }
    setDialDragging(false);
    setDragNorm(null);
  };

  const handleNextConcept = () => {
    onTickHaptic();
    setPackMood("idle");
    setLadderIndex((prev) => (prev + 1) % TONE_DIAL_LADDERS.length);
  };

  const handlePackToggle = () => {
    if (!activeWord) return;
    const nextMood: BackpackMood = isPacked ? "sad" : "happy";
    setPackMood(nextMood);
    setPackPulseKey((k) => k + 1);
    if (moodTimerRef.current !== null) window.clearTimeout(moodTimerRef.current);
    moodTimerRef.current = window.setTimeout(() => {
      setPackMood("idle");
      moodTimerRef.current = null;
    }, 1150);
    onToggleBackpack(activeWord);
  };

  const needlePercent = dragNorm !== null ? dragNorm * 100 : (toneIndex / 4) * 100;

  return (
    <div className="worldly-section worldly-explore-page worldly-exp-hub">
      {/* Top Bar: Big Pill Search Bar + Inert Dead-Zone Gap + Bare Save Icon */}
      <div className="worldly-exp-topbar">
        <button
          type="button"
          className="worldly-exp-search-pill"
          aria-label="Search words, phrases, idioms"
          onClick={(event) => {
            event.stopPropagation();
            if (!isPointStrictlyInside(event)) return;
            onOpenSearch();
          }}
        >
          <Search size={21} strokeWidth={2.2} className="worldly-exp-search-ico" aria-hidden="true" />
          <span className="worldly-exp-placeholder-line" aria-hidden="true">
            <span className="worldly-exp-placeholder-static">Search any&nbsp;</span>
            <span key={rotatingWord} className="worldly-exp-placeholder-rot">
              {rotatingWord}
            </span>
          </span>
        </button>

        {/* Inert dead-zone spacer prevents Android touch-snapping between Search Bar & Save */}
        <span
          className="worldly-exp-gap-guard"
          aria-hidden="true"
          onPointerDown={(event) => {
            event.preventDefault();
            event.stopPropagation();
          }}
          onClick={(event) => {
            event.preventDefault();
            event.stopPropagation();
          }}
        />

        <button
          type="button"
          className="worldly-exp-save-bare worldly-exp-backpack-bare"
          aria-label={`Open backpack (${savedCount} words packed)`}
          title="Open backpack"
          onClick={(event) => {
            event.stopPropagation();
            if (!isPointStrictlyInside(event)) return;
            onOpenSaved();
          }}
        >
          <BackpackIcon size={40} mood="idle" packed={savedCount > 0} variant="minimal" />
        </button>
      </div>

      {/* 1. VOCABULARY TONE DIAL — Tactile Box-Free Word-Upgrading Instrument */}
      <section className="worldly-tone-dial" aria-label="Vocabulary Tone Dial">
        <div className="worldly-tone-dial-head">
          <button
            type="button"
            className="worldly-tone-dial-base"
            onClick={handleNextConcept}
            aria-label={`Currently upgrading ${activeLadder.baseWord}. Tap for next everyday word.`}
          >
            <span>Instead of</span>
            <strong>“{activeLadder.baseWord}”</strong>
          </button>

          <button
            type="button"
            className="worldly-tone-dial-next"
            onClick={handleNextConcept}
            aria-label="Next everyday word"
          >
            <span className="worldly-tone-dial-counter">
              {ladderIndex + 1}/{TONE_DIAL_LADDERS.length}
            </span>
            <RefreshCw size={14} strokeWidth={2.25} aria-hidden="true" />
          </button>
        </div>

        {/* Kinetic Editorial Word Display (Tap to open full WordDetailCard) */}
        {activeWord && (
          <div className="worldly-tone-stage">
            <button
              type="button"
              key={`${activeLadder.id}:${activeWord.id}`}
              className="worldly-tone-word-btn"
              onClick={() => onInspectWord(activeWord)}
              aria-label={`Open full details for ${activeWord.word}`}
            >
              <span className="worldly-tone-badge">{activeToneLabel}</span>
              <h2 className="worldly-tone-word">{activeWord.word}</h2>
              <span className="worldly-tone-rule" aria-hidden="true" />
              {activeWord.pronunciation && (
                <span className="worldly-tone-phonetic">{activeWord.pronunciation}</span>
              )}
              <p className="worldly-tone-meaning">{getOneLineSimpleMeaning(activeWord)}</p>
            </button>
          </div>
        )}

        {/* Precision Tactile Aperture Ruler Dial (Drag or Tap Any Notch) */}
        <div className="worldly-dial-control">
          <div
            ref={rulerRef}
            className={`worldly-dial-ruler ${dialDragging ? "is-dragging" : ""}`}
            role="slider"
            tabIndex={0}
            aria-label="Word tone intensity"
            aria-valuemin={1}
            aria-valuemax={5}
            aria-valuenow={toneIndex + 1}
            aria-valuetext={activeToneLabel}
            onPointerDown={handleRulerPointerDown}
            onPointerMove={handleRulerPointerMove}
            onPointerUp={finishRulerDrag}
            onPointerCancel={finishRulerDrag}
            onKeyDown={(event) => {
              if (event.key === "ArrowRight") {
                event.preventDefault();
                selectToneNotch(toneIndex + 1);
              } else if (event.key === "ArrowLeft") {
                event.preventDefault();
                selectToneNotch(toneIndex - 1);
              }
            }}
          >
            <div className="worldly-dial-ticks" aria-hidden="true">
              {Array.from({ length: 29 }, (_, i) => {
                const isMajor = i % 7 === 0;
                const majorIdx = Math.round(i / 7);
                const isActiveMajor = isMajor && majorIdx === toneIndex;
                return (
                  <span
                    key={i}
                    className={`worldly-dial-tick ${isMajor ? "is-major" : "is-minor"} ${isActiveMajor ? "is-active" : ""}`}
                  />
                );
              })}
            </div>

            {/* Crisp Signature Crimson Needle Indicator */}
            <div className="worldly-dial-needle-track" aria-hidden="true">
              <span
                className="worldly-dial-needle"
                style={{ left: `${needlePercent}%` }}
              />
            </div>
          </div>

          <div className="worldly-dial-labels" role="tablist" aria-label="Tone levels">
            {TONE_DIAL_LABELS.map((label, i) => (
              <button
                key={label}
                type="button"
                role="tab"
                aria-selected={toneIndex === i}
                className={`worldly-dial-label-btn ${toneIndex === i ? "is-active" : ""}`}
                onClick={() => selectToneNotch(i)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Clean Unboxed Inline Action Bar: Listen · Pack to Backpack · Details */}
        {activeWord && (
          <div className="worldly-tone-actions">
            <button
              type="button"
              className={`worldly-tone-act-btn ${isPlaying ? "is-active" : ""}`}
              onClick={() => onSpeakWord(activeWord)}
              aria-label={`Listen to ${activeWord.word}`}
            >
              {isPlaying ? (
                <span className="worldly-eq-bars" aria-hidden="true"><i /><i /><i /></span>
              ) : (
                <Volume2 size={16} strokeWidth={2.15} aria-hidden="true" />
              )}
              <span>Listen</span>
            </button>

            <button
              type="button"
              className={`worldly-tone-act-btn worldly-tone-pack-btn ${isPacked ? "is-packed" : ""}`}
              onClick={handlePackToggle}
              aria-label={isPacked ? `Take ${activeWord.word} out of backpack` : `Add ${activeWord.word} to backpack`}
            >
              {packMood !== "idle" && (
                <span key={packPulseKey} className={`worldly-bp-mini-token is-${packMood}`} aria-hidden="true" />
              )}
              <BackpackIcon size={20} mood={packMood} packed={isPacked} variant="minimal" />
              <span>{isPacked ? "In backpack" : "Pack"}</span>
            </button>

            <button
              type="button"
              className="worldly-tone-act-btn"
              onClick={() => onInspectWord(activeWord)}
            >
              <span>Details</span>
              <ArrowUpRight size={15} strokeWidth={2.2} aria-hidden="true" />
            </button>
          </div>
        )}
      </section>

      {/* 2. BOX-FREE EDITORIAL HAIRLINE INDEX — Pure Print Magazine Navigation */}
      <section className="worldly-editorial-index" aria-label="Word decks">
        <div className="worldly-editorial-index-head">
          <h2>Word Decks</h2>
          <button
            type="button"
            className="worldly-index-sprint-link"
            onClick={onSurpriseSprint}
          >
            <Sparkles size={13} strokeWidth={2.3} aria-hidden="true" />
            <span>Surprise 5</span>
          </button>
        </div>

        <div className="worldly-index-rows">
          {EXPLORE_WALLET_DECKS.map((deck) => {
            const doneCount = deck.featuredWordIds.reduce(
              (acc, wid) => acc + (progressIds.has(wid) ? 1 : 0),
              0,
            );
            const spotlightWord = deck.spotlights[0]?.word ?? "";
            return (
              <button
                key={deck.id}
                type="button"
                className="worldly-index-row"
                onClick={() => onSelectCard(deck)}
              >
                <span className="worldly-index-num">{deck.deckNumber}</span>
                <span className="worldly-index-copy">
                  <strong className="worldly-index-title">{deck.title}</strong>
                  <small className="worldly-index-sub">
                    {deck.subtitle}
                    {doneCount > 0 ? ` · ${doneCount}/${deck.featuredWordIds.length}` : ""}
                  </small>
                </span>
                <span className="worldly-index-right">
                  <em className="worldly-index-preview">{spotlightWord}</em>
                  <ArrowUpRight size={16} strokeWidth={2.1} className="worldly-index-arrow" aria-hidden="true" />
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
});

export const ExploreSearchPage = memo(function ExploreSearchPage({
  open,
  query,
  onQueryChange,
  onClose,
  onSubmitQuery,
  searchHistory,
  onClearHistory,
  matches,
  matchLimit,
  onShowMoreMatches,
  onlineBusy,
  relatedTerms,
  relatedWords,
  onSelectWord,
  onAddCustomWord,
}: {
  open: boolean;
  query: string;
  onQueryChange: (value: string) => void;
  onClose: () => void;
  onSubmitQuery: (value: string) => void;
  searchHistory: readonly SearchHistoryEntry[];
  onClearHistory: () => void;
  matches: readonly VocabularyWord[];
  matchLimit: number;
  onShowMoreMatches: () => void;
  onlineBusy: boolean;
  relatedTerms: readonly string[];
  relatedWords: readonly VocabularyWord[];
  onSelectWord: (word: VocabularyWord) => void;
  onAddCustomWord: (term: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const backFiredAtRef = useRef<number>(0);
  const trimmed = query.trim();
  const rotatingWord = useRotatingSearchWord(open && query.length === 0);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    if (!open) return;
    setNowMs(Date.now());
    const raf = window.requestAnimationFrame(() => {
      inputRef.current?.focus({ preventScroll: true });
    });
    const tick = window.setInterval(() => setNowMs(Date.now()), 30000);
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearInterval(tick);
    };
  }, [open]);

  if (!open) return null;

  const exitSearchToExplore = () => {
    const now = Date.now();
    if (now - backFiredAtRef.current < 400) return;
    backFiredAtRef.current = now;
    try {
      inputRef.current?.blur();
      const active = document.activeElement;
      if (active instanceof HTMLElement) active.blur();
      document.documentElement.classList.remove("worldly-keyboard-open");
    } catch { /* best-effort blur */ }
    onClose();
  };

  return (
    <div className="worldly-exp-search-screen" role="dialog" aria-modal="true" aria-label="Search">
      {/* Header: Bare Left Back Arrow + Inert Dead-Zone Gap + Full-Width Pill Search Bar */}
      <header className="worldly-exp-search-header">
        <button
          type="button"
          className="worldly-exp-search-back"
          aria-label="Back to Explore"
          onPointerDown={(event) => {
            event.preventDefault();
            event.stopPropagation();
            if (!isPointStrictlyInside(event)) return;
            exitSearchToExplore();
          }}
          onClick={(event) => {
            event.preventDefault();
            event.stopPropagation();
            if (!isPointStrictlyInside(event)) return;
            exitSearchToExplore();
          }}
        >
          <ArrowLeft size={24} strokeWidth={2.3} />
        </button>

        {/* Inert dead-zone spacer prevents touch-snapping between Back Arrow & Search Bar */}
        <span
          className="worldly-exp-gap-guard is-search-header"
          aria-hidden="true"
          onPointerDown={(event) => {
            event.preventDefault();
            event.stopPropagation();
          }}
          onClick={(event) => {
            event.preventDefault();
            event.stopPropagation();
          }}
        />

        <div
          className="worldly-exp-search-field"
          onClick={(event) => {
            event.stopPropagation();
            if (!isPointStrictlyInside(event)) return;
            inputRef.current?.focus();
          }}
        >
          <Search size={19} strokeWidth={2.2} className="worldly-exp-search-field-ico" aria-hidden="true" />
          <div className="worldly-exp-input-stack">
            {query.length === 0 && (
              <span className="worldly-exp-placeholder-line is-overlay" aria-hidden="true">
                <span className="worldly-exp-placeholder-static">Search any&nbsp;</span>
                <span key={rotatingWord} className="worldly-exp-placeholder-rot">
                  {rotatingWord}
                </span>
              </span>
            )}
            <input
              ref={inputRef}
              autoFocus
              enterKeyHint="search"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              aria-label="Search any word, phrase, or idiom"
              value={query}
              onChange={(event) => onQueryChange(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  if (trimmed) onSubmitQuery(trimmed);
                  inputRef.current?.blur();
                } else if (event.key === "Escape") {
                  exitSearchToExplore();
                }
              }}
            />
          </div>
          {query.length > 0 && (
            <button
              type="button"
              className="worldly-exp-search-clear"
              aria-label="Clear search text"
              onPointerDown={(event) => {
                event.preventDefault();
                event.stopPropagation();
                onQueryChange("");
                inputRef.current?.focus();
              }}
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
                onQueryChange("");
                inputRef.current?.focus();
              }}
            >
              <X size={16} strokeWidth={2.3} />
            </button>
          )}
        </div>
      </header>

      {/* Plain Full-Screen Smoothly Scrollable Body */}
      <div className="worldly-exp-search-body">
        {!trimmed ? (
          /* Empty State: ONLY Search History + "Clear history" below search bar */
          <div className="worldly-exp-history-wrap">
            <div className="worldly-exp-history-bar">
              <span className="worldly-exp-history-label">Recent searches</span>
              <button
                type="button"
                className="worldly-exp-clear-history-btn"
                disabled={searchHistory.length === 0}
                onPointerDown={(e) => e.preventDefault()}
                onClick={onClearHistory}
              >
                <Trash2 size={14} strokeWidth={2.1} />
                <span>Clear history</span>
              </button>
            </div>

            {searchHistory.length > 0 ? (
              <div className="worldly-exp-history-list">
                {searchHistory.map((item) => (
                  <button
                    type="button"
                    key={`${item.term}:${item.searchedAt}`}
                    className="worldly-exp-history-card"
                    onPointerDown={(e) => e.preventDefault()}
                    onClick={() => {
                      onQueryChange(item.term);
                      onSubmitQuery(item.term);
                    }}
                  >
                    <span className="worldly-exp-history-time">
                      {formatSearchAgo(item.searchedAt, nowMs)}
                    </span>
                    <div className="worldly-exp-history-card-body">
                      <Search size={15} strokeWidth={2.1} className="worldly-exp-history-ico" aria-hidden="true" />
                      <strong className="worldly-exp-history-term">{item.term}</strong>
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="worldly-exp-history-empty">
                <p>Your recent searches will appear here.</p>
              </div>
            )}
          </div>
        ) : (
          /* Live Search Results */
          <>
            {trimmed.length >= 2 && onlineBusy && (
              <p className="worldly-spotlight-status" role="status">Searching…</p>
            )}

            {matches.length > 0 ? (
              <div className="worldly-exp-search-section">
                <div className="worldly-exp-search-section-head">
                  <span>Results</span>
                </div>
                <div className="worldly-exp-search-list">
                  {matches.slice(0, matchLimit).map((word) => (
                    <button
                      type="button"
                      key={word.id}
                      className="worldly-exp-search-row"
                      onPointerDown={(e) => e.preventDefault()}
                      onClick={() => {
                        onSubmitQuery(trimmed);
                        onSelectWord(word);
                      }}
                    >
                      <span className="worldly-exp-search-row-copy">
                        <strong>{word.word}</strong>
                        <small>{getOneLineSimpleMeaning(word)}</small>
                      </span>
                      <ChevronRight size={17} className="worldly-row-chev" />
                    </button>
                  ))}
                </div>
                {matches.length > matchLimit && (
                  <button
                    type="button"
                    className="worldly-spotlight-more-btn"
                    onClick={onShowMoreMatches}
                  >
                    Show more results
                  </button>
                )}
              </div>
            ) : (
              <div className="worldly-spotlight-empty">
                <strong>No match for “{trimmed}”</strong>
                <p>Save this word to your collection?</p>
                <button
                  type="button"
                  className="worldly-ink-cta"
                  onClick={() => {
                    onSubmitQuery(trimmed);
                    onAddCustomWord(trimmed);
                  }}
                >
                  <Plus size={16} /> Add “{trimmed}”
                </button>
              </div>
            )}

            {(relatedTerms.length > 0 || relatedWords.length > 0) && (
              <div className="worldly-exp-search-section">
                <div className="worldly-exp-search-section-head">
                  <span>Related words</span>
                </div>
                {relatedTerms.length > 0 && (
                  <div className="worldly-spotlight-chips">
                    {relatedTerms.map((term) => (
                      <button
                        type="button"
                        key={term}
                        className="worldly-spotlight-chip is-related"
                        onPointerDown={(e) => e.preventDefault()}
                        onClick={() => onQueryChange(term)}
                      >
                        <span>{term}</span>
                      </button>
                    ))}
                  </div>
                )}
                {relatedWords.length > 0 && (
                  <div className="worldly-exp-search-list">
                    {relatedWords.slice(0, 5).map((word) => (
                      <button
                        type="button"
                        key={word.id}
                        className="worldly-exp-search-row"
                        onPointerDown={(e) => e.preventDefault()}
                        onClick={() => {
                          onSubmitQuery(word.word);
                          onSelectWord(word);
                        }}
                      >
                        <span className="worldly-exp-search-row-copy">
                          <strong>{word.word}</strong>
                          <small>{getOneLineSimpleMeaning(word)}</small>
                        </span>
                        <ChevronRight size={17} className="worldly-row-chev" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
});
