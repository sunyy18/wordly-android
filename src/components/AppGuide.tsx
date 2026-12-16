import { useRef, useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  Flame,
  Layers,
  ShieldCheck,
  Volume2,
  X,
} from "lucide-react";
import type { NativeUpdateInfo } from "@/lib/native-updater";

export function SplashScreen() {
  return (
    <div className="worldly-splash-screen" aria-label="Wordly loading">
      <div className="worldly-splash-center">
        <div className="worldly-splash-word-mask">
          <h1 className="worldly-splash-word" aria-label="wordly">
            {"wordly".split("").map((letter, index) => (
              <span
                className="worldly-splash-letter"
                style={{ ["--letter-idx" as string]: index }}
                key={`${letter}-${index}`}
              >
                {letter}
              </span>
            ))}
          </h1>
        </div>
        <span className="worldly-splash-rule" aria-hidden="true" />
        <p className="worldly-splash-tagline">Scroll smarter.</p>
      </div>
    </div>
  );
}

export function AppUpdatePrompt({
  updating,
  nativeUpdate,
  onUpdate,
  onLater,
}: {
  updating: boolean;
  nativeUpdate: NativeUpdateInfo | null;
  onUpdate: () => void;
  onLater: () => void;
}) {
  const native = Boolean(nativeUpdate);
  return (
    <div className="worldly-update-backdrop" role="presentation">
      <section
        className="worldly-update-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="worldly-update-title"
        aria-describedby="worldly-update-description"
      >
        <div className="worldly-update-icon">
          <Download size={25} strokeWidth={2.1} />
        </div>
        <h2 id="worldly-update-title">A Wordly update is available</h2>
        <p id="worldly-update-description">
          {native
            ? `Version ${nativeUpdate?.versionName} is ready. Wordly will download the signed APK and open Android's installer. Your learning progress stays on this device. ${nativeUpdate?.releaseNotes ?? ""}`
            : "A newer version of Wordly is ready. Update now to install the latest improvements. Your saved learning progress is preserved."}
        </p>
        <button type="button" className="worldly-update-primary" onClick={onUpdate} disabled={updating}>
          {updating ? (
            <>
              <span className="worldly-update-spinner" aria-hidden="true" />
              Downloading…
            </>
          ) : (
            <>
              {native ? "Download update" : "Update now"} <ArrowRight size={17} />
            </>
          )}
        </button>
        {!updating && (
          <button type="button" className="worldly-update-later" onClick={onLater}>
            Maybe later
          </button>
        )}
        {updating && (
          <p className="worldly-update-progress" role="status">
            {native
              ? "Your phone will open the Android installer when the download finishes."
              : "Wordly will refresh when the update is ready."}
          </p>
        )}
      </section>
    </div>
  );
}

const GUIDE_SLIDES = [
  {
    id: "swipe",
    kicker: "DAILY REEL",
    title: "Swipe to discover",
    body: "Scroll up for a fresh word, or down to revisit the last one. One calm card at a time.",
  },
  {
    id: "actions",
    kicker: "QUICK GESTURES",
    title: "Double-tap & listen",
    body: "Double-tap anywhere to save a word, hear real pronunciation, or tap 0.7× for slow speed.",
  },
  {
    id: "practice",
    kicker: "RETAIN FASTER",
    title: "Flashcards & practice",
    body: "Flip cards, swipe right when you know a word, or add your own custom words in Explore.",
  },
  {
    id: "streak",
    kicker: "DAILY HABIT",
    title: "Streak & home widget",
    body: "Keep your streak alive with weekly Streak Freezes and pin today's word to your home screen.",
  },
] as const;

export function StartingGuide({
  onFinish,
  onHaptic,
}: {
  onFinish: () => void;
  onHaptic?: () => void;
}) {
  const [step, setStep] = useState(0);
  const touchStartXRef = useRef<number | null>(null);
  const total = GUIDE_SLIDES.length;
  const slide = GUIDE_SLIDES[step] ?? GUIDE_SLIDES[0];

  const goNext = () => {
    if (step >= total - 1) {
      onFinish();
    } else {
      setStep((s) => Math.min(total - 1, s + 1));
    }
  };

  const goPrev = () => {
    if (step > 0) {
      onHaptic?.();
      setStep((s) => Math.max(0, s - 1));
    }
  };

  return (
    <div
      className="worldly-startguide-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="worldly-startguide-title"
    >
      <section
        className="worldly-startguide-card"
        onTouchStart={(event) => {
          touchStartXRef.current = event.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(event) => {
          const startX = touchStartXRef.current;
          touchStartXRef.current = null;
          const endX = event.changedTouches[0]?.clientX;
          if (startX === null || endX === undefined) return;
          const delta = endX - startX;
          if (delta < -46) goNext();
          else if (delta > 46) goPrev();
        }}
      >
        <div className="worldly-startguide-top">
          <span className="worldly-startguide-brand">wordly</span>
          <button
            type="button"
            className="worldly-startguide-skip"
            onClick={() => {
              onHaptic?.();
              onFinish();
            }}
          >
            Skip
          </button>
        </div>

        <div className="worldly-startguide-stage" key={slide.id} aria-hidden="true">
          {slide.id === "swipe" && (
            <div className="worldly-sg-scene is-swipe">
              <div className="worldly-sg-mini-reel">
                <span className="worldly-sg-mini-pill">EVERYDAY ENGLISH</span>
                <strong>Serendipity</strong>
                <small>Finding something lovely by chance.</small>
              </div>
              <div className="worldly-sg-swipe-cue">
                <ArrowUp size={15} className="worldly-sg-up" />
                <ArrowDown size={15} className="worldly-sg-down" />
              </div>
            </div>
          )}

          {slide.id === "actions" && (
            <div className="worldly-sg-scene is-actions">
              <div className="worldly-sg-bookmark-pop">
                <Bookmark size={26} fill="currentColor" />
                <span>Saved</span>
              </div>
              <div className="worldly-sg-audio-row">
                <span className="worldly-sg-audio-pill">
                  <Volume2 size={15} /> Listen
                </span>
                <span className="worldly-sg-slow-pill">0.7×</span>
              </div>
            </div>
          )}

          {slide.id === "practice" && (
            <div className="worldly-sg-scene is-practice">
              <div className="worldly-sg-fc-back" />
              <div className="worldly-sg-fc-front">
                <span className="worldly-sg-mini-pill">
                  <Layers size={11} /> FLASHCARD
                </span>
                <strong>Lucid</strong>
                <div className="worldly-sg-fc-chips">
                  <span className="is-review">
                    <X size={12} /> Review
                  </span>
                  <span className="is-gotit">
                    <Check size={12} /> Got it
                  </span>
                </div>
              </div>
            </div>
          )}

          {slide.id === "streak" && (
            <div className="worldly-sg-scene is-streak">
              <div className="worldly-sg-mini-widget">
                <span>EVERYDAY · TODAY</span>
                <strong>Eloquence</strong>
                <small>Graceful, persuasive speech.</small>
              </div>
              <div className="worldly-sg-streak-chips">
                <span className="is-flame">
                  <Flame size={14} fill="currentColor" /> 7-day streak
                </span>
                <span className="is-freeze">
                  <ShieldCheck size={14} /> Freeze ready
                </span>
              </div>
            </div>
          )}
        </div>

        <div className="worldly-startguide-copy" key={`copy-${slide.id}`}>
          <span className="worldly-startguide-kicker">{slide.kicker}</span>
          <h2 id="worldly-startguide-title">{slide.title}</h2>
          <p>{slide.body}</p>
        </div>

        <div className="worldly-startguide-dots" aria-label={`Step ${step + 1} of ${total}`}>
          {GUIDE_SLIDES.map((item, idx) => (
            <button
              type="button"
              key={item.id}
              className={idx === step ? "is-active" : ""}
              aria-label={`Go to step ${idx + 1}`}
              onClick={() => setStep(idx)}
            />
          ))}
        </div>

        <div className="worldly-startguide-footer">
          {step > 0 ? (
            <button type="button" className="worldly-startguide-back" onClick={goPrev} aria-label="Previous slide">
              <ChevronLeft size={19} />
            </button>
          ) : (
            <span className="worldly-startguide-spacer" />
          )}
          <button type="button" className="worldly-startguide-next" onClick={goNext}>
            <span>{step === total - 1 ? "Start learning" : "Next"}</span>
            <ChevronRight size={17} />
          </button>
        </div>
      </section>
    </div>
  );
}
