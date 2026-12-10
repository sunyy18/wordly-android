import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, RotateCcw, Trophy } from "lucide-react";
import type { VocabularyWord } from "@/lib/worldly-data";
import { seededShuffle } from "@/lib/daily-learning";

type Pair = { id: string; left: string; right: string; leftMeaning: string; rightMeaning: string; leftHindi: string; rightHindi: string; leftExample: string; rightExample: string; note: string };
const PAIRS: Pair[] = [
  { id: "affect-effect", left: "Affect", right: "Effect", leftMeaning: "Usually a verb: to influence or change something.", rightMeaning: "Usually a noun: a result or outcome.", leftHindi: "प्रभाव डालना", rightHindi: "प्रभाव / परिणाम", leftExample: "Lack of sleep can affect your mood.", rightExample: "The new rule had a positive effect.", note: "Quick cue: affect = action; effect = end result. There are exceptions, but this rule works in most everyday sentences." },
  { id: "accept-except", left: "Accept", right: "Except", leftMeaning: "To receive, agree to or say yes to something.", rightMeaning: "Not including; leaving something out.", leftHindi: "स्वीकार करना", rightHindi: "को छोड़कर", leftExample: "I accept your invitation.", rightExample: "Everyone came except Ravi.", note: "Accept is an action of receiving. Except introduces an exclusion." },
  { id: "compliment-complement", left: "Compliment", right: "Complement", leftMeaning: "A kind or admiring remark.", rightMeaning: "Something that completes or goes well with another thing.", leftHindi: "तारीफ़", rightHindi: "पूरक / मेल खाने वाली चीज़", leftExample: "She gave me a compliment on my writing.", rightExample: "The lemon complements the flavour of the tea.", note: "Compliment is praise. Complement means something that completes or enhances." },
  { id: "then-than", left: "Then", right: "Than", leftMeaning: "Refers to time, sequence or what happens next.", rightMeaning: "Used to compare two things.", leftHindi: "तब / उसके बाद", rightHindi: "से (तुलना में)", leftExample: "Finish your work, then take a break.", rightExample: "This book is shorter than that one.", note: "Then is about time or order. Than is used for comparison." },
  { id: "loose-lose", left: "Loose", right: "Lose", leftMeaning: "Not tight; free or not firmly fixed.", rightMeaning: "To misplace something or fail to win.", leftHindi: "ढीला", rightHindi: "खो देना / हारना", leftExample: "These shoes feel loose.", rightExample: "Be careful not to lose your keys.", note: "Loose has an extra syllable sound at the end. Lose means misplace or fail to win." },
  { id: "concise-elaborate", left: "Concise", right: "Elaborate", leftMeaning: "Clear and brief, using only the words needed.", rightMeaning: "Detailed, with extra explanation or information.", leftHindi: "संक्षिप्त और सटीक", rightHindi: "विस्तार से समझाना", leftExample: "Give a concise summary of the chapter.", rightExample: "Please elaborate on the reasons for your choice.", note: "Concise keeps an explanation short. Elaborate adds detail. Choose based on how much information the listener needs." },
  { id: "mitigate-exacerbate", left: "Mitigate", right: "Exacerbate", leftMeaning: "To make a problem or harmful effect less severe.", rightMeaning: "To make a problem or difficult situation worse.", leftHindi: "गंभीरता कम करना", rightHindi: "स्थिति को और बिगाड़ना", leftExample: "A short break can mitigate some of the stress.", rightExample: "Ignoring the issue may exacerbate the situation.", note: "Mitigate reduces severity; exacerbate increases it. They express opposite effects." },
  { id: "coherent-ambiguous", left: "Coherent", right: "Ambiguous", leftMeaning: "Logical, clear and easy to understand.", rightMeaning: "Unclear because it can have more than one meaning.", leftHindi: "तार्किक और स्पष्ट", rightHindi: "अस्पष्ट / अनेक अर्थ वाला", leftExample: "Her essay presents a coherent argument.", rightExample: "The instruction was ambiguous, so I asked for an example.", note: "A coherent explanation is easy to follow. An ambiguous statement leaves room for different interpretations." },
  { id: "diligent-negligent", left: "Diligent", right: "Negligent", leftMeaning: "Showing steady, careful effort in your work.", rightMeaning: "Failing to take proper care or give enough attention.", leftHindi: "लगनशील", rightHindi: "लापरवाह", leftExample: "A diligent student reviews a little every day.", rightExample: "A negligent check can lead to avoidable mistakes.", note: "Diligent describes careful, consistent effort. Negligent describes a failure to give proper care." },
  { id: "tranquil-turbulent", left: "Tranquil", right: "Turbulent", leftMeaning: "Quiet, peaceful and free from disturbance.", rightMeaning: "Involving disorder, confusion or sudden change.", leftHindi: "शांत", rightHindi: "उथल-पुथल भरा", leftExample: "We found a tranquil spot beside the river.", rightExample: "The region went through a turbulent period.", note: "Tranquil suggests calm. Turbulent suggests disturbance or instability." },
  { id: "adaptable-rigid", left: "Adaptable", right: "Rigid", leftMeaning: "Able to adjust to new conditions or needs.", rightMeaning: "Unwilling or unable to change or bend.", leftHindi: "परिस्थितियों के अनुसार ढलने वाला", rightHindi: "कठोर / बदलाव न करने वाला", leftExample: "An adaptable learner can handle a new routine.", rightExample: "A rigid plan may fail when conditions change.", note: "Adaptable people or plans can adjust. Rigid ones resist change." },
];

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
  const comparisonPairs = useMemo(() => seededShuffle(PAIRS, `${dailySeed}:comparisons`).slice(0, Math.min(3, PAIRS.length)), [dailySeed]);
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
    <button type="button" className="worldly-mastery-back" onClick={mode === "home" ? onBack : () => setMode("home")}><ArrowLeft size={16} /> {mode === "home" ? "Back to Practice" : "All tools"}</button>
    {mode === "home" && <>
      <p className="worldly-kicker">WORD KNOWLEDGE</p><h1 className="worldly-page-heading">Understand the difference.</h1><p className="worldly-mastery-lead">Clear up commonly confused words, then check how well you understand the vocabulary you've learned.</p>
      <div className="worldly-mastery-stats"><div><strong>{history.attempts}</strong><span>Tests taken</span></div><div><strong>{history.best}{questions.length ? `/${questions.length}` : ""}</strong><span>Best score</span></div><div><strong>{history.last}{questions.length ? `/${questions.length}` : ""}</strong><span>Last score</span></div></div>
      <button type="button" className="worldly-mastery-action worldly-mastery-compare" onClick={() => { setPairIndex(0); setMode("compare"); }}><span className="worldly-mastery-action-index">01</span><span><strong>Word comparison</strong><small>Learn the difference between confusing words</small></span><ArrowRight size={19} /></button>
      <button type="button" className="worldly-mastery-action worldly-mastery-test" onClick={startTest} disabled={!questions.length}><span className="worldly-mastery-action-index">02</span><span><strong>Vocabulary mastery test</strong><small>{questions.length} questions · meaning and understanding</small></span><ArrowRight size={19} /></button>
      <p className="worldly-mastery-note">Today's mastery questions use the words selected for your learning profile. Scores are saved on this device.</p>
    </>}
    {mode === "compare" && pair && <>
      <p className="worldly-kicker">WORD COMPARISON · {pairIndex + 1} OF {comparisonPairs.length}</p><h1 className="worldly-page-heading">{pair.left} <span>vs.</span> {pair.right}</h1><p className="worldly-mastery-lead">Two similar-looking words. Two different jobs.</p>
      <div className="worldly-mastery-pair-grid"><article><h2>{pair.left}</h2><p>{pair.leftMeaning}</p><small lang="hi">{pair.leftHindi}</small><blockquote>“{pair.leftExample}”</blockquote></article><article><h2>{pair.right}</h2><p>{pair.rightMeaning}</p><small lang="hi">{pair.rightHindi}</small><blockquote>“{pair.rightExample}”</blockquote></article></div>
      <div className="worldly-mastery-tip"><strong>Remember this</strong><p>{pair.note}</p></div>
      <div className="worldly-mastery-controls"><button type="button" onClick={() => setPairIndex((value) => (value - 1 + comparisonPairs.length) % comparisonPairs.length)}>Previous</button><span>{pairIndex + 1} / {comparisonPairs.length}</span><button type="button" onClick={() => setPairIndex((value) => (value + 1) % comparisonPairs.length)}>Next <ArrowRight size={14} /></button></div>
    </>}
    {mode === "test" && question && <>
      <div className="worldly-mastery-test-head"><p className="worldly-kicker">MASTERY CHECK</p><span>{questionIndex + 1} / {questions.length}</span></div><div className="worldly-mastery-track"><span style={{ width: `${((questionIndex + 1) / questions.length) * 100}%` }} /></div>
      <h1 className="worldly-page-heading">{question.prompt}</h1><p className="worldly-mastery-lead">Choose the meaning that best matches the word.</p><div className="worldly-mastery-word-meta">{question.word.category} · {question.word.difficulty}</div>
      <div className="worldly-mastery-options">{question.choices.map((choice, index) => <button type="button" key={`${question.word.id}-${index}`} disabled={Boolean(selected)} className={selected === choice ? (choice === question.answer ? "is-correct" : "is-wrong") : selected && choice === question.answer ? "is-answer" : ""} onClick={() => chooseAnswer(choice)}><span>{String.fromCharCode(65 + index)}</span>{choice}</button>)}</div>
      {selected && <div className="worldly-mastery-answer"><strong>{selected === question.answer ? "Correct — well remembered." : "Not quite. Here's the meaning."}</strong><p>{question.word.english}</p><small lang="hi">{question.word.hindi}</small><button type="button" onClick={nextQuestion}>{questionIndex + 1 === questions.length ? "See my result" : "Next question"}<ArrowRight size={15} /></button></div>}
    </>}
    {mode === "result" && <div className="worldly-mastery-result"><span><Trophy size={27} /></span><p className="worldly-kicker">MASTERY CHECK COMPLETE</p><h1 className="worldly-page-heading">{score} of {questions.length}</h1><p className="worldly-mastery-lead">{score === questions.length ? "Excellent recall. You got every answer right." : score >= questions.length * 0.7 ? "A strong result. Review the words you missed to make them stick." : "Keep practising. Revisit the words and try again."}</p><div className="worldly-mastery-result-stat"><strong>{Math.round((score / Math.max(questions.length, 1)) * 100)}%</strong><small>this attempt</small></div><button type="button" className="worldly-mastery-retry" onClick={startTest}><RotateCcw size={15} /> Try again</button><button type="button" className="worldly-mastery-done" onClick={() => setMode("home")}>Back to mastery studio</button></div>}
  </div>;
}
