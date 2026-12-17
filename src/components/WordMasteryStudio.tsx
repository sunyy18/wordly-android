import { useMemo, useState } from "react";
import { ArrowRight, ChevronLeft, RotateCcw, Trophy } from "lucide-react";
import type { VocabularyWord } from "@/lib/worldly-data";
import { seededShuffle } from "@/lib/daily-learning";
import { PRELOADED_COMPARISONS } from "@/lib/word-comparisons";

type Question = { word: VocabularyWord; prompt: string; choices: string[]; answer: string };
const STORAGE_KEY = "worldly-mastery-studio-v1";
function buildQuestions(words: VocabularyWord[], seed: string): Question[] {
  const pool = seededShuffle(words.filter((word) => word.english && word.example), `${seed}:questions`);
  return pool.slice(0, Math.min(10, pool.length)).map((word) => {
    const candidates = seededShuffle(pool.filter((item) => item.id !== word.id), `${seed}:${word.id}:choices`);
    const distractors = candidates.map((item) => item.english).filter((value) => value !== word.english).slice(0, 3);
    const choices = seededShuffle([word.english, ...distractors], `${seed}:${word.id}:order`);
    return { word, prompt: `What does “${word.word}” mean?`, choices, answer: word.english };
  });
}

export function WordMasteryStudio({ words, dailySeed, onBack, onEarnXp }: { words: VocabularyWord[]; dailySeed: string; onBack: () => void; onEarnXp?: (eventId: string, amount: number) => void }) {
  const questions = useMemo(() => buildQuestions(words, dailySeed), [words, dailySeed]);
  const comparisonPairs = useMemo(() => seededShuffle(PRELOADED_COMPARISONS, `${dailySeed}:comparisons`).slice(0, Math.min(5, PRELOADED_COMPARISONS.length)), [dailySeed]);
  const [mode, setMode] = useState<"home" | "compare" | "test" | "result">("home");
  const [pairIndex, setPairIndex] = useState(0);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [history, setHistory] = useState(() => {
    try { const data = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}"); return { attempts: Number(data.attempts) || 0, best: Number(data.best) || 0, last: Number(data.last) || 0 }; }
    catch { return { attempts: 0, best: 0, last: 0 }; }
  });
  const pair = comparisonPairs[pairIndex % Math.max(comparisonPairs.length, 1)];
  const question = questions[questionIndex];
  const startTest = () => { setQuestionIndex(0); setSelected(null); setScore(0); setMode("test"); };
  const chooseAnswer = (answer: string) => {
    if (selected || !question) return;
    setSelected(answer);
    if (answer === question.answer) setScore((value) => value + 1);
  };
  const nextQuestion = () => {
    if (questionIndex + 1 < questions.length) { setQuestionIndex((value) => value + 1); setSelected(null); return; }
    const finalScore = score;
    const next = { attempts: history.attempts + 1, best: Math.max(history.best, finalScore), last: finalScore };
    setHistory(next);
    if (finalScore >= Math.ceil(questions.length * 0.7)) onEarnXp?.(`mastery:${dailySeed}`, 15);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); } catch { /* local storage may be unavailable */ }
    setMode("result");
  };

  return <div className="worldly-section worldly-mastery-studio">
    <button type="button" className="worldly-mastery-back" onClick={mode === "home" ? onBack : () => setMode("home")}><ChevronLeft size={17} strokeWidth={2.1} /> {mode === "home" ? "Practice" : "Back"}</button>
    {mode === "home" && <>
      <h1 className="worldly-page-heading">Word mastery</h1><p className="worldly-mastery-lead">Compare tricky words and test yourself.</p>
      <div className="worldly-mastery-stats"><div><strong>{history.attempts}</strong><span>Tests taken</span></div><div><strong>{history.best}{questions.length ? `/${questions.length}` : ""}</strong><span>Best score</span></div><div><strong>{history.last}{questions.length ? `/${questions.length}` : ""}</strong><span>Last score</span></div></div>
      <button type="button" className="worldly-mastery-action worldly-mastery-compare" onClick={() => { setPairIndex(0); setMode("compare"); }}><span className="worldly-mastery-action-index">01</span><span><strong>Word comparison</strong><small>Commonly confused pairs</small></span><ArrowRight size={19} /></button>
      <button type="button" className="worldly-mastery-action worldly-mastery-test" onClick={startTest} disabled={!questions.length}><span className="worldly-mastery-action-index">02</span><span><strong>Mastery quiz</strong><small>{questions.length} questions</small></span><ArrowRight size={19} /></button>
      
    </>}
    {mode === "compare" && pair && <>
      <p className="worldly-kicker">WORD COMPARISON · {pairIndex + 1} OF {comparisonPairs.length}</p><h1 className="worldly-page-heading">{pair.left} <span>vs.</span> {pair.right}</h1>
      <div className="worldly-mastery-pair-grid"><article><h2>{pair.left}</h2><p>{pair.leftMeaning}</p><small lang="hi">{pair.leftHindi}</small><blockquote>“{pair.leftExample}”</blockquote></article><article><h2>{pair.right}</h2><p>{pair.rightMeaning}</p><small lang="hi">{pair.rightHindi}</small><blockquote>“{pair.rightExample}”</blockquote></article></div>
      <div className="worldly-mastery-tip"><strong>Key difference</strong><p>{pair.keyDifference}</p></div>
      <div className="worldly-mastery-tip"><strong>Easy common example</strong><p>{pair.easyCommonExample}</p></div>
      <div className="worldly-mastery-controls"><button type="button" onClick={() => setPairIndex((value) => (value - 1 + comparisonPairs.length) % comparisonPairs.length)}>Previous</button><span>{pairIndex + 1} / {comparisonPairs.length}</span><button type="button" onClick={() => setPairIndex((value) => (value + 1) % comparisonPairs.length)}>Next <ArrowRight size={14} /></button></div>
    </>}
    {mode === "test" && question && <>
      <div className="worldly-mastery-test-head"><p className="worldly-kicker">MASTERY CHECK</p><span>{questionIndex + 1} / {questions.length}</span></div><div className="worldly-mastery-track"><span style={{ width: `${((questionIndex + 1) / questions.length) * 100}%` }} /></div>
      <h1 className="worldly-page-heading">{question.prompt}</h1><div className="worldly-mastery-word-meta">{question.word.category} · {question.word.difficulty}</div>
      <div className="worldly-mastery-options">{question.choices.map((choice, index) => <button type="button" key={`${question.word.id}-${index}`} disabled={Boolean(selected)} className={selected === choice ? (choice === question.answer ? "is-correct" : "is-wrong") : selected && choice === question.answer ? "is-answer" : ""} onClick={() => chooseAnswer(choice)}><span>{String.fromCharCode(65 + index)}</span>{choice}</button>)}</div>
      {selected && <div className="worldly-mastery-answer"><strong>{selected === question.answer ? "Correct" : "Answer"}</strong><p>{question.word.english}</p><small lang="hi">{question.word.hindi}</small><button type="button" onClick={nextQuestion}>{questionIndex + 1 === questions.length ? "See my result" : "Next question"}<ArrowRight size={15} /></button></div>}
    </>}
    {mode === "result" && <div className="worldly-mastery-result"><span><Trophy size={27} /></span><p className="worldly-kicker">MASTERY CHECK COMPLETE</p><h1 className="worldly-page-heading">{score} of {questions.length}</h1><p className="worldly-mastery-lead">{score === questions.length ? "Excellent recall. You got every answer right." : score >= questions.length * 0.7 ? "A strong result. Review the words you missed to make them stick." : "Keep practising. Revisit the words and try again."}</p><div className="worldly-mastery-result-stat"><strong>{Math.round((score / Math.max(questions.length, 1)) * 100)}%</strong><small>this attempt</small></div><button type="button" className="worldly-mastery-retry" onClick={startTest}><RotateCcw size={15} /> Try again</button><button type="button" className="worldly-mastery-done" onClick={() => setMode("home")}>Back to mastery studio</button></div>}
  </div>;
}
