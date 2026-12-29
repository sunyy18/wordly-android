import type { SVGProps } from "react";

export type AppIconProps = Omit<SVGProps<SVGSVGElement>, "size"> & {
  size?: number | string | undefined;
  strokeWidth?: number | string | undefined;
  filled?: boolean | undefined;
};

function SvgBase({
  size = 20,
  className,
  children,
  filled: _filled,
  strokeWidth: _strokeWidth,
  ...rest
}: AppIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden={rest["aria-label"] ? undefined : true}
      {...rest}
    >
      {children}
    </svg>
  );
}

/** Typographic "Aa" glyph — replaces Sparkles for Everyday English. */
export function TextAaIcon({ strokeWidth = 1.75, ...props }: AppIconProps) {
  return (
    <SvgBase {...props}>
      <path
        d="M3.2 17.5L7.6 6.5L12 17.5M4.8 13.8H10.4"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M15.1 12.1C15.5 11.2 16.4 10.6 17.6 10.6C19.2 10.6 20.3 11.6 20.3 13.3V17.5"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M20.3 14.3H17.3C15.7 14.3 14.7 15 14.7 16C14.7 17 15.6 17.7 17.1 17.7C18.5 17.7 19.7 17 20.3 16"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </SvgBase>
  );
}

/** Minimal open book with subtle text lines — replaces Sparkles fallback on Explore. */
export function OpenPageIcon({ strokeWidth = 1.75, ...props }: AppIconProps) {
  return (
    <SvgBase {...props}>
      <path
        d="M3.5 6.5C3.5 5.67 4.17 5 5 5H9.2C10.75 5 12 6.25 12 7.8V19C11.2 18.2 10.1 17.7 8.9 17.7H5C4.17 17.7 3.5 17.03 3.5 16.2V6.5Z"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
      <path
        d="M20.5 6.5C20.5 5.67 19.83 5 19 5H14.8C13.25 5 12 6.25 12 7.8V19C12.8 18.2 13.9 17.7 15.1 17.7H19C19.83 17.7 20.5 17.03 20.5 16.2V6.5Z"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
      <path d="M6.3 9.2H9.3M6.3 12.2H9.3M14.7 9.2H17.7M14.7 12.2H17.7" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    </SvgBase>
  );
}

/** Clean "i" circle badge — replaces Sparkles inside informational toasts. */
export function InfoCircleIcon({ strokeWidth = 1.9, ...props }: AppIconProps) {
  return (
    <SvgBase {...props}>
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth={strokeWidth} />
      <path d="M12 11.2V16" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
      <circle cx="12" cy="8.1" r="1" fill="currentColor" />
    </SvgBase>
  );
}

/** Minimal pen nib + baseline — replaces Sparkles on Fill blanks tab. */
export function PenLineIcon({ strokeWidth = 1.75, ...props }: AppIconProps) {
  return (
    <SvgBase {...props}>
      <path
        d="M15.4 4.4L19.6 8.6L9.4 18.8L4.5 19.5L5.2 14.6L15.4 4.4Z"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M13.2 6.6L17.4 10.8" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
      <path d="M12.8 19.5H20" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    </SvgBase>
  );
}

/** Clean document lines — replaces Sparkles on Easy common example box. */
export function NoteTextIcon({ strokeWidth = 1.75, ...props }: AppIconProps) {
  return (
    <SvgBase {...props}>
      <rect x="4.5" y="3.5" width="15" height="17" rx="3" stroke="currentColor" strokeWidth={strokeWidth} />
      <path d="M8.5 8.5H15.5M8.5 12H15.5M8.5 15.5H12.5" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    </SvgBase>
  );
}

/** Balanced scales — replaces Brain on Word mastery. */
export function ScalesIcon({ strokeWidth = 1.75, ...props }: AppIconProps) {
  return (
    <SvgBase {...props}>
      <path d="M12 4.5V19.5M8.5 19.5H15.5M5 7.5H19" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
      <path
        d="M6.2 7.5L3.8 13.2C3.8 14.5 5 15.4 6.2 15.4C7.4 15.4 8.6 14.5 8.6 13.2L6.2 7.5Z"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
      <path
        d="M17.8 7.5L15.4 13.2C15.4 14.5 16.6 15.4 17.8 15.4C19 15.4 20.2 14.5 20.2 13.2L17.8 7.5Z"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
    </SvgBase>
  );
}

/** Stacked book spines — replaces Gem on Advanced English category. */
export function BooksIcon({ strokeWidth = 1.75, ...props }: AppIconProps) {
  return (
    <SvgBase {...props}>
      <rect x="3.5" y="4.5" width="4.2" height="15" rx="1.1" stroke="currentColor" strokeWidth={strokeWidth} />
      <rect x="9.6" y="4.5" width="4.2" height="15" rx="1.1" stroke="currentColor" strokeWidth={strokeWidth} />
      <path
        d="M15.8 5.9L19.6 4.9C20.2 4.75 20.8 5.1 20.95 5.7L21.9 18.2C22.02 18.8 21.65 19.35 21.05 19.48L17.2 20.2C16.6 20.32 16 19.95 15.88 19.35L14.95 7.25C14.84 6.62 15.2 6.06 15.8 5.9Z"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
      <path d="M3.5 15.5H7.7M9.6 8.2H13.8" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    </SvgBase>
  );
}

/** Minimal stopwatch dial — replaces Flame on Timed sprint. */
export function TimerIcon({ strokeWidth = 1.75, ...props }: AppIconProps) {
  return (
    <SvgBase {...props}>
      <circle cx="12" cy="13.2" r="7.3" stroke="currentColor" strokeWidth={strokeWidth} />
      <path d="M9.6 3.5H14.4M12 3.5V5.9M12 9.8V13.2L14.5 14.8" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </SvgBase>
  );
}

/** Minimal typographic double quotes — replaces Flame on Modern Slang & Expressions. */
export function QuotesIcon({ strokeWidth = 1.75, ...props }: AppIconProps) {
  return (
    <SvgBase {...props}>
      <path
        d="M9.8 11.4H6.2C5.5 11.4 5 10.9 5 10.2V8.2C5 7.5 5.5 7 6.2 7H8.8C9.5 7 10 7.5 10 8.2V12.6C10 15.2 8.4 17 6 17.5"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M18.8 11.4H15.2C14.5 11.4 14 10.9 14 10.2V8.2C14 7.5 14.5 7 15.2 7H17.8C18.5 7 19 7.5 19 8.2V12.6C19 15.2 17.4 17 15 17.5"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </SvgBase>
  );
}

/** Bottom nav Home icon (Phosphor-style regular / fill contrast). */
export function NavHomeIcon({ filled = false, strokeWidth = 2.15, ...props }: AppIconProps) {
  if (filled) {
    return (
      <SvgBase {...props}>
        <path
          fill="currentColor"
          d="M12.7 3.3a1.05 1.05 0 0 0-1.4 0l-7.6 6.8a1.1 1.1 0 0 0-.36.82V19a2 2 0 0 0 2 2h4.1v-5.2a1.2 1.2 0 0 1 1.2-1.2h2.72a1.2 1.2 0 0 1 1.2 1.2V21h4.1a2 2 0 0 0 2-2v-8.08a1.1 1.1 0 0 0-.36-.82L12.7 3.3Z"
        />
      </SvgBase>
    );
  }
  return (
    <SvgBase {...props}>
      <path
        d="M4.2 10.5L11.2 4.15C11.66 3.74 12.34 3.74 12.8 4.15L19.8 10.5C20.06 10.74 20.2 11.07 20.2 11.42V18.8C20.2 19.68 19.48 20.4 18.6 20.4H14.5V15.4C14.5 14.85 14.05 14.4 13.5 14.4H10.5C9.95 14.4 9.5 14.85 9.5 15.4V20.4H5.4C4.52 20.4 3.8 19.68 3.8 18.8V11.42C3.8 11.07 3.94 10.74 4.2 10.5Z"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
    </SvgBase>
  );
}

/** Bottom nav Explore magnifying glass icon (regular / bold-fill contrast). */
export function NavExploreIcon({ filled = false, strokeWidth = 2.25, ...props }: AppIconProps) {
  if (filled) {
    return (
      <SvgBase {...props}>
        <path
          fill="currentColor"
          fillRule="evenodd"
          clipRule="evenodd"
          d="M10.7 3.2a7.5 7.5 0 1 0 4.46 13.53l3.64 3.64a1.35 1.35 0 0 0 1.91-1.91l-3.64-3.64A7.5 7.5 0 0 0 10.7 3.2Zm0 3.2a4.3 4.3 0 1 0 0 8.6 4.3 4.3 0 0 0 0-8.6Z"
        />
      </SvgBase>
    );
  }
  return (
    <SvgBase {...props}>
      <circle cx="10.7" cy="10.7" r="6.45" stroke="currentColor" strokeWidth={strokeWidth} />
      <path d="M15.45 15.45L19.6 19.6" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    </SvgBase>
  );
}

/** Bottom nav Practice stacked flashcard deck icon (regular / fill contrast). */
export function NavPracticeIcon({ filled = false, strokeWidth = 2.15, ...props }: AppIconProps) {
  if (filled) {
    return (
      <SvgBase {...props}>
        <path
          fill="currentColor"
          opacity="0.38"
          d="M9.8 3.2h7.6A3.4 3.4 0 0 1 20.8 6.6v7.6a3 3 0 0 1-2.2 2.9V9.6a4.4 4.4 0 0 0-4.4-4.4H6.9a3 3 0 0 1 2.9-2Z"
        />
        <path
          fill="currentColor"
          fillRule="evenodd"
          clipRule="evenodd"
          d="M6.4 6.8h7.8a3.2 3.2 0 0 1 3.2 3.2v7.6a3.2 3.2 0 0 1-3.2 3.2H6.4a3.2 3.2 0 0 1-3.2-3.2V10a3.2 3.2 0 0 1 3.2-3.2Zm1.1 5a.9.9 0 0 0 0 1.8h5.6a.9.9 0 0 0 0-1.8H7.5Zm0 3.5a.9.9 0 0 0 0 1.8h3.4a.9.9 0 0 0 0-1.8H7.5Z"
        />
      </SvgBase>
    );
  }
  return (
    <SvgBase {...props}>
      <rect x="3.5" y="7" width="13.5" height="13.5" rx="3.2" stroke="currentColor" strokeWidth={strokeWidth} />
      <path
        d="M7.5 6.8V5.9C7.5 4.46 8.66 3.3 10.1 3.3H17.3C19.07 3.3 20.5 4.73 20.5 6.5V13.7C20.5 15.14 19.34 16.3 17.9 16.3H17"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M7.3 12.2H13.2M7.3 15.3H11" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" />
    </SvgBase>
  );
}

/** Bottom nav Profile person icon (regular / fill contrast). */
export function NavProfileIcon({ filled = false, strokeWidth = 2.15, ...props }: AppIconProps) {
  if (filled) {
    return (
      <SvgBase {...props}>
        <circle cx="12" cy="8.2" r="4" fill="currentColor" />
        <path
          fill="currentColor"
          d="M4.6 19.6c0-3.45 3.31-6.1 7.4-6.1s7.4 2.65 7.4 6.1a1.1 1.1 0 0 1-1.1 1.1H5.7a1.1 1.1 0 0 1-1.1-1.1Z"
        />
      </SvgBase>
    );
  }
  return (
    <SvgBase {...props}>
      <circle cx="12" cy="8.2" r="3.6" stroke="currentColor" strokeWidth={strokeWidth} />
      <path
        d="M5 19.5C5 16.35 8.13 13.9 12 13.9C15.87 13.9 19 16.35 19 19.5"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
    </SvgBase>
  );
}

/** Editorial bookmark ribbon icon (regular / fill contrast for Home reel). */
export function BookmarkMarkIcon({ filled = false, strokeWidth = 1.85, ...props }: AppIconProps) {
  if (filled) {
    return (
      <SvgBase {...props}>
        <path
          fill="currentColor"
          d="M6.4 3.5A1.9 1.9 0 0 0 4.5 5.4v14.85a.75.75 0 0 0 1.2.6L12 16.1l6.3 4.75a.75.75 0 0 0 1.2-.6V5.4a1.9 1.9 0 0 0-1.9-1.9H6.4Z"
        />
      </SvgBase>
    );
  }
  return (
    <SvgBase {...props}>
      <path
        d="M6.4 4.1H17.6C18.32 4.1 18.9 4.68 18.9 5.4V19.65L12 14.9L5.1 19.65V5.4C5.1 4.68 5.68 4.1 6.4 4.1Z"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
    </SvgBase>
  );
}
