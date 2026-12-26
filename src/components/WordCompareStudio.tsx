import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { ArrowLeftRight, ChevronLeft, ChevronRight, Lightbulb, Search, Volume2, X } from "lucide-react";
import { NoteTextIcon, OpenPageIcon } from "@/components/AppIcons";
import type { VocabularyWord } from "@/lib/worldly-data";
import { seededShuffle } from "@/lib/daily-learning";
import {
  PRELOADED_COMPARISONS,
  compareCustomWords,
  getComparisonGroup,
  type ComparisonGroup,
  type WordComparisonPair,
} from "@/lib/word-comparisons";

const GROUP_TABS: { id: ComparisonGroup; label: string }[] = [
  { id: "common", label: "Common" },
  { id: "popular", label: "Popular" },
  { id: "most-used", label: "Most used" },
];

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

  const [view, setView] = useState<"compare" | "examples">("compare");
  const [groupTab, setGroupTab] = useState<ComparisonGroup>("common");
  const [wordA, setWordA] = useState(initialPair?.left ?? "");
  const [wordB, setWordB] = useState(initialPair?.right ?? "");
  const [exampleQuery, setExampleQuery] = useState("");
  // Keep main compare screen clean & blank by default until user searches or selects a pair.
  const [activePair, setActivePair] = useState<WordComparisonPair | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const resultRef = useRef<HTMLElement | null>(null);

  const filteredExamples = useMemo(() => {
    const q = exampleQuery.trim().toLowerCase();
    // Searching looks across ALL 100 pairs so any word is easy to find immediately.
    if (q) {
      return dailyOrderedPairs.filter(
        (item) =>
          item.left.toLowerCase().includes(q) ||
          item.right.toLowerCase().includes(q) ||
          item.keyDifference.toLowerCase().includes(q),
      );
    }
    return dailyOrderedPairs.filter((item) => getComparisonGroup(item) === groupTab);
  }, [dailyOrderedPairs, exampleQuery, groupTab]);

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
        if (res.ok) setActivePair(res.pair);
        else setError(res.error);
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

  function selectExamplePair(pair: WordComparisonPair) {
    setActivePair(pair);
    setWordA(pair.left);
    setWordB(pair.right);
    setError("");
    setView("compare");
    window.setTimeout(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }), 60);
  }

  const sides = activePair
    ? [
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
      ]
    : [];

  return (
    <div className="worldly-section worldly-compare-v2">
      <button
        type="button"
        className="worldly-mastery-back"
        onClick={view === "examples" ? () => setView("compare") : onBack}
      >
        <ChevronLeft size={17} strokeWidth={2.1} /> {view === "examples" ? "Compare" : "Practice"}
      </button>

      <header className="worldly-compare-v2-head">
        <div>
          <h1 className="worldly-page-heading">
            {view === "examples" ? "Word comparisons" : "Compare words"}
          </h1>
          <p className="worldly-card-copy">
            {view === "examples"
              ? `${dailyOrderedPairs.length} clear everyday pairs.`
              : "Type any two words to see how they differ."}
          </p>
        </div>
        {view === "compare" && (
          <button
            type="button"
            className="worldly-compare-popular-pill"
            onClick={() => setView("examples")}
          >
            <OpenPageIcon size={15} strokeWidth={1.9} />
            <span>Examples</span>
          </button>
        )}
      </header>

      {view === "examples" ? (
        <div className="worldly-compare-popular-view" key="examples-view">
          <label className="worldly-search">
            <Search size={17} />
            <input
              value={exampleQuery}
              onChange={(event) => setExampleQuery(event.target.value)}
              placeholder="Search any pair (e.g. say, affect, bring)…"
              aria-label="Search word comparisons"
            />
            {exampleQuery && (
              <button type="button" className="worldly-search-clear-btn" aria-label="Clear search" onClick={() => setExampleQuery("")}>
                <X size={15} />
              </button>
            )}
          </label>

          {!exampleQuery.trim() && (
            <div className="worldly-seg-control is-cols-3 worldly-compare-group-tabs" role="tablist" aria-label="Comparison categories">
              <span
                className="worldly-seg-indicator"
                aria-hidden="true"
                style={{ transform: `translate3d(${GROUP_TABS.findIndex((t) => t.id === groupTab) * 100}%, 0, 0)` }}
              />
              {GROUP_TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={groupTab === t.id}
                  className={groupTab === t.id ? "is-active" : ""}
                  onClick={() => setGroupTab(t.id)}
                >
                  {t.label}
                </button>
              ))}
            </div>
          )}

          {filteredExamples.length > 0 ? (
            <div className="worldly-compare-popular-list" key={`cmp-${groupTab}-${exampleQuery ? "q" : "tab"}`}>
              {filteredExamples.map((pair) => {
                const isActive = activePair?.id === pair.id;
                return (
                  <button
                    type="button"
                    key={pair.id}
                    className={`worldly-compare-popular-card ${isActive ? "is-active" : ""}`}
                    onClick={() => selectExamplePair(pair)}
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
            <div className="worldly-empty">No comparison pairs match “{exampleQuery}”.</div>
          )}
        </div>
      ) : (
        <div className="worldly-compare-main-view" key="compare-view">
          <form className="worldly-compare-v2-composer" onSubmit={runCustomCompare}>
            <div className="worldly-compare-v2-inputs">
              <input
                value={wordA}
                onChange={(event) => setWordA(event.target.value)}
                placeholder="First word"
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
                placeholder="Second word"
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

          {activePair && (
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
          )}

          <button
            type="button"
            className="worldly-compare-browse-card"
            onClick={() => setView("examples")}
          >
            <span className="worldly-compare-browse-icon"><OpenPageIcon size={19} strokeWidth={1.85} /></span>
            <span className="worldly-compare-browse-copy">
              <strong>See all example comparison words</strong>
              <small>Common, Popular & Most used ({dailyOrderedPairs.length} pairs)</small>
            </span>
            <ChevronRight size={18} className="worldly-row-chev" />
          </button>
        </div>
      )}
    </div>
  );
}
