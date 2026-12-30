import { memo } from "react";

export type BackpackMood = "idle" | "happy" | "sad";

export const BackpackIcon = memo(function BackpackIcon({
  size = 28,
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
  const sw = isMascot ? 2.4 : 2.55;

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
        {/* Clean top carry loop */}
        <path
          d="M19 11V8.5C19 6.01 21.01 4 23.5 4H24.5C26.99 4 29 6.01 29 8.5V11"
          stroke="currentColor"
          strokeWidth={sw}
          strokeLinecap="round"
        />

        {/* Classic airy dome-top backpack silhouette (unmistakable & light) */}
        <path
          d="M9.5 23.5C9.5 15.8 15.4 10.5 24 10.5C32.6 10.5 38.5 15.8 38.5 23.5V37.2C38.5 40.4 35.9 43 32.7 43H15.3C12.1 43 9.5 40.4 9.5 37.2V23.5Z"
          fill="currentColor"
          fillOpacity={isMascot ? 0.08 : packed ? 0.1 : 0.03}
          stroke="currentColor"
          strokeWidth={sw}
          strokeLinejoin="round"
        />

        {/* Graceful animated top flap seam + minimal center tab (lifts on add/remove) */}
        <g className="worldly-bp-flap">
          <path
            d="M10.2 21.2C14.2 23.4 18.9 24.4 24 24.4C29.1 24.4 33.8 23.4 37.8 21.2"
            stroke="currentColor"
            strokeWidth={sw * 0.9}
            strokeLinecap="round"
          />
          <path
            d="M24 22.8V26.2"
            stroke="currentColor"
            strokeWidth={sw}
            strokeLinecap="round"
          />
        </g>

        {/* Subtle bottom pocket stitch line */}
        <path
          d="M14.5 39.2H33.5"
          stroke="currentColor"
          strokeWidth={sw * 0.7}
          strokeLinecap="round"
          strokeOpacity="0.28"
        />

        {/* Crystal-Clear Expressive Doodle Eyes (Spacious & Effortlessly Readable) */}
        {mood === "idle" && (
          <g className="worldly-bp-eyes-idle">
            <g className="worldly-bp-pupils">
              <g className="worldly-bp-eye-blink">
                <ellipse cx="19" cy="32.2" rx="2.15" ry="2.65" fill="currentColor" />
                {isMascot && <circle cx="18.3" cy="31.2" r="0.65" fill="var(--background, #0d0d11)" />}
              </g>
              <g className="worldly-bp-eye-blink">
                <ellipse cx="29" cy="32.2" rx="2.15" ry="2.65" fill="currentColor" />
                {isMascot && <circle cx="28.3" cy="31.2" r="0.65" fill="var(--background, #0d0d11)" />}
              </g>
            </g>
          </g>
        )}

        {mood === "happy" && (
          <g className="worldly-bp-eyes-happy">
            {/* Joyful upturned ^ ^ doodle eyes */}
            <path
              d="M16.2 32.8C17.2 30.1 20.8 30.1 21.8 32.8"
              stroke="currentColor"
              strokeWidth={sw}
              strokeLinecap="round"
            />
            <path
              d="M26.2 32.8C27.2 30.1 30.8 30.1 31.8 32.8"
              stroke="currentColor"
              strokeWidth={sw}
              strokeLinecap="round"
            />
            {/* Happy little smile */}
            <path
              d="M21.8 35.8C23 37.3 25 37.3 26.2 35.8"
              stroke="currentColor"
              strokeWidth={sw * 0.82}
              strokeLinecap="round"
            />
          </g>
        )}

        {mood === "sad" && (
          <g className="worldly-bp-eyes-sad">
            {/* Soft sad eyes + tiny downturned mouth */}
            <path
              d="M16.5 30.3L21 29.2"
              stroke="currentColor"
              strokeWidth={sw * 0.8}
              strokeLinecap="round"
            />
            <path
              d="M31.5 30.3L27 29.2"
              stroke="currentColor"
              strokeWidth={sw * 0.8}
              strokeLinecap="round"
            />
            <circle cx="19" cy="32.9" r="1.9" fill="currentColor" />
            <circle cx="29" cy="32.9" r="1.9" fill="currentColor" />
            <path
              d="M21.8 37.4C23 35.9 25 35.9 26.2 37.4"
              stroke="currentColor"
              strokeWidth={sw * 0.82}
              strokeLinecap="round"
            />
          </g>
        )}
      </g>
    </svg>
  );
});
