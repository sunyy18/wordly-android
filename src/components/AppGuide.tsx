import { useEffect, useState } from "react";
import { ArrowDown, ArrowRight, ArrowUp, ChevronLeft, ChevronRight, Download, type LucideIcon } from "lucide-react";
import type { NativeUpdateInfo } from "@/lib/native-updater";

export interface TutorialStepItem {
  title: string;
  body: string;
  selector: string;
  showSwipeArrows: boolean;
  icon: LucideIcon;
}

export function SplashScreen() {
  return (
    <div className="worldly-splash-screen" aria-label="Wordly loading">
      <h1 className="worldly-splash-word" aria-label="wordly">
        {"wordly".split("").map((letter, index) => (
          <span className="worldly-splash-letter" key={`${letter}-${index}`}>
            {letter}
          </span>
        ))}
      </h1>
      <p className="worldly-splash-tagline">turn scrolling into productive</p>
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

export function AppGuide({
  step,
  total,
  content,
  onPrev,
  onNext,
  onSkip,
}: {
  step: number;
  total: number;
  content: TutorialStepItem;
  onPrev: () => void;
  onNext: () => void;
  onSkip: () => void;
}) {
  const [box, setBox] = useState<{ top: number; left: number; width: number; height: number } | null>(null);

  useEffect(() => {
    const measure = () => {
      const target = document.querySelector<HTMLElement>(content.selector);
      if (!target) {
        setBox(null);
        return;
      }
      const r = target.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) {
        setBox(null);
        return;
      }
      const isNav = content.selector.includes("data-nav-tab");
      const pad = isNav ? 6 : 10;
      const top = Math.max(8, r.top - pad);
      const left = Math.max(8, r.left - pad);
      const right = Math.min(window.innerWidth - 8, r.right + pad);
      const bottom = Math.min(window.innerHeight - 8, r.bottom + pad);
      setBox({
        top,
        left,
        width: Math.max(32, right - left),
        height: Math.max(32, bottom - top),
      });
    };
    measure();
    const raf = window.requestAnimationFrame(measure);
    const timer = window.setTimeout(measure, 160);
    window.addEventListener("resize", measure);
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      window.removeEventListener("resize", measure);
    };
  }, [content.selector, step]);

  const placeCardAtTop = Boolean(box && box.top + box.height / 2 > window.innerHeight * 0.56);
  const Icon = content.icon;

  return (
    <div className="worldly-guide-root" role="dialog" aria-modal="true" aria-labelledby="guide-step-title">
      {box ? (
        <>
          <div className="worldly-guide-blur" style={{ top: 0, left: 0, right: 0, height: `${box.top}px` }} />
          <div className="worldly-guide-blur" style={{ top: `${box.top + box.height}px`, left: 0, right: 0, bottom: 0 }} />
          <div className="worldly-guide-blur" style={{ top: `${box.top}px`, left: 0, width: `${box.left}px`, height: `${box.height}px` }} />
          <div className="worldly-guide-blur" style={{ top: `${box.top}px`, left: `${box.left + box.width}px`, right: 0, height: `${box.height}px` }} />
          <div
            className="worldly-guide-highlight"
            style={{ top: `${box.top}px`, left: `${box.left}px`, width: `${box.width}px`, height: `${box.height}px` }}
            aria-hidden="true"
          />
        </>
      ) : (
        <div className="worldly-guide-blur" style={{ inset: 0 }} />
      )}

      {content.showSwipeArrows && (
        <div className="worldly-guide-swipe-pill" aria-hidden="true">
          <ArrowUp size={18} className="worldly-guide-arrow-up" />
          <span>Swipe</span>
          <ArrowDown size={18} className="worldly-guide-arrow-down" />
        </div>
      )}

      <section className={`worldly-guide-card ${placeCardAtTop ? "is-top" : "is-bottom"}`} key={step}>
        <div className="worldly-guide-bars" aria-hidden="true">
          {Array.from({ length: total }).map((_, idx) => (
            <span key={idx} className={idx <= step ? "is-active" : ""} />
          ))}
        </div>
        <div className="worldly-guide-head">
          <span className="worldly-guide-icon">
            <Icon size={19} />
          </span>
          <div className="worldly-guide-titles">
            <span className="worldly-guide-step">
              {step + 1} of {total}
            </span>
            <h2 id="guide-step-title">{content.title}</h2>
          </div>
        </div>
        <p className="worldly-guide-body">{content.body}</p>
        <div className="worldly-guide-footer">
          <button type="button" className="worldly-guide-skip" onClick={onSkip}>
            Skip
          </button>
          <div className="worldly-guide-controls">
            {step > 0 && (
              <button type="button" className="worldly-guide-prev" aria-label="Previous step" onClick={onPrev}>
                <ChevronLeft size={18} />
              </button>
            )}
            <button type="button" className="worldly-guide-next" onClick={onNext}>
              {step === total - 1 ? "Done" : "Next"}
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
