import { memo, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  FolderHeart,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import type { VocabularyWord } from "@/lib/worldly-data";
import { getOneLineSimpleMeaning } from "@/lib/meaning-simplifier";
import { EXPLORE_SHELVES, type ExploreCardDef } from "@/lib/explore-catalog";

export interface ExploreCollectionSummary {
  id: string;
  name: string;
  wordIds: string[];
}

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
  onOpenSearch,
  onOpenSaved,
  onSelectCard,
}: {
  savedCount: number;
  onOpenSearch: () => void;
  onOpenSaved: () => void;
  onSelectCard: (card: ExploreCardDef) => void;
}) {
  const rotatingWord = useRotatingSearchWord(true);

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
          className="worldly-exp-save-bare"
          aria-label={`Open saved items (${savedCount} saved)`}
          title="Saved"
          onClick={(event) => {
            event.stopPropagation();
            if (!isPointStrictlyInside(event)) return;
            onOpenSaved();
          }}
        >
          <Bookmark size={25} strokeWidth={2.15} fill="none" />
        </button>
      </div>

      {/* 4 Plain Single-Colour Editorial Horizontal Shelves (Matching Text & Icon Ink) */}
      <div className="worldly-exp-shelves">
        {EXPLORE_SHELVES.map((shelf, shelfIndex) => (
          <section
            key={shelf.id}
            className="worldly-exp-shelf"
            aria-label={shelf.title}
          >
            <div className="worldly-exp-shelf-head">
              <h2>{shelf.title}</h2>
            </div>

            <div className="worldly-exp-rail">
              {shelf.cards.map((card, cardIndex) => (
                <button
                  key={card.id}
                  type="button"
                  className="worldly-exp-card worldly-exp-card-plain"
                  style={{
                    backgroundColor: card.bgColor,
                    color: card.textColor,
                    ["--exp-card-ink" as string]: card.textColor,
                    ["--exp-card-muted" as string]: card.mutedColor,
                    ["--exp-card-badge" as string]: card.badgeBg,
                    ["--exp-float-delay" as string]: `${((shelfIndex * 0.6 + cardIndex * 0.45) % 2.6).toFixed(2)}s`,
                  }}
                  onClick={() => onSelectCard(card)}
                >
                  <span className="worldly-exp-card-icon-wrap" aria-hidden="true">
                    <img
                      className="worldly-exp-card-icon"
                      src={card.iconSrc}
                      alt=""
                      loading={shelfIndex === 0 ? "eager" : "lazy"}
                      decoding="async"
                    />
                  </span>
                  <div className="worldly-exp-card-copy">
                    <span className="worldly-exp-card-kicker">{card.kicker}</span>
                    <strong className="worldly-exp-card-title">{card.title}</strong>
                    <small className="worldly-exp-card-sub">{card.subtitle}</small>
                  </div>
                </button>
              ))}
            </div>
          </section>
        ))}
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

export const ExploreSavedView = memo(function ExploreSavedView({
  savedWords,
  customWords,
  collections,
  catalogueById,
  onBack,
  onOpenWord,
  onAddCustomWord,
  onRemoveSaved,
}: {
  savedWords: readonly VocabularyWord[];
  customWords: readonly VocabularyWord[];
  collections: readonly ExploreCollectionSummary[];
  catalogueById: ReadonlyMap<string, VocabularyWord>;
  onBack: () => void;
  onOpenWord: (word: VocabularyWord) => void;
  onAddCustomWord: () => void;
  onRemoveSaved: (word: VocabularyWord) => void;
}) {
  const [filterTab, setFilterTab] = useState<"all" | "saved" | "custom" | "collections">("all");
  const [activeCollectionId, setActiveCollectionId] = useState<string | null>(null);
  const [localQuery, setLocalQuery] = useState("");

  const allCombined = useMemo(() => {
    const seen = new Set<string>();
    const merged: VocabularyWord[] = [];
    for (const w of [...savedWords, ...customWords]) {
      if (seen.has(w.id)) continue;
      seen.add(w.id);
      merged.push(w);
    }
    return merged;
  }, [savedWords, customWords]);

  const activeCollection = useMemo(
    () => (activeCollectionId ? collections.find((c) => c.id === activeCollectionId) ?? null : null),
    [collections, activeCollectionId],
  );

  const visibleWords = useMemo(() => {
    let list: readonly VocabularyWord[] = allCombined;
    if (activeCollection) {
      list = activeCollection.wordIds
        .map((id) => catalogueById.get(id))
        .filter((w): w is VocabularyWord => Boolean(w));
    } else if (filterTab === "saved") {
      list = savedWords;
    } else if (filterTab === "custom") {
      list = customWords;
    }
    const q = localQuery.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (w) =>
        w.word.toLowerCase().includes(q) ||
        w.english.toLowerCase().includes(q) ||
        (w.hindi && w.hindi.toLowerCase().includes(q)),
    );
  }, [allCombined, activeCollection, filterTab, savedWords, customWords, catalogueById, localQuery]);

  const savedIdSet = useMemo(() => new Set(savedWords.map((w) => w.id)), [savedWords]);

  return (
    <div className="worldly-section worldly-explore-page">
      <button
        type="button"
        className="worldly-back-circle-row"
        onClick={() => {
          if (activeCollection) {
            setActiveCollectionId(null);
            return;
          }
          onBack();
        }}
      >
        <span className="worldly-back-circle"><ChevronLeft size={20} strokeWidth={2.1} /></span>
        <span>{activeCollection ? "Saved" : "Explore"}</span>
      </button>

      <header className="worldly-explore-mywords-head">
        <div>
          <h1 className="worldly-page-heading">{activeCollection ? activeCollection.name : "Saved"}</h1>
          <small>
            {activeCollection
              ? `${visibleWords.length} ${visibleWords.length === 1 ? "word" : "words"}`
              : `${allCombined.length} saved · ${collections.length} ${collections.length === 1 ? "collection" : "collections"}`}
          </small>
        </div>
        <button type="button" className="worldly-mywords-add-pill" onClick={onAddCustomWord}>
          <Plus size={16} strokeWidth={2.3} />
          <span>Add</span>
        </button>
      </header>

      {!activeCollection && (
        <div className="worldly-pill-row worldly-explore-filters">
          {(
            [
              ["all", `All (${allCombined.length})`],
              ["saved", `Words (${savedWords.length})`],
              ["custom", `My Words (${customWords.length})`],
              ["collections", `Lists (${collections.length})`],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={`worldly-filter-pill ${filterTab === id ? "is-active" : ""}`}
              aria-pressed={filterTab === id}
              onClick={() => setFilterTab(id)}
            >
              {label}
            </button>
          ))}
        </div>
      )}

      {(filterTab !== "collections" || activeCollection) && allCombined.length > 0 && (
        <label className="worldly-search">
          <Search size={17} />
          <input
            aria-label="Filter saved words"
            placeholder="Filter saved words…"
            value={localQuery}
            onChange={(e) => setLocalQuery(e.target.value)}
          />
          {localQuery && (
            <button type="button" className="worldly-search-clear-btn" aria-label="Clear filter" onClick={() => setLocalQuery("")}>
              <X size={15} />
            </button>
          )}
        </label>
      )}

      {filterTab === "collections" && !activeCollection ? (
        collections.length > 0 ? (
          <div className="worldly-tonal-group">
            {collections.map((col) => (
              <button
                key={col.id}
                type="button"
                className="worldly-grouped-row"
                onClick={() => setActiveCollectionId(col.id)}
              >
                <span className="worldly-mono-icon"><FolderHeart size={18} strokeWidth={1.9} /></span>
                <span className="worldly-grouped-row-copy">
                  <strong>{col.name}</strong>
                  <small>{col.wordIds.length} {col.wordIds.length === 1 ? "word" : "words"}</small>
                </span>
                <ChevronRight size={17} className="worldly-row-chev" />
              </button>
            ))}
          </div>
        ) : (
          <div className="worldly-explore-empty-card">
            <strong>No collections yet</strong>
            <p>Organize your favourite words into custom lists anytime.</p>
          </div>
        )
      ) : visibleWords.length > 0 ? (
        <div className="worldly-clean-word-list">
          {visibleWords.map((word) => (
            <div key={word.id} className="worldly-word-row">
              <button type="button" className="worldly-word-row-main" onClick={() => onOpenWord(word)}>
                <span className="worldly-word-row-copy">
                  <strong className="worldly-word-row-name">{word.word}</strong>
                  <small className="worldly-word-row-meaning">{getOneLineSimpleMeaning(word)}</small>
                </span>
              </button>
              {savedIdSet.has(word.id) && (
                <button
                  type="button"
                  className="worldly-action-label"
                  aria-label={`Remove ${word.word} from saved`}
                  onClick={() => onRemoveSaved(word)}
                >
                  <X size={17} strokeWidth={2} />
                </button>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="worldly-explore-empty-card">
          <strong>{localQuery.trim() ? "No matching saved words" : "Nothing saved yet"}</strong>
          <p>Double-tap any word on Home or tap + Add to build your personal saved library.</p>
          <button type="button" className="worldly-ink-cta" onClick={onAddCustomWord}>
            <Plus size={16} /> Add a word
          </button>
        </div>
      )}
    </div>
  );
});
