import { memo } from "react";

export type BackpackMood = "idle" | "happy" | "sad";

export const BackpackIcon = memo(function BackpackIcon({
  size = 30,
  mood = "idle",
  packed = false,
  variant = "minimal",
  className = "",
}: {
  size?: number;
  mood?: BackpackMood;
  packed?: boolean;
  variant?: "minimal" | "mascot";
  className?: string;
}) {
  const isMascot = variant === "mascot";
  const sw = isMascot ? 2.6 : 2.8;

  return (
    <svg
      className={`worldly-bp-svg is-${mood} is-${variant} ${packed ? "is-packed" : ""} ${className}`.trim()}
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
    >
      <g className="worldly-bp-body-group">
        {/* Clean top carry handle arch */}
        <path
          d="M18.2 11V8.4C18.2 5.64 20.6 3.6 24 3.6C27.4 3.6 29.8 5.64 29.8 8.4V11"
          stroke="currentColor"
          strokeWidth={sw}
          strokeLinecap="round"
        />

        {/* Minimal outer side-pocket silhouettes (outside body only — keeps interior 100% clean) */}
        <path
          d="M9.6 26.5C7 27.3 5.6 29.6 5.6 32.6V35.8C5.6 38 7.1 39.6 9.6 40"
          stroke="currentColor"
          strokeWidth={sw * 0.92}
          strokeLinecap="round"
          strokeOpacity="0.82"
        />
        <path
          d="M38.4 26.5C41 27.3 42.4 29.6 42.4 32.6V35.8C42.4 38 40.9 39.6 38.4 40"
          stroke="currentColor"
          strokeWidth={sw * 0.92}
          strokeLinecap="round"
          strokeOpacity="0.82"
        />

        {/* Spotless modern rounded-dome backpack shell — ZERO extra internal lines */}
        <path
          d="M9.8 22.8C9.8 14.9 15.6 10.6 24 10.6C32.4 10.6 38.2 14.9 38.2 22.8V36.6C38.2 40.1 35.3 43 31.8 43H16.2C12.7 43 9.8 40.1 9.8 36.6V22.8Z"
          fill="currentColor"
          fillOpacity={isMascot ? 0.1 : packed ? 0.11 : 0.04}
          stroke="currentColor"
          strokeWidth={sw}
          strokeLinejoin="round"
        />

        {/* Crystal-Clear Expressive Blinking Doodle Eyes */}
        {mood === "idle" && (
          <g className="worldly-bp-pupils">
            <g className="worldly-bp-eye-blink">
              <ellipse cx="18.6" cy="26.8" rx="2.75" ry="3.7" fill="currentColor" />
              <ellipse cx="29.4" cy="26.8" rx="2.75" ry="3.7" fill="currentColor" />
              {isMascot && (
                <>
                  <circle cx="17.7" cy="25.4" r="0.9" fill="var(--background, #0d0d11)" />
                  <circle cx="28.5" cy="25.4" r="0.9" fill="var(--background, #0d0d11)" />
                </>
              )}
            </g>
          </g>
        )}

        {mood === "happy" && (
          <g className="worldly-bp-eyes-happy">
            <path
              d="M15 27.6C16.3 23.9 20.9 23.9 22.2 27.6"
              stroke="currentColor"
              strokeWidth={sw}
              strokeLinecap="round"
            />
            <path
              d="M25.8 27.6C27.1 23.9 31.7 23.9 33 27.6"
              stroke="currentColor"
              strokeWidth={sw}
              strokeLinecap="round"
            />
            <path
              d="M21 32.4C22.6 34.4 25.4 34.4 27 32.4"
              stroke="currentColor"
              strokeWidth={sw * 0.85}
              strokeLinecap="round"
            />
          </g>
        )}

        {mood === "sad" && (
          <g className="worldly-bp-eyes-sad">
            <path
              d="M15.6 24L20.8 22.6"
              stroke="currentColor"
              strokeWidth={sw * 0.84}
              strokeLinecap="round"
            />
            <path
              d="M32.4 24L27.2 22.6"
              stroke="currentColor"
              strokeWidth={sw * 0.84}
              strokeLinecap="round"
            />
            <circle cx="18.6" cy="27.8" r="2.35" fill="currentColor" />
            <circle cx="29.4" cy="27.8" r="2.35" fill="currentColor" />
            <path
              d="M21 34.2C22.6 32.2 25.4 32.2 27 34.2"
              stroke="currentColor"
              strokeWidth={sw * 0.85}
              strokeLinecap="round"
            />
          </g>
        )}
      </g>
    </svg>
  );
});
