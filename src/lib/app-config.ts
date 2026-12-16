import {
  Bell,
  BookOpen,
  BookOpenCheck,
  BriefcaseBusiness,
  Download,
  Feather,
  Flame,
  Gem,
  Globe2,
  GraduationCap,
  Heart,
  Languages,
  Lightbulb,
  Mail,
  MessagesSquare,
  Palette,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Target,
  Trophy,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import type { Difficulty, VocabularyWord } from "@/lib/worldly-data";
import type { RecallStat, ReviewScheduleEntry } from "@/lib/learning-engine";
import type { NotificationFrequency, NotificationType } from "@/lib/native-engagement";

export type MainTab = "Home" | "Explore" | "Practice" | "Profile";
export type ProfileView = "main" | "saved" | "settings" | "collection";
export type SettingsCategory =
  | "account"
  | "levels"
  | "learning"
  | "widget"
  | "notification"
  | "appearance"
  | "offline"
  | "privacy"
  | "about";
export type ToastNotice = { text: string; kind: "success" | "error" | "info"; position?: "top" | "bottom" };
export type SettingsDocument = "about-wordly" | "data-safety" | "privacy-policy" | "terms";
export type QuizKind = "meaning" | "hindi" | "fill" | "match" | "challenge" | "revision" | "daily";
export type ReviewMode = "due" | "weak" | "saved" | null;
export type QuizHistoryEntry = { date: string; kind: QuizKind; score: number; total: number; completedAt: string };
export type Preferences = {
  hindi: boolean;
  pronunciation: boolean;
  examples: boolean;
  synonyms: boolean;
  antonyms: boolean;
  haptics: boolean;
  sound: boolean;
};

export type AppState = {
  name: string;
  level: Difficulty;
  interests: string[];
  learningFocus: string[];
  dailyGoal: number;
  preferences: Preferences;
  theme: "system" | "light" | "dark" | "oled";
  saved: string[];
  learned: string[];
  learningLog: string[];
  dailyFeedLog: string[];
  dailyAssignedLog: string[];
  remoteWords: VocabularyWord[];
  customWords: VocabularyWord[];
  dailySourceKey: string;
  needsPractice: string[];
  totalDiscovered: number;
  discovered: string[];
  discoveredTerms: string[];
  collections: Record<string, string[]>;
  struggles: string[];
  learningStyle: string[];
  wordNeeds: string[];
  reminder: boolean;
  reminderTime: string;
  avatar: string;
  recallStats: Record<string, RecallStat>;
  reviewSchedule: Record<string, ReviewScheduleEntry>;
  quizHistory: QuizHistoryEntry[];
  offlinePacks: string[];
  xp: number;
  xpAwardLog: string[];
  knownTodayLog: string[];
  reelBackground: string;
  accentTheme: string;
  fontStyle: string;
  textSize: "small" | "medium" | "large";
  widgetBackground:
    | "frosted"
    | "wordly"
    | "aurora"
    | "ocean"
    | "forest"
    | "sunset"
    | "obsidian"
    | "paper"
    | "midnight"
    | "lavender"
    | "sage"
    | "blush";
  widgetContent: "word" | "meaning" | "example";
  widgetTextSize: "small" | "medium" | "large";
  widgetTheme: "system" | "light" | "dark";
  widgetShowDate: boolean;
  notificationEnabled: boolean;
  notificationTime: string;
  notificationType: NotificationType;
  notificationFrequency: NotificationFrequency;
  notificationShowMeaning: boolean;
  notificationWordsPerDay: number;
  notificationStreakReminder: boolean;
  notificationQuizReminder: boolean;
  streakFreezes: number;
  streakFrozenDates: string[];
  lastFreezeWeek: string;
};

export function detectDefaultHindi(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone ?? "";
    const lang = (navigator.language ?? "").toLowerCase();
    return tz.includes("Kolkata") || tz.includes("Calcutta") || lang.startsWith("hi") || lang.endsWith("-in");
  } catch {
    return true;
  }
}

export const DEFAULT_PREFERENCES: Preferences = {
  hindi: detectDefaultHindi(),
  pronunciation: true,
  examples: true,
  synonyms: true,
  antonyms: true,
  haptics: true,
  sound: true,
};

export const DEFAULT_STATE: AppState = {
  name: "",
  level: "Intermediate",
  interests: [],
  learningFocus: [],
  dailyGoal: 10,
  preferences: DEFAULT_PREFERENCES,
  theme: "system",
  saved: [],
  learned: [],
  learningLog: [],
  dailyFeedLog: [],
  dailyAssignedLog: [],
  remoteWords: [],
  customWords: [],
  dailySourceKey: "",
  needsPractice: [],
  totalDiscovered: 0,
  discovered: [],
  discoveredTerms: [],
  collections: {
    "Daily English": [],
    "Difficult Words": [],
    "Interview Vocabulary": [],
    "New Discoveries": [],
  },
  struggles: [],
  learningStyle: [],
  wordNeeds: [],
  reminder: false,
  reminderTime: "08:00",
  avatar: "",
  recallStats: {},
  reviewSchedule: {},
  quizHistory: [],
  offlinePacks: [],
  xp: 0,
  xpAwardLog: [],
  knownTodayLog: [],
  reelBackground: "paper",
  accentTheme: "cobalt",
  fontStyle: "editorial",
  textSize: "medium",
  widgetBackground: "wordly",
  widgetContent: "meaning",
  widgetTextSize: "medium",
  widgetTheme: "system",
  widgetShowDate: true,
  notificationEnabled: false,
  notificationTime: "08:30",
  notificationType: "mixed",
  notificationFrequency: "daily",
  notificationShowMeaning: true,
  notificationWordsPerDay: 3,
  notificationStreakReminder: true,
  notificationQuizReminder: true,
  streakFreezes: 1,
  streakFrozenDates: [],
  lastFreezeWeek: "",
};

export const SETTINGS_VERSION = "7.0.0";

export const SETTINGS_CATEGORIES: {
  id: SettingsCategory;
  group: "Learning" | "Appearance" | "Account & App";
  title: string;
  note: string;
  icon: LucideIcon;
  keywords: string;
}[] = [
  {
    id: "learning",
    group: "Learning",
    title: "Learning & Display",
    note: "Daily goal, Hindi, examples & topics",
    icon: BookOpenCheck,
    keywords: "learning daily goal words hindi pronunciation examples synonyms antonyms haptics sound interests",
  },
  {
    id: "widget",
    group: "Learning",
    title: "Home Widget",
    note: "Daily word card on home screen",
    icon: Smartphone,
    keywords: "widget home screen add customise background content text size theme frosted",
  },
  {
    id: "notification",
    group: "Learning",
    title: "Notifications",
    note: "Daily reminder schedule",
    icon: Bell,
    keywords: "notification notifications daily reminder time frequency",
  },
  {
    id: "offline",
    group: "Learning",
    title: "Offline Packs",
    note: "Saved categories & cache",
    icon: Download,
    keywords: "offline download storage cache packs",
  },
  {
    id: "appearance",
    group: "Appearance",
    title: "Appearance",
    note: "Theme, OLED, backgrounds & fonts",
    icon: Palette,
    keywords:
      "appearance customize customise combo background reel colours colors theme accent cobalt ink violet indigo rose teal amber ocean emerald coral font typography text size light dark oled black amoled system",
  },
  {
    id: "account",
    group: "Account & App",
    title: "Account & Sync",
    note: "Profile, email, password & cloud sync",
    icon: UserRound,
    keywords: "account profile avatar name display email password sign in sign out logout sync cloud guest delete",
  },
  {
    id: "privacy",
    group: "Account & App",
    title: "Privacy & Backup",
    note: "JSON backup, data & policies",
    icon: ShieldCheck,
    keywords: "privacy safety data policy terms backup export import restore json clear saved reset progress",
  },
  {
    id: "about",
    group: "Account & App",
    title: "About Wordly",
    note: "App overview & developer contact",
    icon: Mail,
    keywords: "about support contact developer email version",
  },
];

export const REEL_BACKGROUNDS = [
  { id: "paper", label: "Warm paper", light: "#F4F0E7", dark: "#29262D", swatch: "#F4F0E7", terms: "paper beige warm" },
  { id: "pearl", label: "Soft pearl", light: "#F4F4F1", dark: "#26292B", swatch: "#F4F4F1", terms: "pearl grey neutral" },
  { id: "lilac", label: "Lilac mist", light: "#F0EAF7", dark: "#2D2735", swatch: "#F0EAF7", terms: "lilac lavender purple" },
  { id: "sage", label: "Quiet sage", light: "#EAF1E9", dark: "#252E2B", swatch: "#EAF1E9", terms: "sage green" },
  { id: "blue", label: "Blue haze", light: "#EAF0F6", dark: "#252B34", swatch: "#EAF0F6", terms: "blue mist sky" },
  { id: "blush", label: "Soft blush", light: "#F7ECEE", dark: "#33272D", swatch: "#F7ECEE", terms: "blush rose pink" },
  { id: "sand", label: "Golden sand", light: "#F5EDE0", dark: "#322B24", swatch: "#F5EDE0", terms: "sand cream gold warm" },
  { id: "mint", label: "Mint frost", light: "#E6F4F0", dark: "#222E2C", swatch: "#E6F4F0", terms: "mint frost teal" },
  { id: "peach", label: "Peach cream", light: "#FAF0E7", dark: "#332924", swatch: "#FAF0E7", terms: "peach coral warm" },
  { id: "sky", label: "Clear sky", light: "#E8F3FA", dark: "#222C35", swatch: "#E8F3FA", terms: "sky cyan airy" },
  { id: "slate", label: "Cool slate", light: "#ECEFF3", dark: "#252930", swatch: "#ECEFF3", terms: "slate cool minimal" },
  { id: "mocha", label: "Warm mocha", light: "#F1EAE4", dark: "#2E2724", swatch: "#F1EAE4", terms: "mocha coffee earth" },
];

export const ACCENT_THEMES = [
  { id: "cobalt", label: "Cobalt", light: "#2451D1", dark: "#7CA2FF", start: "#1C42B8", end: "#3567F5", softLight: "#E8EEFC", softDark: "#1B2644", swatch: "#2451D1", terms: "cobalt blue royal editorial" },
  { id: "violet", label: "Violet", light: "#7838C8", dark: "#B98EF7", start: "#6928CE", end: "#853FF5", softLight: "#EFE8FA", softDark: "#2B1E3D", swatch: "#7838C8", terms: "violet purple" },
  { id: "indigo", label: "Indigo", light: "#4E5DC5", dark: "#9AA8FF", start: "#3F4EC0", end: "#6676EA", softLight: "#E8EBFF", softDark: "#212645", swatch: "#4E5DC5", terms: "indigo blue" },
  { id: "rose", label: "Rose", light: "#C34878", dark: "#F09AB9", start: "#B4376A", end: "#DC5E8E", softLight: "#FBE7EF", softDark: "#3C1D2A", swatch: "#C34878", terms: "rose pink" },
  { id: "teal", label: "Teal", light: "#167F79", dark: "#79CFC5", start: "#0F726C", end: "#229E95", softLight: "#DFF4F0", softDark: "#193533", swatch: "#167F79", terms: "teal green" },
  { id: "amber", label: "Amber", light: "#A66A13", dark: "#E9BD72", start: "#9E630F", end: "#CC8C27", softLight: "#F8EEDB", softDark: "#392C19", swatch: "#A66A13", terms: "amber orange gold" },
  { id: "ocean", label: "Ocean", light: "#267BA5", dark: "#82C3E8", start: "#1D6B96", end: "#3692C2", softLight: "#E1F1F8", softDark: "#1A2E3B", swatch: "#267BA5", terms: "ocean blue cyan" },
  { id: "emerald", label: "Emerald", light: "#1E8458", dark: "#78D6A8", start: "#17764D", end: "#2CA36F", softLight: "#E1F4EA", softDark: "#183326", swatch: "#1E8458", terms: "emerald green forest" },
  { id: "coral", label: "Coral", light: "#C8563A", dark: "#F2A18C", start: "#B9482E", end: "#DD6B4F", softLight: "#FDEAE4", softDark: "#3B201A", swatch: "#C8563A", terms: "coral terracotta peach" },
  { id: "ink", label: "Deep Ink", light: "#24222B", dark: "#C8C3D6", start: "#2A2735", end: "#484359", softLight: "#ECEAEF", softDark: "#24222D", swatch: "#24222B", terms: "ink black charcoal minimal neutral" },
];

export const THEME_COMBOS = [
  { id: "paper-cobalt", label: "Paper & Cobalt", bg: "paper", accent: "cobalt", bgSwatch: "#F4F0E7", accentSwatch: "#2451D1" },
  { id: "paper-violet", label: "Paper & Violet", bg: "paper", accent: "violet", bgSwatch: "#F4F0E7", accentSwatch: "#7838C8" },
  { id: "lilac-indigo", label: "Lilac & Indigo", bg: "lilac", accent: "indigo", bgSwatch: "#F0EAF7", accentSwatch: "#4E5DC5" },
  { id: "sage-emerald", label: "Sage & Emerald", bg: "sage", accent: "emerald", bgSwatch: "#EAF1E9", accentSwatch: "#1E8458" },
  { id: "mint-teal", label: "Mint & Teal", bg: "mint", accent: "teal", bgSwatch: "#E6F4F0", accentSwatch: "#167F79" },
  { id: "blush-rose", label: "Blush & Rose", bg: "blush", accent: "rose", bgSwatch: "#F7ECEE", accentSwatch: "#C34878" },
  { id: "peach-coral", label: "Peach & Coral", bg: "peach", accent: "coral", bgSwatch: "#FAF0E7", accentSwatch: "#C8563A" },
  { id: "sky-ocean", label: "Sky & Ocean", bg: "sky", accent: "ocean", bgSwatch: "#E8F3FA", accentSwatch: "#267BA5" },
  { id: "sand-amber", label: "Sand & Amber", bg: "sand", accent: "amber", bgSwatch: "#F5EDE0", accentSwatch: "#A66A13" },
];

export const FONT_STYLES = [
  { id: "editorial", label: "Editorial", display: "'Plus Jakarta Sans', system-ui, sans-serif", body: "'Plus Jakarta Sans', 'Noto Sans Devanagari', system-ui, sans-serif", word: "'Newsreader', Georgia, 'Times New Roman', serif", sample: "Aa" },
  { id: "modern", label: "Modern", display: "'Plus Jakarta Sans', system-ui, sans-serif", body: "'Plus Jakarta Sans', 'Noto Sans Devanagari', system-ui, sans-serif", word: "'Plus Jakarta Sans', system-ui, sans-serif", sample: "Aa" },
  { id: "rounded", label: "Rounded", display: "'Trebuchet MS', Arial, sans-serif", body: "'Trebuchet MS', 'Noto Sans Devanagari', sans-serif", word: "'Trebuchet MS', Arial, sans-serif", sample: "Aa" },
  { id: "classic", label: "Classic", display: "'Newsreader', Georgia, serif", body: "'Plus Jakarta Sans', 'Noto Sans Devanagari', sans-serif", word: "'Palatino Linotype', 'Book Antiqua', Georgia, serif", sample: "Aa" },
  { id: "clean", label: "System", display: "system-ui, -apple-system, sans-serif", body: "system-ui, 'Noto Sans Devanagari', sans-serif", word: "system-ui, -apple-system, sans-serif", sample: "Aa" },
];

export const CATEGORY_TONE_LABEL: Record<string, string> = {
  "Everyday English": "Daily · Natural",
  "Advanced English": "Refined · Expressive",
  "Communication & Speaking": "Speaking · Persuasive",
  "Personality & Emotions": "Emotions · Nuanced",
  "Professional English": "Formal · Workplace",
  "Academic Vocabulary": "Academic · Study",
  "IELTS Vocabulary": "IELTS · Formal",
  "Competitive Exams": "Exam prep · Core",
  "Modern Slang & Expressions": "Casual · Modern",
  "Creative & Literary Words": "Literary · Vivid",
};

export const TEXT_SIZE_OPTIONS = [
  { id: "small", label: "Small", note: "Compact" },
  { id: "medium", label: "Medium", note: "Default" },
  { id: "large", label: "Large", note: "Larger" },
] as const;

export const STATE_KEY = "worldly-v1";
export const ONBOARDING_KEY = "worldly-onboarded-v4";
export const GUEST_MODE_KEY = "worldly-guest-mode-v1";
export const getOnboardingStorageKey = (ownerId: string) => `${ONBOARDING_KEY}:${ownerId}`;
export const getStateStorageKey = (ownerId: string) => `${STATE_KEY}:${ownerId}`;
export const TUTORIAL_KEY = "worldly-tutorial-v1";
export const SEARCH_HISTORY_KEY = "worldly-search-history-v1";
export const REEL_POS_KEY = "worldly-reel-pos-v1";
export const WOTD_LOCK_KEY = "wordly-wotd-v1";
export const getReelPosKey = (ownerId: string, dateKey: string) => `${REEL_POS_KEY}:${ownerId}:${dateKey}`;
export const getWotdStorageKey = (ownerId: string, dateKey: string) => `${WOTD_LOCK_KEY}:${ownerId}:${dateKey}`;
export const getTutorialStorageKey = (ownerId: string) => `${TUTORIAL_KEY}:${ownerId}`;

export const DIFFICULTIES: Difficulty[] = ["Beginner", "Intermediate", "Advanced"];

export const ACTIVITIES: { id: QuizKind; title: string; subtitle: string; icon: LucideIcon; tint: string }[] = [
  { id: "meaning", title: "Meaning quiz", subtitle: "Match the definition", icon: Lightbulb, tint: "lavender" },
  { id: "hindi", title: "Hindi to English", subtitle: "Find the word", icon: Globe2, tint: "mint" },
  { id: "fill", title: "Fill in the blanks", subtitle: "Complete the sentence", icon: BookOpen, tint: "pink" },
  { id: "match", title: "Hindi check", subtitle: "Pick the Hindi meaning", icon: Target, tint: "sky" },
  { id: "challenge", title: "Timed sprint", subtitle: "30-second challenge", icon: Flame, tint: "yellow" },
  { id: "revision", title: "Revision", subtitle: "Review due words", icon: RotateCcw, tint: "rose" },
  { id: "daily", title: "Daily test", subtitle: "Test today's words", icon: Trophy, tint: "yellow" },
];

export const COLLECTIONS = ["Daily English", "Difficult Words", "Interview Vocabulary", "New Discoveries"];

export const LEARNING_FOCI = [
  "Everyday conversations",
  "College & study",
  "Work & interviews",
  "Books, articles & ideas",
  "Speaking with confidence",
  "Clear, natural writing",
];

export const WORD_NEED_CATEGORY_MAP: Record<string, string[]> = {
  "Daily words": ["Everyday English", "Communication & Speaking"],
  "Expressive words": ["Advanced English", "Creative & Literary Words"],
  "Work words": ["Professional English", "Communication & Speaking"],
  "Study words": ["Academic Vocabulary", "Competitive Exams", "IELTS Vocabulary"],
  "Feelings & people": ["Personality & Emotions"],
  "Modern phrases": ["Modern Slang & Expressions", "Communication & Speaking"],
};

export const FOCUS_CATEGORY_MAP: Record<string, string[]> = {
  "Daily talk": ["Everyday English", "Communication & Speaking"],
  "College": ["Academic Vocabulary", "Competitive Exams"],
  "Jobs & interviews": ["Professional English", "Communication & Speaking"],
  "Reading": ["Advanced English", "Creative & Literary Words", "Academic Vocabulary"],
  "Speaking": ["Communication & Speaking", "Personality & Emotions"],
  "Writing": ["Professional English", "Creative & Literary Words"],
  "Everyday conversations": ["Everyday English", "Communication & Speaking"],
  "College & study": ["Academic Vocabulary", "Competitive Exams"],
  "Work & interviews": ["Professional English", "Communication & Speaking"],
  "Books, articles & ideas": ["Advanced English", "Creative & Literary Words", "Academic Vocabulary"],
  "Speaking with confidence": ["Communication & Speaking", "Personality & Emotions"],
  "Clear, natural writing": ["Professional English", "Creative & Literary Words"],
};

export const CATEGORY_ICONS: Record<string, LucideIcon> = {
  sparkles: Sparkles,
  gem: Gem,
  messages: MessagesSquare,
  heart: Heart,
  briefcase: BriefcaseBusiness,
  book: GraduationCap,
  globe: Languages,
  target: Target,
  flame: Flame,
  feather: Feather,
};

export function getWordSearchScore(word: VocabularyWord, query: string) {
  const needle = query.trim().toLowerCase();
  if (!needle) return 0;
  const term = word.word.toLowerCase();
  const category = word.category.toLowerCase();
  const definition = word.english.toLowerCase();
  const hindi = word.hindi.toLowerCase();
  const example = word.example.toLowerCase();
  const related = [...word.synonyms, ...word.antonyms].join(" ").toLowerCase();
  if (term === needle) return 100;
  if (term.startsWith(needle)) return 90;
  if (term.includes(needle)) return 82;
  if (category.includes(needle)) return 66;
  if (related.split(/\s+/).some((item) => item === needle)) return 60;
  if (related.includes(needle)) return 54;
  if (definition.includes(needle)) return 48;
  if (hindi.includes(needle)) return 44;
  if (example.includes(needle)) return 38;
  return 0;
}
