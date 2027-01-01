import { memo, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import gsap from "gsap";
import {
  ArrowLeft,
  ArrowUpRight,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  Compass,
  Feather,
  Flame,
  Heart,
  MessageCircle,
  Plus,
  Search,
  Sparkles,
  Sun,
  Trash2,
  Users,
  Volume2,
  X,
} from "lucide-react";
import type { VocabularyWord } from "@/lib/worldly-data";
import { getOneLineSimpleMeaning } from "@/lib/meaning-simplifier";
import {
  EXPLORE_INTERESTS,
  EXPLORE_MOMENT_COLLECTIONS,
  type ExploreInterest,
  type ExploreMomentCollection,
  type ExploreSubtopic,
  type InterestGlyphKey,
} from "@/lib/explore-catalog";
import { BackpackIcon, type BackpackMood } from "@/components/BackpackIcon";
import { TopicSwipeDeck } from "@/components/TopicSwipeDeck";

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

/** Subtle, lightweight GSAP entrance choreography — respects reduced motion & clears props cleanly. */
function useGsapReveal(containerRef: RefObject<HTMLDivElement | null>, triggerKey: string) {
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const root = containerRef.current;
    if (!root) return;
    const targets = root.querySelectorAll<HTMLElement>("[data-exp-reveal]");
    if (!targets.length) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        targets,
        { opacity: 0, y: 8 },
        {
          opacity: 1,
          y: 0,
          duration: 0.32,
          stagger: 0.028,
          ease: "power2.out",
          clearProps: "transform,opacity",
        },
      );
    }, root);

    return () => ctx.revert();
  }, [containerRef, triggerKey]);
}

function InterestGlyph({ kind }: { kind: InterestGlyphKey }) {
  const props = { size: 15, strokeWidth: 1.75, className: "worldly-int-glyph", "aria-hidden": true as const };
  switch (kind) {
    case "everyday":
      return <Sun {...props} />;
    case "feelings":
      return <Heart {...props} />;
    case "conversations":
      return <MessageCircle {...props} />;
    case "confidence":
      return <Sparkles {...props} />;
    case "social":
      return <Users {...props} />;
    case "work":
      return <Briefcase {...props} />;
    case "slang":
      return <Flame {...props} />;
    case "writing":
      return <Feather {...props} />;
    case "culture":
      return <Compass {...props} />;
  }
}

export const ExploreHub = memo(function ExploreHub({
  savedCount,
  popularWords,
  onOpenSearch,
  onOpenSaved,
  onOpenInterest,
  onOpenAllInterests,
  onOpenMoment,
  onOpenAllMoments,
  onInspectWord,
}: {
  savedCount: number;
  popularWords: readonly VocabularyWord[];
  onOpenSearch: () => void;
  onOpenSaved: () => void;
  onOpenInterest: (interest: ExploreInterest) => void;
  onOpenAllInterests: () => void;
  onOpenMoment: (moment: ExploreMomentCollection) => void;
  onOpenAllMoments: () => void;
  onInspectWord: (word: VocabularyWord) => void;
}) {
  const rotatingWord = useRotatingSearchWord(true);
  const hubRef = useRef<HTMLDivElement | null>(null);
  useGsapReveal(hubRef, "explore-hub");

  const featuredMoments = useMemo(
    () => EXPLORE_MOMENT_COLLECTIONS.filter((item) => item.featured),
    [],
  );

  return (
    <div ref={hubRef} className="worldly-section worldly-explore-page worldly-exp-hub">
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


      {/* 1. Explore Introduction */}
      <header className="worldly-exp-intro" data-exp-reveal>
        <span className="worldly-exp-eyebrow">EXPLORE</span>
        <p className="worldly-exp-subtitle">Words for every side of you.</p>
      </header>

      {/* 2. Browse by Interest — Primary Section (Clean 2-Col Minimal Grid) */}
      <section className="worldly-exp-section" aria-label="Browse by interest">
        <div className="worldly-exp-sec-head" data-exp-reveal>
          <h2>BROWSE BY INTEREST</h2>
          <button
            type="button"
            className="worldly-exp-see-all"
            onClick={onOpenAllInterests}
          >
            SEE ALL
          </button>
        </div>

        <div className="worldly-interest-grid">
          {EXPLORE_INTERESTS.map((interest, idx) => (
            <button
              key={interest.id}
              type="button"
              data-exp-reveal
              className={`worldly-interest-tile ${idx === EXPLORE_INTERESTS.length - 1 ? "is-wide-last" : ""}`}
              onClick={() => onOpenInterest(interest)}
            >
              <span className="worldly-interest-tile-top">
                <InterestGlyph kind={interest.glyph} />
                <ArrowUpRight size={14} strokeWidth={1.8} className="worldly-interest-chev" aria-hidden="true" />
              </span>
              <strong className="worldly-interest-title">{interest.title}</strong>
            </button>
          ))}
        </div>
      </section>

      {/* 3. Made for Moments — Clean Editorial Rows Separated by Hairline Dividers */}
      <section className="worldly-exp-section" aria-label="Made for moments">
        <div className="worldly-exp-sec-head" data-exp-reveal>
          <h2>MADE FOR MOMENTS</h2>
          <button
            type="button"
            className="worldly-exp-see-all"
            onClick={onOpenAllMoments}
          >
            SEE ALL
          </button>
        </div>

        <div className="worldly-moments-list">
          {featuredMoments.map((moment) => (
            <button
              key={moment.id}
              type="button"
              data-exp-reveal
              className="worldly-moment-row"
              onClick={() => onOpenMoment(moment)}
            >
              <span className="worldly-moment-copy">
                <strong className="worldly-moment-title">{moment.title}</strong>
                <small className="worldly-moment-desc">{moment.description}</small>
              </span>
              <ArrowUpRight size={16} strokeWidth={1.8} className="worldly-moment-arrow" aria-hidden="true" />
            </button>
          ))}
        </div>
      </section>

      {/* 4. Popular Right Now — Compact Horizontal Editorial Word Strip */}
      {popularWords.length > 0 && (
        <section className="worldly-exp-section worldly-popular-section" aria-label="Popular right now">
          <div className="worldly-exp-sec-head" data-exp-reveal>
            <h2>POPULAR RIGHT NOW</h2>
          </div>

          <div className="worldly-popular-rail" data-exp-reveal>
            {popularWords.map((word) => (
              <button
                key={word.id}
                type="button"
                className="worldly-popular-chip"
                onClick={() => onInspectWord(word)}
              >
                <strong className="worldly-popular-word">{word.word}</strong>
                <span className="worldly-popular-meta">
                  {word.pronunciation || word.difficulty}
                </span>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
});

export const ExploreAllInterestsView = memo(function ExploreAllInterestsView({
  onBack,
  onOpenInterest,
  onOpenSubtopic,
}: {
  onBack: () => void;
  onOpenInterest: (interest: ExploreInterest) => void;
  onOpenSubtopic: (interest: ExploreInterest, subtopic: ExploreSubtopic) => void;
}) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  useGsapReveal(wrapRef, "all-interests");

  return (
    <div ref={wrapRef} className="worldly-section worldly-explore-page worldly-exp-subpage">
      <button type="button" className="worldly-back-circle-row" onClick={onBack}>
        <span className="worldly-back-circle"><ChevronLeft size={20} strokeWidth={2.1} /></span>
        <span>Explore</span>
      </button>

      <header className="worldly-exp-subhead" data-exp-reveal>
        <span className="worldly-exp-eyebrow">BROWSE BY INTEREST</span>
        <h1 className="worldly-exp-serif-h1">All Interests</h1>
        <p className="worldly-exp-subnote">Choose an interest or jump directly into any topic.</p>
      </header>

      <div className="worldly-all-interests-list">
        {EXPLORE_INTERESTS.map((interest) => (
          <section key={interest.id} className="worldly-all-int-group" data-exp-reveal>
            <button
              type="button"
              className="worldly-all-int-head"
              onClick={() => onOpenInterest(interest)}
            >
              <span className="worldly-all-int-title-wrap">
                <InterestGlyph kind={interest.glyph} />
                <strong>{interest.title}</strong>
              </span>
              <span className="worldly-all-int-meta">
                <span>{interest.subtopics.length} topics</span>
                <ChevronRight size={16} strokeWidth={1.9} />
              </span>
            </button>

            <div className="worldly-all-int-pills">
              {interest.subtopics.map((sub) => (
                <button
                  key={sub.id}
                  type="button"
                  className="worldly-subtopic-chip"
                  onClick={() => onOpenSubtopic(interest, sub)}
                >
                  {sub.title}
                </button>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
});

export const ExploreInterestView = memo(function ExploreInterestView({
  interest,
  totalWords,
  backLabel,
  onBack,
  onSelectSubtopic,
  onPractiseInterest,
}: {
  interest: ExploreInterest;
  totalWords: number;
  backLabel: string;
  onBack: () => void;
  onSelectSubtopic: (subtopic: ExploreSubtopic) => void;
  onPractiseInterest: () => void;
}) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  useGsapReveal(wrapRef, `interest:${interest.id}`);

  return (
    <div ref={wrapRef} className="worldly-section worldly-explore-page worldly-exp-subpage">
      <button type="button" className="worldly-back-circle-row" onClick={onBack}>
        <span className="worldly-back-circle"><ChevronLeft size={20} strokeWidth={2.1} /></span>
        <span>{backLabel}</span>
      </button>

      <header className="worldly-exp-subhead" data-exp-reveal>
        <span className="worldly-exp-eyebrow">{interest.title.toUpperCase()}</span>
        <h1 className="worldly-exp-serif-h1">{interest.title}</h1>
        <p className="worldly-exp-subnote">{interest.subtitle}</p>

        <div className="worldly-exp-subhead-actions">
          <span className="worldly-exp-count-meta">
            {interest.subtopics.length} topics · {totalWords} words
          </span>
          <button
            type="button"
            className="worldly-exp-practise-pill"
            onClick={onPractiseInterest}
          >
            <span>Practise all</span>
            <ArrowUpRight size={14} strokeWidth={2.1} aria-hidden="true" />
          </button>
        </div>
      </header>

      <section className="worldly-exp-section" aria-label="Topics">
        <div className="worldly-exp-sec-head" data-exp-reveal>
          <h2>TOPICS</h2>
        </div>

        <div className="worldly-subtopic-list">
          {interest.subtopics.map((sub, idx) => (
            <button
              key={sub.id}
              type="button"
              data-exp-reveal
              className="worldly-subtopic-row"
              onClick={() => onSelectSubtopic(sub)}
            >
              <span className="worldly-subtopic-index">{String(idx + 1).padStart(2, "0")}</span>
              <span className="worldly-subtopic-copy">
                <strong className="worldly-subtopic-title">{sub.title}</strong>
                <small className="worldly-subtopic-note">{sub.note}</small>
              </span>
              <span className="worldly-subtopic-right">
                <span className="worldly-subtopic-len">{sub.wordIds.length}</span>
                <ChevronRight size={16} strokeWidth={1.9} className="worldly-moment-arrow" aria-hidden="true" />
              </span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
});

export const ExploreAllMomentsView = memo(function ExploreAllMomentsView({
  onBack,
  onOpenMoment,
}: {
  onBack: () => void;
  onOpenMoment: (moment: ExploreMomentCollection) => void;
}) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  useGsapReveal(wrapRef, "all-moments");

  return (
    <div ref={wrapRef} className="worldly-section worldly-explore-page worldly-exp-subpage">
      <button type="button" className="worldly-back-circle-row" onClick={onBack}>
        <span className="worldly-back-circle"><ChevronLeft size={20} strokeWidth={2.1} /></span>
        <span>Explore</span>
      </button>

      <header className="worldly-exp-subhead" data-exp-reveal>
        <span className="worldly-exp-eyebrow">MADE FOR MOMENTS</span>
        <h1 className="worldly-exp-serif-h1">Curated Collections</h1>
        <p className="worldly-exp-subnote">Focused sets crafted for how you actually speak and write.</p>
      </header>

      <div className="worldly-moments-list">
        {EXPLORE_MOMENT_COLLECTIONS.map((moment) => (
          <button
            key={moment.id}
            type="button"
            data-exp-reveal
            className="worldly-moment-row"
            onClick={() => onOpenMoment(moment)}
          >
            <span className="worldly-moment-copy">
              <strong className="worldly-moment-title">{moment.title}</strong>
              <small className="worldly-moment-desc">{moment.description}</small>
            </span>
            <span className="worldly-subtopic-right">
              <span className="worldly-subtopic-len">{moment.wordIds.length}</span>
              <ArrowUpRight size={16} strokeWidth={1.8} className="worldly-moment-arrow" aria-hidden="true" />
            </span>
          </button>
        ))}
      </div>
    </div>
  );
});

export const ExploreWordSetView = memo(function ExploreWordSetView({
  viewKey,
  eyebrow,
  title,
  subtitle,
  backLabel,
  words,
  savedIds,
  audioPlayingId,
  initialMode = "browse",
  onBack,
  onOpenWord,
  onSpeak,
  onToggleSave,
  onMarkKnown,
}: {
  viewKey: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  backLabel: string;
  words: readonly VocabularyWord[];
  savedIds: readonly string[];
  audioPlayingId: string | null;
  initialMode?: "browse" | "practise";
  onBack: () => void;
  onOpenWord: (word: VocabularyWord) => void;
  onSpeak: (word: VocabularyWord) => void;
  onToggleSave: (word: VocabularyWord) => void;
  onMarkKnown: (word: VocabularyWord) => void;
}) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const [mode, setMode] = useState<"browse" | "practise">(initialMode);
  const [localQuery, setLocalQuery] = useState("");
  const [moodMap, setMoodMap] = useState<Record<string, BackpackMood>>({});
  const timersRef = useRef<Record<string, number>>({});

  useEffect(() => {
    setMode(initialMode);
    setLocalQuery("");
  }, [viewKey, initialMode]);

  useEffect(() => () => {
    Object.values(timersRef.current).forEach((t) => window.clearTimeout(t));
  }, []);

  useGsapReveal(wrapRef, `wordset:${viewKey}:${mode}`);

  const savedSet = useMemo(() => new Set(savedIds), [savedIds]);

  const filteredWords = useMemo(() => {
    const q = localQuery.trim().toLowerCase();
    if (!q) return words;
    return words.filter(
      (w) =>
        w.word.toLowerCase().includes(q) ||
        w.english.toLowerCase().includes(q) ||
        (w.hindi && w.hindi.toLowerCase().includes(q)) ||
        (Array.isArray(w.synonyms) && w.synonyms.some((s) => s.toLowerCase().includes(q))),
    );
  }, [words, localQuery]);

  const handlePackTap = (word: VocabularyWord) => {
    const willPack = !savedSet.has(word.id);
    const nextMood: BackpackMood = willPack ? "happy" : "sad";
    setMoodMap((prev) => ({ ...prev, [word.id]: nextMood }));
    if (timersRef.current[word.id]) window.clearTimeout(timersRef.current[word.id]);
    timersRef.current[word.id] = window.setTimeout(() => {
      setMoodMap((prev) => {
        const copy = { ...prev };
        delete copy[word.id];
        return copy;
      });
      delete timersRef.current[word.id];
    }, 1100);
    onToggleSave(word);
  };

  return (
    <div ref={wrapRef} className="worldly-section worldly-explore-page worldly-exp-subpage">
      <button type="button" className="worldly-back-circle-row" onClick={onBack}>
        <span className="worldly-back-circle"><ChevronLeft size={20} strokeWidth={2.1} /></span>
        <span>{backLabel}</span>
      </button>

      <header className="worldly-exp-subhead" data-exp-reveal>
        <span className="worldly-exp-eyebrow">{eyebrow}</span>
        <h1 className="worldly-exp-serif-h1">{title}</h1>
        <p className="worldly-exp-subnote">{subtitle}</p>
      </header>

      {/* Mode Switch: Words | Practise */}
      <div className="worldly-seg-control is-cols-2 worldly-topic-view-toggle" role="tablist" aria-label="Collection mode" data-exp-reveal>
        <span
          className="worldly-seg-indicator"
          aria-hidden="true"
          style={{ transform: `translate3d(${mode === "practise" ? 100 : 0}%, 0, 0)` }}
        />
        <button
          type="button"
          role="tab"
          aria-selected={mode === "browse"}
          className={mode === "browse" ? "is-active" : ""}
          onClick={() => setMode("browse")}
        >
          Words ({words.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "practise"}
          className={mode === "practise" ? "is-active" : ""}
          onClick={() => setMode("practise")}
        >
          Practise
        </button>
      </div>

      {mode === "practise" ? (
        <div data-exp-reveal>
          <TopicSwipeDeck
            words={[...words]}
            topicTitle={title}
            savedIds={savedIds}
            onSpeak={onSpeak}
            onToggleSave={onToggleSave}
            onMarkKnown={onMarkKnown}
            onOpenDetails={onOpenWord}
            onSwitchToList={() => setMode("browse")}
          />
        </div>
      ) : (
        <>
          {/* Search within collection */}
          <label className="worldly-exp-inner-search" data-exp-reveal>
            <Search size={16} strokeWidth={2} aria-hidden="true" />
            <input
              aria-label={`Search within ${title}`}
              placeholder={`Search in ${title}…`}
              value={localQuery}
              onChange={(e) => setLocalQuery(e.target.value)}
            />
            {localQuery && (
              <button
                type="button"
                className="worldly-search-clear-btn"
                aria-label="Clear filter"
                onClick={() => setLocalQuery("")}
              >
                <X size={14} />
              </button>
            )}
          </label>

          {filteredWords.length > 0 ? (
            <div className="worldly-col-word-list">
              {filteredWords.map((word) => {
                const packed = savedSet.has(word.id);
                const playing = audioPlayingId === word.id;
                const mood = moodMap[word.id] ?? "idle";
                return (
                  <div key={word.id} className="worldly-col-word-row" data-exp-reveal>
                    <button
                      type="button"
                      className="worldly-col-word-main"
                      onClick={() => onOpenWord(word)}
                    >
                      <span className="worldly-col-word-top">
                        <strong className="worldly-col-word-name">{word.word}</strong>
                        {word.pronunciation && (
                          <span className="worldly-col-word-pron">{word.pronunciation}</span>
                        )}
                      </span>
                      <small className="worldly-col-word-def">{getOneLineSimpleMeaning(word)}</small>
                    </button>

                    <div className="worldly-col-word-actions">
                      <button
                        type="button"
                        className={`worldly-col-act-icon ${playing ? "is-active" : ""}`}
                        aria-label={`Listen to ${word.word}`}
                        onClick={() => onSpeak(word)}
                      >
                        {playing ? (
                          <span className="worldly-eq-bars" aria-hidden="true"><i /><i /><i /></span>
                        ) : (
                          <Volume2 size={16} strokeWidth={1.9} />
                        )}
                      </button>
                      <button
                        type="button"
                        className={`worldly-col-act-icon ${packed ? "is-packed" : ""}`}
                        aria-label={packed ? `Take ${word.word} out of backpack` : `Add ${word.word} to backpack`}
                        onClick={() => handlePackTap(word)}
                      >
                        <BackpackIcon size={21} mood={mood} packed={packed} variant="minimal" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="worldly-empty">No matching words in this collection.</div>
          )}
        </>
      )}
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
