import { memo, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import gsap from "gsap";
import {
  ArrowLeft,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Volume2,
  X,
} from "lucide-react";
import type { VocabularyWord } from "@/lib/worldly-data";
import { getOneLineSimpleMeaning } from "@/lib/meaning-simplifier";
import {
  EXPLORE_INTERESTS,
  EXPLORE_MOMENT_COLLECTIONS,
  getInterestWordCount,
  type ExploreInterest,
  type ExploreMomentCollection,
  type ExploreSubtopic,
  type InterestArtKind,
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

/** Subtle, smooth GSAP entrance animations (lightweight GPU transform/opacity only). */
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
        { opacity: 0, y: 9 },
        {
          opacity: 1,
          y: 0,
          duration: 0.34,
          stagger: 0.03,
          ease: "power2.out",
          clearProps: "transform,opacity",
        },
      );
    }, root);

    return () => ctx.revert();
  }, [containerRef, triggerKey]);
}

/** Bespoke minimal editorial artwork for non-photo cards (never generic clip-art). */
function InterestArtwork({ kind }: { kind: InterestArtKind }) {
  if (kind === "botanical") {
    return (
      <svg className="worldly-int-art is-botanical" viewBox="0 0 140 120" fill="none" aria-hidden="true">
        <path d="M108 112C102 82 92 56 68 24" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeOpacity="0.46" />
        <path d="M90 66C74 62 63 51 58 36C74 37 86 46 90 66Z" stroke="currentColor" strokeWidth="1.25" strokeOpacity="0.42" fill="currentColor" fillOpacity="0.08" />
        <path d="M99 84C114 76 125 63 130 48C114 51 103 63 99 84Z" stroke="currentColor" strokeWidth="1.25" strokeOpacity="0.38" fill="currentColor" fillOpacity="0.07" />
        <circle cx="66" cy="21" r="6" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.45" />
        <circle cx="66" cy="21" r="2" fill="currentColor" fillOpacity="0.42" />
        <path d="M18 32C30 26 44 26 56 32" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeOpacity="0.22" />
      </svg>
    );
  }
  if (kind === "manuscript") {
    return (
      <svg className="worldly-int-art is-manuscript" viewBox="0 0 140 120" fill="none" aria-hidden="true">
        <line x1="22" y1="26" x2="122" y2="26" stroke="currentColor" strokeWidth="1" strokeOpacity="0.16" />
        <line x1="22" y1="42" x2="122" y2="42" stroke="currentColor" strokeWidth="1" strokeOpacity="0.16" />
        <line x1="22" y1="58" x2="104" y2="58" stroke="currentColor" strokeWidth="1" strokeOpacity="0.16" />
        <path d="M116 14L88 42L82 58L98 52L126 24L116 14Z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" strokeOpacity="0.46" fill="currentColor" fillOpacity="0.08" />
        <path d="M82 58C68 65 56 64 46 58C38 53 30 55 24 62" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeOpacity="0.34" />
      </svg>
    );
  }
  if (kind === "urban") {
    return (
      <svg className="worldly-int-art is-urban" viewBox="0 0 140 120" fill="none" aria-hidden="true">
        <circle cx="106" cy="28" r="34" stroke="currentColor" strokeWidth="1.15" strokeOpacity="0.22" />
        <circle cx="106" cy="28" r="19" stroke="currentColor" strokeWidth="1.15" strokeOpacity="0.3" strokeDasharray="3 4" />
        <path d="M62 12L128 78" stroke="currentColor" strokeWidth="1" strokeOpacity="0.16" />
        <circle cx="106" cy="28" r="3" fill="currentColor" fillOpacity="0.44" />
      </svg>
    );
  }
  if (kind === "desk") {
    return (
      <svg className="worldly-int-art is-desk" viewBox="0 0 140 120" fill="none" aria-hidden="true">
        <rect x="64" y="14" width="60" height="44" rx="5" stroke="currentColor" strokeWidth="1.15" strokeOpacity="0.24" />
        <line x1="74" y1="26" x2="112" y2="26" stroke="currentColor" strokeWidth="1.1" strokeOpacity="0.26" />
        <line x1="74" y1="36" x2="104" y2="36" stroke="currentColor" strokeWidth="1.1" strokeOpacity="0.2" />
        <line x1="74" y1="46" x2="94" y2="46" stroke="currentColor" strokeWidth="1.1" strokeOpacity="0.16" />
      </svg>
    );
  }
  return null;
}

export const ExploreHub = memo(function ExploreHub({
  savedCount,
  savedIds,
  unexpectedWords,
  popularWords,
  audioPlayingId,
  onOpenSearch,
  onOpenSaved,
  onOpenInterest,
  onOpenAllInterests,
  onOpenMoment,
  onOpenAllMoments,
  onInspectWord,
  onSpeakWord,
  onToggleBackpack,
  onTickHaptic,
}: {
  savedCount: number;
  savedIds: readonly string[];
  unexpectedWords: readonly VocabularyWord[];
  popularWords: readonly VocabularyWord[];
  audioPlayingId: string | null;
  onOpenSearch: () => void;
  onOpenSaved: () => void;
  onOpenInterest: (interest: ExploreInterest) => void;
  onOpenAllInterests: () => void;
  onOpenMoment: (moment: ExploreMomentCollection) => void;
  onOpenAllMoments: () => void;
  onInspectWord: (word: VocabularyWord) => void;
  onSpeakWord: (word: VocabularyWord) => void;
  onToggleBackpack: (word: VocabularyWord) => void;
  onTickHaptic: () => void;
}) {
  const rotatingWord = useRotatingSearchWord(true);
  const hubRef = useRef<HTMLDivElement | null>(null);
  const findWordRef = useRef<HTMLDivElement | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [findIndex, setFindIndex] = useState(0);
  const [findBpMood, setFindBpMood] = useState<BackpackMood>("idle");
  const [findPulseKey, setFindPulseKey] = useState(0);
  const moodTimerRef = useRef<number | null>(null);

  useGsapReveal(hubRef, "explore-hub");

  useEffect(() => () => {
    if (moodTimerRef.current !== null) window.clearTimeout(moodTimerRef.current);
  }, []);

  const unexpectedWord = unexpectedWords.length > 0 ? unexpectedWords[findIndex % unexpectedWords.length]! : null;
  const isUnexpectedPacked = Boolean(unexpectedWord && savedIds.includes(unexpectedWord.id));
  const isUnexpectedPlaying = Boolean(unexpectedWord && audioPlayingId === unexpectedWord.id);

  const handleDiscoverAnother = () => {
    if (unexpectedWords.length <= 1) return;
    onTickHaptic();
    setFindBpMood("idle");
    setFindIndex((prev) => (prev + 1) % unexpectedWords.length);
    if (
      typeof window !== "undefined" &&
      !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches &&
      findWordRef.current
    ) {
      gsap.fromTo(
        findWordRef.current,
        { opacity: 0, y: 6 },
        { opacity: 1, y: 0, duration: 0.26, ease: "power2.out", clearProps: "transform,opacity" },
      );
    }
  };

  const handlePackUnexpected = () => {
    if (!unexpectedWord) return;
    const nextMood: BackpackMood = isUnexpectedPacked ? "sad" : "happy";
    setFindBpMood(nextMood);
    setFindPulseKey((k) => k + 1);
    if (moodTimerRef.current !== null) window.clearTimeout(moodTimerRef.current);
    moodTimerRef.current = window.setTimeout(() => {
      setFindBpMood("idle");
      moodTimerRef.current = null;
    }, 1100);
    onToggleBackpack(unexpectedWord);
  };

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
        <p className="worldly-exp-subtitle">Discover words that match your world.</p>
      </header>

      {/* 2. Main Section — Browse Your Interests (Mixed Visual 2-Col Grid) */}
      <section className="worldly-exp-section" aria-label="Browse your interests">
        <div className="worldly-exp-sec-head-stack" data-exp-reveal>
          <div className="worldly-exp-sec-head">
            <h2>BROWSE YOUR INTERESTS</h2>
            <button
              type="button"
              className="worldly-exp-see-all"
              onClick={onOpenAllInterests}
            >
              SEE ALL
            </button>
          </div>
          <p className="worldly-exp-sec-sub">Find words that match what you love.</p>
        </div>

        <div className="worldly-mixed-interest-grid">
          {EXPLORE_INTERESTS.map((interest) => {
            const wordCount = getInterestWordCount(interest);
            const showPhoto = Boolean(interest.visualKind === "photo" && interest.imageSrc && !failedImages[interest.id]);
            return (
              <button
                key={interest.id}
                type="button"
                data-exp-reveal
                className={`worldly-mixed-card is-${interest.visualKind} ${showPhoto ? "has-photo" : "no-photo"}`}
                style={{
                  ["--card-surface" as string]: interest.surfaceColor,
                  ["--card-surface-light" as string]: interest.surfaceLight,
                  ["--card-accent" as string]: interest.accentColor,
                  ["--card-accent-soft" as string]: interest.accentSoft,
                }}
                onClick={() => onOpenInterest(interest)}
              >
                {showPhoto && interest.imageSrc && (
                  <>
                    <img
                      className="worldly-mixed-photo"
                      src={interest.imageSrc}
                      alt=""
                      aria-hidden="true"
                      loading="eager"
                      decoding="async"
                      onError={() => setFailedImages((prev) => ({ ...prev, [interest.id]: true }))}
                    />
                    <span className="worldly-mixed-scrim" aria-hidden="true" />
                  </>
                )}

                {interest.artKind !== "none" && <InterestArtwork kind={interest.artKind} />}

                <div className="worldly-mixed-top">
                  <span className="worldly-mixed-count">{wordCount} words</span>
                  <span className="worldly-mixed-arrow-wrap" aria-hidden="true">
                    <ArrowUpRight size={14} strokeWidth={2} />
                  </span>
                </div>

                <div className="worldly-mixed-copy">
                  <strong className="worldly-mixed-title">{interest.title}</strong>
                  <small className="worldly-mixed-desc">{interest.shortDesc}</small>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. Made for Moments — Horizontal Curated Editorial Cards */}
      <section className="worldly-exp-section" aria-label="Made for moments">
        <div className="worldly-exp-sec-head-stack" data-exp-reveal>
          <div className="worldly-exp-sec-head">
            <h2>MADE FOR MOMENTS</h2>
            <button
              type="button"
              className="worldly-exp-see-all"
              onClick={onOpenAllMoments}
            >
              SEE ALL
            </button>
          </div>
          <p className="worldly-exp-sec-sub">Words for the way you want to express yourself.</p>
        </div>

        <div className="worldly-moments-rail" data-exp-reveal>
          {EXPLORE_MOMENT_COLLECTIONS.map((moment, idx) => (
            <button
              key={moment.id}
              type="button"
              className={`worldly-moment-card is-${moment.motif}`}
              style={{
                ["--mom-surface" as string]: moment.surfaceColor,
                ["--mom-surface-light" as string]: moment.surfaceLight,
                ["--mom-accent" as string]: moment.accentColor,
                ["--mom-accent-soft" as string]: moment.accentSoft,
              }}
              onClick={() => onOpenMoment(moment)}
            >
              <span className="worldly-moment-card-bar" aria-hidden="true" />
              <div className="worldly-moment-card-top">
                <span className="worldly-moment-card-idx">{String(idx + 1).padStart(2, "0")}</span>
                <span className="worldly-moment-card-count">{moment.wordIds.length} words</span>
              </div>
              <div className="worldly-moment-card-body">
                <strong className="worldly-moment-card-title">{moment.title}</strong>
                <small className="worldly-moment-card-desc">{moment.description}</small>
              </div>
              <div className="worldly-moment-card-foot">
                <span>Explore set</span>
                <ArrowUpRight size={14} strokeWidth={2} aria-hidden="true" />
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 4. Unexpected Finds — Compact Distinctive Discovery Box */}
      {unexpectedWord && (
        <section className="worldly-exp-section" aria-label="Unexpected finds">
          <div className="worldly-exp-sec-head-stack" data-exp-reveal>
            <div className="worldly-exp-sec-head">
              <h2>UNEXPECTED FINDS</h2>
            </div>
            <p className="worldly-exp-sec-sub">Interesting words you didn't know you needed.</p>
          </div>

          <div className="worldly-find-card" data-exp-reveal>
            <div ref={findWordRef} className="worldly-find-main">
              <button
                type="button"
                className="worldly-find-word-btn"
                onClick={() => onInspectWord(unexpectedWord)}
              >
                <span className="worldly-find-word-row">
                  <strong className="worldly-find-word">{unexpectedWord.word}</strong>
                  {unexpectedWord.pronunciation && (
                    <span className="worldly-find-pron">{unexpectedWord.pronunciation}</span>
                  )}
                </span>
                <p className="worldly-find-meaning">{getOneLineSimpleMeaning(unexpectedWord)}</p>
              </button>
            </div>

            <div className="worldly-find-actions">
              <button
                type="button"
                className={`worldly-find-act-btn ${isUnexpectedPlaying ? "is-active" : ""}`}
                aria-label={`Listen to ${unexpectedWord.word}`}
                onClick={() => onSpeakWord(unexpectedWord)}
              >
                {isUnexpectedPlaying ? (
                  <span className="worldly-eq-bars" aria-hidden="true"><i /><i /><i /></span>
                ) : (
                  <Volume2 size={15} strokeWidth={2} aria-hidden="true" />
                )}
                <span>Listen</span>
              </button>

              <button
                type="button"
                className={`worldly-find-act-btn worldly-find-bp-btn ${isUnexpectedPacked ? "is-packed" : ""}`}
                aria-label={isUnexpectedPacked ? `Take ${unexpectedWord.word} out of backpack` : `Add ${unexpectedWord.word} to backpack`}
                onClick={handlePackUnexpected}
              >
                {findBpMood !== "idle" && (
                  <span key={findPulseKey} className={`worldly-bp-mini-token is-${findBpMood}`} aria-hidden="true" />
                )}
                <BackpackIcon size={19} mood={findBpMood} packed={isUnexpectedPacked} variant="minimal" />
                <span>{isUnexpectedPacked ? "Packed" : "Backpack"}</span>
              </button>

              <button
                type="button"
                className="worldly-find-act-btn is-discover"
                onClick={handleDiscoverAnother}
              >
                <RefreshCw size={14} strokeWidth={2.1} aria-hidden="true" />
                <span>Another</span>
              </button>
            </div>
          </div>
        </section>
      )}

      {/* 5. Popular Right Now — Compact Horizontal Editorial Word Strip */}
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
        <span className="worldly-exp-eyebrow">BROWSE YOUR INTERESTS</span>
        <h1 className="worldly-exp-serif-h1">All Interests</h1>
        <p className="worldly-exp-subnote">Choose a category or jump straight into any subtopic.</p>
      </header>

      <div className="worldly-all-interests-list">
        {EXPLORE_INTERESTS.map((interest) => (
          <section
            key={interest.id}
            className="worldly-all-int-group"
            style={{ ["--exp-accent" as string]: interest.accentColor }}
            data-exp-reveal
          >
            <button
              type="button"
              className="worldly-all-int-head"
              onClick={() => onOpenInterest(interest)}
            >
              <span className="worldly-all-int-title-wrap">
                <span className="worldly-all-int-dot" style={{ backgroundColor: interest.accentColor }} aria-hidden="true" />
                <strong>{interest.title}</strong>
              </span>
              <span className="worldly-all-int-meta">
                <span>{getInterestWordCount(interest)} words</span>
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
  words,
  savedIds,
  audioPlayingId,
  backLabel,
  onBack,
  onSelectSubtopic,
  onPractiseInterest,
  onOpenWord,
  onSpeak,
  onToggleSave,
}: {
  interest: ExploreInterest;
  words: readonly VocabularyWord[];
  savedIds: readonly string[];
  audioPlayingId: string | null;
  backLabel: string;
  onBack: () => void;
  onSelectSubtopic: (subtopic: ExploreSubtopic) => void;
  onPractiseInterest: () => void;
  onOpenWord: (word: VocabularyWord) => void;
  onSpeak: (word: VocabularyWord) => void;
  onToggleSave: (word: VocabularyWord) => void;
}) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const [localQuery, setLocalQuery] = useState("");
  const [sortMode, setSortMode] = useState<"featured" | "az" | "packed">("featured");
  const [imgFailed, setImgFailed] = useState(false);
  const [moodMap, setMoodMap] = useState<Record<string, BackpackMood>>({});
  const timersRef = useRef<Record<string, number>>({});

  useEffect(() => {
    setLocalQuery("");
    setSortMode("featured");
    setImgFailed(false);
  }, [interest.id]);

  useEffect(() => () => {
    Object.values(timersRef.current).forEach((t) => window.clearTimeout(t));
  }, []);

  useGsapReveal(wrapRef, `interest:${interest.id}`);

  const savedSet = useMemo(() => new Set(savedIds), [savedIds]);

  const filteredWords = useMemo(() => {
    const q = localQuery.trim().toLowerCase();
    let list = words;
    if (sortMode === "packed") {
      list = list.filter((w) => savedSet.has(w.id));
    }
    if (q) {
      list = list.filter(
        (w) =>
          w.word.toLowerCase().includes(q) ||
          w.english.toLowerCase().includes(q) ||
          (w.hindi && w.hindi.toLowerCase().includes(q)) ||
          (Array.isArray(w.synonyms) && w.synonyms.some((s) => s.toLowerCase().includes(q))),
      );
    }
    if (sortMode === "az") {
      return [...list].sort((a, b) => a.word.localeCompare(b.word));
    }
    return list;
  }, [words, localQuery, sortMode, savedSet]);

  const handlePackTap = (word: VocabularyWord) => {
    const nextMood: BackpackMood = savedSet.has(word.id) ? "sad" : "happy";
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

  const showBannerPhoto = Boolean(interest.visualKind === "photo" && interest.imageSrc && !imgFailed);

  return (
    <div
      ref={wrapRef}
      className="worldly-section worldly-explore-page worldly-exp-subpage worldly-exp-accented"
      style={{
        ["--exp-accent" as string]: interest.accentColor,
        ["--exp-accent-soft" as string]: interest.accentSoft,
        ["--exp-surface" as string]: interest.surfaceColor,
      }}
    >
      <button type="button" className="worldly-back-circle-row" onClick={onBack}>
        <span className="worldly-back-circle"><ChevronLeft size={20} strokeWidth={2.1} /></span>
        <span>{backLabel}</span>
      </button>

      {/* Compact Category Identity Header with Subtle Category Colour Accent */}
      <header className="worldly-int-hero-banner" data-exp-reveal>
        {showBannerPhoto && interest.imageSrc && (
          <>
            <img
              className="worldly-int-hero-photo"
              src={interest.imageSrc}
              alt=""
              aria-hidden="true"
              onError={() => setImgFailed(true)}
            />
            <span className="worldly-int-hero-scrim" aria-hidden="true" />
          </>
        )}
        {interest.artKind !== "none" && <InterestArtwork kind={interest.artKind} />}
        <div className="worldly-int-hero-content">
          <span className="worldly-exp-eyebrow is-accented">{interest.title.toUpperCase()}</span>
          <h1 className="worldly-exp-serif-h1">{interest.title}</h1>
          <p className="worldly-exp-subnote">{interest.subtitle}</p>

          <div className="worldly-exp-subhead-actions">
            <span className="worldly-exp-count-meta">
              {interest.subtopics.length} subtopics · {words.length} words
            </span>
            <button
              type="button"
              className="worldly-exp-practise-pill"
              onClick={onPractiseInterest}
            >
              <span>Practise</span>
              <ArrowUpRight size={14} strokeWidth={2.1} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Subtopics Section */}
      <section className="worldly-exp-section" aria-label="Subtopics">
        <div className="worldly-exp-sec-head" data-exp-reveal>
          <h2>SUBTOPICS</h2>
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

      {/* Available Vocabulary Directly Inside Category Page (Search + Sort/Filter) */}
      <section className="worldly-exp-section" aria-label="Vocabulary in this category">
        <div className="worldly-exp-sec-head" data-exp-reveal>
          <h2>VOCABULARY ({filteredWords.length})</h2>
        </div>

        <label className="worldly-exp-inner-search" data-exp-reveal>
          <Search size={16} strokeWidth={2} aria-hidden="true" />
          <input
            aria-label={`Search within ${interest.title}`}
            placeholder={`Search in ${interest.title}…`}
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

        <div className="worldly-exp-sort-row" role="tablist" aria-label="Sort vocabulary" data-exp-reveal>
          {(
            [
              ["featured", "Featured"],
              ["az", "A – Z"],
              ["packed", "In Backpack"],
            ] as const
          ).map(([val, lbl]) => (
            <button
              key={val}
              type="button"
              role="tab"
              aria-selected={sortMode === val}
              className={`worldly-exp-sort-pill ${sortMode === val ? "is-active" : ""}`}
              onClick={() => setSortMode(val)}
            >
              {lbl}
            </button>
          ))}
        </div>

        {filteredWords.length > 0 ? (
          <div className="worldly-col-word-list">
            {filteredWords.map((word) => {
              const packed = savedSet.has(word.id);
              const playing = audioPlayingId === word.id;
              const mood = moodMap[word.id] ?? "idle";
              return (
                <div key={word.id} className="worldly-col-word-row">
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
          <div className="worldly-empty">
            {sortMode === "packed" ? "No words from this category in your Backpack yet." : "No matching words in this category."}
          </div>
        )}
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
        <p className="worldly-exp-subnote">Words for the way you want to express yourself.</p>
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
            <span className="worldly-moment-dot" style={{ backgroundColor: moment.accentColor }} aria-hidden="true" />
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
  accentColor,
  accentSoft,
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
  accentColor?: string;
  accentSoft?: string;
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
  const [sortMode, setSortMode] = useState<"featured" | "az" | "packed">("featured");
  const [moodMap, setMoodMap] = useState<Record<string, BackpackMood>>({});
  const timersRef = useRef<Record<string, number>>({});

  useEffect(() => {
    setMode(initialMode);
    setLocalQuery("");
    setSortMode("featured");
  }, [viewKey, initialMode]);

  useEffect(() => () => {
    Object.values(timersRef.current).forEach((t) => window.clearTimeout(t));
  }, []);

  useGsapReveal(wrapRef, `wordset:${viewKey}:${mode}`);

  const savedSet = useMemo(() => new Set(savedIds), [savedIds]);

  const filteredWords = useMemo(() => {
    const q = localQuery.trim().toLowerCase();
    let list = words;
    if (sortMode === "packed") {
      list = list.filter((w) => savedSet.has(w.id));
    }
    if (q) {
      list = list.filter(
        (w) =>
          w.word.toLowerCase().includes(q) ||
          w.english.toLowerCase().includes(q) ||
          (w.hindi && w.hindi.toLowerCase().includes(q)) ||
          (Array.isArray(w.synonyms) && w.synonyms.some((s) => s.toLowerCase().includes(q))),
      );
    }
    if (sortMode === "az") {
      return [...list].sort((a, b) => a.word.localeCompare(b.word));
    }
    return list;
  }, [words, localQuery, sortMode, savedSet]);

  const handlePackTap = (word: VocabularyWord) => {
    const nextMood: BackpackMood = savedSet.has(word.id) ? "sad" : "happy";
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
    <div
      ref={wrapRef}
      className="worldly-section worldly-explore-page worldly-exp-subpage worldly-exp-accented"
      style={{
        ["--exp-accent" as string]: accentColor ?? "var(--foreground)",
        ["--exp-accent-soft" as string]: accentSoft ?? "rgb(255 255 255 / 10%)",
      }}
    >
      <button type="button" className="worldly-back-circle-row" onClick={onBack}>
        <span className="worldly-back-circle"><ChevronLeft size={20} strokeWidth={2.1} /></span>
        <span>{backLabel}</span>
      </button>

      <header className="worldly-exp-subhead" data-exp-reveal>
        <span className="worldly-exp-eyebrow is-accented">{eyebrow}</span>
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

          <div className="worldly-exp-sort-row" role="tablist" aria-label="Sort words" data-exp-reveal>
            {(
              [
                ["featured", "Featured"],
                ["az", "A – Z"],
                ["packed", "In Backpack"],
              ] as const
            ).map(([val, lbl]) => (
              <button
                key={val}
                type="button"
                role="tab"
                aria-selected={sortMode === val}
                className={`worldly-exp-sort-pill ${sortMode === val ? "is-active" : ""}`}
                onClick={() => setSortMode(val)}
              >
                {lbl}
              </button>
            ))}
          </div>

          {filteredWords.length > 0 ? (
            <div className="worldly-col-word-list">
              {filteredWords.map((word) => {
                const packed = savedSet.has(word.id);
                const playing = audioPlayingId === word.id;
                const mood = moodMap[word.id] ?? "idle";
                return (
                  <div key={word.id} className="worldly-col-word-row">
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
            <div className="worldly-empty">
              {sortMode === "packed" ? "No words from this set in your Backpack yet." : "No matching words in this collection."}
            </div>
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
