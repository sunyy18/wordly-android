import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

export function SwipeSheet({
  children,
  header,
  footer,
  onClose,
  ariaLabel,
  labelledBy,
  sheetClassName = "",
}: {
  children: ReactNode;
  header?: ReactNode | ((close: () => void) => ReactNode) | undefined;
  footer?: ReactNode | ((close: () => void) => ReactNode) | undefined;
  onClose: () => void;
  ariaLabel?: string | undefined;
  labelledBy?: string | undefined;
  sheetClassName?: string | undefined;
}) {
  const sheetRef = useRef<HTMLElement | null>(null);
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const closingRef = useRef(false);
  const openedAtRef = useRef<number>(Date.now());
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const [closing, setClosing] = useState(false);

  const dragStateRef = useRef({
    active: false,
    engaged: false,
    fromHandle: false,
    startY: 0,
    startX: 0,
    lastDeltaY: 0,
  });

  const requestClose = useCallback(() => {
    if (closingRef.current) return;
    closingRef.current = true;
    setClosing(true);
    closeTimerRef.current = window.setTimeout(() => {
      closeTimerRef.current = null;
      onCloseRef.current();
    }, 165);
  }, []);

  useEffect(() => {
    openedAtRef.current = Date.now();
    closingRef.current = false;
    setClosing(false);
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") requestClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      if (closeTimerRef.current !== null) window.clearTimeout(closeTimerRef.current);
    };
  }, [requestClose]);

  const onTouchStart = (event: React.TouchEvent<HTMLElement>) => {
    if (closingRef.current) return;
    const touch = event.touches[0];
    if (!touch) return;
    const fromHandle = Boolean((event.target as HTMLElement | null)?.closest(".worldly-sheet-handle-zone"));
    const scrollTop = bodyRef.current?.scrollTop ?? 0;
    if (fromHandle || scrollTop <= 0) {
      dragStateRef.current = {
        active: true,
        engaged: fromHandle,
        fromHandle,
        startY: touch.clientY,
        startX: touch.clientX,
        lastDeltaY: 0,
      };
    } else {
      dragStateRef.current.active = false;
      dragStateRef.current.engaged = false;
    }
  };

  const onTouchMove = (event: React.TouchEvent<HTMLElement>) => {
    const st = dragStateRef.current;
    if (!st.active || closingRef.current) return;
    const touch = event.touches[0];
    if (!touch) return;
    const dy = touch.clientY - st.startY;
    const dx = touch.clientX - st.startX;

    if (!st.engaged) {
      if (dy <= 0 || Math.abs(dx) > Math.abs(dy)) {
        st.active = false;
        return;
      }
      if ((bodyRef.current?.scrollTop ?? 0) > 0) {
        st.active = false;
        return;
      }
      if (dy > 14) {
        st.engaged = true;
        sheetRef.current?.classList.add("is-dragging");
      } else {
        return;
      }
    }

    const clamped = Math.max(0, Math.min(280, dy));
    st.lastDeltaY = clamped;
    if (sheetRef.current) {
      sheetRef.current.style.transform = clamped > 0 ? `translate3d(0, ${clamped}px, 0)` : "";
    }
  };

  const onTouchEnd = () => {
    const st = dragStateRef.current;
    if (!st.active && !st.engaged) return;
    const moved = st.lastDeltaY;
    const wasEngaged = st.engaged;
    st.active = false;
    st.engaged = false;
    st.lastDeltaY = 0;

    if (sheetRef.current) {
      sheetRef.current.classList.remove("is-dragging");
      sheetRef.current.style.transform = "";
    }
    if (wasEngaged && moved > 82) {
      requestClose();
    }
  };

  const renderedHeader = typeof header === "function" ? header(requestClose) : header;
  const renderedFooter = typeof footer === "function" ? footer(requestClose) : footer;

  const sheetNode = (
    <div
      className={`worldly-sheet-backdrop ${closing ? "is-closing" : ""}`}
      role="presentation"
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;
        if (Date.now() - openedAtRef.current < 280) return;
        requestClose();
      }}
    >
      <section
        ref={sheetRef}
        className={`worldly-bottom-sheet ${sheetClassName} ${closing ? "is-closing" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label={ariaLabel}
        aria-labelledby={labelledBy}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        onTouchCancel={onTouchEnd}
      >
        <div className="worldly-sheet-handle-zone" aria-hidden="true">
          <span className="worldly-sheet-handle" />
        </div>
        {renderedHeader && <div className="worldly-sheet-pinned-header">{renderedHeader}</div>}
        <div className="worldly-sheet-scroll" ref={bodyRef}>
          <div className="worldly-sheet-inner">{children}</div>
        </div>
        {renderedFooter && <div className="worldly-sheet-pinned-footer">{renderedFooter}</div>}
      </section>
    </div>
  );

  if (typeof document === "undefined") return sheetNode;
  return createPortal(sheetNode, document.body);
}

export function Modal({
  title,
  children,
  footer,
  onClose,
  sheetClassName = "",
}: {
  title: string;
  children: ReactNode;
  footer?: ReactNode | ((close: () => void) => ReactNode) | undefined;
  onClose: () => void;
  sheetClassName?: string | undefined;
}) {
  return (
    <SwipeSheet
      onClose={onClose}
      ariaLabel={title}
      sheetClassName={`worldly-modal-sheet ${sheetClassName}`}
      header={(close) => (
        <div className="worldly-modal-top">
          <h2 className="worldly-modal-title">{title}</h2>
          <button type="button" className="worldly-icon-button" aria-label="Close" onClick={close}>
            <X size={18} strokeWidth={2} />
          </button>
        </div>
      )}
      footer={footer}
    >
      {children}
    </SwipeSheet>
  );
}
