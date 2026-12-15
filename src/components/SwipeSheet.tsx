import { useEffect, useRef, useState, type ReactNode } from "react";
import { X } from "lucide-react";

export function SwipeSheet({
  children,
  onClose,
  ariaLabel,
  labelledBy,
  sheetClassName = "",
}: {
  children: ReactNode;
  onClose: () => void;
  ariaLabel?: string;
  labelledBy?: string;
  sheetClassName?: string;
}) {
  const [dragY, setDragY] = useState(0);
  const [dragging, setDragging] = useState(false);
  const startYRef = useRef<number | null>(null);
  const bodyRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const onTouchStart = (event: React.TouchEvent<HTMLElement>) => {
    const scrollTop = bodyRef.current?.scrollTop ?? 0;
    const isHandle = Boolean((event.target as HTMLElement | null)?.closest(".worldly-sheet-handle-zone"));
    if (isHandle || scrollTop <= 2) {
      startYRef.current = event.touches[0]?.clientY ?? null;
      setDragging(true);
    } else {
      startYRef.current = null;
    }
  };

  const onTouchMove = (event: React.TouchEvent<HTMLElement>) => {
    if (startYRef.current === null) return;
    const currentY = event.touches[0]?.clientY;
    if (currentY === undefined) return;
    const delta = currentY - startYRef.current;
    if (delta > 0) {
      setDragY(Math.min(260, delta));
    } else {
      setDragY(0);
    }
  };

  const onTouchEnd = () => {
    if (startYRef.current === null) return;
    startYRef.current = null;
    setDragging(false);
    if (dragY > 78) {
      setDragY(0);
      onClose();
    } else {
      setDragY(0);
    }
  };

  return (
    <div
      className="worldly-sheet-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className={`worldly-bottom-sheet ${dragging ? "is-dragging" : ""} ${sheetClassName}`}
        role="dialog"
        aria-modal="true"
        aria-label={ariaLabel}
        aria-labelledby={labelledBy}
        style={dragY > 0 ? { transform: `translate3d(0, ${dragY}px, 0)` } : undefined}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        onTouchCancel={onTouchEnd}
      >
        <div className="worldly-sheet-handle-zone" aria-hidden="true">
          <span className="worldly-sheet-handle" />
        </div>
        <div className="worldly-sheet-scroll" ref={bodyRef}>
          {children}
        </div>
      </section>
    </div>
  );
}

export function Modal({
  title,
  children,
  onClose,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
}) {
  return (
    <SwipeSheet onClose={onClose} ariaLabel={title} sheetClassName="worldly-modal-sheet">
      <div className="worldly-modal-top">
        <h2 className="worldly-modal-title">{title}</h2>
        <button type="button" className="worldly-icon-button" aria-label="Close" onClick={onClose}>
          <X size={20} />
        </button>
      </div>
      {children}
    </SwipeSheet>
  );
}
