export type ExploreIconKind = "daily" | "slang" | "work" | "feelings" | "study" | "levelup" | "mywords";

export function ExploreColoredIcon({
  kind,
  size = 28,
}: {
  kind: ExploreIconKind;
  size?: number;
}) {
  switch (kind) {
    case "daily":
      return (
        <svg className="worldly-colored-topic-svg is-sky" width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="wlIconSky" x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#0284C7" />
            </linearGradient>
          </defs>
          <path d="M5 9.5C5 6.46 7.46 4 10.5 4h11C24.54 4 27 6.46 27 9.5v8.5c0 3.04-2.46 5.5-5.5 5.5H14l-5.6 4.1c-.78.57-1.9.01-1.9-.96V23.2C5.56 22.17 5 20.66 5 18V9.5Z" fill="url(#wlIconSky)" />
          <circle cx="11.5" cy="13.75" r="1.75" fill="#FFFFFF" />
          <circle cx="16" cy="13.75" r="1.75" fill="#FFFFFF" />
          <circle cx="20.5" cy="13.75" r="1.75" fill="#FFFFFF" />
        </svg>
      );
    case "slang":
      return (
        <svg className="worldly-colored-topic-svg is-amber" width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="wlIconFlameOuter" x1="16" y1="3" x2="16" y2="29" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FACC15" />
              <stop offset="48%" stopColor="#F97316" />
              <stop offset="100%" stopColor="#DC2626" />
            </linearGradient>
            <linearGradient id="wlIconFlameCore" x1="16" y1="14" x2="16" y2="27" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="100%" stopColor="#FB923C" />
            </linearGradient>
          </defs>
          <path d="M16.8 3.2C17.7 7.6 21.8 10.4 23.2 14.9C24.5 13.5 25.4 11.6 25.4 9.7C28.1 12.7 29.4 16.5 28.6 20.6C27.7 25.7 22.8 29.5 16.3 29.5C9.7 29.5 4.8 25.3 4.6 19.4C4.4 14.9 7.3 11.3 10.7 8.5C10.4 10.9 11.2 13.1 12.6 14.2C12.2 9.5 14.1 5.7 16.8 3.2Z" fill="url(#wlIconFlameOuter)" />
          <path d="M16.3 13.8C17.4 16.8 20.6 18.8 21.5 22.1C22.4 25.4 20.1 28.1 16.3 28.1C12.4 28.1 10.2 25.4 10.8 21.9C11.4 18.8 13.9 16.7 16.3 13.8Z" fill="url(#wlIconFlameCore)" />
        </svg>
      );
    case "work":
      return (
        <svg className="worldly-colored-topic-svg is-indigo" width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="wlIconIndigo" x1="4" y1="7" x2="28" y2="28" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#818CF8" />
              <stop offset="100%" stopColor="#4F46E5" />
            </linearGradient>
          </defs>
          <path d="M11.5 8.5V7.2C11.5 5.71 12.71 4.5 14.2 4.5h3.6c1.49 0 2.7 1.21 2.7 2.7v1.3" stroke="#6366F1" strokeWidth="2.6" strokeLinecap="round" />
          <rect x="4" y="8.5" width="24" height="19" rx="5" fill="url(#wlIconIndigo)" />
          <path d="M4 15.5h24" stroke="#FFFFFF" strokeOpacity="0.28" strokeWidth="1.6" />
          <rect x="13" y="13.8" width="6" height="3.6" rx="1.4" fill="#FFFFFF" />
        </svg>
      );
    case "feelings":
      return (
        <svg className="worldly-colored-topic-svg is-rose" width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="wlIconRose" x1="5" y1="5" x2="27" y2="28" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FB7185" />
              <stop offset="100%" stopColor="#E11D48" />
            </linearGradient>
          </defs>
          <path d="M16 27.6c-.45 0-.9-.16-1.26-.46C9.3 22.65 4 18.2 4 12.1 4 7.75 7.42 4.5 11.4 4.5c2.25 0 4.03 1.05 4.6 2.15.57-1.1 2.35-2.15 4.6-2.15 3.98 0 7.4 3.25 7.4 7.6 0 6.1-5.3 10.55-10.74 15.04-.36.3-.81.46-1.26.46Z" fill="url(#wlIconRose)" />
          <path d="M9.8 9.2c-1.15.72-1.92 1.92-2.05 3.3" stroke="#FFFFFF" strokeOpacity="0.52" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case "study":
      return (
        <svg className="worldly-colored-topic-svg is-emerald" width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="wlIconEmerald" x1="3" y1="6" x2="29" y2="27" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#34D399" />
              <stop offset="100%" stopColor="#059669" />
            </linearGradient>
          </defs>
          <path d="M16 5.5 3.5 11.8 16 18.1l12.5-6.3L16 5.5Z" fill="url(#wlIconEmerald)" />
          <path d="M8.5 15.8v6.1c0 1.4 3.36 3.6 7.5 3.6s7.5-2.2 7.5-3.6v-6.1L16 19.6l-7.5-3.8Z" fill="#059669" />
          <path d="M27 13v7.5" stroke="#10B981" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="27" cy="21.5" r="1.9" fill="#34D399" />
        </svg>
      );
    case "levelup":
      return (
        <svg className="worldly-colored-topic-svg is-violet" width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="wlIconViolet" x1="6" y1="3" x2="26" y2="27" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#C084FC" />
              <stop offset="100%" stopColor="#7C3AED" />
            </linearGradient>
          </defs>
          <path d="M16 3.5c-5.38 0-9.75 4.28-9.75 9.56 0 3.31 1.72 6.23 4.35 7.94.55.36.9.98.9 1.65V24c0 1.1.9 2 2 2h5c1.1 0 2-.9 2-2v-1.35c0-.67.35-1.29.9-1.65 2.63-1.71 4.35-4.63 4.35-7.94C25.75 7.78 21.38 3.5 16 3.5Z" fill="url(#wlIconViolet)" />
          <rect x="12.2" y="27.2" width="7.6" height="2.4" rx="1.2" fill="#8B5CF6" />
          <path d="M16 9.5v5.5m-2.75-2.75h5.5" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case "mywords":
    default:
      return (
        <svg className="worldly-colored-topic-svg is-teal" width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="wlIconTeal" x1="6" y1="4" x2="26" y2="28" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#2DD4BF" />
              <stop offset="100%" stopColor="#0D9488" />
            </linearGradient>
          </defs>
          <path d="M8.5 4.5h15c1.66 0 3 1.34 3 3v19.2c0 1.04-1.15 1.66-2.02 1.09L16 22.3l-8.48 5.49c-.87.57-2.02-.05-2.02-1.09V7.5c0-1.66 1.34-3 3-3Z" fill="url(#wlIconTeal)" />
          <path d="M12.5 11.5h7M12.5 15.5h4.5" stroke="#FFFFFF" strokeWidth="2.1" strokeLinecap="round" />
        </svg>
      );
  }
}

export function ReelStreakFlameIcon({ size = 20, active = true }: { size?: number; active?: boolean }) {
  return (
    <svg
      className={`worldly-reel-flame-svg ${active ? "is-lit" : "is-idle"}`}
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="wlReelFireOuter" x1="32" y1="6" x2="32" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FACC15" />
          <stop offset="48%" stopColor="#F97316" />
          <stop offset="100%" stopColor="#DC2626" />
        </linearGradient>
        <linearGradient id="wlReelFireMid" x1="32" y1="18" x2="32" y2="57" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="55%" stopColor="#FB923C" />
          <stop offset="100%" stopColor="#EA580C" />
        </linearGradient>
        <linearGradient id="wlReelFireCore" x1="32" y1="30" x2="32" y2="55" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#FDE047" />
        </linearGradient>
      </defs>
      <g className="worldly-reel-flame-outer">
        <path
          d="M33.2 7.5C34.8 15.8 42.5 21 45.2 29.5C47.7 26.8 49.4 23.2 49.4 19.6C54.6 25.4 57 32.6 55.6 40.3C53.9 50.1 44.5 57.5 32.4 57.5C19.8 57.5 10.6 49.4 10.2 38.2C9.9 29.7 15.4 22.8 21.8 17.6C21.2 22.1 22.7 26.2 25.4 28.4C24.7 19.4 28.2 12.2 33.2 7.5Z"
          fill="url(#wlReelFireOuter)"
        />
      </g>
      <g className="worldly-reel-flame-mid">
        <path
          d="M32.4 20.5C34.5 26.8 41.2 30.8 43.2 37.8C45.3 45.1 40.4 53.6 32.3 53.6C24 53.6 18.8 46.7 19.9 38.6C20.8 32.1 26.9 27.6 32.4 20.5Z"
          fill="url(#wlReelFireMid)"
        />
      </g>
      <g className="worldly-reel-flame-core">
        <path
          d="M32.2 33.5C34.1 37.5 38 40.8 38.1 45.5C38.2 49.8 35.6 52.8 32.1 52.8C28.5 52.8 25.9 49.7 26.2 45.4C26.5 41 29.8 37.8 32.2 33.5Z"
          fill="url(#wlReelFireCore)"
        />
      </g>
    </svg>
  );
}
export function StreakMiniFlameIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="wlMiniFireOuter" x1="16" y1="3" x2="16" y2="29" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="55%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#FFEDD5" />
        </linearGradient>
        <linearGradient id="wlMiniFireCore" x1="16" y1="13" x2="16" y2="26" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FACC15" />
          <stop offset="100%" stopColor="#EA580C" />
        </linearGradient>
      </defs>
      <path
        d="M16.7 3.2C17.6 7.4 21.4 10.2 22.8 14.5C24.1 13.1 25 11.2 25 9.4C27.5 12.3 28.8 16 28 19.9C27.1 24.9 22.5 28.6 16.2 28.6C9.9 28.6 5.2 24.5 5 18.8C4.8 14.5 7.6 11 10.8 8.3C10.5 10.6 11.3 12.7 12.6 13.8C12.3 9.2 14.1 5.6 16.7 3.2Z"
        fill="url(#wlMiniFireOuter)"
      />
      <path
        d="M16.2 14.2C17.2 16.9 19.8 18.7 20.6 21.6C21.3 24.5 19.4 26.8 16.2 26.8C12.9 26.8 11.1 24.5 11.6 21.5C12.1 18.7 14.2 16.8 16.2 14.2Z"
        fill="url(#wlMiniFireCore)"
      />
    </svg>
  );
}

export function StreakFreezeBadgeIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="wlFreezeShieldGrad" x1="6" y1="3" x2="26" y2="29" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#7DD3FC" />
          <stop offset="50%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#0284C7" />
        </linearGradient>
      </defs>
      <path
        d="M16 3L6.5 6.8V14.7C6.5 21.1 10.5 26.6 16 29C21.5 26.6 25.5 21.1 25.5 14.7V6.8L16 3Z"
        fill="url(#wlFreezeShieldGrad)"
      />
      <path
        d="M16 9.5V21.5M10.8 12.5L21.2 18.5M21.2 12.5L10.8 18.5"
        stroke="#FFFFFF"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <circle cx="16" cy="15.5" r="2.2" fill="#E0F2FE" />
    </svg>
  );
}

export function StreakGoalTargetIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="wlTargetOuter" x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FB7185" />
          <stop offset="100%" stopColor="#E11D48" />
        </linearGradient>
        <linearGradient id="wlTargetBull" x1="12" y1="12" x2="20" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F97316" />
          <stop offset="100%" stopColor="#DC2626" />
        </linearGradient>
      </defs>
      <circle cx="15" cy="17" r="11.5" fill="url(#wlTargetOuter)" />
      <circle cx="15" cy="17" r="7.8" fill="#FFFFFF" />
      <circle cx="15" cy="17" r="4.3" fill="url(#wlTargetBull)" />
      <path d="M15.6 16.4L25.5 6.5" stroke="#F59E0B" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M23 5.2L26.2 5.8L26.8 9L24 8.4L23 5.2Z" fill="#10B981" />
      <circle cx="15" cy="17" r="1.4" fill="#FEF08A" />
    </svg>
  );
}
