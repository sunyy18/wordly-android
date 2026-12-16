import { useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, RotateCcw, Trophy, Volume2, X } from "lucide-react";
import type { VocabularyWord } from "@/lib/worldly-data";
import { seededShuffle } from "@/lib/daily-learning";

type WorkoutStep =
  | { kind: "flashcard"; word: VocabularyWord }
  | { kind: "meaning"; word: VocabularyWord; choices: string[]; answer: string }
  | { kind: "blank"; word: VocabularyWord; sentenceWithBlank: string; choices: string[]; answer: string };

export function DailyWorkout({
  words,
  fallbackPool,
  dailySeed,
  showHindi = true,
  onGradeWord,
  onSpeak,
  onEarnXp,
  onBack,
}: {
  words: VocabularyWord[];
  fallbackPool: VocabularyWord[];
  dailySeed: string;
  showHindi?: boolean;
  onGradeWord: (word: VocabularyWord, gotIt: boolean) => void;
  onSpeak: (word: VocabularyWord, rate?: number) => void;
  onEarnXp?: (eventId: string, amount: number) => void;
  onBack: () => void;
}) {
  const steps = useMemo<WorkoutStep[]>(() => {
    const merged: VocabularyWord[] = [];
    const seen = new Set<string>();
    for (const w of [...words, ...seededShuffle(fallbackPool, `${dailySeed}:workout-fb`)]) {
      if (!w || seen.has(w.id)) continue;
      seen.add(w.id);
      merged.push(w);
      if (merged.length >= 16) break;
    }
    const ordered = seededShuffle(merged.slice(0, 10), `${dailySeed}:workout-order`);
    if (ordered.length < 3) return [];

    const built: WorkoutStep[] = [];
    // Stage 1: 2 Flashcards
    for (let i = 0; i < Math.min(2, ordered.length); i += 1) {
      built.push({ kind: "flashcard", word: ordered[i]! });
    }

    // Stage 2: 2 Multiple-choice recall checks
    const mcCandidates = ordered.slice(2, 4).length >= 2 ? ordered.slice(2, 4) : ordered.slice(0, 2);
    mcCandidates.forEach((w, idx) => {
      const distractors = seededShuffle(
        merged.filter((item) => item.id !== w.id),
        `${dailySeed}:wk-mc-${idx}`,
      )
        .map((item) => item.english)
        .filter((def) => def && def !== w.english)
        .slice(0, 3);
      const choices = seededShuffle([w.english, ...distractors], `${dailySeed}:wk-mc-ord-${idx}`);
      built.push({ kind: "meaning", word: w, choices, answer: w.english });
    });

    // Stage 3: 1 Sentence Fill-in-the-Blank
    const blankCandidate =
      ordered.slice(4).find((w) => w.example && new RegExp(`\b${w.word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\b`, "i").test(w.example)) ??
      ordered.find((w) => Boolean(w.example?.trim())) ??
      ordered[0]!;
    const escaped = blankCandidate.word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const blankRegex = new RegExp(`\b${escaped}[a-z]*\b`, "i");
    const sentenceWithBlank = blankRegex.test(blankCandidate.example)
      ? blankCandidate.example.replace(blankRegex, "________")
      : `In everyday conversation, "${blankCandidate.english.replace(/\.$/, "").toLowerCase()}" is best expressed as ________.`;
    const wordDistractors = seededShuffle(
      merged.filter((item) => item.id !== blankCandidate.id),
      `${dailySeed}:wk-blank-dist`,
    )
      .map((item) => item.word)
      .slice(0, 3);
    const blankChoices = seededShuffle([blankCandidate.word, ...wordDistractors], `${dailySeed}:wk-blank-ord`);
    built.push({
      kind: "blank",
      word: blankCandidate,
      sentenceWithBlank,
      choices: blankChoices,
      answer: blankCandidate.word,
    });

    return built;
  }, [words, fallbackPool, dailySeed]);

  const [stepIdx, setStepIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const xpAwardedRef = useRef(false);

  const currentStep = steps[stepIdx];

  function advance(earnedPoint: boolean) {
    const nextScore = score + (earnedPoint ? 1 : 0);
    if (earnedPoint) setScore(nextScore);

    if (stepIdx + 1 >= steps.length) {
      setFinished(true);
      if (!xpAwardedRef.current) {
        xpAwardedRef.current = true;
        onEarnXp?.(`daily-workout:${dailySeed}`, 25);
      }
      return;
    }
    setStepIdx((i) => i + 1);
    setFlipped(false);
    setSelectedChoice(null);
  }

  function handleFlashcardRate(gotIt: boolean) {
    if (!currentStep || currentStep.kind !== "flashcard") return;
    onGradeWord(currentStep.word, gotIt);
    advance(gotIt);
  }

  function handleChoiceSelect(choice: string) {
    if (!currentStep || currentStep.kind === "flashcard" || selectedChoice !== null) return;
    setSelectedChoice(choice);
    const isCorrect = choice === currentStep.answer;
    onGradeWord(currentStep.word, isCorrect);
  }

  function restart() {
    setStepIdx(0);
    setFlipped(false);
    setSelectedChoice(null);
    setScore(0);
    setFinished(false);
  }

  if (steps.length === 0) {
    return (
      <div className="worldly-section">
        <button type="button" className="worldly-mastery-back" onClick={onBack}>
          <ArrowLeft size={16} /> Practice
        </button>
        <h1 className="worldly-page-heading">Daily workout</h1>
        <p className="worldly-card-copy">Open Home to load today's words first.</p>
      </div>
    );
  }

  if (finished) {
    const pct = Math.round((score / Math.max(1, steps.length)) * 100);
    return (
      <div className="worldly-section worldly-workout-page">
        <button type="button" className="worldly-mastery-back" onClick={onBack}>
          <ArrowLeft size={16} /> Practice
        </button>
        <div className="worldly-flashcards-done">
          <span className="worldly-flashcards-trophy">
            <Trophy size={28} />
          </span>
          <h2>3-minute workout complete</h2>
          <p>You reinforced {steps.length} words and earned +25 XP.</p>
          <div className="worldly-flashcards-summary">
            <div className="is-good">
              <strong>
                {score}/{steps.length}
              </strong>
              <span>Strong recall</span>
            </div>
            <div>
              <strong>{pct}%</strong>
              <span>Accuracy</span>
            </div>
          </div>
          <div className="worldly-flashcards-done-actions">
            <button type="button" className="worldly-flashcards-primary" onClick={restart}>
              <RotateCcw size={16} /> Run again
            </button>
            <button type="button" className="worldly-flashcards-secondary" onClick={onBack}>
              Back to Practice
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="worldly-section worldly-workout-page">
      <button type="button" className="worldly-mastery-back" onClick={onBack}>
        <ArrowLeft size={16} /> Practice
      </button>

      <div className="worldly-section-head">
        <div>
          <p className="worldly-subtle-label">
            {currentStep?.kind === "flashcard"
              ? "Step 1 · Flashcard"
              : currentStep?.kind === "meaning"
                ? "Step 2 · Recall check"
                : "Step 3 · Context fill"}
          </p>
          <h1 className="worldly-page-heading" style={{ marginTop: 4 }}>
            {stepIdx + 1} of {steps.length}
          </h1>
        </div>
        <span className="worldly-tag">3-min workout</span>
      </div>

      <div className="worldly-quiz-progress">
        <span style={{ width: `${((stepIdx + 1) / steps.length) * 100}%` }} />
      </div>

      {currentStep?.kind === "flashcard" && (
        <div className="worldly-workout-fc-wrap">
          <div
            className="worldly-workout-fc-card"
            role="button"
            tabIndex={0}
            onClick={() => setFlipped((f) => !f)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setFlipped((f) => !f);
              }
            }}
          >
            <span className="worldly-tag">
              {currentStep.word.difficulty} · {currentStep.word.category}
            </span>
            <h2>{currentStep.word.word}</h2>
            {currentStep.word.pronunciation && (
              <div className="worldly-workout-fc-pron">
                <span>{currentStep.word.pronunciation}</span>
                <button
                  type="button"
                  className="worldly-inline-listen"
                  aria-label={`Listen to ${currentStep.word.word}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSpeak(currentStep.word, 1);
                  }}
                >
                  <Volume2 size={16} />
                </button>
              </div>
            )}

            {flipped ? (
              <div className="worldly-workout-fc-reveal">
                <p>{currentStep.word.english}</p>
                {showHindi && currentStep.word.hindi && <small lang="hi">{currentStep.word.hindi}</small>}
                {currentStep.word.example && <blockquote>“{currentStep.word.example}”</blockquote>}
              </div>
            ) : (
              <span className="worldly-workout-fc-prompt">Tap card to reveal meaning</span>
            )}
          </div>

          <div className="worldly-flashcard-controls">
            <button type="button" className="worldly-fc-btn is-learning" onClick={() => handleFlashcardRate(false)}>
              <X size={19} />
              <span>Still learning</span>
            </button>
            <button type="button" className="worldly-fc-btn is-gotit" onClick={() => handleFlashcardRate(true)}>
              <Check size={19} />
              <span>Got it</span>
            </button>
          </div>
        </div>
      )}

      {(currentStep?.kind === "meaning" || currentStep?.kind === "blank") && (
        <div className="worldly-workout-quiz-wrap">
          <div
            className={`worldly-quiz-prompt-card ${currentStep.kind === "meaning" ? "is-word-prompt" : ""}`}
          >
            {currentStep.kind === "meaning" ? currentStep.word.word : currentStep.sentenceWithBlank}
          </div>

          <div className="worldly-quiz-options-list">
            {currentStep.choices.map((option, idx) => {
              const isCorrect = selectedChoice !== null && option === currentStep.answer;
              const isWrong = selectedChoice === option && option !== currentStep.answer;
              return (
                <button
                  type="button"
                  key={`${stepIdx}-${idx}-${option}`}
                  className="worldly-quiz-option"
                  data-state={isCorrect ? "correct" : isWrong ? "incorrect" : ""}
                  disabled={selectedChoice !== null}
                  onClick={() => handleChoiceSelect(option)}
                >
                  <span className="worldly-quiz-letter">{String.fromCharCode(65 + idx)}</span>
                  <span className="worldly-quiz-option-text">{option}</span>
                  {isCorrect && (
                    <span className="worldly-quiz-option-mark is-correct">
                      <Check size={17} strokeWidth={2.6} />
                    </span>
                  )}
                  {isWrong && (
                    <span className="worldly-quiz-option-mark is-incorrect">
                      <X size={17} strokeWidth={2.6} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {selectedChoice !== null && (
            <button
              type="button"
              className="worldly-ink-cta worldly-full-cta"
              onClick={() => advance(selectedChoice === currentStep.answer)}
            >
              {stepIdx + 1 >= steps.length ? "Finish workout" : "Continue"} <ArrowRight size={16} />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
