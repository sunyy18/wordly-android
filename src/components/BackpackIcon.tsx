import { memo } from "react";

export type BackpackMood = "idle" | "happy" | "sad";

export const BackpackIcon = memo(function BackpackIcon({
  size = 26,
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

  return (
    <svg
      className={`worldly-bp-svg is-${mood} is-${variant} ${packed ? "is-packed" : ""} ${className}`.trim()}
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
    >
      <g className="worldly-bp-body-group">
        {/* Top carry handle loop */}
        <path
          d="M24.5 13.5V10.5C24.5 7.46 26.96 5 30 5H34C37.04 5 39.5 7.46 39.5 10.5V13.5"
          stroke="currentColor"
          strokeWidth={isMascot ? 3.8 : 4.2}
          strokeLinecap="round"
        />

        {/* Side shoulder strap hints */}
        <path
          d="M12.5 28.5C9.5 29.8 8 33 8 37V44.5C8 46.8 9.6 48.6 12 49"
          stroke="currentColor"
          strokeWidth={isMascot ? 3.4 : 3.8}
          strokeLinecap="round"
          strokeOpacity="0.72"
        />
        <path
          d="M51.5 28.5C54.5 29.8 56 33 56 37V44.5C56 46.8 54.4 48.6 52 49"
          stroke="currentColor"
          strokeWidth={isMascot ? 3.4 : 3.8}
          strokeLinecap="round"
          strokeOpacity="0.72"
        />

        {/* Main rounded backpack shell */}
        <rect
          x="13"
          y="14"
          width="38"
          height="43"
          rx="14"
          fill="currentColor"
          fillOpacity={isMascot ? 0.14 : packed ? 0.16 : 0.05}
          stroke="currentColor"
          strokeWidth={isMascot ? 3.6 : 4}
        />

        {/* Animated top flap (lifts open slightly when dropping in / taking out) */}
        <g className="worldly-bp-flap">
          <path
            d="M14 25.5C14 18.6 19.6 14 26.5 14H37.5C44.4 14 50 18.6 50 25.5V26.5C50 28.8 48.2 30.6 45.9 30.6H18.1C15.8 30.6 14 28.8 14 26.5V25.5Z"
            fill="currentColor"
            fillOpacity={isMascot ? 0.2 : packed ? 0.24 : 0.1}
            stroke="currentColor"
            strokeWidth={isMascot ? 3.4 : 3.8}
            strokeLinejoin="round"
          />
          {/* Minimal flap clasp */}
          <rect
            x="29"
            y="28"
            width="6"
            height="5.2"
            rx="2.6"
            fill="currentColor"
          />
        </g>

        {/* Front rounded doodle pocket */}
        <rect
          x="19"
          y="34.5"
          width="26"
          height="18"
          rx="7.5"
          fill="currentColor"
          fillOpacity={isMascot ? 0.09 : 0.06}
          stroke="currentColor"
          strokeWidth={isMascot ? 2.8 : 3.1}
        />

        {/* Doodle Eyes & Expression inside Front Pocket */}
        {mood === "idle" && (
          <g className="worldly-bp-eyes-idle">
            {/* Left eye */}
            <g className="worldly-bp-eye-blink">
              <circle cx="26.5" cy="43.5" r={isMascot ? 4.2 : 3.9} fill="var(--background, #0d0d11)" stroke="currentColor" strokeWidth="2.1" />
              <g className="worldly-bp-pupils">
                <circle cx="26.5" cy="43.5" r={isMascot ? 2.05 : 2.15} fill="currentColor" />
                {isMascot && <circle cx="25.6" cy="42.4" r="0.8" fill="var(--background, #ffffff)" />}
              </g>
            </g>
            {/* Right eye */}
            <g className="worldly-bp-eye-blink">
              <circle cx="37.5" cy="43.5" r={isMascot ? 4.2 : 3.9} fill="var(--background, #0d0d11)" stroke="currentColor" strokeWidth="2.1" />
              <g className="worldly-bp-pupils">
                <circle cx="37.5" cy="43.5" r={isMascot ? 2.05 : 2.15} fill="currentColor" />
                {isMascot && <circle cx="36.6" cy="42.4" r="0.8" fill="var(--background, #ffffff)" />}
              </g>
            </g>
          </g>
        )}

        {mood === "happy" && (
          <g className="worldly-bp-eyes-happy">
            {/* Happy upturned ^ ^ doodle eyes */}
            <path
              d="M23 44.6C24.2 41.2 28.4 41.2 29.6 44.6"
              stroke="currentColor"
              strokeWidth={isMascot ? 3.1 : 3.4}
              strokeLinecap="round"
            />
            <path
              d="M34.4 44.6C35.6 41.2 39.8 41.2 41 44.6"
              stroke="currentColor"
              strokeWidth={isMascot ? 3.1 : 3.4}
              strokeLinecap="round"
            />
            {/* Happy little smile */}
            <path
              d="M29.4 48.2C30.8 49.9 33.2 49.9 34.6 48.2"
              stroke="currentColor"
              strokeWidth="2.3"
              strokeLinecap="round"
            />
          </g>
        )}

        {mood === "sad" && (
          <g className="worldly-bp-eyes-sad">
            {/* Drooping sad brows + soft downward eyes */}
            <path
              d="M23.2 41.4L29.2 39.8"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path
              d="M40.8 41.4L34.8 39.8"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <circle cx="26.5" cy="44.4" r="2.3" fill="currentColor" />
            <circle cx="37.5" cy="44.4" r="2.3" fill="currentColor" />
            {/* Little sad mouth */}
            <path
              d="M29.4 49.8C30.8 48.1 33.2 48.1 34.6 49.8"
              stroke="currentColor"
              strokeWidth="2.3"
              strokeLinecap="round"
            />
          </g>
        )}
      </g>
    </svg>
  );
});
