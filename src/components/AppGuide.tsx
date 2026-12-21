import { ArrowRight, CheckCircle2, Download } from "lucide-react";
import type { NativeUpdateInfo } from "@/lib/native-updater";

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
  const changes = nativeUpdate?.changes ?? [];

  return (
    <div className="worldly-update-backdrop" role="presentation">
      <section
        className="worldly-update-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="worldly-update-title"
      >
        <div className="worldly-update-icon">
          <Download size={24} strokeWidth={2.1} />
        </div>
        <h2 id="worldly-update-title">Update available</h2>
        {nativeUpdate?.versionName && (
          <p className="worldly-update-ver-note">Version {nativeUpdate.versionName}</p>
        )}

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

        <button type="button" className="worldly-update-primary" onClick={onUpdate} disabled={updating}>
          {updating ? (
            <>
              <span className="worldly-update-spinner" aria-hidden="true" />
              Downloading…
            </>
          ) : (
            <>
              Update now <ArrowRight size={17} />
            </>
          )}
        </button>
        {!updating && (
          <button type="button" className="worldly-update-later" onClick={onLater}>
            Later
          </button>
        )}
        {updating && (
          <p className="worldly-update-progress" role="status">
            Installing update…
          </p>
        )}
      </section>
    </div>
  );
}
