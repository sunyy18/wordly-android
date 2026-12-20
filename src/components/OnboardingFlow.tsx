import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { Difficulty } from "@/lib/worldly-data";
import { performHaptic } from "@/lib/native-engagement";

export function Onboarding({
  step,
  setStep,
  selectedFocus,
  onToggleFocus,
  selectedWordLevel,
  onSelectWordLevel,
  selectedLearningStyle,
  onToggleLearningStyle,
  selectedWordNeeds,
  onToggleWordNeed,
  dailyGoal,
  setDailyGoal,
  haptics,
  name,
  setName,
  onFinish,
  onTap,
}: {
  step: number;
  setStep: (step: number) => void;
  selectedFocus: string[];
  onToggleFocus: (focus: string) => void;
  selectedWordLevel: Difficulty;
  onSelectWordLevel: (level: Difficulty) => void;
  selectedLearningStyle: string[];
  onToggleLearningStyle: (style: string) => void;
  selectedWordNeeds: string[];
  onToggleWordNeed: (need: string) => void;
  dailyGoal: number;
  setDailyGoal: (goal: number) => void;
  haptics: boolean;
  name: string;
  setName: (name: string) => void;
  onFinish: () => void;
  onTap: (element: HTMLElement) => void;
}) {
  const totalSteps = 6;
  const onboardScrollRef = useRef<HTMLDivElement | null>(null);
  const [continuePressed, setContinuePressed] = useState(false);
  const [tappingOption, setTappingOption] = useState<string | null>(null);
  const optionTapTimerRef = useRef<number | null>(null);
  useEffect(() => () => { if (optionTapTimerRef.current !== null) window.clearTimeout(optionTapTimerRef.current); }, []);
  useEffect(() => {
    if (onboardScrollRef.current) onboardScrollRef.current.scrollTop = 0;
  }, [step]);

  const stageCopy = [
    { title: "Where do you use English?", note: "Pick what matters to you." },
    { title: "How difficult should words be?", note: "You can change this later." },
    { title: "What helps you learn?", note: "Pick what you like." },
    { title: "Which words do you want?", note: "Choose your interests." },
    { title: "How many words a day?", note: "Start small. Change it anytime." },
    { title: "What should we call you?", note: "Your first name is fine." },
  ][step] ?? { title: "Let's begin.", note: "Your learning space is ready." };

  const focusOptions = ["Daily talk", "College", "Jobs & interviews", "Reading", "Speaking", "Writing"];
  const styleOptions = ["Examples", "Hindi meaning", "Audio", "Similar words", "Quick quizzes"];
  const wordNeedOptions = ["Daily words", "Expressive words", "Work words", "Study words", "Feelings & people", "Modern phrases"];
  const select = (element: HTMLButtonElement, optionKey: string, action: () => void) => {
    onTap(element);
    if (optionTapTimerRef.current !== null) window.clearTimeout(optionTapTimerRef.current);
    setTappingOption(optionKey);
    optionTapTimerRef.current = window.setTimeout(() => {
      setTappingOption((cur) => (cur === optionKey ? null : cur));
      optionTapTimerRef.current = null;
    }, 240);
    action();
  };
  const goNext = () => setStep(Math.min(totalSteps - 1, step + 1));
  const goBack = () => setStep(Math.max(0, step - 1));

  return (
    <div className="worldly-onboarding">
      <header className="worldly-onboard-top">
        <div className="worldly-onboard-brand-lockup">
          <img src="/worldly-icon-192.png" alt="" className="worldly-onboard-app-icon" />
          <span className="worldly-onboard-wordmark">wordly</span>
        </div>
      </header>
      <div className="worldly-onboard-progress" aria-label={`Step ${step + 1} of ${totalSteps}`}>
        <span style={{ width: `${((step + 1) / totalSteps) * 100}%` }} />
      </div>
      <div className="worldly-onboard-scroll" ref={onboardScrollRef}>
        <section className="worldly-onboard-content" key={step}>
          <h1 className="worldly-onboard-title">{stageCopy.title}</h1>
          <p className="worldly-onboard-copy">{stageCopy.note}</p>

          {step === 0 && (
            <div className="worldly-onboard-choice-grid">
              {focusOptions.map((label, idx) => (
                <button
                  key={label}
                  type="button"
                  className={`worldly-onboard-choice worldly-opt-stagger ${tappingOption === `focus:${label}` ? "is-tapping" : ""}`}
                  style={{ ["--opt-idx" as string]: idx }}
                  aria-pressed={selectedFocus.includes(label)}
                  onClick={(event) => select(event.currentTarget, `focus:${label}`, () => onToggleFocus(label))}
                >
                  <span>{label}</span>
                </button>
              ))}
            </div>
          )}

          {step === 1 && (
            <div className="worldly-onboard-level-list">
              {(
                [
                  { value: "Beginner" as Difficulty, title: "Beginner", note: "Common words" },
                  { value: "Intermediate" as Difficulty, title: "Intermediate", note: "Everyday & richer words" },
                  { value: "Advanced" as Difficulty, title: "Advanced", note: "Rare & sharp words" },
                ] as const
              ).map((option, idx) => (
                <button
                  key={option.value}
                  type="button"
                  className={`worldly-option-card worldly-opt-stagger ${tappingOption === `level:${option.value}` ? "is-tapping" : ""}`}
                  style={{ ["--opt-idx" as string]: idx }}
                  aria-pressed={selectedWordLevel === option.value}
                  onClick={(event) => select(event.currentTarget, `level:${option.value}`, () => onSelectWordLevel(option.value))}
                >
                  <span className="worldly-onboard-level-copy">
                    <strong>{option.title}</strong>
                    <small>{option.note}</small>
                  </span>
                </button>
              ))}
            </div>
          )}

          {step === 2 && (
            <div className="worldly-onboard-choice-grid">
              {styleOptions.map((label, idx) => (
                <button
                  key={label}
                  type="button"
                  className={`worldly-onboard-choice worldly-opt-stagger ${tappingOption === `style:${label}` ? "is-tapping" : ""}`}
                  style={{ ["--opt-idx" as string]: idx }}
                  aria-pressed={selectedLearningStyle.includes(label)}
                  onClick={(event) => select(event.currentTarget, `style:${label}`, () => onToggleLearningStyle(label))}
                >
                  <span>{label}</span>
                </button>
              ))}
            </div>
          )}

          {step === 3 && (
            <div className="worldly-onboard-choice-grid">
              {wordNeedOptions.map((label, idx) => (
                <button
                  key={label}
                  type="button"
                  className={`worldly-onboard-choice worldly-opt-stagger ${tappingOption === `need:${label}` ? "is-tapping" : ""}`}
                  style={{ ["--opt-idx" as string]: idx }}
                  aria-pressed={selectedWordNeeds.includes(label)}
                  onClick={(event) => select(event.currentTarget, `need:${label}`, () => onToggleWordNeed(label))}
                >
                  <span>{label}</span>
                </button>
              ))}
            </div>
          )}

          {step === 4 && (
            <GoalMeter
              title="Words each day"
              value={dailyGoal}
              min={1}
              max={40}
              step={1}
              unit="words / day"
              onChange={setDailyGoal}
              haptics={haptics}
            />
          )}

          {step === 5 && (
            <div className="worldly-onboard-name-wrap">
              <label htmlFor="worldly-name">YOUR NAME</label>
              <input
                id="worldly-name"
                autoComplete="given-name"
                placeholder="Your name"
                maxLength={30}
                value={name}
                onChange={(event) => setName(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && name.trim()) onFinish();
                }}
              />
              <p>We'll use it to make your learning space feel like yours.</p>
            </div>
          )}
        </section>
      </div>
      <footer className="worldly-onboard-footer">
        {step > 0 ? (
          <button
            type="button"
            className="worldly-onboard-back"
            onClick={(event) => {
              void performHaptic(haptics, "light");
              onTap(event.currentTarget);
              window.setTimeout(goBack, 95);
            }}
          >
            <ArrowLeft size={16} /> Back
          </button>
        ) : (
          <span className="worldly-onboard-back-spacer" />
        )}
        <button
          type="button"
          className={`worldly-onboard-next ${continuePressed ? "is-tapping" : ""}`}
          onClick={(event) => {
            void performHaptic(haptics, "medium");
            onTap(event.currentTarget);
            setContinuePressed(true);
            window.setTimeout(() => {
              setContinuePressed(false);
              if (step === totalSteps - 1) onFinish();
              else goNext();
            }, 155);
          }}
          disabled={step === totalSteps - 1 && !name.trim()}
        >
          <span>{step === totalSteps - 1 ? "Get started" : "Continue"}</span>
          <ArrowRight size={16} />
        </button>
      </footer>
    </div>
  );
}

export function GoalMeter({
  title,
  value,
  min,
  max,
  step,
  unit,
  onChange,
  haptics,
}: {
  title: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  onChange: (value: number) => void;
  haptics: boolean;
}) {
  const rulerRef = useRef<HTMLDivElement | null>(null);
  const previousValue = useRef(value);
  const dragRef = useRef(false);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(String(value));
  const values = useMemo(
    () => Array.from({ length: Math.floor((max - min) / step) + 1 }, (_, index) => min + index * step),
    [max, min, step],
  );
  const percent = ((value - min) / (max - min)) * 100;

  useEffect(() => {
    setDraft(String(value));
  }, [value]);

  const setFromClientX = (clientX: number) => {
    const bounds = rulerRef.current?.getBoundingClientRect();
    if (!bounds || bounds.width <= 0) return;
    const ratio = Math.max(0, Math.min(1, (clientX - bounds.left) / bounds.width));
    const raw = min + ratio * (max - min);
    const snapped = Math.max(min, Math.min(max, min + Math.round((raw - min) / step) * step));
    if (snapped !== value) {
      onChange(snapped);
      if (haptics && snapped !== previousValue.current) void performHaptic(true, "light");
      previousValue.current = snapped;
    }
  };

  const commitDraft = () => {
    const parsed = Number(draft);
    if (Number.isFinite(parsed)) {
      onChange(Math.max(min, Math.min(max, min + Math.round((parsed - min) / step) * step)));
      if (haptics) void performHaptic(true, "light");
    }
    setEditing(false);
  };

  return (
    <div className="worldly-goal-meter">
      <div className="worldly-goal-meter-heading">
        <span>{title}</span>
        <span className="worldly-goal-meter-range">
          {min}–{max}
        </span>
      </div>
      {editing ? (
        <div className="worldly-goal-value is-editing">
          <input
            autoFocus
            type="number"
            inputMode="numeric"
            min={min}
            max={max}
            value={draft}
            aria-label={`Enter ${unit}`}
            onChange={(event) => setDraft(event.target.value)}
            onBlur={commitDraft}
            onKeyDown={(event) => {
              if (event.key === "Enter") commitDraft();
              if (event.key === "Escape") setEditing(false);
            }}
          />
          <small>{unit} · press enter</small>
        </div>
      ) : (
        <button
          className="worldly-goal-value"
          type="button"
          onClick={() => {
            if (haptics) void performHaptic(true, "light");
            setEditing(true);
          }}
          aria-label={`Edit ${unit}`}
        >
          <strong>{value}</strong>
          <small>{unit} · tap to edit</small>
        </button>
      )}
      <div
        className="worldly-meter-ruler"
        ref={rulerRef}
        role="slider"
        aria-label={title}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={`${value} ${unit}`}
        tabIndex={0}
        onPointerDown={(event) => {
          dragRef.current = true;
          event.currentTarget.setPointerCapture(event.pointerId);
          if (haptics) void performHaptic(true, "light");
          setFromClientX(event.clientX);
        }}
        onPointerMove={(event) => {
          if (dragRef.current) setFromClientX(event.clientX);
        }}
        onPointerUp={(event) => {
          dragRef.current = false;
          if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            event.currentTarget.releasePointerCapture(event.pointerId);
          }
        }}
        onPointerCancel={() => {
          dragRef.current = false;
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight" || event.key === "ArrowUp") {
            event.preventDefault();
            onChange(Math.min(max, value + step));
          }
          if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
            event.preventDefault();
            onChange(Math.max(min, value - step));
          }
        }}
      >
        <div className="worldly-meter-ticks">
          {values.map((number, index) => {
            const major = index === 0 || index === values.length - 1 || (step === 1 ? number % 5 === 0 : number % 25 === 0);
            return (
              <span
                className={major ? "is-major" : ""}
                key={number}
                style={{ left: `${((number - min) / (max - min)) * 100}%` }}
                title={String(number)}
              >
                {major && <small>{number}</small>}
              </span>
            );
          })}
        </div>
        <span className="worldly-meter-track" />
        <span className="worldly-meter-needle" style={{ left: `${percent}%` }} />
      </div>
      <p className="worldly-meter-instruction">Swipe left and right to choose your number</p>
    </div>
  );
}
