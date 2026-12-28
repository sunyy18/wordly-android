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
export function StreakHeroFlameIcon({ size = 58 }: { size?: number }) {
  return (
    <svg className="worldly-fire-svg" width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="wlHeroFireOuter" x1="32" y1="5" x2="32" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE047" />
          <stop offset="36%" stopColor="#FB923C" />
          <stop offset="74%" stopColor="#EA580C" />
          <stop offset="100%" stopColor="#B91C1C" />
        </linearGradient>
        <linearGradient id="wlHeroFireMid" x1="32" y1="17" x2="32" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FEF9C3" />
          <stop offset="46%" stopColor="#FACC15" />
          <stop offset="100%" stopColor="#F97316" />
        </linearGradient>
        <linearGradient id="wlHeroFireCore" x1="32" y1="30" x2="32" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="65%" stopColor="#FEF08A" />
          <stop offset="100%" stopColor="#FDE047" />
        </linearGradient>
      </defs>
      <g className="worldly-fire-layer-outer">
        <path
          d="M33.2 6.5C35.2 15.2 43.2 20.6 46 29.4C48.4 26.7 50.1 23 50.1 19.2C55.4 25.2 57.8 32.8 56.2 40.8C54.2 50.8 44.6 58.2 32.4 58.2C19.6 58.2 10.2 49.9 9.8 38.4C9.5 29.6 15.2 22.4 21.8 17C21.2 21.7 22.8 26 25.5 28.3C24.8 19 28.2 11.4 33.2 6.5Z"
          fill="url(#wlHeroFireOuter)"
        />
        <path
          d="M21 37.5C21.2 32.4 24.1 28.2 26.8 25.2C24.9 30 24.4 34.4 25.6 38.5C23.2 39.2 21 39.2 21 37.5Z"
          fill="#FFFFFF"
          fillOpacity="0.22"
        />
      </g>
      <g className="worldly-fire-layer-mid">
        <path
          d="M32.4 19.8C34.8 26.5 41.6 30.8 43.7 38C45.8 45.4 40.7 54 32.3 54C23.8 54 18.4 46.9 19.6 38.6C20.5 31.9 26.8 27.2 32.4 19.8Z"
          fill="url(#wlHeroFireMid)"
        />
      </g>
      <g className="worldly-fire-layer-core">
        <path
          d="M32.2 32.8C34.2 37 38.2 40.6 38.3 45.4C38.4 49.9 35.7 53 32.1 53C28.4 53 25.8 49.8 26.1 45.3C26.4 40.8 29.8 37.3 32.2 32.8Z"
          fill="url(#wlHeroFireCore)"
        />
      </g>
    </svg>
  );
}

export function StreakMiniFlameIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="wlMiniFireOuter" x1="16" y1="3" x2="16" y2="29" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="52%" stopColor="#FEF08A" />
          <stop offset="100%" stopColor="#FDBA74" />
        </linearGradient>
        <linearGradient id="wlMiniFireCore" x1="16" y1="13" x2="16" y2="27" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FACC15" />
          <stop offset="55%" stopColor="#F97316" />
          <stop offset="100%" stopColor="#DC2626" />
        </linearGradient>
      </defs>
      <path
        d="M16.7 3C17.7 7.4 21.6 10.2 23 14.6C24.3 13.1 25.2 11.2 25.2 9.3C27.8 12.3 29.1 16.2 28.2 20.2C27.2 25.2 22.5 28.8 16.2 28.8C9.8 28.8 5 24.6 4.8 18.8C4.6 14.4 7.5 10.8 10.8 8.1C10.5 10.5 11.3 12.6 12.7 13.8C12.3 9.1 14.1 5.4 16.7 3Z"
        fill="url(#wlMiniFireOuter)"
      />
      <path
        d="M16.2 13.8C17.3 16.7 20.2 18.7 21 21.8C21.8 24.8 19.6 27.1 16.2 27.1C12.8 27.1 10.7 24.7 11.3 21.6C11.9 18.7 14.1 16.6 16.2 13.8Z"
        fill="url(#wlMiniFireCore)"
      />
      <ellipse cx="16.1" cy="23.2" rx="2.1" ry="2.6" fill="#FFFFFF" fillOpacity="0.88" />
    </svg>
  );
}

export function StreakFreezeBadgeIcon({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="wlFreezeShieldBg" x1="6" y1="3" x2="30" y2="33" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#BAE6FD" />
          <stop offset="38%" stopColor="#38BDF8" />
          <stop offset="78%" stopColor="#0284C7" />
          <stop offset="100%" stopColor="#0369A1" />
        </linearGradient>
        <linearGradient id="wlFreezeHighlight" x1="8" y1="4" x2="20" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path
        d="M18 3.2L6.8 7.7V16.6C6.8 23.8 11.4 30 18 32.8C24.6 30 29.2 23.8 29.2 16.6V7.7L18 3.2Z"
        fill="url(#wlFreezeShieldBg)"
      />
      <path
        d="M18 4.8L8.4 8.7V16.4C8.4 22.5 12.2 27.9 18 30.5V4.8Z"
        fill="url(#wlFreezeHighlight)"
      />
      <path
        d="M18 10.2V24.8M11.7 13.8L24.3 21.2M24.3 13.8L11.7 21.2"
        stroke="#FFFFFF"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M16 11.8L18 13.4L20 11.8M16 23.2L18 21.6L20 23.2"
        stroke="#E0F2FE"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="18" cy="17.5" r="2.6" fill="#FFFFFF" />
      <circle cx="18" cy="17.5" r="1.2" fill="#38BDF8" />
    </svg>
  );
}

export function StreakGoalTargetIcon({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="wlGoalOuterRing" x1="4" y1="6" x2="29" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FB7185" />
          <stop offset="55%" stopColor="#F43F5E" />
          <stop offset="100%" stopColor="#BE123C" />
        </linearGradient>
        <linearGradient id="wlGoalCenter" x1="12" y1="14" x2="22" y2="25" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE047" />
          <stop offset="50%" stopColor="#F97316" />
          <stop offset="100%" stopColor="#DC2626" />
        </linearGradient>
        <linearGradient id="wlGoalFletch" x1="25" y1="5" x2="32" y2="12" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#34D399" />
          <stop offset="100%" stopColor="#059669" />
        </linearGradient>
      </defs>
      <circle cx="16.5" cy="19.5" r="13" fill="url(#wlGoalOuterRing)" />
      <circle cx="16.5" cy="19.5" r="9.2" fill="#FFFFFF" />
      <circle cx="16.5" cy="19.5" r="5.5" fill="url(#wlGoalCenter)" />
      <circle cx="16.5" cy="19.5" r="2.2" fill="#FEF9C3" />
      <path d="M17.2 18.8L28.6 7.4" stroke="#F59E0B" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M25.6 5.2L29.6 6.2L30.6 10.2L27.2 9.4L25.6 5.2Z" fill="url(#wlGoalFletch)" />
      <path d="M10.2 12.6C12 10.8 14.4 9.8 17 9.8" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
export function GoalCompleteTrophyIcon({ size = 56 }: { size?: number }) {
  return (
    <svg className="worldly-goal-trophy-svg" width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="wlGoalCupGold" x1="16" y1="8" x2="48" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FEF08A" />
          <stop offset="38%" stopColor="#FACC15" />
          <stop offset="76%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
        <linearGradient id="wlGoalCupShine" x1="20" y1="10" x2="34" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="wlGoalBaseGold" x1="20" y1="48" x2="44" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE047" />
          <stop offset="55%" stopColor="#D97706" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
        <linearGradient id="wlGoalStarMint" x1="26" y1="17" x2="38" y2="31" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#FEF9C3" />
        </linearGradient>
      </defs>
      {/* Left & Right Handles */}
      <path
        d="M19 15H13.5C11.2 15 9.5 16.9 9.8 19.2C10.5 25.2 14.2 30.2 19.8 31.8"
        stroke="url(#wlGoalCupGold)"
        strokeWidth="3.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M45 15H50.5C52.8 15 54.5 16.9 54.2 19.2C53.5 25.2 49.8 30.2 44.2 31.8"
        stroke="url(#wlGoalCupGold)"
        strokeWidth="3.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Stem & Pedestal */}
      <rect x="28.5" y="38.5" width="7" height="10.5" rx="2.5" fill="url(#wlGoalCupGold)" />
      <path
        d="M21 53.5C21 50.5 23.4 48.2 26.4 48.2H37.6C40.6 48.2 43 50.5 43 53.5V54.5C43 55.9 41.9 57 40.5 57H23.5C22.1 57 21 55.9 21 54.5V53.5Z"
        fill="url(#wlGoalBaseGold)"
      />
      <rect x="25" y="51.2" width="14" height="2.4" rx="1.2" fill="#FEF9C3" fillOpacity="0.65" />
      {/* Main Trophy Cup */}
      <path
        d="M18.5 11.5C18.5 10.1 19.6 9 21 9H43C44.4 9 45.5 10.1 45.5 11.5V24.8C45.5 33.4 39.5 40.5 32 40.5C24.5 40.5 18.5 33.4 18.5 24.8V11.5Z"
        fill="url(#wlGoalCupGold)"
      />
      {/* Specular Left Shine */}
      <path
        d="M21.2 11.8H29.5V25C29.5 30.8 27.6 35.6 25.2 37.8C22.4 34.8 21.2 30.1 21.2 24.8V11.8Z"
        fill="url(#wlGoalCupShine)"
      />
      {/* Center Victory Star */}
      <path
        d="M32 17.2L34.1 21.5L38.8 22.2L35.4 25.5L36.2 30.2L32 28L27.8 30.2L28.6 25.5L25.2 22.2L29.9 21.5L32 17.2Z"
        fill="url(#wlGoalStarMint)"
      />
      {/* Crisp Sparkle Accents */}
      <path d="M52 8.5L53 11L55.5 12L53 13L52 15.5L51 13L48.5 12L51 11L52 8.5Z" fill="#34D399" />
      <circle cx="11.5" cy="10.5" r="2" fill="#FDE047" />
    </svg>
  );
}
export function GoalCompleteAuroraEmblem({ size = 86 }: { size?: number }) {
  return (
    <svg className="worldly-goal-aurora-svg" width={size} height={size} viewBox="0 0 96 96" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="wlAuroraRing" x1="12" y1="10" x2="84" y2="86" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#22D3EE" />
          <stop offset="46%" stopColor="#8B5CF6" />
          <stop offset="82%" stopColor="#EC4899" />
          <stop offset="100%" stopColor="#F59E0B" />
        </linearGradient>
        <linearGradient id="wlAuroraCore" x1="20" y1="18" x2="76" y2="78" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="52%" stopColor="#7C3AED" />
          <stop offset="100%" stopColor="#EC4899" />
        </linearGradient>
        <linearGradient id="wlAuroraShine" x1="26" y1="22" x2="54" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.48" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* Track ring */}
      <circle cx="48" cy="48" r="41" stroke="currentColor" strokeOpacity="0.12" strokeWidth="4.5" />
      {/* Animated 100% Aurora progress stroke */}
      <circle
        className="worldly-goal-aurora-ring-fill"
        cx="48"
        cy="48"
        r="41"
        stroke="url(#wlAuroraRing)"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeDasharray="258"
        strokeDashoffset="0"
        transform="rotate(-90 48 48)"
      />
      {/* Central Iridescent Prism Disc */}
      <circle cx="48" cy="48" r="30.5" fill="url(#wlAuroraCore)" />
      <path d="M24 38C28 24 44 17 58 20C42 24 30 36 27 52C24 48 22.8 43 24 38Z" fill="url(#wlAuroraShine)" />
      {/* Bold Luminous Checkmark */}
      <path
        className="worldly-goal-aurora-check"
        d="M35.5 48.8L44 57.2L61.5 39.2"
        stroke="#FFFFFF"
        strokeWidth="5.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Floating Prism Sparkles */}
      <path className="worldly-goal-spark is-p1" d="M81 15L82.8 19.2L87 21L82.8 22.8L81 27L79.2 22.8L75 21L79.2 19.2L81 15Z" fill="#22D3EE" />
      <path className="worldly-goal-spark is-p2" d="M15 70L16.4 73.2L19.6 74.6L16.4 76L15 79.2L13.6 76L10.4 74.6L13.6 73.2L15 70Z" fill="#F472B6" />
      <circle className="worldly-goal-spark is-p3" cx="16" cy="21" r="2.8" fill="#FDE047" />
      <circle className="worldly-goal-spark is-p4" cx="81" cy="75" r="2.4" fill="#34D399" />
    </svg>
  );
}
export function GoalCompleteMinimalRing({ size = 80 }: { size?: number }) {
  return (
    <svg className="worldly-goal-seal-svg" width={size} height={size} viewBox="0 0 88 88" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="wlGoalGoldRing" x1="12" y1="10" x2="76" y2="78" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F5E4B7" />
          <stop offset="48%" stopColor="#D7AA57" />
          <stop offset="100%" stopColor="#A67A2E" />
        </linearGradient>
        <linearGradient id="wlGoalGoldInner" x1="20" y1="18" x2="68" y2="70" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F5E4B7" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#D7AA57" stopOpacity="0.06" />
        </linearGradient>
      </defs>
      {/* Subtle outer halo ring */}
      <circle cx="44" cy="44" r="39" stroke="url(#wlGoalGoldRing)" strokeOpacity="0.22" strokeWidth="1.2" />
      {/* Precision track */}
      <circle cx="44" cy="44" r="33.5" stroke="currentColor" strokeOpacity="0.12" strokeWidth="3.2" />
      {/* Animated 100% warm champagne-gold completion ring */}
      <circle
        className="worldly-goal-seal-ring"
        cx="44"
        cy="44"
        r="33.5"
        stroke="url(#wlGoalGoldRing)"
        strokeWidth="3.4"
        strokeLinecap="round"
        strokeDasharray="211"
        strokeDashoffset="0"
        transform="rotate(-90 44 44)"
      />
      {/* Matte warm-tinted inner medallion */}
      <circle cx="44" cy="44" r="24.5" fill="url(#wlGoalGoldInner)" stroke="url(#wlGoalGoldRing)" strokeOpacity="0.32" strokeWidth="1" />
      {/* Clean animated checkmark */}
      <path
        className="worldly-goal-seal-check"
        d="M34 44.8L41 51.6L55 37.6"
        stroke="url(#wlGoalGoldRing)"
        strokeWidth="3.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Two quiet editorial diamond glints */}
      <path className="worldly-goal-glint is-g1" d="M74 16L75.4 19.2L78.6 20.6L75.4 22L74 25.2L72.6 22L69.4 20.6L72.6 19.2L74 16Z" fill="#E8CA82" />
      <circle className="worldly-goal-glint is-g2" cx="15" cy="68" r="2" fill="#D7AA57" fillOpacity="0.85" />
    </svg>
  );
}
export function GoalAchievedTickIcon({ size = 46 }: { size?: number }) {
  return (
    <svg className="worldly-goal-tick-svg" width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <circle
        cx="24"
        cy="24"
        r="20.5"
        stroke="currentColor"
        strokeOpacity="0.16"
        strokeWidth="2.8"
      />
      <circle
        className="worldly-goal-tick-circle"
        cx="24"
        cy="24"
        r="20.5"
        stroke="currentColor"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeDasharray="130"
        strokeDashoffset="0"
        transform="rotate(-90 24 24)"
      />
      <path
        className="worldly-goal-tick-path"
        d="M15 24.6L21.2 30.8L33.6 18"
        stroke="currentColor"
        strokeWidth="3.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
