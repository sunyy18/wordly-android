import { ArrowRight, CheckCircle2, Download } from "lucide-react";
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
  onUpdate,
  onLater,
}: {
  updating: boolean;
  progress?: UpdateDownloadProgress | null;
  nativeUpdate: NativeUpdateInfo | null;
  onUpdate: () => void;
  onLater: () => void;
}) {
  const changes = nativeUpdate?.changes ?? [];
  const pct = Math.max(0, Math.min(100, progress?.percent ?? 0));
  const hasTotals = Boolean(progress && progress.totalBytes > 0);
  const sizeText = hasTotals
    ? `${formatMegabytes(progress!.downloadedBytes)} / ${formatMegabytes(progress!.totalBytes)}`
    : progress && progress.downloadedBytes > 0
      ? formatMegabytes(progress.downloadedBytes)
      : "";

  return (
    <div className="worldly-update-backdrop" role="presentation">
      <section
        className="worldly-update-dialog worldly-update-v2"
        role="dialog"
        aria-modal="true"
        aria-labelledby="worldly-update-title"
      >
        <header className="worldly-update-brand-row">
          <div className="worldly-update-brand-left">
            <img src="/icons/icon-default.png" alt="Wordly" className="worldly-update-app-logo" />
            <div className="worldly-update-brand-copy">
              <strong>wordly</strong>
              <span>{nativeUpdate?.versionName ? `Version ${nativeUpdate.versionName}` : "New version"}</span>
            </div>
          </div>
          <span className="worldly-update-new-badge">New</span>
        </header>

        <div className="worldly-update-headline">
          <h2 id="worldly-update-title">Update available</h2>
        </div>

        {changes.length > 0 && (
          <div className="worldly-update-changelog" aria-label="What's new">
            <span className="worldly-subtle-label">What's new</span>
            <ul>
              {changes.map((item, idx) => (
                <li key={`${idx}-${item.slice(0, 16)}`}>
                  <CheckCircle2 size={14} strokeWidth={2.2} aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {updating ? (
          <div className="worldly-update-progress-box" role="status" aria-live="polite">
            <div className="worldly-update-progress-head">
              <strong>{pct >= 100 ? "Opening installer…" : "Downloading update"}</strong>
              <span>{pct}%</span>
            </div>
            <div className="worldly-update-progress-track" aria-hidden="true">
              <span
                className="worldly-update-progress-fill"
                style={{ width: `${Math.max(4, pct)}%` }}
              />
            </div>
            {sizeText && <small className="worldly-update-progress-size">{sizeText}</small>}
          </div>
        ) : (
          <div className="worldly-update-actions-v2">
            <button type="button" className="worldly-update-primary" onClick={onUpdate}>
              <Download size={16} strokeWidth={2.2} />
              <span>Download & update</span>
              <ArrowRight size={16} />
            </button>
            <button type="button" className="worldly-update-later" onClick={onLater}>
              Later
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
