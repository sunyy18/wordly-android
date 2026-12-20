import { useMemo, useState } from "react";
import { ArrowRight, Check, ChevronLeft, RotateCcw, Search, Trophy, X } from "lucide-react";
import { VOCABULARY, type Difficulty, type VocabularyWord } from "@/lib/worldly-data";
import { seededShuffle } from "@/lib/daily-learning";
import { PRELOADED_COMPARISONS } from "@/lib/word-comparisons";

type MasteryTier = "normal" | "medium" | "difficult";
type Question = { word: VocabularyWord; prompt: string; choices: string[]; answer: string };
const STORAGE_KEY = "worldly-mastery-studio-v2";

const TIER_META: { id: MasteryTier; label: string; difficulty: Difficulty }[] = [
  { id: "normal", label: "Normal", difficulty: "Beginner" },
  { id: "medium", label: "Medium", difficulty: "Intermediate" },
  { id: "difficult", label: "Difficult", difficulty: "Advanced" },
];

function buildQuestions(pool: VocabularyWord[], allWords: VocabularyWord[], seed: string): Question[] {
  const hasRealDef = (word: VocabularyWord) => Boolean(word.english && !word.english.includes("— tap to load"));
  const usable = seededShuffle(pool.filter(hasRealDef), `${seed}:questions`);
  const distractorSource = allWords.filter(hasRealDef);
  return usable.slice(0, Math.min(10, usable.length)).map((word) => {
    const candidates = seededShuffle(distractorSource.filter((item) => item.id !== word.id), `${seed}:${word.id}:choices`);
    const distractors = candidates.map((item) => item.english).filter((value) => value !== word.english).slice(0, 3);
    const choices = seededShuffle([word.english, ...distractors], `${seed}:${word.id}:order`);
    return { word, prompt: `What does “${word.word}” mean?`, choices, answer: word.english };
  });
}

export function WordMasteryStudio({
  words,
  dailySeed,
  onBack,
  onEarnXp,
}: {
  words: VocabularyWord[];
  dailySeed: string;
  onBack: () => void;
  onEarnXp?: (eventId: string, amount: number) => void;
}) {
  // Combine passed words with full 307-word catalogue so 100+ mastery words are always available across tiers.
  const fullPool = useMemo(() => {
    const byId = new Map<string, VocabularyWord>();
    for (const w of VOCABULARY) byId.set(w.id, w);
    for (const w of words) byId.set(w.id, w);
    return Array.from(byId.values());
  }, [words]);

  const [tier, setTier] = useState<MasteryTier>("normal");
  const [mode, setMode] = useState<"home" | "words" | "compare" | "test" | "result">("home");
  const [wordQuery, setWordQuery] = useState("");
  const [visibleLimit, setVisibleLimit] = useState(40);
  const [pairIndex, setPairIndex] = useState(0);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [history, setHistory] = useState(() => {
    try {
      const data = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
      return {
        attempts: Number(data.attempts) || 0,
        best: Number(data.best) || 0,
        last: Number(data.last) || 0,
        mastered: Array.isArray(data.mastered) ? (data.mastered as string[]) : [],
      };
    } catch {
      return { attempts: 0, best: 0, last: 0, mastered: [] as string[] };
    }
  });

  const activeTierMeta = TIER_META.find((t) => t.id === tier) ?? TIER_META[0]!;
  const tierWords = useMemo(() => {
    const matched = fullPool.filter((w) => w.difficulty === activeTierMeta.difficulty);
    return seededShuffle(matched, `${dailySeed}:mastery:${tier}`);
  }, [fullPool, activeTierMeta.difficulty, dailySeed, tier]);
  const filteredTierWords = useMemo(() => {
    const q = wordQuery.trim().toLowerCase();
    if (!q) return tierWords;
    return tierWords.filter((w) => w.word.toLowerCase().includes(q) || w.english.toLowerCase().includes(q));
  }, [tierWords, wordQuery]);

  const questions = useMemo(
    () => buildQuestions(tierWords, fullPool, `${dailySeed}:${tier}:${history.attempts}`),
    [tierWords, fullPool, dailySeed, tier, history.attempts],
  );
  const comparisonPairs = useMemo(
    () => seededShuffle(PRELOADED_COMPARISONS, `${dailySeed}:comparisons`).slice(0, Math.min(8, PRELOADED_COMPARISONS.length)),
    [dailySeed],
  );

  const pair = comparisonPairs[pairIndex % Math.max(comparisonPairs.length, 1)];
  const question = questions[questionIndex];

  const toggleMastered = (wordId: string) => {
    setHistory((prev) => {
      const exists = prev.mastered.includes(wordId);
      const mastered = exists ? prev.mastered.filter((id) => id !== wordId) : [...prev.mastered, wordId];
      const next = { ...prev, mastered };
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* optional */ }
      return next;
    });
  };

  const startTest = () => {
    setQuestionIndex(0);
    setSelected(null);
    setScore(0);
    setMode("test");
  };

  const chooseAnswer = (answer: string) => {
    if (selected || !question) return;
    setSelected(answer);
    if (answer === question.answer) setScore((value) => value + 1);
  };

  const nextQuestion = () => {
    if (questionIndex + 1 < questions.length) {
      setQuestionIndex((value) => value + 1);
      setSelected(null);
      return;
    }
    const finalScore = score;
    const next = {
      ...history,
      attempts: history.attempts + 1,
      best: Math.max(history.best, finalScore),
      last: finalScore,
    };
    setHistory(next);
    if (finalScore >= Math.ceil(questions.length * 0.7)) onEarnXp?.(`mastery:${dailySeed}:${tier}`, 15);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* storage optional */ }
    setMode("result");
  };

  const tierSelector = (
    <div className="worldly-seg-control is-cols-3 worldly-mastery-tiers" role="tablist" aria-label="Mastery difficulty">
      <span
        className="worldly-seg-indicator"
        aria-hidden="true"
        style={{ transform: `translate3d(${TIER_META.findIndex((t) => t.id === tier) * 100}%, 0, 0)` }}
      />
      {TIER_META.map((item) => (
        <button
          key={item.id}
          type="button"
          role="tab"
          aria-selected={tier === item.id}
          className={tier === item.id ? "is-active" : ""}
          onClick={() => { setTier(item.id); setVisibleLimit(40); }}
        >
          {item.label}
        </button>
      ))}
    </div>
  );

  return (
    <div className="worldly-section worldly-mastery-studio">
      <button type="button" className="worldly-mastery-back" onClick={mode === "home" ? onBack : () => setMode("home")}>
        <ChevronLeft size={17} strokeWidth={2.1} /> {mode === "home" ? "Practice" : "Mastery"}
      </button>

      {mode === "home" && (
        <>
          <h1 className="worldly-page-heading">Word mastery</h1>
          <p className="worldly-mastery-lead">Pick a level and master {fullPool.length} useful words.</p>
          {tierSelector}
          <div className="worldly-mastery-stats" key={`stats-${tier}`}>
            <div><strong>{tierWords.length}</strong><span>{activeTierMeta.label} words</span></div>
            <div><strong>{tierWords.filter((w) => history.mastered.includes(w.id)).length}</strong><span>Mastered</span></div>
            <div><strong>{history.best}{questions.length ? `/${questions.length}` : ""}</strong><span>Best quiz</span></div>
          </div>

          <button type="button" className="worldly-mastery-action" onClick={() => setMode("words")}>
            <span className="worldly-mastery-action-index">01</span>
            <span><strong>{activeTierMeta.label} word list</strong><small>{tierWords.length} words to drill & check off</small></span>
            <ArrowRight size={19} />
          </button>
          <button type="button" className="worldly-mastery-action worldly-mastery-test" onClick={startTest} disabled={!questions.length}>
            <span className="worldly-mastery-action-index">02</span>
            <span><strong>{activeTierMeta.label} mastery quiz</strong><small>{questions.length} quick questions</small></span>
            <ArrowRight size={19} />
          </button>
          <button type="button" className="worldly-mastery-action worldly-mastery-compare" onClick={() => { setPairIndex(0); setMode("compare"); }}>
            <span className="worldly-mastery-action-index">03</span>
            <span><strong>Tricky word pairs</strong><small>Quick side-by-side drills</small></span>
            <ArrowRight size={19} />
          </button>
        </>
      )}

      {mode === "words" && (
        <>
          <h1 className="worldly-page-heading">{activeTierMeta.label} words</h1>
          <p className="worldly-mastery-lead">{tierWords.length.toLocaleString()} words · tap any card to mark mastered.</p>
          {tierSelector}
          <label className="worldly-search">
            <Search size={17} />
            <input
              value={wordQuery}
              onChange={(event) => { setWordQuery(event.target.value); setVisibleLimit(40); }}
              placeholder={`Search ${activeTierMeta.label.toLowerCase()} words…`}
              aria-label={`Search ${activeTierMeta.label} mastery words`}
            />
            {wordQuery && (
              <button type="button" className="worldly-search-clear-btn" aria-label="Clear search" onClick={() => setWordQuery("")}>
                <X size={15} />
              </button>
            )}
          </label>
          <div className="worldly-mastery-word-list" key={`list-${tier}`}>
            {filteredTierWords.slice(0, visibleLimit).map((w) => {
              const done = history.mastered.includes(w.id);
              return (
                <button
                  type="button"
                  key={w.id}
                  className={`worldly-mastery-word-card ${done ? "is-done" : ""}`}
                  onClick={() => toggleMastered(w.id)}
                >
                  <div className="worldly-mastery-word-top">
                    <strong>{w.word}</strong>
                    <span className="worldly-mastery-word-check" aria-hidden="true">
                      {done && <Check size={13} strokeWidth={3} />}
                    </span>
                  </div>
                  <p>{w.english}</p>
                  {w.example && <small>“{w.example}”</small>}
                </button>
              );
            })}
          </div>
          {filteredTierWords.length > visibleLimit && (
            <button
              type="button"
              className="worldly-tonal-btn worldly-load-more-btn"
              onClick={() => setVisibleLimit((v) => v + 50)}
            >
              Show more ({Math.min(visibleLimit, filteredTierWords.length)} of {filteredTierWords.length.toLocaleString()})
            </button>
          )}
          {filteredTierWords.length === 0 && <div className="worldly-empty">No matching words.</div>}
        </>
      )}

      {mode === "compare" && pair && (
        <>
          <p className="worldly-kicker">PAIR {pairIndex + 1} OF {comparisonPairs.length}</p>
          <h1 className="worldly-page-heading">{pair.left} <span>vs.</span> {pair.right}</h1>
          <div className="worldly-mastery-pair-grid">
            <article><h2>{pair.left}</h2><p>{pair.leftMeaning}</p><small lang="hi">{pair.leftHindi}</small><blockquote>“{pair.leftExample}”</blockquote></article>
            <article><h2>{pair.right}</h2><p>{pair.rightMeaning}</p><small lang="hi">{pair.rightHindi}</small><blockquote>“{pair.rightExample}”</blockquote></article>
          </div>
          <div className="worldly-mastery-tip"><strong>Difference</strong><p>{pair.keyDifference}</p></div>
          <div className="worldly-mastery-tip"><strong>Example</strong><p>{pair.easyCommonExample}</p></div>
          <div className="worldly-mastery-controls">
            <button type="button" onClick={() => setPairIndex((value) => (value - 1 + comparisonPairs.length) % comparisonPairs.length)}>Previous</button>
            <span>{pairIndex + 1} / {comparisonPairs.length}</span>
            <button type="button" onClick={() => setPairIndex((value) => (value + 1) % comparisonPairs.length)}>Next <ArrowRight size={14} /></button>
          </div>
        </>
      )}

      {mode === "test" && question && (
        <>
          <div className="worldly-mastery-test-head">
            <p className="worldly-kicker">{activeTierMeta.label.toUpperCase()} QUIZ</p>
            <span>{questionIndex + 1} / {questions.length}</span>
          </div>
          <div className="worldly-mastery-track"><span style={{ width: `${((questionIndex + 1) / questions.length) * 100}%` }} /></div>
          <h1 className="worldly-page-heading">{question.prompt}</h1>
          <div className="worldly-mastery-word-meta">{question.word.category}</div>
          <div className="worldly-mastery-options">
            {question.choices.map((choice, index) => (
              <button
                type="button"
                key={`${question.word.id}-${index}`}
                disabled={Boolean(selected)}
                className={selected === choice ? (choice === question.answer ? "is-correct" : "is-wrong") : selected && choice === question.answer ? "is-answer" : ""}
                onClick={() => chooseAnswer(choice)}
              >
                <span>{String.fromCharCode(65 + index)}</span>
                {choice}
              </button>
            ))}
          </div>
          {selected && (
            <div className="worldly-mastery-answer">
              <strong>{selected === question.answer ? "Right" : "Meaning"}</strong>
              <p>{question.word.english}</p>
              <small lang="hi">{question.word.hindi}</small>
              <button type="button" onClick={nextQuestion}>
                {questionIndex + 1 === questions.length ? "See result" : "Next"}
                <ArrowRight size={15} />
              </button>
            </div>
          )}
        </>
      )}

      {mode === "result" && (
        <div className="worldly-mastery-result">
          <span><Trophy size={27} /></span>
          <p className="worldly-kicker">{activeTierMeta.label.toUpperCase()} COMPLETE</p>
          <h1 className="worldly-page-heading">{score} of {questions.length}</h1>
          <p className="worldly-mastery-lead">{score === questions.length ? "Spotless score!" : score >= questions.length * 0.7 ? "Strong recall." : "Good try — review and go again."}</p>
          <div className="worldly-mastery-result-stat"><strong>{Math.round((score / Math.max(questions.length, 1)) * 100)}%</strong><small>score</small></div>
          <button type="button" className="worldly-mastery-retry" onClick={startTest}><RotateCcw size={15} /> Try again</button>
          <button type="button" className="worldly-mastery-done" onClick={() => setMode("home")}>Back to mastery</button>
        </div>
      )}
    </div>
  );
}
