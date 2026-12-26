import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Trash2 } from "lucide-react";

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Delete",
  cancelLabel = "Cancel",
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const [closing, setClosing] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!open) setClosing(false);
  }, [open]);

  useEffect(() => () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
  }, []);

  if (!open || typeof document === "undefined") return null;

  const closeWith = (action: () => void) => {
    if (closing) return;
    setClosing(true);
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      setClosing(false);
      action();
    }, 140);
  };

  return createPortal(
    <div
      className={`worldly-confirm-backdrop ${closing ? "is-closing" : ""}`}
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) closeWith(onCancel);
      }}
    >
      <section
        className={`worldly-confirm-card ${closing ? "is-closing" : ""}`}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="worldly-confirm-title"
      >
        <div className="worldly-confirm-icon" aria-hidden="true">
          <Trash2 size={21} strokeWidth={1.9} />
        </div>
        <h2 id="worldly-confirm-title">{title}</h2>
        <p>{message}</p>
        <div className="worldly-confirm-actions">
          <button type="button" className="worldly-confirm-cancel" onClick={() => closeWith(onCancel)}>
            {cancelLabel}
          </button>
          <button type="button" className="worldly-confirm-delete" onClick={() => closeWith(onConfirm)}>
            {confirmLabel}
          </button>
        </div>
      </section>
    </div>,
    document.body,
  );
}
