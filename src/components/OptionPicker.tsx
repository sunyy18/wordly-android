import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown, Search, X } from "lucide-react";

export interface OptionPickerItem {
  value: string;
  label: string;
  note?: string;
}

declare global {
  interface Window {
    __wordlyClosePicker?: () => boolean;
  }
}

export function OptionPicker({
  title,
  ariaLabel,
  value,
  options,
  onChange,
  variant = "compact",
  searchable = false,
}: {
  title: string;
  ariaLabel?: string;
  value: string;
  options: readonly OptionPickerItem[];
  onChange: (nextValue: string) => void;
  variant?: "compact" | "field";
  searchable?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const [search, setSearch] = useState("");
  const closeTimerRef = useRef<number | null>(null);

  const closeAnimated = useCallback(() => {
    if (!open || closing) return;
    setClosing(true);
    closeTimerRef.current = window.setTimeout(() => {
      closeTimerRef.current = null;
      setOpen(false);
      setClosing(false);
      setSearch("");
    }, 155);
  }, [open, closing]);

  const activeOption = useMemo(
    () => options.find((item) => item.value === value) ?? options[0],
    [options, value],
  );

  const filteredOptions = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        (item.note && item.note.toLowerCase().includes(q)),
    );
  }, [options, search]);

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.classList.toggle("worldly-picker-open", open && !closing);
    return () => {
      document.documentElement.classList.remove("worldly-picker-open");
    };
  }, [open, closing]);

  useEffect(() => {
    if (!open || typeof window === "undefined") return;
    const closeFn = () => {
      closeAnimated();
      return true;
    };
    window.__wordlyClosePicker = closeFn;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeAnimated();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      if (window.__wordlyClosePicker === closeFn) {
        delete window.__wordlyClosePicker;
      }
    };
  }, [open, closeAnimated]);

  useEffect(() => () => {
    if (closeTimerRef.current !== null) window.clearTimeout(closeTimerRef.current);
  }, []);

  const showSearch = searchable || options.length > 18;

  const popup =
    open && typeof document !== "undefined"
      ? createPortal(
          <div
            className={`worldly-picker-backdrop ${closing ? "is-closing" : ""}`}
            role="presentation"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) closeAnimated();
            }}
          >
            <section
              className={`worldly-picker-card ${closing ? "is-closing" : ""}`}
              role="dialog"
              aria-modal="true"
              aria-label={ariaLabel ?? title}
            >
              <div className="worldly-picker-head">
                <h3>{title}</h3>
                <button type="button" className="worldly-picker-close" aria-label="Close" onClick={closeAnimated}>
                  <X size={17} strokeWidth={2.2} />
                </button>
              </div>
              {showSearch && (
                <label className="worldly-picker-search">
                  <Search size={15} />
                  <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder={`Search ${title.toLowerCase()}…`}
                    aria-label={`Search ${title}`}
                  />
                  {search && (
                    <button type="button" aria-label="Clear" onClick={() => setSearch("")}>
                      <X size={14} />
                    </button>
                  )}
                </label>
              )}
              <div className="worldly-picker-list" role="listbox" aria-label={ariaLabel ?? title}>
                {filteredOptions.length > 0 ? (
                  <>
                  {filteredOptions.slice(0, 80).map((item) => {
                    const selected = item.value === value;
                    return (
                      <button
                        type="button"
                        key={item.value}
                        role="option"
                        aria-selected={selected}
                        className={`worldly-picker-option ${selected ? "is-selected" : ""}`}
                        onClick={() => {
                          onChange(item.value);
                          closeAnimated();
                        }}
                      >
                        <span className="worldly-picker-option-copy">
                          <strong>{item.label}</strong>
                          {item.note && <small>{item.note}</small>}
                        </span>
                        <span className="worldly-picker-check" aria-hidden="true">
                          {selected && <Check size={15} strokeWidth={2.7} />}
                        </span>
                      </button>
                    );
                  })}
                  {filteredOptions.length > 80 && (
                    <p className="worldly-picker-empty">Showing top 80 of {filteredOptions.length} — type above to search all.</p>
                  )}
                  </>
                ) : (
                  <p className="worldly-picker-empty">No matching options.</p>
                )}
              </div>
            </section>
          </div>,
          document.body,
        )
      : null;

  return (
    <>
      <button
        type="button"
        className={`worldly-picker-trigger ${variant === "field" ? "is-field" : "is-compact"} ${open && !closing ? "is-open" : ""}`}
        aria-haspopup="listbox"
        aria-expanded={open && !closing}
        aria-label={ariaLabel ?? title}
        onClick={() => {
          if (closeTimerRef.current !== null) {
            window.clearTimeout(closeTimerRef.current);
            closeTimerRef.current = null;
          }
          setClosing(false);
          setOpen(true);
        }}
      >
        <span className="worldly-picker-trigger-label">{activeOption?.label ?? value}</span>
        <ChevronDown size={15} strokeWidth={2.2} className="worldly-picker-trigger-icon" />
      </button>
      {popup}
    </>
  );
}
