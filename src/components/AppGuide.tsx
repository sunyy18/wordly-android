import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowRight, Check, Download, ShieldCheck, X } from "lucide-react";
import type { NativeUpdateInfo, UpdateDownloadProgress } from "@/lib/native-updater";

export function SplashScreen() {
  return (
    <div className="worldly-splash-screen" aria-label="Wordly loading">
      <div className="worldly-splash-stage">
        <span className="worldly-splash-halo" aria-hidden="true" />
        <div className="worldly-splash-word-reveal">
          <h1 className="worldly-splash-word" aria-label="wordly">
            <span className="worldly-splash-word-text">wordly</span>
          </h1>
        </div>
        <span className="worldly-splash-horizon" aria-hidden="true" />
      </div>
      <p className="worldly-splash-bottom-sub">scroll smartly</p>
    </div>
  );
}

function formatMegabytes(bytes: number): string {
  if (!bytes || bytes <= 0) return "";
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function AppUpdatePrompt({
  updating,
  progress,
  nativeUpdate,
  currentVersion,
  appIconSrc = "/icons/icon-default.png",
  onUpdate,
  onLater,
}: {
  updating: boolean;
  progress?: UpdateDownloadProgress | null;
  nativeUpdate: NativeUpdateInfo | null;
  currentVersion?: string;
  appIconSrc?: string;
  onUpdate: () => void;
  onLater: () => void;
}) {
  const [closing, setClosing] = useState(false);
  const closeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (updating) setClosing(false);
  }, [updating]);

  useEffect(() => () => {
    if (closeTimerRef.current !== null) window.clearTimeout(closeTimerRef.current);
  }, []);

  const handleDismiss = () => {
    if (updating || closing) return;
    setClosing(true);
    closeTimerRef.current = window.setTimeout(() => {
      closeTimerRef.current = null;
      setClosing(false);
      onLater();
    }, 150);
  };

  if (typeof document === "undefined") return null;

  const changes = nativeUpdate?.changes ?? [];
  const pct = Math.max(0, Math.min(100, Math.round(progress?.percent ?? 0)));
  const hasTotals = Boolean(progress && progress.totalBytes > 0);
  const sizeText = hasTotals
    ? `${formatMegabytes(progress!.downloadedBytes)} / ${formatMegabytes(progress!.totalBytes)}`
    : progress && progress.downloadedBytes > 0
      ? formatMegabytes(progress.downloadedBytes)
      : "";
  const nextVersion = nativeUpdate?.versionName?.replace(/^v/i, "") ?? "";
  const cleanCurrent = currentVersion?.replace(/^v/i, "") ?? "";
  const showVersionJump = Boolean(cleanCurrent && nextVersion && cleanCurrent !== nextVersion);

  return createPortal(
    <div
      className={`worldly-update-backdrop worldly-update-backdrop-v3 ${closing ? "is-closing" : ""}`}
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !updating) handleDismiss();
      }}
    >
      <section
        className={`worldly-update-dialog worldly-update-v3 ${updating ? "is-downloading" : ""} ${closing ? "is-closing" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="worldly-update-title"
      >
        <div className="worldly-update-hero-glow" aria-hidden="true" />

        <header className="worldly-update-brand-row-v3">
          <div className="worldly-update-brand-left">
            <img src={appIconSrc} alt="Wordly" className="worldly-update-app-logo-v3" />
            <div className="worldly-update-brand-copy-v3">
              <strong>wordly</strong>
              <span>{updating ? "Updating app" : "New release"}</span>
            </div>
          </div>
          <div className="worldly-update-top-actions">
            {!updating && (
              <span className="worldly-update-new-pill">
                <span className="worldly-update-live-dot" aria-hidden="true" />
                New
              </span>
            )}
            {!updating && (
              <button
                type="button"
                className="worldly-update-close-btn"
                aria-label="Close update popup"
                onClick={handleDismiss}
              >
                <X size={16} strokeWidth={2.2} />
              </button>
            )}
          </div>
        </header>

        <div className="worldly-update-hero-v3">
          <h2 id="worldly-update-title">
            {updating ? (pct >= 100 ? "Ready to install" : "Downloading update") : "Update available"}
          </h2>

          {(showVersionJump || nextVersion) && (
            <div className="worldly-update-version-rail" aria-label="Version details">
              {showVersionJump && (
                <>
                  <span className="worldly-update-ver-chip is-old">v{cleanCurrent}</span>
                  <ArrowRight size={13} strokeWidth={2.4} className="worldly-update-ver-arrow" aria-hidden="true" />
                </>
              )}
              <span className="worldly-update-ver-chip is-new">v{nextVersion}</span>
            </div>
          )}
        </div>

        {changes.length > 0 && !updating && (
          <div className="worldly-update-notes-card" aria-label="What's new">
            <div className="worldly-update-notes-head">
              <span>What&apos;s new</span>
              <span className="worldly-update-notes-count">{changes.length}</span>
            </div>
            <ul className="worldly-update-notes-list">
              {changes.map((item, idx) => (
                <li key={`${idx}-${item.slice(0, 16)}`}>
                  <span className="worldly-update-note-dot" aria-hidden="true">
                    <Check size={10} strokeWidth={3.2} />
                  </span>
                  <span className="worldly-update-note-text">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {updating ? (
          <div className="worldly-update-progress-v3" role="status" aria-live="polite">
            <div className="worldly-update-progress-top">
              <div className="worldly-update-dl-badge" aria-hidden="true">
                {pct >= 100 ? <Check size={16} strokeWidth={2.6} /> : <Download size={16} strokeWidth={2.2} />}
              </div>
              <div className="worldly-update-dl-meta">
                <strong>{pct >= 100 ? "Opening installer…" : "Downloading Wordly"}</strong>
                <small>{sizeText || "Please keep the app open"}</small>
              </div>
              <span className="worldly-update-pct">{pct}%</span>
            </div>
            <div className="worldly-update-track-v3" aria-hidden="true">
              <span
                className={`worldly-update-fill-v3 ${pct < 100 ? "is-active" : ""}`}
                style={{ width: `${Math.max(5, pct)}%` }}
              />
            </div>
            <div className="worldly-update-safe-note">
              <ShieldCheck size={13} strokeWidth={2.2} aria-hidden="true" />
              <span>Your words and progress stay safe</span>
            </div>
          </div>
        ) : (
          <div className="worldly-update-footer-v3">
            <div className="worldly-update-safe-note is-centered">
              <ShieldCheck size={13} strokeWidth={2.2} aria-hidden="true" />
              <span>Your words and progress stay safe</span>
            </div>
            <div className="worldly-update-actions-v3">
              <button type="button" className="worldly-update-later-v3" onClick={handleDismiss}>
                Later
              </button>
              <button type="button" className="worldly-update-primary-v3" onClick={onUpdate}>
                <Download size={16} strokeWidth={2.2} />
                <span>Update now</span>
              </button>
            </div>
          </div>
        )}
      </section>
    </div>,
    document.body,
  );
}
