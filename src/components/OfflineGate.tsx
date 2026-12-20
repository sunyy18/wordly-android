import { useState } from "react";
import { RotateCcw, WifiOff } from "lucide-react";

export function OfflineGate({
  onRetry,
}: {
  onRetry: () => Promise<boolean> | boolean;
}) {
  const [checking, setChecking] = useState(false);
  const [statusNote, setStatusNote] = useState("");

  async function handleRetry() {
    if (checking) return;
    setChecking(true);
    setStatusNote("");
    try {
      const online = await Promise.resolve(onRetry());
      if (!online) {
        setStatusNote("Still offline. Check Wi-Fi or mobile data and try again.");
      }
    } finally {
      window.setTimeout(() => setChecking(false), 320);
    }
  }

  return (
    <main className="worldly-offline-gate" role="alert" aria-live="polite">
      <div className="worldly-offline-card">
        <div className="worldly-offline-brand">wordly</div>
        <div className="worldly-offline-emblem" aria-hidden="true">
          <span className="worldly-offline-ring" />
          <WifiOff size={26} strokeWidth={1.85} />
        </div>
        <div className="worldly-offline-copy">
          <h1>You're offline</h1>
          <p>
            Wordly runs online to keep your vocabulary, live lookups, pronunciation, and progress synced.
          </p>
        </div>
        {statusNote && <p className="worldly-offline-status">{statusNote}</p>}
        <button
          type="button"
          className={`worldly-ink-cta worldly-full-cta ${checking ? "is-loading" : ""}`}
          onClick={() => void handleRetry()}
          disabled={checking}
        >
          {checking ? (
            <span className="worldly-btn-pulse-loader" aria-label="Checking connection">
              <span /><span /><span />
            </span>
          ) : (
            <>
              <RotateCcw size={16} strokeWidth={2.1} />
              <span>Reconnect</span>
            </>
          )}
        </button>
      </div>
    </main>
  );
}
