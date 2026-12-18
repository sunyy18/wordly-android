import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { ArrowLeft, ArrowLeftRight, ArrowRight, ChevronLeft, Lightbulb, Volume2 } from "lucide-react";
import { NoteTextIcon } from "@/components/AppIcons";
import type { VocabularyWord } from "@/lib/worldly-data";
import { seededShuffle } from "@/lib/daily-learning";
import {
  PRELOADED_COMPARISONS,
  compareCustomWords,
  type WordComparisonPair,
} from "@/lib/word-comparisons";

const PAIRS_PER_PAGE = 9;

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
  const totalPages = Math.max(1, Math.ceil(dailyOrderedPairs.length / PAIRS_PER_PAGE));

  const [wordA, setWordA] = useState(initialPair?.left ?? "");
  const [wordB, setWordB] = useState(initialPair?.right ?? "");
  const [page, setPage] = useState(0);
  const [activePair, setActivePair] = useState<WordComparisonPair>(
    () => dailyOrderedPairs[0] ?? PRELOADED_COMPARISONS[0]!,
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const resultRef = useRef<HTMLElement | null>(null);

  const pagePairs = useMemo(() => {
    const start = page * PAIRS_PER_PAGE;
    return dailyOrderedPairs.slice(start, start + PAIRS_PER_PAGE);
  }, [dailyOrderedPairs, page]);

  useEffect(() => {
    if (!initialPair?.left || !initialPair?.right) return;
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
          const idx = dailyOrderedPairs.findIndex((p) => p.id === res.pair.id);
          if (idx >= 0) setPage(Math.floor(idx / PAIRS_PER_PAGE));
        } else {
          setError(res.error);
        }
      })
      .finally(() => {
        if (!cancelled) setBusy(false);
      });
    return () => {
      cancelled = true;
    };
  }, [initialPair?.left, initialPair?.right, catalogue, dailyOrderedPairs]);

  async function runCustomCompare(event: FormEvent) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await compareCustomWords(wordA, wordB, catalogue);
      if (res.ok) {
        setActivePair(res.pair);
        resultRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      } else {
        setError(res.error);
      }
    } finally {
      setBusy(false);
    }
  }

  function selectPair(chosen: WordComparisonPair, scrollToCard = true) {
    setActivePair(chosen);
    setError("");
    if (scrollToCard) {
      resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function changePage(nextPage: number) {
    const wrapped = ((nextPage % totalPages) + totalPages) % totalPages;
    setPage(wrapped);
    const firstOnPage = dailyOrderedPairs[wrapped * PAIRS_PER_PAGE];
    if (firstOnPage) {
      setActivePair(firstOnPage);
      setError("");
    }
  }

  return (
    <div className="worldly-section worldly-compare-page">
      <button type="button" className="worldly-mastery-back" onClick={onBack}>
        <ChevronLeft size={17} strokeWidth={2.1} /> Practice
      </button>

      <header className="worldly-compare-head">
        <h1 className="worldly-page-heading">Compare words</h1>
        <p className="worldly-card-copy">
          Type any two words or browse {dailyOrderedPairs.length} comparison pairs across {totalPages} pages.
        </p>
      </header>

      <form className="worldly-compare-form" onSubmit={runCustomCompare}>
        <div className="worldly-compare-inputs">
          <input
            aria-label="First word to compare"
            placeholder="First word (e.g. Affect)"
            value={wordA}
            maxLength={40}
            onChange={(event) => setWordA(event.target.value)}
          />
          <span className="worldly-compare-vs-badge" aria-hidden="true">
            <ArrowLeftRight size={15} />
          </span>
          <input
            aria-label="Second word to compare"
            placeholder="Second word (e.g. Effect)"
            value={wordB}
            maxLength={40}
            onChange={(event) => setWordB(event.target.value)}
          />
        </div>
        <button
          type="submit"
          className="worldly-ink-cta worldly-compare-submit"
          disabled={busy || !wordA.trim() || !wordB.trim()}
        >
          {busy ? "Comparing…" : "Compare words"}
        </button>
        {error && (
          <div className="worldly-inline-banner is-error" role="alert">
            <span>{error}</span>
          </div>
        )}
      </form>

      <section ref={resultRef} className="worldly-compare-result" key={activePair.id} aria-live="polite">
        <div className="worldly-compare-result-head">
          <h2>
            <button type="button" className="worldly-compare-word-link" onClick={() => onInspectWord?.(activePair.left)}>
              {activePair.left}
            </button>
            <span>vs</span>
            <button type="button" className="worldly-compare-word-link" onClick={() => onInspectWord?.(activePair.right)}>
              {activePair.right}
            </button>
          </h2>
          {activePair.isCustom && <span className="worldly-tag">Custom</span>}
        </div>

        <div className="worldly-compare-cards">
          <article className="worldly-compare-card">
            <div className="worldly-compare-card-top">
              <button type="button" className="worldly-compare-card-word" onClick={() => onInspectWord?.(activePair.left)}>
                <strong>{activePair.left}</strong>
              </button>
              <button
                type="button"
                className="worldly-compare-audio"
                aria-label={`Listen to ${activePair.left}`}
                onClick={() => onSpeakWordText(activePair.left)}
              >
                <Volume2 size={15} />
              </button>
            </div>
            {activePair.leftPhonetic && (
              <span className="worldly-compare-phonetic">{activePair.leftPhonetic}</span>
            )}
            <p className="worldly-compare-meaning">{activePair.leftMeaning}</p>
            {showHindi && activePair.leftHindi && (
              <small className="worldly-compare-hindi" lang="hi">
                {activePair.leftHindi}
              </small>
            )}
            <blockquote className="worldly-compare-ex">“{activePair.leftExample}”</blockquote>
          </article>

          <article className="worldly-compare-card">
            <div className="worldly-compare-card-top">
              <button type="button" className="worldly-compare-card-word" onClick={() => onInspectWord?.(activePair.right)}>
                <strong>{activePair.right}</strong>
              </button>
              <button
                type="button"
                className="worldly-compare-audio"
                aria-label={`Listen to ${activePair.right}`}
                onClick={() => onSpeakWordText(activePair.right)}
              >
                <Volume2 size={15} />
              </button>
            </div>
            {activePair.rightPhonetic && (
              <span className="worldly-compare-phonetic">{activePair.rightPhonetic}</span>
            )}
            <p className="worldly-compare-meaning">{activePair.rightMeaning}</p>
            {showHindi && activePair.rightHindi && (
              <small className="worldly-compare-hindi" lang="hi">
                {activePair.rightHindi}
              </small>
            )}
            <blockquote className="worldly-compare-ex">“{activePair.rightExample}”</blockquote>
          </article>
        </div>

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
            <strong>Easy common example</strong>
          </div>
          <p>{activePair.easyCommonExample}</p>
        </div>
      </section>

      <section className="worldly-compare-library">
        <div className="worldly-editorial-list-head">
          <h2>Popular pairs · Page {page + 1}</h2>
          <span>{dailyOrderedPairs.length} total</span>
        </div>
        <div className="worldly-compare-chip-grid" key={`page-${page}`}>
          {pagePairs.map((item) => (
            <button
              type="button"
              key={item.id}
              className={`worldly-compare-chip ${activePair.id === item.id ? "is-active" : ""}`}
              onClick={() => selectPair(item, true)}
            >
              {item.left} vs {item.right}
            </button>
          ))}
        </div>
        <div className="worldly-compare-pager">
          <button type="button" className="worldly-tonal-btn" onClick={() => changePage(page - 1)}>
            <ArrowLeft size={15} /> Previous
          </button>
          <span>
            Page {page + 1} / {totalPages}
          </span>
          <button type="button" className="worldly-tonal-btn" onClick={() => changePage(page + 1)}>
            Next <ArrowRight size={15} />
          </button>
        </div>
      </section>
    </div>
  );
}
