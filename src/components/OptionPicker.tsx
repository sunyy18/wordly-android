import { useEffect, useMemo, useState } from "react";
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
  const [search, setSearch] = useState("");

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
    if (!open || typeof window === "undefined") return;
    const closeFn = () => {
      setOpen(false);
      setSearch("");
      return true;
    };
    window.__wordlyClosePicker = closeFn;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeFn();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      if (window.__wordlyClosePicker === closeFn) {
        delete window.__wordlyClosePicker;
      }
    };
  }, [open]);

  const showSearch = searchable || options.length > 18;

  const popup =
    open && typeof document !== "undefined"
      ? createPortal(
          <div
            className="worldly-picker-backdrop"
            role="presentation"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                setOpen(false);
                setSearch("");
              }
            }}
          >
            <section
              className="worldly-picker-card"
              role="dialog"
              aria-modal="true"
              aria-label={title}
            >
              <header className="worldly-picker-head">
                <h3>{title}</h3>
                <button
                  type="button"
                  className="worldly-picker-close"
                  aria-label="Close options"
                  onClick={() => {
                    setOpen(false);
                    setSearch("");
                  }}
                >
                  <X size={18} />
                </button>
              </header>

              {showSearch && (
                <label className="worldly-picker-search">
                  <Search size={16} />
                  <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder={`Search ${title.toLowerCase()}…`}
                    aria-label={`Search ${title}`}
                  />
                  {search && (
                    <button
                      type="button"
                      aria-label="Clear filter"
                      onClick={() => setSearch("")}
                    >
                      <X size={15} />
                    </button>
                  )}
                </label>
              )}

              <div className="worldly-picker-list" role="listbox" aria-label={title}>
                {filteredOptions.map((item) => {
                  const selected = item.value === value;
                  return (
                    <button
                      type="button"
                      role="option"
                      aria-selected={selected}
                      key={item.value}
                      className={`worldly-picker-option ${selected ? "is-selected" : ""}`}
                      onClick={() => {
                        onChange(item.value);
                        setOpen(false);
                        setSearch("");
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
                {filteredOptions.length === 0 && (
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
        className={`worldly-picker-trigger is-${variant}`}
        aria-label={ariaLabel ?? title}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen(true)}
      >
        <span className="worldly-picker-trigger-label">{activeOption?.label ?? value}</span>
        <ChevronDown size={16} strokeWidth={2.1} className="worldly-picker-trigger-icon" aria-hidden="true" />
      </button>
      {popup}
    </>
  );
}
