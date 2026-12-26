import { useMemo, useState } from "react";
import { BookOpen, Check, CheckCircle2, ChevronLeft, RotateCcw, Volume2 } from "lucide-react";
import { PenLineIcon } from "@/components/AppIcons";
import type { VocabularyWord } from "@/lib/worldly-data";
import { seededShuffle } from "@/lib/daily-learning";

interface StorySentence {
  word: VocabularyWord;
  before: string;
  matchedText: string;
  after: string;
}

function splitWordInExample(word: VocabularyWord): StorySentence {
  const example = (word.example || "").trim();
  const escaped = word.word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(`\\b(${escaped}[a-z]*)\\b`, "i");
  const match = example.match(regex);
  if (match && match.index !== undefined) {
    return {
      word,
      before: example.slice(0, match.index),
      matchedText: match[1] ?? word.word,
      after: example.slice(match.index + (match[0]?.length ?? word.word.length)),
    };
  }
  const cleanDef = word.english.replace(/\.$/, "").toLowerCase();
  return {
    word,
    before: "Today's focus word ",
    matchedText: word.word.toLowerCase(),
    after: ` reminds us of what it means to be ${cleanDef}.`,
  };
}

const STORY_CONNECTORS = [
  "",
  "Meanwhile, ",
  "Later that afternoon, ",
  "Along the way, ",
  "By the end of the day, ",
];

export function DailyMicroStory({
  words,
  dailySeed,
  showHindi = true,
  onSpeak,
  onEarnXp,
  onBack,
}: {
  words: VocabularyWord[];
  dailySeed: string;
  showHindi?: boolean;
  onSpeak: (word: VocabularyWord, rate?: number) => void;
  onEarnXp?: (eventId: string, amount: number) => void;
  onBack: () => void;
}) {
  const storyItems = useMemo(() => {
    const withExamples = words.filter((w) => w.english && w.example);
    const source = withExamples.length >= 4 ? withExamples : words;
    return seededShuffle(source, `${dailySeed}:micro-story`)
      .slice(0, Math.min(5, source.length))
      .map(splitWordInExample);
  }, [words, dailySeed]);

  const wordBank = useMemo(
    () => seededShuffle(storyItems.map((item) => item.word), `${dailySeed}:story-bank`),
    [storyItems, dailySeed],
  );

  const [mode, setMode] = useState<"read" | "fill">("read");
  const [peekWord, setPeekWord] = useState<VocabularyWord | null>(null);
  const [activeBlank, setActiveBlank] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [checked, setChecked] = useState(false);

  const filledCount = Object.keys(answers).length;
  const correctCount = storyItems.filter((item, idx) => answers[idx] === item.word.id).length;

  function chooseWord(wordId: string) {
    if (checked) return;
    const next = { ...answers };
    // Clear wordId if already used in another blank
    for (const [k, v] of Object.entries(next)) {
      if (v === wordId) delete next[Number(k)];
    }
    next[activeBlank] = wordId;
    setAnswers(next);
    // Auto-advance to next empty blank
    const nextEmpty = storyItems.findIndex((_, idx) => idx > activeBlank && !next[idx]);
    if (nextEmpty >= 0) {
      setActiveBlank(nextEmpty);
    } else {
      const anyEmpty = storyItems.findIndex((_, idx) => !next[idx]);
      if (anyEmpty >= 0) setActiveBlank(anyEmpty);
    }
  }

  function submitFill() {
    setChecked(true);
    if (correctCount >= Math.max(1, storyItems.length - 1)) {
      onEarnXp?.(`microstory:${dailySeed}`, 20);
    }
  }

  function resetFill() {
    setAnswers({});
    setChecked(false);
    setActiveBlank(0);
  }

  const usedWordIds = new Set(Object.values(answers));

  return (
    <div className="worldly-section worldly-story-page">
      <button type="button" className="worldly-mastery-back" onClick={onBack}>
        <ChevronLeft size={17} strokeWidth={2.1} /> Practice
      </button>

      <header className="worldly-compare-head">
        <h1 className="worldly-page-heading">Daily reading</h1>
        <p className="worldly-card-copy">
          {storyItems.length} fresh words woven into today's short reading passage.
        </p>
      </header>

      <div className="worldly-seg-control is-cols-2 worldly-story-mode-tabs" role="tablist" aria-label="Reading mode">
        <span
          className="worldly-seg-indicator"
          aria-hidden="true"
          style={{ transform: `translate3d(${mode === "fill" ? 100 : 0}%, 0, 0)` }}
        />
        <button
          type="button"
          role="tab"
          aria-selected={mode === "read"}
          className={mode === "read" ? "is-active" : ""}
          onClick={() => setMode("read")}
        >
          <BookOpen size={15} /> Read & peek
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "fill"}
          className={mode === "fill" ? "is-active" : ""}
          onClick={() => {
            setPeekWord(null);
            setMode("fill");
          }}
        >
          <PenLineIcon size={15} /> Fill blanks
        </button>
      </div>

      {storyItems.length === 0 ? (
        <div className="worldly-empty">Open Home to load today's words first.</div>
      ) : mode === "read" ? (
        <>
          <article className="worldly-story-card">
            <p className="worldly-story-passage">
              {storyItems.map((item, idx) => {
                const connector = idx === 0 ? "" : (STORY_CONNECTORS[idx] ?? "");
                const beforeText =
                  connector && item.before
                    ? connector + item.before.charAt(0).toLowerCase() + item.before.slice(1)
                    : connector + item.before;
                const isSelected = peekWord?.id === item.word.id;
                return (
                  <span key={item.word.id}>
                    {idx > 0 ? " " : ""}
                    {beforeText}
                    <button
                      type="button"
                      className={`worldly-story-token ${isSelected ? "is-active" : ""}`}
                      onClick={() => setPeekWord(item.word)}
                    >
                      {item.matchedText}
                    </button>
                    {item.after}
                  </span>
                );
              })}
            </p>
            <small className="worldly-story-hint">Tap any highlighted word to peek its meaning.</small>
          </article>

          {peekWord && (
            <section className="worldly-story-peek" key={peekWord.id} aria-live="polite">
              <div className="worldly-story-peek-top">
                <div>
                  <strong>{peekWord.word}</strong>
                  {peekWord.pronunciation && <span>{peekWord.pronunciation}</span>}
                </div>
                <button
                  type="button"
                  className="worldly-compare-audio"
                  aria-label={`Listen to ${peekWord.word}`}
                  onClick={() => onSpeak(peekWord, 1)}
                >
                  <Volume2 size={16} />
                </button>
              </div>
              <p>{peekWord.english}</p>
              {showHindi && peekWord.hindi && <small lang="hi">{peekWord.hindi}</small>}
            </section>
          )}

          <button
            type="button"
            className="worldly-ink-cta worldly-full-cta"
            onClick={() => {
              setPeekWord(null);
              setMode("fill");
            }}
          >
            Try fill-in-the-blanks (+20 XP)
          </button>
        </>
      ) : (
        <>
          <article className="worldly-story-card">
            <p className="worldly-story-passage">
              {storyItems.map((item, idx) => {
                const connector = idx === 0 ? "" : (STORY_CONNECTORS[idx] ?? "");
                const beforeText =
                  connector && item.before
                    ? connector + item.before.charAt(0).toLowerCase() + item.before.slice(1)
                    : connector + item.before;
                const chosenId = answers[idx];
                const chosenWord = storyItems.find((s) => s.word.id === chosenId)?.word;
                const isCorrect = checked && chosenId === item.word.id;
                const isWrong = checked && chosenId !== item.word.id;
                return (
                  <span key={item.word.id}>
                    {idx > 0 ? " " : ""}
                    {beforeText}
                    <button
                      type="button"
                      className={`worldly-story-blank ${activeBlank === idx && !checked ? "is-focused" : ""} ${chosenWord ? "is-filled" : ""} ${isCorrect ? "is-correct" : ""} ${isWrong ? "is-wrong" : ""}`}
                      onClick={() => {
                        if (!checked) setActiveBlank(idx);
                      }}
                    >
                      {checked && isWrong
                        ? `${chosenWord?.word ?? "___"} → ${item.word.word}`
                        : chosenWord?.word ?? `Blank ${idx + 1}`}
                    </button>
                    {item.after}
                  </span>
                );
              })}
            </p>
          </article>

          {!checked ? (
            <>
              <div className="worldly-story-bank">
                {wordBank.map((w) => {
                  const used = usedWordIds.has(w.id);
                  return (
                    <button
                      type="button"
                      key={w.id}
                      className={`worldly-story-bank-chip ${used ? "is-used" : ""}`}
                      onClick={() => chooseWord(w.id)}
                    >
                      {w.word}
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                className="worldly-ink-cta worldly-full-cta"
                disabled={filledCount < storyItems.length}
                onClick={submitFill}
              >
                <Check size={17} /> Check story ({filledCount}/{storyItems.length})
              </button>
            </>
          ) : (
            <div className="worldly-story-result">
              <div className="worldly-story-result-head">
                <CheckCircle2 size={20} />
                <strong>
                  {correctCount} of {storyItems.length} right
                </strong>
              </div>
              <p>
                {correctCount === storyItems.length
                  ? "Every word fit naturally in context. +20 XP earned!"
                  : "Check the highlighted corrections above and try once more."}
              </p>
              <button type="button" className="worldly-tonal-btn worldly-full-cta" onClick={resetFill}>
                <RotateCcw size={15} /> Try again
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
