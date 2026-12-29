import { memo, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  ArrowLeft,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Clock3,
  FolderHeart,
  Plus,
  Search,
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
  return (
    <div className="worldly-section worldly-explore-page worldly-exp-hub">
      {/* Top Bar: Tall ~1cm Elongated Search Bar + Separate Matching Square Save Button */}
      <div className="worldly-exp-topbar">
        <button
          type="button"
          className="worldly-exp-search-trigger"
          aria-label="Search words"
          onClick={onOpenSearch}
        >
          <Search size={21} strokeWidth={2.2} className="worldly-exp-search-ico" aria-hidden="true" />
          <span className="worldly-exp-search-placeholder">Search words, meanings, Hindi…</span>
        </button>

        <button
          type="button"
          className="worldly-exp-save-square"
          aria-label={`Open saved items (${savedCount} saved)`}
          title="Saved"
          onClick={onOpenSaved}
        >
          <Bookmark size={23} strokeWidth={2.15} fill="none" />
          {savedCount > 0 && (
            <span className="worldly-exp-save-badge" aria-hidden="true">
              {savedCount > 99 ? "99+" : savedCount}
            </span>
          )}
        </button>
      </div>

      {/* 4 Colourful Horizontally Scrollable Category Shelves (YouTube Music Poster Style) */}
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
                  className={`worldly-exp-card ${shelf.variant === "hero" ? "is-hero" : "is-poster"}`}
                  style={{
                    backgroundImage: card.fallbackGradient,
                    ["--exp-float-delay" as string]: `${((shelfIndex * 0.7 + cardIndex * 0.55) % 2.8).toFixed(2)}s`,
                  }}
                  onClick={() => onSelectCard(card)}
                >
                  <img
                    className="worldly-exp-card-art"
                    src={card.artSrc}
                    alt=""
                    aria-hidden="true"
                    loading={shelfIndex === 0 ? "eager" : "lazy"}
                    decoding="async"
                  />
                  <span className="worldly-exp-card-scrim" aria-hidden="true" />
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
  suggestions,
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
  searchHistory: readonly string[];
  onClearHistory: () => void;
  suggestions: readonly VocabularyWord[];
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
  const lastBackFiredRef = useRef(0);
  const trimmed = query.trim();

  const triggerBackToExplore = () => {
    const now = Date.now();
    if (now - lastBackFiredRef.current < 350) return;
    lastBackFiredRef.current = now;
    inputRef.current?.blur();
    if (typeof document !== "undefined") {
      const active = document.activeElement;
      if (active instanceof HTMLElement) active.blur();
      document.documentElement.classList.remove("worldly-keyboard-open");
    }
    onClose();
  };

  useEffect(() => {
    if (!open) return;
    const raf = window.requestAnimationFrame(() => {
      inputRef.current?.focus({ preventScroll: true });
    });
    return () => window.cancelAnimationFrame(raf);
  }, [open]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div className="worldly-exp-search-screen" role="dialog" aria-modal="true" aria-label="Search vocabulary">
      {/* Top Search Header: Bare Back Arrow Outside on Left + Elongated Search Bar to Right Edge */}
      <header className="worldly-exp-search-header">
        <button
          type="button"
          className="worldly-exp-search-back"
          aria-label="Back to Explore"
          onPointerDown={(event) => {
            event.preventDefault();
            event.stopPropagation();
            triggerBackToExplore();
          }}
          onClick={(event) => {
            event.preventDefault();
            event.stopPropagation();
            triggerBackToExplore();
          }}
        >
          <ArrowLeft size={24} strokeWidth={2.3} />
        </button>

        <div className="worldly-exp-search-field">
          <Search size={18} strokeWidth={2.15} className="worldly-exp-search-field-ico" aria-hidden="true" />
          <input
            ref={inputRef}
            autoFocus
            enterKeyHint="search"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            aria-label="Search any word"
            placeholder="Search any word…"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                if (trimmed) onSubmitQuery(trimmed);
                inputRef.current?.blur();
              } else if (event.key === "Escape") {
                inputRef.current?.blur();
                onClose();
              }
            }}
          />
          {trimmed.length > 0 && (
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

      {/* Full-Screen Plain Scrollable Body */}
      <div className="worldly-exp-search-body">
        {!trimmed ? (
          <>
            {searchHistory.length > 0 && (
              <div className="worldly-exp-search-section">
                <div className="worldly-exp-search-section-head">
                  <span>Recent</span>
                  <button type="button" onClick={onClearHistory}>Clear</button>
                </div>
                <div className="worldly-spotlight-chips">
                  {searchHistory.slice(0, 8).map((term) => (
                    <button
                      type="button"
                      key={term}
                      className="worldly-spotlight-chip"
                      onClick={() => onQueryChange(term)}
                    >
                      <Clock3 size={13} />
                      <span>{term}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="worldly-exp-search-section">
              <div className="worldly-exp-search-section-head">
                <span>Suggested for you</span>
              </div>
              <div className="worldly-exp-search-list">
                {suggestions.slice(0, 10).map((word) => (
                  <button
                    type="button"
                    key={word.id}
                    className="worldly-exp-search-row"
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
            </div>
          </>
        ) : (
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
                  onClick={() => onAddCustomWord(trimmed)}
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
    </div>,
    document.body,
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
