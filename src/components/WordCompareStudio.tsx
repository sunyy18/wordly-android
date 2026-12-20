import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { ArrowLeftRight, ChevronLeft, ChevronRight, Lightbulb, Search, Volume2, X } from "lucide-react";
import { NoteTextIcon, OpenPageIcon } from "@/components/AppIcons";
import type { VocabularyWord } from "@/lib/worldly-data";
import { seededShuffle } from "@/lib/daily-learning";
import {
  PRELOADED_COMPARISONS,
  compareCustomWords,
  type WordComparisonPair,
} from "@/lib/word-comparisons";

export function WordCompareStudio({
  catalogue,
  dailySeed,
  initialPair,
  showHindi = true,
  onSpeakWordText,
  onInspectWord,
  onBack,
}: {
  catalogue: VocabularyWord[];
  dailySeed: string;
  initialPair?: { left: string; right: string } | null;
  showHindi?: boolean;
  onSpeakWordText: (wordText: string) => void;
  onInspectWord?: (wordText: string) => void;
  onBack: () => void;
}) {
  const dailyOrderedPairs = useMemo(
    () => seededShuffle(PRELOADED_COMPARISONS, `${dailySeed}:compare-pairs`),
    [dailySeed],
  );

  const [view, setView] = useState<"compare" | "popular">("compare");
  const [wordA, setWordA] = useState(initialPair?.left ?? "");
  const [wordB, setWordB] = useState(initialPair?.right ?? "");
  const [popularQuery, setPopularQuery] = useState("");
  const [activePair, setActivePair] = useState<WordComparisonPair>(
    () => dailyOrderedPairs[0] ?? PRELOADED_COMPARISONS[0]!,
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const resultRef = useRef<HTMLElement | null>(null);

  const filteredPopular = useMemo(() => {
    const q = popularQuery.trim().toLowerCase();
    if (!q) return dailyOrderedPairs;
    return dailyOrderedPairs.filter(
      (item) =>
        item.left.toLowerCase().includes(q) ||
        item.right.toLowerCase().includes(q) ||
        item.keyDifference.toLowerCase().includes(q),
    );
  }, [dailyOrderedPairs, popularQuery]);

  useEffect(() => {
    if (!initialPair?.left || !initialPair?.right) return;
    setView("compare");
    setWordA(initialPair.left);
    setWordB(initialPair.right);
    let cancelled = false;
    setBusy(true);
    setError("");
    void compareCustomWords(initialPair.left, initialPair.right, catalogue)
      .then((res) => {
        if (cancelled) return;
        if (res.ok) {
          setActivePair(res.pair);
        } else {
          setError(res.error);
        }
      })
      .catch(() => {
        if (!cancelled) setError("Could not compare those words right now.");
      })
      .finally(() => {
        if (!cancelled) setBusy(false);
      });
    return () => {
      cancelled = true;
    };
  }, [initialPair?.left, initialPair?.right, catalogue]);

  async function runCustomCompare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const first = wordA.trim();
    const second = wordB.trim();
    if (!first || !second) {
      setError("Enter two words to compare.");
      return;
    }
    if (first.toLowerCase() === second.toLowerCase()) {
      setError("Enter two different words.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const res = await compareCustomWords(first, second, catalogue);
      if (res.ok) {
        setActivePair(res.pair);
        window.setTimeout(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }), 60);
      } else {
        setError(res.error);
      }
    } catch {
      setError("Could not compare those words right now.");
    } finally {
      setBusy(false);
    }
  }

  function swapInputs() {
    setWordA(wordB);
    setWordB(wordA);
  }

  function selectPopularPair(pair: WordComparisonPair) {
    setActivePair(pair);
    setWordA(pair.left);
    setWordB(pair.right);
    setError("");
    setView("compare");
    window.setTimeout(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }), 60);
  }

  const sides = [
    {
      word: activePair.left,
      phonetic: activePair.leftPhonetic,
      meaning: activePair.leftMeaning,
      hindi: activePair.leftHindi,
      example: activePair.leftExample,
    },
    {
      word: activePair.right,
      phonetic: activePair.rightPhonetic,
      meaning: activePair.rightMeaning,
      hindi: activePair.rightHindi,
      example: activePair.rightExample,
    },
  ];

  return (
    <div className="worldly-section worldly-compare-v2">
      <button
        type="button"
        className="worldly-mastery-back"
        onClick={view === "popular" ? () => setView("compare") : onBack}
      >
        <ChevronLeft size={17} strokeWidth={2.1} /> {view === "popular" ? "Compare" : "Practice"}
      </button>

      <header className="worldly-compare-v2-head">
        <div>
          <h1 className="worldly-page-heading">
            {view === "popular" ? "Popular comparisons" : "Compare words"}
          </h1>
          <p className="worldly-card-copy">
            {view === "popular"
              ? `${dailyOrderedPairs.length} commonly confused pairs with real-life usage.`
              : "Spot subtle meaning differences side by side."}
          </p>
        </div>
        {view === "compare" && (
          <button
            type="button"
            className="worldly-compare-popular-pill"
            onClick={() => setView("popular")}
          >
            <OpenPageIcon size={15} strokeWidth={1.9} />
            <span>Popular ({dailyOrderedPairs.length})</span>
          </button>
        )}
      </header>

      {view === "popular" ? (
        <div className="worldly-compare-popular-view" key="popular-view">
          <label className="worldly-search">
            <Search size={17} />
            <input
              value={popularQuery}
              onChange={(event) => setPopularQuery(event.target.value)}
              placeholder="Search pairs (e.g. affect, quiet)…"
              aria-label="Search popular word comparisons"
            />
            {popularQuery && (
              <button type="button" className="worldly-search-clear-btn" aria-label="Clear search" onClick={() => setPopularQuery("")}>
                <X size={15} />
              </button>
            )}
          </label>

          {filteredPopular.length > 0 ? (
            <div className="worldly-compare-popular-list">
              {filteredPopular.map((pair) => {
                const isActive = pair.id === activePair.id;
                return (
                  <button
                    type="button"
                    key={pair.id}
                    className={`worldly-compare-popular-card ${isActive ? "is-active" : ""}`}
                    onClick={() => selectPopularPair(pair)}
                  >
                    <div className="worldly-compare-popular-pair">
                      <strong>{pair.left}</strong>
                      <span className="worldly-compare-vs-pill">vs</span>
                      <strong>{pair.right}</strong>
                    </div>
                    <p>{pair.keyDifference}</p>
                    <span className="worldly-compare-popular-go" aria-hidden="true">
                      <ChevronRight size={17} />
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="worldly-empty">No popular pairs match "{popularQuery}".</div>
          )}
        </div>
      ) : (
        <div className="worldly-compare-main-view" key="compare-view">
          <form className="worldly-compare-v2-composer" onSubmit={runCustomCompare}>
            <div className="worldly-compare-v2-inputs">
              <input
                value={wordA}
                onChange={(event) => setWordA(event.target.value)}
                placeholder="First word (e.g. Affect)"
                aria-label="First word"
                maxLength={40}
              />
              <button
                type="button"
                className="worldly-compare-swap-btn"
                aria-label="Swap words"
                onClick={swapInputs}
              >
                <ArrowLeftRight size={15} strokeWidth={2} />
              </button>
              <input
                value={wordB}
                onChange={(event) => setWordB(event.target.value)}
                placeholder="Second word (e.g. Effect)"
                aria-label="Second word"
                maxLength={40}
              />
            </div>
            <button type="submit" className="worldly-ink-cta worldly-full-cta" disabled={busy}>
              {busy ? (
                <span className="worldly-btn-pulse-loader" aria-label="Comparing">
                  <span /><span /><span />
                </span>
              ) : (
                "Compare now"
              )}
            </button>
            {error && <p className="worldly-inline-banner is-error" role="alert">{error}</p>}
          </form>

          <section ref={resultRef} className="worldly-compare-v2-result" key={activePair.id} aria-live="polite">
            <div className="worldly-compare-v2-banner">
              <button type="button" className="worldly-compare-word-link" onClick={() => onInspectWord?.(activePair.left)}>
                {activePair.left}
              </button>
              <span className="worldly-compare-vs-pill">vs</span>
              <button type="button" className="worldly-compare-word-link" onClick={() => onInspectWord?.(activePair.right)}>
                {activePair.right}
              </button>
              {activePair.isCustom && <span className="worldly-tag">Custom</span>}
            </div>

            <div className="worldly-compare-v2-sides">
              {sides.map((side, idx) => (
                <article className="worldly-compare-v2-card" key={`${activePair.id}-${idx}`}>
                  <div className="worldly-compare-v2-card-top">
                    <button
                      type="button"
                      className="worldly-compare-card-word"
                      onClick={() => onInspectWord?.(side.word)}
                    >
                      <strong>{side.word}</strong>
                    </button>
                    <button
                      type="button"
                      className="worldly-compare-audio"
                      aria-label={`Listen to ${side.word}`}
                      onClick={() => onSpeakWordText(side.word)}
                    >
                      <Volume2 size={15} />
                    </button>
                  </div>
                  {side.phonetic && <span className="worldly-compare-phonetic">{side.phonetic}</span>}
                  <p className="worldly-compare-meaning">{side.meaning}</p>
                  {showHindi && side.hindi && <span className="worldly-compare-hindi" lang="hi">{side.hindi}</span>}
                  {side.example && <blockquote className="worldly-compare-ex">“{side.example}”</blockquote>}
                </article>
              ))}
            </div>

            <div className="worldly-compare-v2-notes">
              <div className="worldly-compare-insight">
                <div className="worldly-compare-insight-head">
                  <Lightbulb size={16} />
                  <strong>Key difference</strong>
                </div>
                <p>{activePair.keyDifference}</p>
              </div>
              <div className="worldly-compare-common">
                <div className="worldly-compare-insight-head">
                  <NoteTextIcon size={15} />
                  <strong>In one sentence</strong>
                </div>
                <p>{activePair.easyCommonExample}</p>
              </div>
            </div>
          </section>

          <button
            type="button"
            className="worldly-compare-browse-card"
            onClick={() => setView("popular")}
          >
            <span className="worldly-compare-browse-icon"><OpenPageIcon size={19} strokeWidth={1.85} /></span>
            <span className="worldly-compare-browse-copy">
              <strong>See all popular comparison words</strong>
              <small>Browse {dailyOrderedPairs.length} tricky English pairs & examples</small>
            </span>
            <ChevronRight size={18} className="worldly-row-chev" />
          </button>
        </div>
      )}
    </div>
  );
}
