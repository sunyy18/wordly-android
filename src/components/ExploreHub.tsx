import { memo, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  Plus,
  Search,
  Shuffle,
  Trash2,
  X,
} from "lucide-react";
import type { VocabularyWord } from "@/lib/worldly-data";
import { getOneLineSimpleMeaning } from "@/lib/meaning-simplifier";
import { EXPLORE_WALLET_DECKS, type ExploreCardDef } from "@/lib/explore-catalog";
import { BackpackIcon } from "@/components/BackpackIcon";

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
  progressIds,
  onOpenSearch,
  onOpenSaved,
  onSelectCard,
  onInspectWordId,
  onSurpriseSprint,
}: {
  savedCount: number;
  progressIds: ReadonlySet<string>;
  onOpenSearch: () => void;
  onOpenSaved: () => void;
  onSelectCard: (card: ExploreCardDef) => void;
  onInspectWordId: (wordId: string) => void;
  onSurpriseSprint: () => void;
}) {
  const rotatingWord = useRotatingSearchWord(true);
  // null = resting Apple Wallet stack (Pass 06 frontmost); card.id = pulled-out active pass at top!
  const [activePassId, setActivePassId] = useState<string | null>(null);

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

      {/* Apple Wallet Deck Stack — 6 Tactile Passes + 5-Word Surprise Sprint */}
      <div className="worldly-wallet-wrap">
        <div
          className={`worldly-wallet-stage ${activePassId ? "has-active" : ""}`}
          role="region"
          aria-label="Word deck wallet stack"
        >
          {(() => {
            const total = EXPLORE_WALLET_DECKS.length;
            let inactiveSlot = 0;

            return EXPLORE_WALLET_DECKS.map((card, index) => {
              const isSelected = activePassId === card.id;
              const isFrontResting = !activePassId && index === total - 1;
              const isExpandedView = isSelected || isFrontResting;

              let yPx = index * 50;
              let scaleX = 0.945 + index * 0.011;
              let zIdx = index + 1;

              if (activePassId) {
                if (isSelected) {
                  yPx = 0;
                  scaleX = 1;
                  zIdx = 26;
                } else {
                  const slot = inactiveSlot;
                  inactiveSlot += 1;
                  yPx = 290 + slot * 39;
                  scaleX = 0.94 + slot * 0.012;
                  zIdx = 2 + slot;
                }
              }

              const doneCount = card.featuredWordIds.reduce(
                (acc, wid) => acc + (progressIds.has(wid) ? 1 : 0),
                0,
              );
              const metaRight =
                doneCount > 0 ? `${doneCount}/${card.featuredWordIds.length}` : "12 words";

              return (
                <article
                  key={card.id}
                  className={`worldly-wallet-pass ${isSelected ? "is-pulled" : ""} ${isFrontResting ? "is-front-rest" : ""} ${activePassId && !isSelected ? "is-tucked-bottom" : ""}`}
                  style={{
                    background: `linear-gradient(155deg, ${card.bgTop} 0%, ${card.bgBottom} 100%)`,
                    color: card.textColor,
                    transform: `translate3d(0, ${yPx}px, 0) scale3d(${scaleX.toFixed(3)}, 1, 1)`,
                    zIndex: zIdx,
                    ["--wl-pass-ink" as string]: card.textColor,
                    ["--wl-pass-muted" as string]: card.mutedColor,
                    ["--wl-pass-rule" as string]: card.hairlineColor,
                    ["--wl-pass-tint" as string]: card.surfaceTint,
                    ["--wl-pass-cta-bg" as string]: card.ctaBg,
                    ["--wl-pass-cta-fg" as string]: card.ctaFg,
                    ["--wl-pass-mark" as string]: card.watermarkColor,
                  }}
                  onClick={() => {
                    if (isSelected) {
                      setActivePassId(null);
                    } else if (!isFrontResting) {
                      setActivePassId(card.id);
                    }
                  }}
                >
                  {/* Subtle oversized typographic watermark */}
                  <span className="worldly-wallet-watermark" aria-hidden="true">
                    {card.watermark}
                  </span>

                  {/* Always-Visible Top Pass Header Bar */}
                  <div className="worldly-wallet-pass-head">
                    <div className="worldly-wallet-pass-id">
                      <span className="worldly-wallet-num">{card.deckNumber}</span>
                      <strong className="worldly-wallet-title">{card.title}</strong>
                    </div>

                    <div className="worldly-wallet-head-right">
                      <span className={`worldly-wallet-count ${doneCount > 0 ? "is-started" : ""}`}>
                        {metaRight}
                      </span>
                      {isSelected && (
                        <button
                          type="button"
                          className="worldly-wallet-tuck-btn"
                          aria-label={`Tuck ${card.title} back into stack`}
                          onClick={(event) => {
                            event.stopPropagation();
                            setActivePassId(null);
                          }}
                        >
                          <X size={15} strokeWidth={2.4} />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Pass Interior: 3 Interactive Spotlight Words + Swipe Deck CTA */}
                  <div
                    className={`worldly-wallet-pass-body ${isExpandedView ? "is-visible" : ""}`}
                    aria-hidden={!isExpandedView}
                  >
                    <div className="worldly-wallet-spotlights">
                      {card.spotlights.map((spot) => (
                        <button
                          key={spot.wordId}
                          type="button"
                          className="worldly-wallet-word-row"
                          tabIndex={isExpandedView ? 0 : -1}
                          onClick={(event) => {
                            event.stopPropagation();
                            onInspectWordId(spot.wordId);
                          }}
                        >
                          <strong className="worldly-wallet-word-name">{spot.word}</strong>
                          <span className="worldly-wallet-word-hint">{spot.hint}</span>
                        </button>
                      ))}
                    </div>

                    <div className="worldly-wallet-pass-foot">
                      <small className="worldly-wallet-sub">{card.subtitle}</small>
                      <button
                        type="button"
                        className="worldly-wallet-swipe-cta"
                        tabIndex={isExpandedView ? 0 : -1}
                        onClick={(event) => {
                          event.stopPropagation();
                          onSelectCard(card);
                        }}
                      >
                        <span>Swipe deck</span>
                        <ArrowRight size={15} strokeWidth={2.4} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            });
          })()}
        </div>

        {/* Compact Surprise Me 5-Word Sprint Pill */}
        <button
          type="button"
          className="worldly-wallet-sprint-pill"
          onClick={onSurpriseSprint}
        >
          <Shuffle size={16} strokeWidth={2.2} aria-hidden="true" />
          <span className="worldly-wallet-sprint-copy">
            <strong>Surprise me</strong>
            <small>5-word quick sprint</small>
          </span>
          <ArrowRight size={16} strokeWidth={2.2} className="worldly-wallet-sprint-arrow" aria-hidden="true" />
        </button>
      </div>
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
