import { createFileRoute } from "@tanstack/react-router";
import {
  AlertCircle,
  ArrowDown,
  ArrowLeftRight,
  Award,
  ArrowRight,
  ArrowUp,
  Bookmark,
  BookOpen,
  BookOpenCheck,
  Compass,
  UserRound,
  Check,
  CheckCheck,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  BriefcaseBusiness,
  Feather,
  GraduationCap,
  Languages,
  Layers,
  MessagesSquare,
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  Palette,
  ShieldCheck,
  Mail,
  Flame,
  FolderHeart,
  Globe2,
  Heart,
  Lightbulb,
  MessageCircle,
  Mic2,
  Moon,
  Monitor,
  Play,
  Plus,
  RotateCcw,
  Search,
  Settings as SettingsIcon,
  Share2,
  Sun,
  Target,
  Trophy,
  Upload,
  Volume2,
  Wifi,
  WifiOff,
  X,
  type LucideIcon,
  BookMarked,
  Bell,
  History,
  Camera,
  Smartphone,
  CalendarClock,
} from "lucide-react";
import {
  BookmarkMarkIcon,
  BooksIcon,
  InfoCircleIcon,
  NavExploreIcon,
  NavHomeIcon,
  NavPracticeIcon,
  NavProfileIcon,
  QuotesIcon,
  TextAaIcon,
  TimerIcon,
  type AppIconProps,
} from "@/components/AppIcons";
import {
  Suspense,
  lazy,
  memo,
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useLayoutEffect,
  useRef,
  useState,
  type ReactElement,
} from "react";
import { getWordAt, VOCABULARY, VOCABULARY_CATEGORIES, type Difficulty, type VocabularyCategory, type VocabularyWord } from "@/lib/worldly-data";
import { countLearnedOnDate, getAutoFreezeDate, getLearningStreak, getLocalDateKey, getLocalWeekKey } from "@/lib/learning-stats";
import { getDailyKnownWordIds, getDailyViewedWordIds } from "@/lib/daily-goal";
import { getWordUsageDetails } from "@/lib/word-learning-details";
import { PRELOADED_COMPARISONS } from "@/lib/word-comparisons";
import type { FlashcardPoolKind } from "@/components/FlashcardSwipeDeck";
import { AuthScreen } from "@/components/AuthScreen";
import { AutoGrowTextarea } from "@/components/AutoGrowTextarea";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { CelebrationOverlay } from "@/components/CelebrationOverlay";
import { StreakFlareOverlay } from "@/components/StreakFlareOverlay";
import { ExploreColoredIcon, GoalAchievedTickIcon, ReelStreakFlameIcon, StreakHeroFlameIcon, type ExploreIconKind } from "@/components/ColoredTopicIcons";
import { TopicSwipeDeck } from "@/components/TopicSwipeDeck";
import { getBasicViewMeaning, getExpandedSimpleMeaning, getOneLineSimpleMeaning } from "@/lib/meaning-simplifier";
import { AVATAR_CATEGORIES, PROFILE_AVATARS, type AvatarCategory } from "@/lib/avatars";
import { SwipeSheet, Modal } from "@/components/SwipeSheet";
import { OptionPicker } from "@/components/OptionPicker";
import { AppUpdatePrompt, SplashScreen } from "@/components/AppGuide";

const ConversationPractice = lazy(() => import("@/components/ConversationPractice").then((m) => ({ default: m.ConversationPractice })));
const SentenceBuilder = lazy(() => import("@/components/SentenceBuilder").then((m) => ({ default: m.SentenceBuilder })));
const VocabularyJournal = lazy(() => import("@/components/VocabularyJournal").then((m) => ({ default: m.VocabularyJournal })));
const FlashcardSwipeDeck = lazy(() => import("@/components/FlashcardSwipeDeck").then((m) => ({ default: m.FlashcardSwipeDeck })));
const WordCompareStudio = lazy(() => import("@/components/WordCompareStudio").then((m) => ({ default: m.WordCompareStudio })));
const DailyMicroStory = lazy(() => import("@/components/DailyMicroStory").then((m) => ({ default: m.DailyMicroStory })));
import { Onboarding } from "@/components/OnboardingFlow";
import { generateAndShareWordCard, type ShareCardFormat } from "@/lib/share-card";
import { buildWordlyBackup, downloadOrShareBackupFile, parseWordlyBackup, readStoredJournalEntries, writeStoredJournalEntries } from "@/lib/backup";
import { auth, db, googleProvider } from "@/lib/firebase";
import type { User } from "firebase/auth";
import {
  EmailAuthProvider,
  GoogleAuthProvider,
  deleteUser,
  onAuthStateChanged,
  reauthenticateWithCredential,
  reauthenticateWithPopup,
  signOut,
  updatePassword,
  verifyBeforeUpdateEmail,
} from "firebase/auth";
import { doc, getDoc, setDoc, deleteDoc, serverTimestamp } from "firebase/firestore";
import { addDaysToLocalKey, createNextReviewEntry, getAdaptiveDifficulty, getMasteryLevel, getRecallAccuracy, type RecallStat, type ReviewGrade, type ReviewScheduleEntry } from "@/lib/learning-engine";
import { createDailyLearningSet, getOrCreateLearnerId, seededShuffle } from "@/lib/daily-learning";
import { fetchDailyVocabularyWords, fetchPronunciationAudioUrl, fetchWordRelations, lookupCustomWordDetails, mergeVocabularyWords, searchOnlineVocabulary } from "@/lib/word-source";
import { getXpRank, getXpProgress, XP_AWARDS, XP_RANKS } from "@/lib/xp-system";
import { APP_ICON_PRESETS, GOOGLE_WEB_CLIENT_ID, isNativeGoogleAuthConfigured, isNativeWordly, notifyAppUpdateAvailable, performHaptic, registerNotificationListeners, scheduleDailyCuriosityNotifications, syncNativeSystemBars, VOICE_MODELS, WordlyGoogleAuth, WordlyIcon, WordlySpeech, WordlyWidget, type AppIconId, type NotificationFrequency, type NotificationType, type NotificationWord, type VoiceModelId } from "@/lib/native-engagement";
import { addUpdateDownloadProgressListener, checkNativeAppUpdate, configureNativeUpdateBackgroundCheck, downloadAndInstallNativeUpdate, inspectNativeAppUpdate, nativeUpdatesConfigured, type NativeUpdateCheckResult, type NativeUpdateInfo, type UpdateDownloadProgress } from "@/lib/native-updater";
const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

function withStartupTimeout<T>(promise: Promise<T>, timeoutMs: number, message: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = window.setTimeout(() => reject(new Error(message)), timeoutMs);
    promise.then(
      (value) => { window.clearTimeout(timer); resolve(value); },
      (error) => { window.clearTimeout(timer); reject(error); },
    );
  });
}

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Wordly — One word at a time" },
      { name: "description", content: "Discover English words, understand their meanings in English and Hindi, and practise one word at a time." },
      { property: "og:title", content: "Wordly — One word at a time" },
      { property: "og:description", content: "Build your English vocabulary one thoughtful word at a time." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

type MainTab = "Home" | "Explore" | "Practice" | "Profile";
type ProfileView = "main" | "saved" | "settings" | "collection" | "history";
type SettingsCategory = "account" | "levels" | "learning" | "widget" | "notification" | "appearance" | "offline" | "privacy" | "about";
type ToastNotice = { text: string; kind: "success" | "error" | "info"; position?: "top" | "bottom" };
type SettingsDocument = "about-wordly" | "data-safety" | "privacy-policy" | "terms";
type QuizKind = "meaning" | "hindi" | "fill" | "match" | "challenge" | "revision" | "daily";
type ReviewMode = "due" | "weak" | "saved" | null;
type QuizHistoryEntry = { date: string; kind: QuizKind; score: number; total: number; completedAt: string };
type Preferences = { hindi: boolean; pronunciation: boolean; examples: boolean; synonyms: boolean; antonyms: boolean; haptics: boolean };
type AppState = {
  name: string; level: Difficulty; interests: string[]; learningFocus: string[]; dailyGoal: number;
  preferences: Preferences; theme: "system" | "light" | "dark" | "oled"; saved: string[]; learned: string[]; learningLog: string[]; dailyFeedLog: string[]; dailyAssignedLog: string[];
  remoteWords: VocabularyWord[]; customWords: VocabularyWord[]; dailySourceKey: string;
  needsPractice: string[]; totalDiscovered: number; discovered: string[]; discoveredTerms: string[]; collections: Record<string, string[]>;
  struggles: string[]; learningStyle: string[]; wordNeeds: string[];
  reminder: boolean; reminderTime: string; avatar: string;
  recallStats: Record<string, RecallStat>; reviewSchedule: Record<string, ReviewScheduleEntry>;
  quizHistory: QuizHistoryEntry[]; offlinePacks: string[]; xp: number; xpAwardLog: string[];
  knownTodayLog: string[]; reelBackground: string; accentTheme: string; fontStyle: string; textSize: "small" | "medium" | "large"; voiceModel?: VoiceModelId; appIcon?: AppIconId;
  widgetBackground: "frosted" | "wordly" | "aurora" | "ocean" | "forest" | "sunset" | "obsidian" | "paper" | "midnight" | "lavender" | "sage" | "blush"; widgetContent: "word" | "meaning" | "example"; widgetTextSize: "small" | "medium" | "large"; widgetTheme: "system" | "light" | "dark"; widgetShowDate: boolean;
  notificationEnabled: boolean; notificationTime: string; notificationType: NotificationType; notificationFrequency: NotificationFrequency; notificationShowMeaning: boolean;
  notificationWordsPerDay: number; notificationStreakReminder: boolean; notificationQuizReminder: boolean;
  streakFreezes: number; streakFrozenDates: string[]; lastFreezeWeek: string;
  wotdDateKey?: string; wotdWordId?: string;
  frostedGlass?: boolean;
};

const DEFAULT_PREFERENCES: Preferences = { hindi: true, pronunciation: true, examples: true, synonyms: true, antonyms: true, haptics: true };
const DEFAULT_STATE: AppState = {
  name: "", level: "Intermediate", interests: [], learningFocus: [],
  dailyGoal: 10, preferences: DEFAULT_PREFERENCES, theme: "system", saved: [], learned: [], learningLog: [], dailyFeedLog: [], dailyAssignedLog: [], remoteWords: [], customWords: [], dailySourceKey: "",
  needsPractice: [], totalDiscovered: 0, discovered: [], discoveredTerms: [], collections: { "Daily English": [], "Difficult Words": [], "Interview Vocabulary": [], "New Discoveries": [] },
  struggles: [], learningStyle: [], wordNeeds: [], reminder: false, reminderTime: "08:00", avatar: "",
  recallStats: {}, reviewSchedule: {}, quizHistory: [], offlinePacks: [], xp: 0, xpAwardLog: [], knownTodayLog: [],
  reelBackground: "pure-monochrome", accentTheme: "pure-monochrome", fontStyle: "rounded", textSize: "medium", voiceModel: "emma-us", appIcon: "default",
  widgetBackground: "wordly", widgetContent: "meaning", widgetTextSize: "medium", widgetTheme: "system", widgetShowDate: true,
  notificationEnabled: false, notificationTime: "08:30", notificationType: "mixed", notificationFrequency: "daily", notificationShowMeaning: true,
  notificationWordsPerDay: 3, notificationStreakReminder: true, notificationQuizReminder: true,
  streakFreezes: 1, streakFrozenDates: [], lastFreezeWeek: "",
  wotdDateKey: "", wotdWordId: "",
  frostedGlass: true,
};
const SETTINGS_VERSION = "7.2.29";
type UiIcon = LucideIcon | ((props: AppIconProps) => ReactElement);
const SETTINGS_CATEGORIES: { id: SettingsCategory; group: "Learning" | "Appearance" | "Account & App"; title: string; note: string; icon: LucideIcon; keywords: string }[] = [
  { id: "learning", group: "Learning", title: "Learning & Display", note: "Daily goal, Hindi, examples & topics", icon: BookOpenCheck, keywords: "learning daily goal words hindi pronunciation examples synonyms antonyms haptics interests" },
  { id: "widget", group: "Learning", title: "Home Widget", note: "Daily word card on home screen", icon: Smartphone, keywords: "widget home screen add customise background content text size theme frosted" },
  { id: "notification", group: "Learning", title: "Notifications", note: "Daily reminder schedule", icon: Bell, keywords: "notification notifications daily reminder time frequency" },
  { id: "offline", group: "Learning", title: "Offline Packs", note: "Saved word categories", icon: Download, keywords: "offline download storage cache packs" },
  { id: "appearance", group: "Appearance", title: "Appearance", note: "Frosted glass, theme, OLED & fonts", icon: Palette, keywords: "appearance customize customise combo background reel colours colors theme accent ink violet indigo rose teal amber ocean emerald coral font typography text size light dark oled black amoled system" },
  { id: "account", group: "Account & App", title: "Account & Sync", note: "Profile, email, password & cloud sync", icon: UserRound, keywords: "account profile avatar name display email password sign in sign out logout sync cloud guest delete" },
  { id: "privacy", group: "Account & App", title: "Privacy & Backup", note: "Backup, data & privacy", icon: ShieldCheck, keywords: "privacy safety data policy terms backup export import restore json clear saved reset progress" },
  { id: "about", group: "Account & App", title: "About Wordly", note: "App overview & developer contact", icon: Mail, keywords: "about support contact developer email version" },
];
type PaletteTone = "bold" | "warm" | "cool";
const TONE_FILTER_OPTIONS: { id: "all" | PaletteTone; label: string }[] = [
  { id: "all", label: "All" },
  { id: "bold", label: "Bold" },
  { id: "warm", label: "Warm" },
  { id: "cool", label: "Cool" },
];
const REEL_BACKGROUNDS: { id: string; label: string; tone: PaletteTone; light: string; dark: string; oled: string; swatch: string; terms: string; legacy?: boolean }[] = [
  // BOLD (7 curated)
  { id: "pure-monochrome", label: "Black & White", tone: "bold", light: "#F6F6F6", dark: "#0C0C0C", oled: "#000000", swatch: "#111111", terms: "black white monochrome default bold neutral" },
  { id: "bold-cobalt", label: "Electric Ice", tone: "bold", light: "#EEF3FF", dark: "#0A1022", oled: "#030714", swatch: "#3B82F6", terms: "bold electric cobalt blue vibrant" },
  { id: "bold-crimson", label: "Crimson Tint", tone: "bold", light: "#FFF0F3", dark: "#1B0A10", oled: "#120308", swatch: "#F43F5E", terms: "bold crimson red ruby pulse" },
  { id: "bold-emerald", label: "Mint Volt", tone: "bold", light: "#ECFDF5", dark: "#071912", oled: "#02110B", swatch: "#10B981", terms: "bold emerald green mint volt" },
  { id: "bold-violet", label: "Ultraviolet", tone: "bold", light: "#F4F0FF", dark: "#120B24", oled: "#0B0518", swatch: "#8B5CF6", terms: "bold royal violet purple ultraviolet" },
  { id: "bold-ember", label: "Sunset Glow", tone: "bold", light: "#FFF3EB", dark: "#1C0F07", oled: "#130802", swatch: "#F97316", terms: "bold sunset ember orange" },
  { id: "bold-gold", label: "Champagne Noir", tone: "bold", light: "#FBF7E8", dark: "#151208", oled: "#0E0B03", swatch: "#EAB308", terms: "bold gold obsidian yellow luxury" },
  { id: "bold-cyan", label: "Hyper Sky", tone: "bold", light: "#ECFAFF", dark: "#071521", oled: "#020D16", swatch: "#06B6D4", terms: "bold hyper cyan aqua sky" },
  { id: "bold-magenta", label: "Neon Berry", tone: "bold", light: "#FDF0FF", dark: "#1B0920", oled: "#120317", swatch: "#D946EF", terms: "bold neon berry magenta pink" },
  // WARM (7 curated)
  { id: "editorial-vermilion", label: "Warm Bone", tone: "warm", light: "#F6F2EC", dark: "#151311", oled: "#0D0B09", swatch: "#D69E8E", terms: "warm clay bone paper terracotta" },
  { id: "terracotta-clay", label: "Baked Linen", tone: "warm", light: "#F7F1E9", dark: "#17120E", oled: "#0F0B08", swatch: "#C98A70", terms: "warm baked linen terracotta rust" },
  { id: "ink-brass", label: "Aged Paper", tone: "warm", light: "#F5F2EB", dark: "#15130F", oled: "#0D0B07", swatch: "#BFA27E", terms: "warm taupe aged paper brass" },
  { id: "warm-amber", label: "Honey Parchment", tone: "warm", light: "#FAF4E4", dark: "#17130A", oled: "#100C04", swatch: "#E5A93B", terms: "warm amber honey sand ochre" },
  { id: "warm-coral", label: "Coral Sand", tone: "warm", light: "#FBF1EE", dark: "#18100F", oled: "#110908", swatch: "#E88276", terms: "warm coral sand peach sunset" },
  { id: "burgundy-ink", label: "Pearl Blush", tone: "warm", light: "#F7F2F3", dark: "#161113", oled: "#0F0A0C", swatch: "#BA7F90", terms: "warm dusty fig pearl blush plum" },
  { id: "espresso-umber", label: "Oat Cream", tone: "warm", light: "#F5F1EC", dark: "#15120F", oled: "#0D0A08", swatch: "#B3937D", terms: "warm cacao mist oat cream brown" },
  // COOL (7 curated)
  { id: "swiss-cobalt", label: "Cool Mist", tone: "cool", light: "#F2F5F9", dark: "#10141B", oled: "#080B12", swatch: "#7C9CBF", terms: "cool smoked slate mist steel blue" },
  { id: "oxford-pine", label: "Soft Stone", tone: "cool", light: "#F2F6F3", dark: "#0F1512", oled: "#070E0B", swatch: "#6FA189", terms: "cool muted cypress stone green" },
  { id: "deep-indigo", label: "Soft Rag", tone: "cool", light: "#F2F3F9", dark: "#10111B", oled: "#080912", swatch: "#7B86C4", terms: "cool dusk indigo rag navy" },
  { id: "slate-teal", label: "Cloud Teal", tone: "cool", light: "#F0F6F7", dark: "#0E1517", oled: "#060E10", swatch: "#5CAAB5", terms: "cool faded petrol cloud teal" },
  { id: "cool-ocean", label: "Lagoon Glass", tone: "cool", light: "#EFFAF8", dark: "#0B1717", oled: "#040F0F", swatch: "#26C6B8", terms: "cool ocean teal lagoon turquoise" },
  { id: "royal-plum", label: "Ivory Mist", tone: "cool", light: "#F5F2F8", dark: "#141118", oled: "#0B0810", swatch: "#A785BD", terms: "cool smoked mauve ivory lavender" },
  { id: "forest-olive", label: "Arctic Sage", tone: "cool", light: "#F2F6F2", dark: "#101511", oled: "#080D09", swatch: "#7AB582", terms: "cool arctic sage moss pine" },
  // Legacy options retained strictly for backwards compatibility
  { id: "paper", label: "Warm paper", tone: "warm", light: "#F4F0E7", dark: "#1A181C", oled: "#0D0C0E", swatch: "#F4F0E7", terms: "paper beige warm", legacy: true },
  { id: "soft-lavender", label: "Soft Lavender", tone: "cool", light: "#F6F5FA", dark: "#15141C", oled: "#0B0A11", swatch: "#F6F5FA", terms: "soft lavender purple", legacy: true },
  { id: "sage-cream", label: "Sage & Cream", tone: "cool", light: "#F4F5F1", dark: "#141714", oled: "#0A0D0A", swatch: "#F4F5F1", terms: "sage cream natural", legacy: true },
  { id: "midnight-blue", label: "Midnight Blue", tone: "cool", light: "#F3F5F8", dark: "#12151B", oled: "#080B11", swatch: "#F3F5F8", terms: "midnight blue slate", legacy: true },
  { id: "warm-beige", label: "Warm Beige", tone: "warm", light: "#F6F4F0", dark: "#161412", oled: "#0D0B09", swatch: "#F6F4F0", terms: "warm beige cream", legacy: true },
  { id: "monochrome", label: "Monochrome", tone: "bold", light: "#F6F6F6", dark: "#0C0C0C", oled: "#000000", swatch: "#F6F6F6", terms: "monochrome neutral", legacy: true },
  { id: "powder-blue", label: "Powder Blue", tone: "cool", light: "#F3F6F9", dark: "#12161B", oled: "#080C11", swatch: "#F3F6F9", terms: "powder blue sky", legacy: true },
];
const ACCENT_THEMES: {
  id: string; label: string; tone: PaletteTone;
  light: string; dark: string; oled: string;
  primaryFgLight: string; primaryFgDark: string; primaryFgOled: string;
  ctaLight: string; ctaFgLight: string; ctaDark: string; ctaFgDark: string; ctaOled: string; ctaFgOled: string;
  swatch: string; terms: string; legacy?: boolean;
}[] = [
  // BOLD (9 vibrant + B&W default — tuned for Light, Dark, and bright luminous OLED)
  { id: "pure-monochrome", label: "Black & White", tone: "bold", light: "#111111", dark: "#F2F2F2", oled: "#FFFFFF", primaryFgLight: "#FFFFFF", primaryFgDark: "#111111", primaryFgOled: "#000000", ctaLight: "#111111", ctaFgLight: "#FFFFFF", ctaDark: "#F2F2F2", ctaFgDark: "#111111", ctaOled: "#FFFFFF", ctaFgOled: "#000000", swatch: "#111111", terms: "black white monochrome default bold minimal" },
  { id: "bold-cobalt", label: "Electric Cobalt", tone: "bold", light: "#2563EB", dark: "#60A5FA", oled: "#5EA6FF", primaryFgLight: "#FFFFFF", primaryFgDark: "#061026", primaryFgOled: "#041026", ctaLight: "#2563EB", ctaFgLight: "#FFFFFF", ctaDark: "#3B82F6", ctaFgDark: "#FFFFFF", ctaOled: "#4F95FF", ctaFgOled: "#041026", swatch: "#2563EB", terms: "bold electric cobalt blue vibrant" },
  { id: "bold-crimson", label: "Crimson Pulse", tone: "bold", light: "#E11D48", dark: "#FB7185", oled: "#FF5277", primaryFgLight: "#FFFFFF", primaryFgDark: "#24060C", primaryFgOled: "#FFFFFF", ctaLight: "#E11D48", ctaFgLight: "#FFFFFF", ctaDark: "#F43F5E", ctaFgDark: "#FFFFFF", ctaOled: "#FF426B", ctaFgOled: "#FFFFFF", swatch: "#E11D48", terms: "bold crimson red rose ruby pulse" },
  { id: "bold-emerald", label: "Emerald Volt", tone: "bold", light: "#059669", dark: "#34D399", oled: "#2EE89B", primaryFgLight: "#FFFFFF", primaryFgDark: "#042117", primaryFgOled: "#021C11", ctaLight: "#059669", ctaFgLight: "#FFFFFF", ctaDark: "#10B981", ctaFgDark: "#042117", ctaOled: "#2EE89B", ctaFgOled: "#021C11", swatch: "#059669", terms: "bold emerald green mint volt" },
  { id: "bold-violet", label: "Royal Violet", tone: "bold", light: "#7C3AED", dark: "#A78BFA", oled: "#B78BFF", primaryFgLight: "#FFFFFF", primaryFgDark: "#15092B", primaryFgOled: "#120526", ctaLight: "#7C3AED", ctaFgLight: "#FFFFFF", ctaDark: "#8B5CF6", ctaFgDark: "#FFFFFF", ctaOled: "#9D6BFF", ctaFgOled: "#FFFFFF", swatch: "#7C3AED", terms: "bold royal violet purple ultraviolet" },
  { id: "bold-ember", label: "Sunset Ember", tone: "bold", light: "#EA580C", dark: "#FB923C", oled: "#FF8433", primaryFgLight: "#FFFFFF", primaryFgDark: "#210D03", primaryFgOled: "#1A0901", ctaLight: "#EA580C", ctaFgLight: "#FFFFFF", ctaDark: "#F97316", ctaFgDark: "#1A0A02", ctaOled: "#FF7B24", ctaFgOled: "#1A0901", swatch: "#EA580C", terms: "bold sunset ember orange flame" },
  { id: "bold-gold", label: "Gold & Obsidian", tone: "bold", light: "#B45309", dark: "#FACC15", oled: "#FFE03D", primaryFgLight: "#FFFFFF", primaryFgDark: "#141108", primaryFgOled: "#120F04", ctaLight: "#1C1810", ctaFgLight: "#FDE047", ctaDark: "#FACC15", ctaFgDark: "#141108", ctaOled: "#FFE03D", ctaFgOled: "#120F04", swatch: "#EAB308", terms: "bold gold obsidian yellow luxury" },
  { id: "bold-cyan", label: "Hyper Cyan", tone: "bold", light: "#0284C7", dark: "#38BDF8", oled: "#38D4FF", primaryFgLight: "#FFFFFF", primaryFgDark: "#051B26", primaryFgOled: "#031621", ctaLight: "#0284C7", ctaFgLight: "#FFFFFF", ctaDark: "#0EA5E9", ctaFgDark: "#051B26", ctaOled: "#38D4FF", ctaFgOled: "#031621", swatch: "#0284C7", terms: "bold hyper cyan aqua sky electric" },
  { id: "bold-magenta", label: "Neon Berry", tone: "bold", light: "#C026D3", dark: "#E879F9", oled: "#F270FF", primaryFgLight: "#FFFFFF", primaryFgDark: "#240629", primaryFgOled: "#1E0424", ctaLight: "#C026D3", ctaFgLight: "#FFFFFF", ctaDark: "#D946EF", ctaFgDark: "#FFFFFF", ctaOled: "#E85CFF", ctaFgOled: "#1E0424", swatch: "#C026D3", terms: "bold neon berry magenta fuchsia pink" },
  // WARM (7 curated)
  { id: "editorial-vermilion", label: "Warm Clay", tone: "warm", light: "#B05C4F", dark: "#E09386", oled: "#F59C8D", primaryFgLight: "#FFFFFF", primaryFgDark: "#1D110F", primaryFgOled: "#1A0D0B", ctaLight: "#B05C4F", ctaFgLight: "#FFFFFF", ctaDark: "#E09386", ctaFgDark: "#1D110F", ctaOled: "#F59C8D", ctaFgOled: "#1A0D0B", swatch: "#B05C4F", terms: "warm clay vermilion terracotta" },
  { id: "terracotta-clay", label: "Baked Linen", tone: "warm", light: "#A65E46", dark: "#DA9A82", oled: "#F0A88E", primaryFgLight: "#FFFFFF", primaryFgDark: "#1E120D", primaryFgOled: "#1A0E09", ctaLight: "#A65E46", ctaFgLight: "#FFFFFF", ctaDark: "#DA9A82", ctaFgDark: "#1E120D", ctaOled: "#F0A88E", ctaFgOled: "#1A0E09", swatch: "#A65E46", terms: "warm baked linen terracotta rust" },
  { id: "ink-brass", label: "Warm Taupe", tone: "warm", light: "#8F7252", dark: "#CCA985", oled: "#E5BF96", primaryFgLight: "#FFFFFF", primaryFgDark: "#1B140C", primaryFgOled: "#171109", ctaLight: "#8F7252", ctaFgLight: "#FFFFFF", ctaDark: "#CCA985", ctaFgDark: "#1B140C", ctaOled: "#E5BF96", ctaFgOled: "#171109", swatch: "#8F7252", terms: "warm taupe bronze sand brass" },
  { id: "warm-amber", label: "Amber Honey", tone: "warm", light: "#C27803", dark: "#F2B94B", oled: "#FFCA59", primaryFgLight: "#FFFFFF", primaryFgDark: "#1E1403", primaryFgOled: "#191002", ctaLight: "#C27803", ctaFgLight: "#FFFFFF", ctaDark: "#F2B94B", ctaFgDark: "#1E1403", ctaOled: "#FFCA59", ctaFgOled: "#191002", swatch: "#D98A12", terms: "warm amber honey golden ochre" },
  { id: "warm-coral", label: "Coral Sand", tone: "warm", light: "#D65A4F", dark: "#F58B80", oled: "#FF8E82", primaryFgLight: "#FFFFFF", primaryFgDark: "#240D0B", primaryFgOled: "#1F0907", ctaLight: "#D65A4F", ctaFgLight: "#FFFFFF", ctaDark: "#F58B80", ctaFgDark: "#240D0B", ctaOled: "#FF8E82", ctaFgOled: "#1F0907", swatch: "#D65A4F", terms: "warm coral sand salmon peach" },
  { id: "burgundy-ink", label: "Dusty Fig", tone: "warm", light: "#8A4E60", dark: "#D190A3", oled: "#EA9DB5", primaryFgLight: "#FFFFFF", primaryFgDark: "#1D0E13", primaryFgOled: "#1A0B10", ctaLight: "#8A4E60", ctaFgLight: "#FFFFFF", ctaDark: "#D190A3", ctaFgDark: "#1D0E13", ctaOled: "#EA9DB5", ctaFgOled: "#1A0B10", swatch: "#8A4E60", terms: "warm dusty fig burgundy plum" },
  { id: "espresso-umber", label: "Cacao Mist", tone: "warm", light: "#7A5B47", dark: "#C4A28B", oled: "#DCB59B", primaryFgLight: "#FFFFFF", primaryFgDark: "#1A110C", primaryFgOled: "#160E09", ctaLight: "#7A5B47", ctaFgLight: "#FFFFFF", ctaDark: "#C4A28B", ctaFgDark: "#1A110C", ctaOled: "#DCB59B", ctaFgOled: "#160E09", swatch: "#7A5B47", terms: "warm cacao mist espresso umber brown" },
  // COOL (7 curated)
  { id: "swiss-cobalt", label: "Smoked Slate", tone: "cool", light: "#476485", dark: "#8CAED4", oled: "#9BC4F5", primaryFgLight: "#FFFFFF", primaryFgDark: "#0F1722", primaryFgOled: "#0B131E", ctaLight: "#476485", ctaFgLight: "#FFFFFF", ctaDark: "#8CAED4", ctaFgDark: "#0F1722", ctaOled: "#9BC4F5", ctaFgOled: "#0B131E", swatch: "#476485", terms: "cool smoked slate steel blue" },
  { id: "oxford-pine", label: "Muted Cypress", tone: "cool", light: "#3F6A56", dark: "#7DB89B", oled: "#8CE0B6", primaryFgLight: "#FFFFFF", primaryFgDark: "#0C1C14", primaryFgOled: "#08170F", ctaLight: "#3F6A56", ctaFgLight: "#FFFFFF", ctaDark: "#7DB89B", ctaFgDark: "#0C1C14", ctaOled: "#8CE0B6", ctaFgOled: "#08170F", swatch: "#3F6A56", terms: "cool muted cypress pine green" },
  { id: "deep-indigo", label: "Dusk Indigo", tone: "cool", light: "#4A538C", dark: "#8D98D8", oled: "#9FA9FA", primaryFgLight: "#FFFFFF", primaryFgDark: "#0F1226", primaryFgOled: "#0B0E21", ctaLight: "#4A538C", ctaFgLight: "#FFFFFF", ctaDark: "#8D98D8", ctaFgDark: "#0F1226", ctaOled: "#9FA9FA", ctaFgOled: "#0B0E21", swatch: "#4A538C", terms: "cool dusk indigo navy slate" },
  { id: "slate-teal", label: "Faded Petrol", tone: "cool", light: "#2D6E78", dark: "#67B9C4", oled: "#73DCE8", primaryFgLight: "#FFFFFF", primaryFgDark: "#091B1E", primaryFgOled: "#05171A", ctaLight: "#2D6E78", ctaFgLight: "#FFFFFF", ctaDark: "#67B9C4", ctaFgDark: "#091B1E", ctaOled: "#73DCE8", ctaFgOled: "#05171A", swatch: "#2D6E78", terms: "cool faded petrol slate teal" },
  { id: "cool-ocean", label: "Ocean Teal", tone: "cool", light: "#0D9488", dark: "#2DD4BF", oled: "#36F0D8", primaryFgLight: "#FFFFFF", primaryFgDark: "#04201D", primaryFgOled: "#021B18", ctaLight: "#0D9488", ctaFgLight: "#FFFFFF", ctaDark: "#2DD4BF", ctaFgDark: "#04201D", ctaOled: "#36F0D8", ctaFgOled: "#021B18", swatch: "#0D9488", terms: "cool ocean teal turquoise sea" },
  { id: "royal-plum", label: "Smoked Mauve", tone: "cool", light: "#6E537D", dark: "#B594C7", oled: "#CEAAE5", primaryFgLight: "#FFFFFF", primaryFgDark: "#180F1E", primaryFgOled: "#140B1A", ctaLight: "#6E537D", ctaFgLight: "#FFFFFF", ctaDark: "#B594C7", ctaFgDark: "#180F1E", ctaOled: "#CEAAE5", ctaFgOled: "#140B1A", swatch: "#6E537D", terms: "cool smoked mauve soft plum lavender" },
  { id: "forest-olive", label: "Arctic Sage", tone: "cool", light: "#4B6B4F", dark: "#86C48D", oled: "#96E09F", primaryFgLight: "#FFFFFF", primaryFgDark: "#0E1C10", primaryFgOled: "#0A170C", ctaLight: "#4B6B4F", ctaFgLight: "#FFFFFF", ctaDark: "#86C48D", ctaFgDark: "#0E1C10", ctaOled: "#96E09F", ctaFgOled: "#0A170C", swatch: "#4B6B4F", terms: "cool arctic sage lichen olive green" },
  // Legacy options retained for backwards compatibility
  { id: "soft-lavender", label: "Soft Lavender", tone: "cool", light: "#6E64A8", dark: "#ACA3D8", oled: "#BFB6F0", primaryFgLight: "#FFFFFF", primaryFgDark: "#171522", primaryFgOled: "#14111E", ctaLight: "#6E64A8", ctaFgLight: "#FFFFFF", ctaDark: "#ACA3D8", ctaFgDark: "#171522", ctaOled: "#BFB6F0", ctaFgOled: "#14111E", swatch: "#6E64A8", terms: "soft lavender", legacy: true },
  { id: "violet", label: "Violet", tone: "cool", light: "#6F5596", dark: "#B09AC9", oled: "#C5AFE0", primaryFgLight: "#FFFFFF", primaryFgDark: "#17131E", primaryFgOled: "#140F1B", ctaLight: "#6F5596", ctaFgLight: "#FFFFFF", ctaDark: "#B09AC9", ctaFgDark: "#17131E", ctaOled: "#C5AFE0", ctaFgOled: "#140F1B", swatch: "#6F5596", terms: "violet", legacy: true },
];
const THEME_COMBOS: {
  id: string; label: string; note: string; tone: PaletteTone;
  bg: string; accent: string;
  bgSwatch: string; darkBgSwatch: string; oledBgSwatch: string;
  accentSwatch: string; darkAccentSwatch: string; oledAccentSwatch: string;
}[] = [
  // BOLD (9)
  { id: "pure-monochrome", label: "Black & White", note: "Default · Crisp", tone: "bold", bg: "pure-monochrome", accent: "pure-monochrome", bgSwatch: "#F6F6F6", darkBgSwatch: "#0C0C0C", oledBgSwatch: "#000000", accentSwatch: "#111111", darkAccentSwatch: "#F2F2F2", oledAccentSwatch: "#FFFFFF" },
  { id: "bold-cobalt", label: "Electric Cobalt", note: "Vivid blue", tone: "bold", bg: "bold-cobalt", accent: "bold-cobalt", bgSwatch: "#EEF3FF", darkBgSwatch: "#0A1022", oledBgSwatch: "#030714", accentSwatch: "#2563EB", darkAccentSwatch: "#60A5FA", oledAccentSwatch: "#5EA6FF" },
  { id: "bold-crimson", label: "Crimson Pulse", note: "Vivid ruby", tone: "bold", bg: "bold-crimson", accent: "bold-crimson", bgSwatch: "#FFF0F3", darkBgSwatch: "#1B0A10", oledBgSwatch: "#120308", accentSwatch: "#E11D48", darkAccentSwatch: "#FB7185", oledAccentSwatch: "#FF5277" },
  { id: "bold-emerald", label: "Emerald Volt", note: "Vivid green", tone: "bold", bg: "bold-emerald", accent: "bold-emerald", bgSwatch: "#ECFDF5", darkBgSwatch: "#071912", oledBgSwatch: "#02110B", accentSwatch: "#059669", darkAccentSwatch: "#34D399", oledAccentSwatch: "#2EE89B" },
  { id: "bold-violet", label: "Royal Violet", note: "Vivid purple", tone: "bold", bg: "bold-violet", accent: "bold-violet", bgSwatch: "#F4F0FF", darkBgSwatch: "#120B24", oledBgSwatch: "#0B0518", accentSwatch: "#7C3AED", darkAccentSwatch: "#A78BFA", oledAccentSwatch: "#B78BFF" },
  { id: "bold-ember", label: "Sunset Ember", note: "Vivid orange", tone: "bold", bg: "bold-ember", accent: "bold-ember", bgSwatch: "#FFF3EB", darkBgSwatch: "#1C0F07", oledBgSwatch: "#130802", accentSwatch: "#EA580C", darkAccentSwatch: "#FB923C", oledAccentSwatch: "#FF8433" },
  { id: "bold-gold", label: "Gold & Obsidian", note: "Luxe gold", tone: "bold", bg: "bold-gold", accent: "bold-gold", bgSwatch: "#FBF7E8", darkBgSwatch: "#151208", oledBgSwatch: "#0E0B03", accentSwatch: "#B45309", darkAccentSwatch: "#FACC15", oledAccentSwatch: "#FFE03D" },
  { id: "bold-cyan", label: "Hyper Cyan", note: "Electric sky", tone: "bold", bg: "bold-cyan", accent: "bold-cyan", bgSwatch: "#ECFAFF", darkBgSwatch: "#071521", oledBgSwatch: "#020D16", accentSwatch: "#0284C7", darkAccentSwatch: "#38BDF8", oledAccentSwatch: "#38D4FF" },
  { id: "bold-magenta", label: "Neon Berry", note: "Vivid orchid", tone: "bold", bg: "bold-magenta", accent: "bold-magenta", bgSwatch: "#FDF0FF", darkBgSwatch: "#1B0920", oledBgSwatch: "#120317", accentSwatch: "#C026D3", darkAccentSwatch: "#E879F9", oledAccentSwatch: "#F270FF" },
  // WARM (7)
  { id: "editorial-vermilion", label: "Warm Clay", note: "Bone & clay", tone: "warm", bg: "editorial-vermilion", accent: "editorial-vermilion", bgSwatch: "#F6F2EC", darkBgSwatch: "#151311", oledBgSwatch: "#0D0B09", accentSwatch: "#B05C4F", darkAccentSwatch: "#E09386", oledAccentSwatch: "#F59C8D" },
  { id: "terracotta-clay", label: "Baked Linen", note: "Oat & rust", tone: "warm", bg: "terracotta-clay", accent: "terracotta-clay", bgSwatch: "#F7F1E9", darkBgSwatch: "#17120E", oledBgSwatch: "#0F0B08", accentSwatch: "#A65E46", darkAccentSwatch: "#DA9A82", oledAccentSwatch: "#F0A88E" },
  { id: "ink-brass", label: "Warm Taupe", note: "Paper & brass", tone: "warm", bg: "ink-brass", accent: "ink-brass", bgSwatch: "#F5F2EB", darkBgSwatch: "#15130F", oledBgSwatch: "#0D0B07", accentSwatch: "#8F7252", darkAccentSwatch: "#CCA985", oledAccentSwatch: "#E5BF96" },
  { id: "warm-amber", label: "Amber Honey", note: "Golden sand", tone: "warm", bg: "warm-amber", accent: "warm-amber", bgSwatch: "#FAF4E4", darkBgSwatch: "#17130A", oledBgSwatch: "#100C04", accentSwatch: "#C27803", darkAccentSwatch: "#F2B94B", oledAccentSwatch: "#FFCA59" },
  { id: "warm-coral", label: "Coral Sand", note: "Soft coral", tone: "warm", bg: "warm-coral", accent: "warm-coral", bgSwatch: "#FBF1EE", darkBgSwatch: "#18100F", oledBgSwatch: "#110908", accentSwatch: "#D65A4F", darkAccentSwatch: "#F58B80", oledAccentSwatch: "#FF8E82" },
  { id: "burgundy-ink", label: "Dusty Fig", note: "Pearl & fig", tone: "warm", bg: "burgundy-ink", accent: "burgundy-ink", bgSwatch: "#F7F2F3", darkBgSwatch: "#161113", oledBgSwatch: "#0F0A0C", accentSwatch: "#8A4E60", darkAccentSwatch: "#D190A3", oledAccentSwatch: "#EA9DB5" },
  { id: "espresso-umber", label: "Cacao Mist", note: "Cream & umber", tone: "warm", bg: "espresso-umber", accent: "espresso-umber", bgSwatch: "#F5F1EC", darkBgSwatch: "#15120F", oledBgSwatch: "#0D0A08", accentSwatch: "#7A5B47", darkAccentSwatch: "#C4A28B", oledAccentSwatch: "#DCB59B" },
  // COOL (7)
  { id: "swiss-cobalt", label: "Smoked Slate", note: "Mist & steel", tone: "cool", bg: "swiss-cobalt", accent: "swiss-cobalt", bgSwatch: "#F2F5F9", darkBgSwatch: "#10141B", oledBgSwatch: "#080B12", accentSwatch: "#476485", darkAccentSwatch: "#8CAED4", oledAccentSwatch: "#9BC4F5" },
  { id: "oxford-pine", label: "Muted Cypress", note: "Stone & moss", tone: "cool", bg: "oxford-pine", accent: "oxford-pine", bgSwatch: "#F2F6F3", darkBgSwatch: "#0F1512", oledBgSwatch: "#070E0B", accentSwatch: "#3F6A56", darkAccentSwatch: "#7DB89B", oledAccentSwatch: "#8CE0B6" },
  { id: "deep-indigo", label: "Dusk Indigo", note: "Rag & navy", tone: "cool", bg: "deep-indigo", accent: "deep-indigo", bgSwatch: "#F2F3F9", darkBgSwatch: "#10111B", oledBgSwatch: "#080912", accentSwatch: "#4A538C", darkAccentSwatch: "#8D98D8", oledAccentSwatch: "#9FA9FA" },
  { id: "slate-teal", label: "Faded Petrol", note: "Cloud & teal", tone: "cool", bg: "slate-teal", accent: "slate-teal", bgSwatch: "#F0F6F7", darkBgSwatch: "#0E1517", oledBgSwatch: "#060E10", accentSwatch: "#2D6E78", darkAccentSwatch: "#67B9C4", oledAccentSwatch: "#73DCE8" },
  { id: "cool-ocean", label: "Ocean Teal", note: "Lagoon mint", tone: "cool", bg: "cool-ocean", accent: "cool-ocean", bgSwatch: "#EFFAF8", darkBgSwatch: "#0B1717", oledBgSwatch: "#040F0F", accentSwatch: "#0D9488", darkAccentSwatch: "#2DD4BF", oledAccentSwatch: "#36F0D8" },
  { id: "royal-plum", label: "Smoked Mauve", note: "Ivory & mauve", tone: "cool", bg: "royal-plum", accent: "royal-plum", bgSwatch: "#F5F2F8", darkBgSwatch: "#141118", oledBgSwatch: "#0B0810", accentSwatch: "#6E537D", darkAccentSwatch: "#B594C7", oledAccentSwatch: "#CEAAE5" },
  { id: "forest-olive", label: "Arctic Sage", note: "Crisp sage", tone: "cool", bg: "forest-olive", accent: "forest-olive", bgSwatch: "#F2F6F2", darkBgSwatch: "#101511", oledBgSwatch: "#080D09", accentSwatch: "#4B6B4F", darkAccentSwatch: "#86C48D", oledAccentSwatch: "#96E09F" },
];
const FONT_STYLES = [
  { id: "rounded", label: "Rounded", display: "'Nunito Variable', 'Nunito', system-ui, sans-serif", body: "'Nunito Variable', 'Nunito', 'Noto Sans Devanagari Variable', 'Noto Sans Devanagari', system-ui, sans-serif", word: "'Nunito Variable', 'Nunito', system-ui, sans-serif", sample: "Aa" },
  { id: "editorial", label: "Editorial", display: "'Plus Jakarta Sans Variable', 'Plus Jakarta Sans', system-ui, sans-serif", body: "'Plus Jakarta Sans Variable', 'Plus Jakarta Sans', 'Noto Sans Devanagari Variable', 'Noto Sans Devanagari', system-ui, sans-serif", word: "'Newsreader Variable', 'Newsreader', Georgia, 'Times New Roman', serif", sample: "Aa" },
  { id: "modern", label: "Modern", display: "'Plus Jakarta Sans Variable', 'Plus Jakarta Sans', system-ui, sans-serif", body: "'Plus Jakarta Sans Variable', 'Plus Jakarta Sans', 'Noto Sans Devanagari Variable', 'Noto Sans Devanagari', system-ui, sans-serif", word: "'Plus Jakarta Sans Variable', 'Plus Jakarta Sans', system-ui, sans-serif", sample: "Aa" },
  { id: "classic", label: "Classic", display: "'Newsreader Variable', 'Newsreader', Georgia, serif", body: "'Nunito Variable', 'Nunito', 'Noto Sans Devanagari Variable', 'Noto Sans Devanagari', system-ui, sans-serif", word: "'Palatino Linotype', 'Book Antiqua', 'Newsreader Variable', Georgia, serif", sample: "Aa" },
  { id: "clean", label: "System", display: "system-ui, -apple-system, sans-serif", body: "system-ui, 'Noto Sans Devanagari Variable', 'Noto Sans Devanagari', sans-serif", word: "system-ui, -apple-system, sans-serif", sample: "Aa" },
];
const CATEGORY_TONE_LABEL: Record<string, string> = {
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
const TEXT_SIZE_OPTIONS = [
  { id: "small", label: "Small", note: "Compact" },
  { id: "medium", label: "Medium", note: "Default" },
  { id: "large", label: "Large", note: "Larger" },
] as const;
const STATE_KEY = "worldly-v1";
const ONBOARDING_KEY = "worldly-onboarded-v4";
const GUEST_MODE_KEY = "worldly-guest-mode-v1";
const getOnboardingStorageKey = (ownerId: string) => `${ONBOARDING_KEY}:${ownerId}`;
const getStateStorageKey = (ownerId: string) => `${STATE_KEY}:${ownerId}`;
const TUTORIAL_KEY = "worldly-tutorial-v1";
const SEARCH_HISTORY_KEY = "worldly-search-history-v1";
const REEL_POS_KEY = "worldly-reel-pos-v1";
const getReelPosKey = (ownerId: string, dateKey: string) => `${REEL_POS_KEY}:${ownerId}:${dateKey}`;
const WOTD_PIN_KEY = "worldly-wotd-pin-v2";
const LAST_AUTH_UID_KEY = "worldly-last-auth-uid-v1";
const getWotdPinKey = (ownerId: string, dateKey: string) => `${WOTD_PIN_KEY}:${ownerId}:${dateKey}`;
const getTutorialStorageKey = (ownerId: string) => `${TUTORIAL_KEY}:${ownerId}`;
const DIFFICULTIES: Difficulty[] = ["Beginner", "Intermediate", "Advanced"];
const ACTIVITIES: { id: QuizKind; title: string; subtitle: string; icon: UiIcon; tint: string }[] = [
  { id: "meaning", title: "Meaning quiz", subtitle: "Match the definition", icon: Lightbulb, tint: "lavender" },
  { id: "hindi", title: "Hindi to English", subtitle: "Find the word", icon: Globe2, tint: "mint" },
  { id: "fill", title: "Fill in the blanks", subtitle: "Complete the sentence", icon: BookOpen, tint: "pink" },
  { id: "match", title: "Hindi check", subtitle: "Pick the Hindi meaning", icon: Target, tint: "sky" },
  { id: "challenge", title: "Timed sprint", subtitle: "30-second challenge", icon: TimerIcon, tint: "yellow" },
  { id: "revision", title: "Revision", subtitle: "Review due words", icon: RotateCcw, tint: "rose" },
  { id: "daily", title: "Daily test", subtitle: "Test today's words", icon: Trophy, tint: "yellow" },
];

const COLLECTIONS = ["Daily English", "Difficult Words", "Interview Vocabulary", "New Discoveries"];
const LEARNING_FOCI = [
  "Everyday conversations",
  "College & study",
  "Work & interviews",
  "Books, articles & ideas",
  "Speaking with confidence",
  "Clear, natural writing",
];
const WORD_NEED_CATEGORY_MAP: Record<string, string[]> = {
  "Daily words": ["Everyday English", "Communication & Speaking"],
  "Expressive words": ["Advanced English", "Creative & Literary Words"],
  "Work words": ["Professional English", "Communication & Speaking"],
  "Study words": ["Academic Vocabulary", "Competitive Exams", "IELTS Vocabulary"],
  "Feelings & people": ["Personality & Emotions"],
  "Modern phrases": ["Modern Slang & Expressions", "Communication & Speaking"],
};
const FOCUS_CATEGORY_MAP: Record<string, string[]> = {
  "Daily talk": ["Everyday English", "Communication & Speaking"],
  "College": ["Academic Vocabulary", "Competitive Exams"],
  "Jobs & interviews": ["Professional English", "Communication & Speaking"],
  "Reading": ["Advanced English", "Creative & Literary Words", "Academic Vocabulary"],
  "Speaking": ["Communication & Speaking", "Personality & Emotions"],
  "Writing": ["Professional English", "Creative & Literary Words"],
  // Keep older saved profile labels working after the shorter onboarding copy change.
  "Everyday conversations": ["Everyday English", "Communication & Speaking"],
  "College & study": ["Academic Vocabulary", "Competitive Exams"],
  "Work & interviews": ["Professional English", "Communication & Speaking"],
  "Books, articles & ideas": ["Advanced English", "Creative & Literary Words", "Academic Vocabulary"],
  "Speaking with confidence": ["Communication & Speaking", "Personality & Emotions"],
  "Clear, natural writing": ["Professional English", "Creative & Literary Words"],
};
const CATEGORY_ICONS: Record<string, UiIcon> = {
  sparkles: TextAaIcon, gem: BooksIcon, messages: MessagesSquare, heart: Heart,
  briefcase: BriefcaseBusiness, book: GraduationCap, globe: Languages,
  target: Target, flame: QuotesIcon, feather: Feather,
};

interface ExploreTopic {
  id: string;
  title: string;
  subtitle: string;
  tint: "sky" | "amber" | "indigo" | "rose" | "emerald" | "violet";
  iconKind: ExploreIconKind;
  sampleWords: readonly string[];
  categories: readonly VocabularyCategory[];
}

const EXPLORE_TOPICS: readonly ExploreTopic[] = [
  {
    id: "slang-vibes",
    title: "Slang & Culture",
    subtitle: "What people actually say",
    tint: "amber",
    iconKind: "slang",
    sampleWords: ["Lowkey", "Vibe", "Sonder"],
    categories: ["Modern Slang & Expressions"],
  },
  {
    id: "work-interviews",
    title: "Career & Interviews",
    subtitle: "Sound sharp on calls",
    tint: "indigo",
    iconKind: "work",
    sampleWords: ["Pragmatic", "Leverage"],
    categories: ["Professional English"],
  },
  {
    id: "feelings",
    title: "Mindset & Stoic",
    subtitle: "Calm under pressure",
    tint: "rose",
    iconKind: "feelings",
    sampleWords: ["Resilient", "Equanimity"],
    categories: ["Personality & Emotions"],
  },
  {
    id: "daily-talk",
    title: "Everyday Sharp",
    subtitle: "Clean daily convos",
    tint: "sky",
    iconKind: "daily",
    sampleWords: ["Candid", "Rapport"],
    categories: ["Everyday English", "Communication & Speaking"],
  },
  {
    id: "exams-study",
    title: "Exams & IELTS",
    subtitle: "College, essays & tests",
    tint: "emerald",
    iconKind: "study",
    sampleWords: ["Nuance", "Pivotal"],
    categories: ["IELTS Vocabulary", "Academic Vocabulary", "Competitive Exams"],
  },
  {
    id: "level-up",
    title: "Cold & Sharp",
    subtitle: "Upgrade basic words",
    tint: "violet",
    iconKind: "levelup",
    sampleWords: ["Lucid", "Succinct"],
    categories: ["Advanced English", "Creative & Literary Words"],
  },
];

type ExploreQuickDrop = {
  id: string;
  emoji: string;
  title: string;
  subtitle: string;
  tint: "amber" | "indigo" | "sky" | "emerald" | "violet";
  duration: string;
  wordIds: readonly string[];
};

const EXPLORE_QUICK_DROPS: readonly ExploreQuickDrop[] = [
  {
    id: "stop-saying-very",
    emoji: "⚡",
    title: "Stop Saying “Very”",
    subtitle: "Upgrade weak words fast",
    tint: "amber",
    duration: "2 min",
    wordIds: ["meticulous", "vivid", "resolute", "elated", "pivotal", "concise", "ephemeral", "essential"],
  },
  {
    id: "interview-weapons",
    emoji: "💼",
    title: "Interview Weapons",
    subtitle: "Sound sharp on any call",
    tint: "indigo",
    duration: "2 min",
    wordIds: ["pragmatic", "leverage", "articulate", "initiative", "coherent", "diligent", "versatile", "tactful"],
  },
  {
    id: "smooth-texting",
    emoji: "💬",
    title: "Smooth Texting",
    subtitle: "Zero dry replies",
    tint: "sky",
    duration: "2 min",
    wordIds: ["candid", "genuine", "rapport", "effortless", "lowkey", "vibe", "sonder", "nonchalant"],
  },
  {
    id: "debate-gd-claps",
    emoji: "🎯",
    title: "Debate & GD Claps",
    subtitle: "Hold the room cleanly",
    tint: "emerald",
    duration: "2 min",
    wordIds: ["nuance", "cogent", "persuasive", "eloquence", "forthright", "succinct", "diplomatic", "decisive"],
  },
  {
    id: "stoic-mindset",
    emoji: "🧠",
    title: "Mindset & Stoic",
    subtitle: "Stay locked in under heat",
    tint: "violet",
    duration: "2 min",
    wordIds: ["resilient", "equanimity", "solitude", "prudent", "tenacious", "composed", "placid", "mindful"],
  },
];

const EXPLORE_CONFUSED_PAIR_IDS = [
  "confident-arrogant",
  "frugal-stingy",
  "empathy-sympathy",
  "solitude-loneliness",
] as const;

function resolveExploreTopic(selected: string | null): ExploreTopic | null {
  if (!selected) return null;
  return EXPLORE_TOPICS.find((t) => t.id === selected)
    ?? EXPLORE_TOPICS.find((t) => t.categories.includes(selected as VocabularyCategory))
    ?? null;
}

function getWordSearchScore(word: VocabularyWord, query: string) {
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
  if (word.difficulty.toLowerCase().includes(needle)) return 25;
  return 0;
}


function getSyllableGuide(word: VocabularyWord) {
  const phonetic = word.pronunciation.replace(/[\/\[\]]/g, "").trim();
  const chunks = phonetic.split(".").map((part) => part.trim()).filter(Boolean);
  return chunks.length > 1 ? chunks : [phonetic || word.word];
}



function readInitialState(storageKey = STATE_KEY): AppState {
  if (typeof window === "undefined") return DEFAULT_STATE;
  try {
    const stored = window.localStorage.getItem(storageKey);
    if (stored) {
      const parsed = JSON.parse(stored) as Partial<AppState>;
      const isRecord = (value: unknown): value is Record<string, unknown> => Boolean(value) && typeof value === "object" && !Array.isArray(value);
      const asList = <T,>(value: unknown, fallback: T[] = []): T[] => Array.isArray(value) ? value as T[] : fallback;
      return {
        ...DEFAULT_STATE,
        ...parsed,
        interests: asList<string>(parsed.interests),
        learningFocus: asList<string>(parsed.learningFocus),
        saved: asList<string>(parsed.saved),
        learned: asList<string>(parsed.learned),
        learningLog: asList<string>(parsed.learningLog),
        dailyFeedLog: asList<string>(parsed.dailyFeedLog),
        dailyAssignedLog: asList<string>(parsed.dailyAssignedLog),
        remoteWords: Array.isArray(parsed.remoteWords) ? parsed.remoteWords as VocabularyWord[] : [],
        customWords: Array.isArray(parsed.customWords) ? parsed.customWords as VocabularyWord[] : [],
        dailySourceKey: typeof parsed.dailySourceKey === "string" ? parsed.dailySourceKey : "",
        needsPractice: asList<string>(parsed.needsPractice),
        discovered: asList<string>(parsed.discovered),
        discoveredTerms: asList<string>(parsed.discoveredTerms),
        struggles: asList<string>(parsed.struggles),
        learningStyle: asList<string>(parsed.learningStyle),
        wordNeeds: asList<string>(parsed.wordNeeds),
        quizHistory: asList<QuizHistoryEntry>(parsed.quizHistory),
        xp: Math.max(0, Math.trunc(Number(parsed.xp) || 0)),
        xpAwardLog: asList<string>(parsed.xpAwardLog),
        offlinePacks: asList<string>(parsed.offlinePacks),
        knownTodayLog: asList<string>(parsed.knownTodayLog),
        recallStats: isRecord(parsed.recallStats) ? parsed.recallStats as Record<string, RecallStat> : {},
        reviewSchedule: isRecord(parsed.reviewSchedule) ? parsed.reviewSchedule as Record<string, ReviewScheduleEntry> : {},
        collections: isRecord(parsed.collections) ? parsed.collections as Record<string, string[]> : DEFAULT_STATE.collections,
        dailyGoal: Math.max(1, Math.min(40, Math.trunc(Number(parsed.dailyGoal) || DEFAULT_STATE.dailyGoal))),
        preferences: { ...DEFAULT_PREFERENCES, ...(isRecord(parsed.preferences) ? parsed.preferences as Partial<Preferences> : {}) },
        reelBackground: parsed.reelBackground ?? "pure-monochrome",
        accentTheme: parsed.accentTheme ?? "pure-monochrome",
        fontStyle: parsed.fontStyle ?? "rounded",
        voiceModel: (parsed.voiceModel as VoiceModelId | undefined) ?? "emma-us",
        appIcon: (parsed.appIcon as AppIconId | undefined) ?? "default",
        textSize: parsed.textSize === "small" || parsed.textSize === "large" ? parsed.textSize : "medium",
        widgetBackground: parsed.widgetBackground === "frosted" || parsed.widgetBackground === "wordly" || parsed.widgetBackground === "aurora" || parsed.widgetBackground === "ocean" || parsed.widgetBackground === "forest" || parsed.widgetBackground === "sunset" || parsed.widgetBackground === "obsidian" || parsed.widgetBackground === "midnight" || parsed.widgetBackground === "lavender" || parsed.widgetBackground === "sage" || parsed.widgetBackground === "blush" ? parsed.widgetBackground : "wordly",
        widgetContent: parsed.widgetContent === "word" || parsed.widgetContent === "example" ? parsed.widgetContent : "meaning",
        widgetTextSize: parsed.widgetTextSize === "small" || parsed.widgetTextSize === "large" ? parsed.widgetTextSize : "medium",
        widgetTheme: parsed.widgetTheme === "light" || parsed.widgetTheme === "dark" ? parsed.widgetTheme : "system",
        widgetShowDate: parsed.widgetShowDate !== false,
        notificationEnabled: parsed.notificationEnabled === true,
        notificationTime: typeof parsed.notificationTime === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(parsed.notificationTime) ? parsed.notificationTime : "08:00",
        notificationType: parsed.notificationType === "meaning" || parsed.notificationType === "usage" || parsed.notificationType === "comparison" || parsed.notificationType === "quiz" || parsed.notificationType === "word_drop" ? parsed.notificationType : "mixed",
        notificationFrequency: parsed.notificationFrequency === "weekdays" || parsed.notificationFrequency === "weekends" ? parsed.notificationFrequency : "daily",
        notificationShowMeaning: parsed.notificationShowMeaning !== false,
        notificationWordsPerDay: Number.isFinite(Number(parsed.notificationWordsPerDay)) ? Math.max(0, Math.min(5, Math.trunc(Number(parsed.notificationWordsPerDay)))) : 3,
        notificationStreakReminder: parsed.notificationStreakReminder !== false,
        notificationQuizReminder: parsed.notificationQuizReminder !== false,
        theme: parsed.theme === "light" || parsed.theme === "dark" || parsed.theme === "oled" || parsed.theme === "system" ? parsed.theme : "system",
        streakFreezes: Number.isFinite(Number(parsed.streakFreezes)) ? Math.max(0, Math.min(2, Math.trunc(Number(parsed.streakFreezes)))) : 1,
        streakFrozenDates: asList<string>(parsed.streakFrozenDates).slice(-60),
        lastFreezeWeek: typeof parsed.lastFreezeWeek === "string" ? parsed.lastFreezeWeek : "",
        wotdDateKey: typeof parsed.wotdDateKey === "string" ? parsed.wotdDateKey : "",
        wotdWordId: typeof parsed.wotdWordId === "string" ? parsed.wotdWordId : "",
        frostedGlass: parsed.frostedGlass !== false,
      };
    }
  } catch { /* start with the safe local demo defaults */ }
  return DEFAULT_STATE;
}

function Index() {
  const [app, setApp] = useState<AppState>(readInitialState);
  const awardExperience = useCallback((eventId: string, amount: number) => {
    if (!eventId || amount <= 0) return;
    setApp((previous) => {
      const log = previous.xpAwardLog ?? [];
      if (log.includes(eventId)) return previous;
      return { ...previous, xp: (previous.xp ?? 0) + Math.max(0, Math.trunc(amount)), xpAwardLog: [...log, eventId].slice(-10000) };
    });
  }, []);
  const [ready, setReady] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [guestMode, setGuestMode] = useState(false);
  const [accountDataLoaded, setAccountDataLoaded] = useState(false);
  const [cloudHydrationComplete, setCloudHydrationComplete] = useState(true);
  const [cloudWriteEnabled, setCloudWriteEnabled] = useState(false);
  const [cloudSyncStatus, setCloudSyncStatus] = useState<"disabled" | "loading" | "synced" | "saving" | "error">("disabled");
  const [accountMessage, setAccountMessage] = useState("");
  const [accountEmailDraft, setAccountEmailDraft] = useState("");
  const [accountPasswordDraft, setAccountPasswordDraft] = useState("");
  const [accountActionBusy, setAccountActionBusy] = useState(false);
  const [deleteAccountDialogOpen, setDeleteAccountDialogOpen] = useState(false);
  const [onlineSearchResults, setOnlineSearchResults] = useState<VocabularyWord[]>([]);
  const [onlineSearchBusy, setOnlineSearchBusy] = useState(false);
  const [learnerProfileId, setLearnerProfileId] = useState("local-profile");
  const authUserId = authUser?.uid ?? null;
  const [todayKey, setTodayKey] = useState(() => getLocalDateKey());
  const [splashDone, setSplashDone] = useState(false);
  const [enteredAuthFromSplash, setEnteredAuthFromSplash] = useState(false);
  const [systemDark, setSystemDark] = useState(false);
  const [tab, setTab] = useState<MainTab>("Home");
  const [onboarded, setOnboarded] = useState(false);
  const [onboardStep, setOnboardStep] = useState(0);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedFocus, setSelectedFocus] = useState<string[]>([]);
  const [selectedWordLevel, setSelectedWordLevel] = useState<Difficulty>("Beginner");
  const [selectedLearningStyle, setSelectedLearningStyle] = useState<string[]>([]);
  const [selectedWordNeeds, setSelectedWordNeeds] = useState<string[]>([]);
  const [dailyGoal, setDailyGoal] = useState(10);
  const [streakSheetOpen, setStreakSheetOpen] = useState(false);
  const [streakFlameBurning, setStreakFlameBurning] = useState(false);
  const [streakAnimKey, setStreakAnimKey] = useState(0);
  const [streakFlareKey, setStreakFlareKey] = useState(0);
  const [streakFlareActive, setStreakFlareActive] = useState(false);
  const [streakBoxHit, setStreakBoxHit] = useState(false);
  const streakFlareTimerRef = useRef<number | null>(null);
  const streakHitTimerRef = useRef<number | null>(null);
  const [expandedReelWordId, setExpandedReelWordId] = useState<string | null>(null);
  const [reelEnrichedWords, setReelEnrichedWords] = useState<Record<string, VocabularyWord>>({});
  const reelEnrichedRequestedRef = useRef<Set<string>>(new Set());
  const reelExpandSideEffectTimerRef = useRef<number | null>(null);
  const [widgetWelcomeOpen, setWidgetWelcomeOpen] = useState(false);
  const [widgetPinBusy, setWidgetPinBusy] = useState(false);
  const [widgetAlreadyAdded, setWidgetAlreadyAdded] = useState(false);
  const [widgetStatus, setWidgetStatus] = useState("");
  const [notificationStatus, setNotificationStatus] = useState("");
  const [onboardPrefs, setOnboardPrefs] = useState<Preferences>(DEFAULT_PREFERENCES);
  const [nameInput, setNameInput] = useState("");
  const [profileView, setProfileView] = useState<ProfileView>("main");
  const [saveBurst, setSaveBurst] = useState<{ wordId: string; saved: boolean; key: number } | null>(null);
  const lastSlideTapRef = useRef<{ time: number; wordId: string }>({ time: 0, wordId: "" });
  const wordDetailOpenedAtRef = useRef<number>(0);
  const wordOpenPointerRef = useRef<{ x: number; y: number; time: number; wordId: string } | null>(null);
  const lastWordOpenFiredRef = useRef<{ wordId: string; time: number }>({ wordId: "", time: 0 });
  const saveBurstTimerRef = useRef<number | null>(null);
  const [customisationOpen, setCustomisationOpen] = useState<"mode" | "combos" | "background" | "accent" | "voice" | "icon" | "font" | "textSize" | null>(null);
  const [testingVoiceId, setTestingVoiceId] = useState<VoiceModelId | null>(null);
  const [comboToneFilter, setComboToneFilter] = useState<"all" | PaletteTone>("all");
  const [bgToneFilter, setBgToneFilter] = useState<"all" | PaletteTone>("all");
  const [accentToneFilter, setAccentToneFilter] = useState<"all" | PaletteTone>("all");
  const [showAccountPassword, setShowAccountPassword] = useState(false);
  const [currentPasswordDraft, setCurrentPasswordDraft] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [deletePasswordDraft, setDeletePasswordDraft] = useState("");
  const [showDeletePassword, setShowDeletePassword] = useState(false);
  const [exploreCustomOnly, setExploreCustomOnly] = useState(false);
  const [practiceSheet, setPracticeSheet] = useState<"quiz" | "apply" | null>(null);
  const [milestoneSheet, setMilestoneSheet] = useState<string | null>(null);
  const [levelsReturnToProfile, setLevelsReturnToProfile] = useState(false);
  const [avatarPickerOpen, setAvatarPickerOpen] = useState(false);
  const [avatarCategory, setAvatarCategory] = useState<AvatarCategory>("All");
  const [confirmAction, setConfirmAction] = useState<{ title: string; message: string; confirmLabel?: string; onConfirm: () => void } | null>(null);
  const [manualUpdateChecking, setManualUpdateChecking] = useState(false);
  const [updateCheckDialog, setUpdateCheckDialog] = useState<{ open: boolean; checking: boolean; result: NativeUpdateCheckResult | null }>({ open: false, checking: false, result: null });
  const notifiedUpdateVersionRef = useRef<number | null>(null);
  const profileAvatarInputRef = useRef<HTMLInputElement | null>(null);
  const [milestoneFilter, setMilestoneFilter] = useState<"all" | "unlocked" | "locked">("all");
  const [closingDialog, setClosingDialog] = useState<"streak" | "widget" | "levelup" | "milestone-win" | "goal" | "delete" | null>(null);
  const dialogCloseTimerRef = useRef<number | null>(null);
  const [synonymLookup, setSynonymLookup] = useState<{ term: string; loading: boolean; word: VocabularyWord | null; note?: string } | null>(null);
  const [exploreSearchOpen, setExploreSearchOpen] = useState(false);
  const [spotlightMatchLimit, setSpotlightMatchLimit] = useState(10);
  const [exploreTopicView, setExploreTopicView] = useState<"swipe" | "list">("swipe");
  const exploreSearchWrapRef = useRef<HTMLDivElement | null>(null);
  const [searchHistory, setSearchHistory] = useState<string[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const parsed: unknown = JSON.parse(window.localStorage.getItem(SEARCH_HISTORY_KEY) ?? "[]");
      return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string" && item.trim().length > 0).slice(0, 8) : [];
    } catch { return []; }
  });
  const tabHistoryRef = useRef<MainTab[]>(["Home"]);
  const [levelUpRank, setLevelUpRank] = useState<{ level: number; title: string; xp: number } | null>(null);
  const prevXpLevelRef = useRef<number | null>(null);
  const reelRestoredForKeyRef = useRef("");
  const wotdPinRef = useRef<{ key: string; word: VocabularyWord } | null>(null);
  const lastWidgetSyncRef = useRef("");
  const [lastSlideSettled, setLastSlideSettled] = useState(false);
  const [settingsQuery, setSettingsQuery] = useState("");
  const [settingsCategory, setSettingsCategory] = useState<SettingsCategory | null>(null);
  const [settingsDocument, setSettingsDocument] = useState<SettingsDocument | null>(null);
  const [collectionName, setCollectionName] = useState(COLLECTIONS[0] ?? "Daily English");
  const [collectionDraft, setCollectionDraft] = useState("");
  const [collectionWordId, setCollectionWordId] = useState<string | null>(null);
  const [feedIndex, setFeedIndex] = useState(0);
  const [exploreQuery, setExploreQuery] = useState("");
  const [exploreVisibleLimit, setExploreVisibleLimit] = useState(50);
  const [exploreCategory, setExploreCategory] = useState<string | null>(null);
  const [exploreDropId, setExploreDropId] = useState<string | null>(null);
  const [exploreCompareOpen, setExploreCompareOpen] = useState(false);
  const [exploreComparePair, setExploreComparePair] = useState<{ left: string; right: string } | null>(null);
  const exploreSearchCloseGuardRef = useRef<number>(0);
  const [exploreDifficulty, setExploreDifficulty] = useState("All levels");
  const [recentOnly, setRecentOnly] = useState(false);
  const [savedQuery, setSavedQuery] = useState("");
  const [savedFilter, setSavedFilter] = useState("All categories");
  const [modalWord, setModalWord] = useState<VocabularyWord | null>(null);
  const [modal, setModal] = useState<"share" | "collection" | "reset" | "reset-onboarding" | "clear-saved" | "about" | "interests" | "rename-collection" | "delete-collection" | null>(null);
  const [shareWord, setShareWord] = useState<VocabularyWord | null>(null);
  const [shareCardFormat, setShareCardFormat] = useState<ShareCardFormat>("story");
  const [shareCardBusy, setShareCardBusy] = useState(false);
  const [backupBusy, setBackupBusy] = useState(false);
  const backupInputRef = useRef<HTMLInputElement | null>(null);
  const [toastNotice, setToastNotice] = useState<ToastNotice | null>(null);
  const [toastLeaving, setToastLeaving] = useState(false);
  const toastExitTimerRef = useRef<number | null>(null);
  const toastHideTimerRef = useRef<number | null>(null);
  const dismissToast = useCallback(() => {
    if (toastHideTimerRef.current !== null) { window.clearTimeout(toastHideTimerRef.current); toastHideTimerRef.current = null; }
    if (toastExitTimerRef.current !== null) window.clearTimeout(toastExitTimerRef.current);
    setToastLeaving(true);
    toastExitTimerRef.current = window.setTimeout(() => {
      setToastNotice(null);
      setToastLeaving(false);
      toastExitTimerRef.current = null;
    }, 240);
  }, []);
  const showToast = useCallback((text: string, kind?: "success" | "error" | "info", position: "top" | "bottom" = "top") => {
    if (!text) { dismissToast(); return; }
    if (toastExitTimerRef.current !== null) { window.clearTimeout(toastExitTimerRef.current); toastExitTimerRef.current = null; }
    if (toastHideTimerRef.current !== null) { window.clearTimeout(toastHideTimerRef.current); toastHideTimerRef.current = null; }
    setToastLeaving(false);
    let resolvedKind = kind;
    if (!resolvedKind) {
      const lower = text.toLowerCase();
      if (/(couldn't|could not|failed|isn't|not available|does not|error|denied|invalid|enter a |already exists|allow |issue|no internet)/.test(lower)) {
        resolvedKind = "error";
      } else if (/(saved|added|created|updated|complete|done|nice|cleared|signed in|copied|scheduled|renamed|recognised|all set|fresh start|removed)/.test(lower)) {
        resolvedKind = "success";
      } else {
        resolvedKind = "info";
      }
    }
    setToastNotice({ text, kind: resolvedKind, position });
  }, [dismissToast]);
  const setToast = useCallback((text: string) => showToast(text), [showToast]);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [goalCounterVisible, setGoalCounterVisible] = useState(true);
  const [dailyGoalCompleteOpen, setDailyGoalCompleteOpen] = useState(false);
  const [networkNotice, setNetworkNotice] = useState<"connected" | "disconnected" | null>(null);
  const [reconnectTick, setReconnectTick] = useState(0);
  const [networkLeaving, setNetworkLeaving] = useState(false);
  const exploreSearchInputRef = useRef<HTMLInputElement | null>(null);
  const [appUpdateAvailable, setAppUpdateAvailable] = useState(false);
  const [appUpdateApplying, setAppUpdateApplying] = useState(false);
  const [nativeUpdateInfo, setNativeUpdateInfo] = useState<NativeUpdateInfo | null>(null);
  const [updateDownloadProgress, setUpdateDownloadProgress] = useState<UpdateDownloadProgress | null>(null);
  const [celebrationBurst, setCelebrationBurst] = useState(0);
  const [unlockedMilestoneDialog, setUnlockedMilestoneDialog] = useState<{ title: string; summary: string } | null>(null);
  const seenMilestonesRef = useRef<Set<string> | null>(null);
  const triggerCelebration = useCallback(() => {
    setCelebrationBurst((n) => n + 1);
  }, []);
  const clearCelebration = useCallback(() => {
    setCelebrationBurst(0);
  }, []);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [refreshingPage, setRefreshingPage] = useState<MainTab | null>(null);
  const [globalLoading, setGlobalLoading] = useState(false);
  const [activeQuiz, setActiveQuiz] = useState<QuizKind | null>(null);
  const [quizQuestions, setQuizQuestions] = useState<VocabularyWord[]>([]);
  const [quizChoices, setQuizChoices] = useState<string[][]>([]);
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizScore, setQuizScore] = useState(0);
  const [quizSelected, setQuizSelected] = useState<string | null>(null);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [quizTime, setQuizTime] = useState(30);
  const [reviewMode, setReviewMode] = useState<ReviewMode>(null);
  const [reviewQueue, setReviewQueue] = useState<VocabularyWord[]>([]);
  const [reviewIndex, setReviewIndex] = useState(0);
  const [reviewRevealed, setReviewRevealed] = useState(false);
  const [pronunciationWord, setPronunciationWord] = useState<VocabularyWord | null>(null);
  const [pronunciationTranscript, setPronunciationTranscript] = useState("");
  const [pronunciationListening, setPronunciationListening] = useState(false);
  const [conversationPracticeOpen, setConversationPracticeOpen] = useState(false);
  const [sentenceBuilderOpen, setSentenceBuilderOpen] = useState(false);
  const [vocabularyJournalOpen, setVocabularyJournalOpen] = useState(false);
  const [flashcardsOpen, setFlashcardsOpen] = useState(false);
  const [flashcardsPool, setFlashcardsPool] = useState<FlashcardPoolKind>("today");
  const [wordCompareOpen, setWordCompareOpen] = useState(false);
  const [wordCompareInitialPair, setWordCompareInitialPair] = useState<{ left: string; right: string } | null>(null);
  const [microStoryOpen, setMicroStoryOpen] = useState(false);
  const [reelRefreshNonce, setReelRefreshNonce] = useState(0);
  const [quizRunNonce, setQuizRunNonce] = useState(0);
  const notifActionsRef = useRef<{
    onOpenWord: (wordId: string) => void;
    onSaveWord: (wordId: string) => void;
    onMarkKnown: (wordId: string) => void;
    onOpenCompare: (left: string, right: string) => void;
    onOpenQuiz: () => void;
    onOpenStreak: () => void;
    onOpenUpdate?: () => void;
  } | null>(null);
  const [addWordOpen, setAddWordOpen] = useState(false);
  const [customWordDraft, setCustomWordDraft] = useState("");
  const [customPronDraft, setCustomPronDraft] = useState("");
  const [customMeaningDraft, setCustomMeaningDraft] = useState("");
  const [customHindiDraft, setCustomHindiDraft] = useState("");
  const [customExampleDraft, setCustomExampleDraft] = useState("");
  const [customCategoryDraft, setCustomCategoryDraft] = useState<VocabularyCategory>("Everyday English");
  const [customDifficultyDraft, setCustomDifficultyDraft] = useState<Difficulty>("Intermediate");
  const [customSynonymsDraft, setCustomSynonymsDraft] = useState("");
  const [customAntonymsDraft, setCustomAntonymsDraft] = useState("");
  const [customAutofillBusy, setCustomAutofillBusy] = useState(false);
  const [audioPlayingId, setAudioPlayingId] = useState<string | null>(null);
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);
  const speakRequestIdRef = useRef(0);
  const [offlineSaving, setOfflineSaving] = useState(false);
  const [cacheClearing, setCacheClearing] = useState(false);
  const [offlineCategories, setOfflineCategories] = useState<string[]>(VOCABULARY_CATEGORIES.map((category) => category.name));
  const [avatarPreview, setAvatarPreview] = useState("");
  const feedScroll = useRef<HTMLDivElement | null>(null);
  const navIndicatorRef = useRef<HTMLSpanElement | null>(null);
  const navTrackRef = useRef<HTMLDivElement | null>(null);
  const mainContentRef = useRef<HTMLElement | null>(null);
  const nestedScrollPositions = useRef(new Map<string, number>());
  const nestedViewHistory = useRef<string[]>([]);
  const authUserIdSeen = useRef<string | null>(null);
  const streakShownThisRun = useRef(false);
  const goalCompletionShownFor = useRef("");
  const lastHapticFeedIndex = useRef(0);
  const feedScrollRafRef = useRef<number | null>(null);
  const pageScrollRafRef = useRef<number | null>(null);
  const notificationScheduleKey = useRef("");
  const dailySourceRequestRef = useRef("");
  const categorySourceRequestRef = useRef("");
  const refreshTimer = useRef<number | null>(null);
  const networkTimer = useRef<number | null>(null);
  const updateWorkerRef = useRef<ServiceWorker | null>(null);
  const updateRegistrationRef = useRef<ServiceWorkerRegistration | null>(null);
  const updateApplyingRef = useRef(false);
  const updatePromptDismissedRef = useRef(false);
  const nativeUpdateCheckBusyRef = useRef(false);
  const nativeUpdateDismissedVersionRef = useRef<number | null>(null);
  const feedTouchStartY = useRef<number | null>(null);
  const pageTouchStartY = useRef<number | null>(null);
  const pageTouchStartX = useRef<number | null>(null);
  const pageRefreshTimer = useRef<number | null>(null);
  const speechRecognitionRef = useRef<{ stop: () => void } | null>(null);
  const difficulty = DIFFICULTIES.includes(exploreDifficulty as Difficulty) ? exploreDifficulty as Difficulty : null;

  useEffect(() => () => {
    if (pageRefreshTimer.current !== null) window.clearTimeout(pageRefreshTimer.current);
    if (refreshTimer.current !== null) window.clearTimeout(refreshTimer.current);
    stopSpeechRecognitionSafely();
  }, []);

  useEffect(() => {
    setReady(true);
    try {
      const initial = readInitialState();
      setNameInput(initial.name);
      setSelectedCategories(initial.interests ?? []);
      setSelectedFocus(initial.learningFocus ?? []);
      setSelectedLearningStyle(initial.learningStyle ?? []);
      setSelectedWordNeeds(initial.wordNeeds ?? []);
      setDailyGoal(initial.dailyGoal);
      setOnboardPrefs(initial.preferences);
      const colorScheme = window.matchMedia("(prefers-color-scheme: dark)");
      setSystemDark(colorScheme.matches);
      const syncSystemTheme = (event: MediaQueryListEvent) => setSystemDark(event.matches);
      colorScheme.addEventListener?.("change", syncSystemTheme);
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) document.documentElement.classList.add("worldly-reduced-motion");
      return () => colorScheme.removeEventListener?.("change", syncSystemTheme);
    } catch { /* demo remains usable if browser storage is disabled */ }
  }, []);

  useEffect(() => {
    let savedGuest = false;
    try {
      savedGuest = window.localStorage.getItem(GUEST_MODE_KEY) === "yes";
    } catch {
      savedGuest = false;
    }
    setGuestMode(savedGuest);

    if (!auth) {
      setAuthUser(null);
      setAuthReady(true);
      return;
    }
    let hadSavedSignedInSession = false;
    try {
      hadSavedSignedInSession = Boolean(window.localStorage.getItem(LAST_AUTH_UID_KEY));
    } catch {
      hadSavedSignedInSession = false;
    }

    // Returning guest users enter immediately without waiting for network auth.
    if (savedGuest && !hadSavedSignedInSession) {
      setAuthReady(true);
    }
    // If the user was already signed in, wait patiently for Firebase IndexedDB restoration
    // so the Login screen NEVER flashes for 1-2 seconds on launch!
    const authFallbackTimer = window.setTimeout(() => {
      setAuthReady(true);
    }, hadSavedSignedInSession ? 5500 : 1800);

    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      window.clearTimeout(authFallbackTimer);
      const nextUserId = nextUser?.uid ?? null;
      if (authUserIdSeen.current !== nextUserId) {
        authUserIdSeen.current = nextUserId;
        setAccountDataLoaded(false);
      }
      setAuthUser(nextUser);
      setAccountEmailDraft(nextUser?.email ?? "");
      if (nextUser) {
        setGuestMode(false);
        try {
          window.localStorage.setItem(LAST_AUTH_UID_KEY, nextUser.uid);
          window.localStorage.removeItem(GUEST_MODE_KEY);
        } catch { /* storage is optional */ }
      } else {
        try { window.localStorage.removeItem(LAST_AUTH_UID_KEY); } catch { /* storage is optional */ }
      }
      setAuthReady(true);
    }, (error) => {
      window.clearTimeout(authFallbackTimer);
      setAccountMessage(error.message);
      setAuthReady(true);
    });
    return () => { window.clearTimeout(authFallbackTimer); unsubscribe(); };
  }, []);

  useEffect(() => {
    if (!authReady) return;
    let cancelled = false;
    setAccountDataLoaded(false);
    setCloudHydrationComplete(!authUser || !db);
    setCloudWriteEnabled(!authUser || !db);
    setCloudSyncStatus(authUser && db ? "loading" : "disabled");

    const applyAccountState = (state: AppState, isOnboarded: boolean) => {
      if (cancelled) return;
      setApp(state);
      setOnboarded(isOnboarded);
      setNameInput(state.name ?? "");
      setSelectedCategories(state.interests ?? []);
      setSelectedFocus(state.learningFocus ?? []);
      setSelectedLearningStyle(state.learningStyle ?? []);
      setSelectedWordNeeds(state.wordNeeds ?? []);
      setDailyGoal(state.dailyGoal ?? DEFAULT_STATE.dailyGoal);
      setOnboardPrefs(state.preferences ?? DEFAULT_PREFERENCES);
      setLearnerProfileId(authUser?.uid ?? getOrCreateLearnerId());
      setAccountEmailDraft(authUser?.email ?? "");
    };

    const loadAccount = async () => {
      const ownerId = authUser?.uid ?? "guest";
      const storageKey = getStateStorageKey(ownerId);
      let localState = readInitialState(storageKey);
      let localOnboarded = false;
      let localTutorialComplete = false;

      try {
        const hasScopedState = Boolean(window.localStorage.getItem(storageKey));
        localOnboarded = window.localStorage.getItem(getOnboardingStorageKey(ownerId)) === "yes";
        localTutorialComplete = window.localStorage.getItem(getTutorialStorageKey(ownerId)) === "done";
        if (ownerId === "guest" && !hasScopedState) {
          // Preserve progress from earlier local-only versions when entering guest mode.
          localState = readInitialState(STATE_KEY);
          localOnboarded = window.localStorage.getItem(ONBOARDING_KEY) === "yes";
        }
      } catch { /* local persistence is optional */ }

      // Render immediately from this device. Cloud hydration happens in the
      // background and must not keep the app behind its splash screen.
      applyAccountState(localState, localOnboarded);
      setAccountDataLoaded(true);

      if (!authUser || !db) {
        setCloudWriteEnabled(false);
        setCloudHydrationComplete(true);
        setCloudSyncStatus("disabled");
        return;
      }

      const accountRef = doc(db, "users", authUser.uid);
      try {
        const snapshot = await withStartupTimeout(
          getDoc(accountRef),
          3500,
          "Sync is taking a moment. Your saved progress is ready.",
        );
        if (cancelled) return;

        if (snapshot.exists()) {
          const remote = snapshot.data();
          const remoteState = remote.appState && typeof remote.appState === "object"
            ? remote.appState as Partial<AppState>
            : {};
          const mergedRemoteState: AppState = {
            ...DEFAULT_STATE,
            ...remoteState,
            preferences: { ...DEFAULT_PREFERENCES, ...(remoteState.preferences ?? {}) },
          };
          const remoteOnboarded = Boolean(remote.onboardingComplete);
          try {
            window.localStorage.setItem(storageKey, JSON.stringify(mergedRemoteState));
            window.localStorage.setItem(getOnboardingStorageKey(ownerId), remoteOnboarded ? "yes" : "no");
            if (remote.tutorialComplete === true) {
              localTutorialComplete = true;
              window.localStorage.setItem(getTutorialStorageKey(ownerId), "done");
            }
          } catch { /* memory state still updates */ }
          applyAccountState(mergedRemoteState, remoteOnboarded);
        } else {
          await withStartupTimeout(
            setDoc(accountRef, {
              appState: localState,
              onboardingComplete: localOnboarded,
              tutorialComplete: localTutorialComplete,
              email: authUser.email ?? null,
              displayName: authUser.displayName ?? null,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            }),
            3500,
            "Sync is taking a moment. Your saved progress is ready.",
          );
        }
        if (!cancelled) {
          setCloudWriteEnabled(true);
          setCloudSyncStatus("synced");
          setCloudHydrationComplete(true);
        }
      } catch (cloudError) {
        if (cancelled) return;
        setCloudSyncStatus("error");
        setCloudWriteEnabled(false);
        setCloudHydrationComplete(true);
        setAccountMessage(cloudError instanceof Error
          ? cloudError.message
          : "Cloud sync is unavailable. Your local learning data is still available.");
      }
    };

    void loadAccount().catch((error: unknown) => {
      if (cancelled) return;
      setCloudSyncStatus(authUser ? "error" : "disabled");
      setCloudHydrationComplete(true);
      setAccountMessage(error instanceof Error ? error.message : "Could not load this account's learning data.");
      setAccountDataLoaded(true);
    });
    return () => { cancelled = true; };
  }, [authReady, authUserId]);

  useEffect(() => {
    if (!ready || !accountDataLoaded || (!authUser && !guestMode) || (authUser && !cloudHydrationComplete)) return;
    const ownerId = authUser?.uid ?? "guest";
    const persistNow = () => {
      try {
        window.localStorage.setItem(getStateStorageKey(ownerId), JSON.stringify(app));
        window.localStorage.setItem(getOnboardingStorageKey(ownerId), onboarded ? "yes" : "no");
      } catch { /* in-memory interactions remain available */ }
    };
    const timer = window.setTimeout(persistNow, 260);
    const flushOnHide = () => {
      if (document.visibilityState === "hidden") persistNow();
    };
    window.addEventListener("pagehide", persistNow);
    document.addEventListener("visibilitychange", flushOnHide);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("pagehide", persistNow);
      document.removeEventListener("visibilitychange", flushOnHide);
    };
  }, [app, onboarded, ready, accountDataLoaded, authUserId, guestMode, cloudHydrationComplete]);

  useEffect(() => {
    if (!authUser || !db || !accountDataLoaded || !cloudHydrationComplete || !cloudWriteEnabled) return;
    const timer = window.setTimeout(async () => {
      setCloudSyncStatus("saving");
      try {
        await setDoc(doc(db, "users", authUser.uid), {
          appState: app,
          onboardingComplete: onboarded,
          email: authUser.email ?? null,
          displayName: authUser.displayName ?? null,
          updatedAt: serverTimestamp(),
        }, { merge: true });
        setCloudSyncStatus("synced");
      } catch (error) {
        setCloudSyncStatus("error");
        setAccountMessage("Could not sync right now. Your progress is safe on your phone.");
      }
    }, 900);
    return () => window.clearTimeout(timer);
  }, [app, onboarded, authUserId, accountDataLoaded, cloudHydrationComplete, cloudWriteEnabled, reconnectTick]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    let wasOffline = window.navigator.onLine === false;

    const handleOnline = () => {
      setReconnectTick((n) => n + 1);
      if (wasOffline) {
        wasOffline = false;
        if (networkTimer.current !== null) window.clearTimeout(networkTimer.current);
        setNetworkLeaving(false);
        setNetworkNotice("connected");
        networkTimer.current = window.setTimeout(() => {
          setNetworkLeaving(true);
          networkTimer.current = window.setTimeout(() => {
            setNetworkNotice(null);
            setNetworkLeaving(false);
            networkTimer.current = null;
          }, 220);
        }, 1400);
      }
    };
    const handleOffline = () => {
      wasOffline = true;
      // Stay 100% usable offline without trapping the user behind a permanent banner.
      if (networkTimer.current !== null) window.clearTimeout(networkTimer.current);
      setNetworkNotice(null);
      setNetworkLeaving(false);
    };
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      if (networkTimer.current !== null) window.clearTimeout(networkTimer.current);
    };
  }, []);

  // Mandatory midnight / new-day detection: fires immediately on resume, focus, or 30s tick.
  useEffect(() => {
    let midnightTimer: number | null = null;
    const scheduleMidnightFlip = () => {
      if (midnightTimer !== null) window.clearTimeout(midnightTimer);
      const now = new Date();
      const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 250);
      const delayMs = Math.max(1000, nextMidnight.getTime() - now.getTime());
      midnightTimer = window.setTimeout(() => {
        checkDate();
        scheduleMidnightFlip();
      }, delayMs);
    };
    const checkDate = () => {
      const nextDate = getLocalDateKey();
      setTodayKey((current) => (current === nextDate ? current : nextDate));
    };
    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        checkDate();
        scheduleMidnightFlip();
      }
    };
    scheduleMidnightFlip();
    const timer = window.setInterval(checkDate, 30_000);
    window.addEventListener("focus", onVisibility);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      if (midnightTimer !== null) window.clearTimeout(midnightTimer);
      window.clearInterval(timer);
      window.removeEventListener("focus", onVisibility);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  // When a new calendar day starts, refresh Reel, Explore, and Practice sessions cleanly.
  useEffect(() => {
    setFeedIndex(0);
    setReelRefreshNonce(0);
    setQuizRunNonce(0);
    setActiveQuiz(null);
    setQuizCompleted(false);
    setReviewMode(null);
    setDailyGoalCompleteOpen(false);
    reelRestoredForKeyRef.current = "";
    goalCompletionShownFor.current = "";
    wotdPinRef.current = null;
    lastWidgetSyncRef.current = "";
    dailySourceRequestRef.current = "";
    categorySourceRequestRef.current = "";
    if (feedScroll.current) feedScroll.current.scrollTo({ top: 0, behavior: "auto" });
  }, [todayKey]);

  // Animate the streak flame like real burning fire for ~2.6s whenever the streak popup opens.
  useEffect(() => {
    if (!streakSheetOpen) {
      setStreakFlameBurning(false);
      return;
    }
    setStreakAnimKey((n) => n + 1);
    setStreakFlameBurning(true);
    const timer = window.setTimeout(() => {
      setStreakFlameBurning(false);
    }, 2600);
    return () => window.clearTimeout(timer);
  }, [streakSheetOpen]);

  // Register Android notification tap deep-linking and Save/Known action buttons.
  useEffect(() => {
    if (!ready || !isNativeWordly()) return;
    let cleanup: (() => void) | null = null;
    let cancelled = false;
    void registerNotificationListeners({
      onOpenWord: (id) => notifActionsRef.current?.onOpenWord(id),
      onSaveWord: (id) => notifActionsRef.current?.onSaveWord(id),
      onMarkKnown: (id) => notifActionsRef.current?.onMarkKnown(id),
      onOpenCompare: (l, r) => notifActionsRef.current?.onOpenCompare(l, r),
      onOpenQuiz: () => notifActionsRef.current?.onOpenQuiz(),
      onOpenStreak: () => notifActionsRef.current?.onOpenStreak(),
      onOpenUpdate: () => notifActionsRef.current?.onOpenUpdate?.(),
    }).then((remove) => {
      if (cancelled) remove();
      else cleanup = remove;
    });
    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [ready]);

  useEffect(() => {
    if (!ready || !isNativeWordly() || !nativeUpdatesConfigured()) return;
    let disposed = false;
    let updateInterval: number | null = null;
    let removeProgressListener: (() => void) | null = null;

    // Register native Android background update alarm (notifies 2-3 minutes after new release).
    void configureNativeUpdateBackgroundCheck();
    void addUpdateDownloadProgressListener((progress) => {
      if (!disposed) setUpdateDownloadProgress(progress);
    }).then((unsub) => {
      if (disposed) unsub();
      else removeProgressListener = unsub;
    });

    const checkForNativeUpdate = async (forceOpen = false) => {
      if (disposed || nativeUpdateCheckBusyRef.current) return;
      if (!navigator.onLine) return;
      if (!forceOpen && document.visibilityState !== "visible") return;
      nativeUpdateCheckBusyRef.current = true;
      try {
        const update = await checkNativeAppUpdate();
        if (!disposed && update && (forceOpen || update.versionCode !== nativeUpdateDismissedVersionRef.current)) {
          setNativeUpdateInfo((prev) => (prev && prev.versionCode > update.versionCode ? prev : update));
          setAppUpdateAvailable(true);
          if (notifiedUpdateVersionRef.current !== update.versionCode) {
            notifiedUpdateVersionRef.current = update.versionCode;
            void notifyAppUpdateAvailable(update.versionName, update.releaseNotes, update.changes);
          }
        }
      } catch {
        // Keep the app completely usable offline.
      } finally {
        nativeUpdateCheckBusyRef.current = false;
      }
    };

    const handleVisibilityOrFocus = () => void checkForNativeUpdate(false);
    const handleOpenFromNotification = () => {
      nativeUpdateDismissedVersionRef.current = null;
      void checkForNativeUpdate(true);
    };

    if ((window as unknown as { __wordlyOpenUpdate?: boolean }).__wordlyOpenUpdate) {
      (window as unknown as { __wordlyOpenUpdate?: boolean }).__wordlyOpenUpdate = false;
      handleOpenFromNotification();
    } else {
      void checkForNativeUpdate(false);
    }

    // Check every 2.5 minutes while active so newly uploaded updates notify within 2-3 minutes.
    updateInterval = window.setInterval(() => void checkForNativeUpdate(false), 150_000);
    window.addEventListener("focus", handleVisibilityOrFocus);
    window.addEventListener("online", handleVisibilityOrFocus);
    document.addEventListener("visibilitychange", handleVisibilityOrFocus);
    window.addEventListener("wordly-open-update", handleOpenFromNotification);

    return () => {
      disposed = true;
      if (updateInterval !== null) window.clearInterval(updateInterval);
      removeProgressListener?.();
      window.removeEventListener("focus", handleVisibilityOrFocus);
      window.removeEventListener("online", handleVisibilityOrFocus);
      document.removeEventListener("visibilitychange", handleVisibilityOrFocus);
      window.removeEventListener("wordly-open-update", handleOpenFromNotification);
    };
  }, [ready]);

  useEffect(() => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator) || isNativeWordly()) return;
    const isLocalDevelopment = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1";
    if (isLocalDevelopment) {
      // Vite serves changing source modules on localhost. Never let an old
      // cache-first service worker keep stale React/CSS files in development.
      void (async () => {
        try {
          const registrations = await navigator.serviceWorker.getRegistrations();
          const shouldReload = Boolean(navigator.serviceWorker.controller || registrations.length);
          await Promise.all(registrations.map((registration) => registration.unregister()));
          if ("caches" in window) {
            const cacheNames = await window.caches.keys();
            await Promise.all(cacheNames.filter((name) => name.startsWith("worldly-")).map((name) => window.caches.delete(name)));
          }
          if (shouldReload && !window.sessionStorage.getItem("worldly-local-dev-cache-cleared")) {
            window.sessionStorage.setItem("worldly-local-dev-cache-cleared", "yes");
            window.location.reload();
          }
        } catch { /* local development remains usable even if cache cleanup is blocked */ }
      })();
      return;
    }
    if (!window.isSecureContext) return;

    let disposed = false;
    let updateInterval: number | null = null;
    let registration: ServiceWorkerRegistration | null = null;

    const revealWaitingUpdate = () => {
      if (disposed || !registration?.waiting || !navigator.serviceWorker.controller || updatePromptDismissedRef.current) return;
      updateWorkerRef.current = registration.waiting;
      setAppUpdateAvailable(true);
    };

    const handleUpdateFound = () => {
      const installing = registration?.installing;
      if (!installing) return;
      const handleStateChange = () => {
        if (installing.state === "installed" && navigator.serviceWorker.controller) {
          updateWorkerRef.current = installing;
          if (!updatePromptDismissedRef.current) setAppUpdateAvailable(true);
        }
      };
      installing.addEventListener("statechange", handleStateChange);
    };

    const checkForUpdates = () => {
      if (!registration || document.visibilityState !== "visible" || !navigator.onLine) return;
      void registration.update().then(revealWaitingUpdate).catch(() => {
        // An update check can fail temporarily while offline; retry on focus/interval.
      });
    };

    const handleControllerChange = () => {
      if (updateApplyingRef.current) window.location.reload();
    };
    const handleVisibility = () => { if (document.visibilityState === "visible") checkForUpdates(); };

    navigator.serviceWorker.addEventListener("controllerchange", handleControllerChange);
    void navigator.serviceWorker.register("/service-worker.js", { updateViaCache: "none" }).then((result) => {
      if (disposed) return;
      registration = result;
      updateRegistrationRef.current = result;
      result.addEventListener("updatefound", handleUpdateFound);
      revealWaitingUpdate();
      checkForUpdates();
      updateInterval = window.setInterval(checkForUpdates, 5 * 60 * 1000);
      window.addEventListener("focus", checkForUpdates);
      document.addEventListener("visibilitychange", handleVisibility);
    }).catch(() => {
      // Offline learning and update notices are optional; normal online learning remains available.
    });

    return () => {
      disposed = true;
      navigator.serviceWorker.removeEventListener("controllerchange", handleControllerChange);
      if (registration) registration.removeEventListener("updatefound", handleUpdateFound);
      if (updateInterval !== null) window.clearInterval(updateInterval);
      window.removeEventListener("focus", checkForUpdates);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  const applyThemeClassesInstant = useCallback((nextTheme: ThemeMode, isSystemDark: boolean) => {
    if (typeof document === "undefined") return;
    const rootEl = document.documentElement;
    const useOled = nextTheme === "oled";
    const useDark = useOled || nextTheme === "dark" || (nextTheme === "system" && isSystemDark);
    // Freeze CSS transitions for 1 frame so switching Light/Dark/OLED is instantaneous with zero lag!
    rootEl.classList.add("worldly-theme-switching");
    rootEl.classList.toggle("dark", useDark);
    rootEl.classList.toggle("oled", useOled);
    rootEl.style.colorScheme = useDark ? "dark" : "light";
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        rootEl.classList.remove("worldly-theme-switching");
      });
    });
  }, []);

  const selectAppModeFast = useCallback((nextTheme: ThemeMode) => {
    if (app.theme === nextTheme) return;
    void performHaptic(app.preferences.haptics, "light");
    applyThemeClassesInstant(nextTheme, systemDark);
    setApp((current) => (current.theme === nextTheme ? current : { ...current, theme: nextTheme }));
  }, [app.theme, app.preferences.haptics, applyThemeClassesInstant, systemDark]);

  useEffect(() => {
    if (!ready) return;
    applyThemeClassesInstant(app.theme, systemDark);
  }, [app.theme, ready, systemDark, applyThemeClassesInstant]);

  useEffect(() => {
    if (!ready) return;
    const useDark = app.theme === "oled" || app.theme === "dark" || (app.theme === "system" && systemDark);
    void syncNativeSystemBars(useDark);
  }, [app.theme, ready, systemDark]);

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.classList.toggle("worldly-glass", app.frostedGlass !== false);
  }, [app.frostedGlass]);

  useEffect(() => {
    if (!ready || splashDone) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finishSplash = () => {
      document.documentElement.classList.remove("worldly-booting");
      document.documentElement.style.backgroundColor = "";
      document.body.style.backgroundColor = "";
      setEnteredAuthFromSplash(true);
      setSplashDone(true);
    };
    // Fast, crisp GPU splash transition into app/login at 460ms.
    const timer = window.setTimeout(finishSplash, reducedMotion ? 120 : 460);
    return () => window.clearTimeout(timer);
  }, [ready, splashDone]);

  // Hide the bottom navigation bar whenever the on-screen keyboard is open.
  useEffect(() => {
    if (typeof window === "undefined") return;
    let baselineHeight = window.innerHeight;
    const isEditable = (el: EventTarget | null) =>
      el instanceof HTMLElement && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable);
    const syncKeyboard = () => {
      const vpHeight = window.visualViewport?.height ?? window.innerHeight;
      if (vpHeight > baselineHeight) baselineHeight = vpHeight;
      const heightShrank = baselineHeight - vpHeight > 120;
      const open = heightShrank || isEditable(document.activeElement);
      document.documentElement.classList.toggle("worldly-keyboard-open", open);
    };
    const onFocusIn = (event: FocusEvent) => {
      if (isEditable(event.target)) {
        document.documentElement.classList.add("worldly-keyboard-open");
      }
    };
    const onFocusOut = () => {
      window.setTimeout(syncKeyboard, 80);
    };
    window.addEventListener("focusin", onFocusIn);
    window.addEventListener("focusout", onFocusOut);
    window.visualViewport?.addEventListener("resize", syncKeyboard);
    window.addEventListener("resize", syncKeyboard);
    return () => {
      window.removeEventListener("focusin", onFocusIn);
      window.removeEventListener("focusout", onFocusOut);
      window.visualViewport?.removeEventListener("resize", syncKeyboard);
      window.removeEventListener("resize", syncKeyboard);
      document.documentElement.classList.remove("worldly-keyboard-open");
    };
  }, []);

  // Auto-show rounded line scrollbar ONLY while scrolling genuinely scrollable card containers; hide right when scrolling stops.
  useEffect(() => {
    if (typeof document === "undefined") return;
    const timers = new WeakMap<Element, number>();
    const TRACKED_SCROLL_SELECTOR = ".worldly-color-scroll-box, .worldly-picker-list, .worldly-bot-thread, .worldly-sheet-scroll";
    const NO_SCROLLBAR_SELECTOR = ".worldly-milestones-sheet .worldly-sheet-scroll, .worldly-add-word-sheet .worldly-sheet-scroll, .worldly-filter-popup .worldly-sheet-scroll";

    const onScrollCapture = (event: Event) => {
      const target = event.target;
      if (!(target instanceof HTMLElement)) return;
      if (!target.matches(TRACKED_SCROLL_SELECTOR) || target.matches(NO_SCROLLBAR_SELECTOR)) return;
      if (target.scrollHeight <= target.clientHeight + 4) return;
      target.classList.add("is-scrolling");
      const prev = timers.get(target);
      if (prev !== undefined) window.clearTimeout(prev);
      const id = window.setTimeout(() => {
        target.classList.remove("is-scrolling");
        timers.delete(target);
      }, 620);
      timers.set(target, id);
    };

    document.addEventListener("scroll", onScrollCapture, { capture: true, passive: true });
    return () => {
      document.removeEventListener("scroll", onScrollCapture, { capture: true });
    };
  }, []);

  // Smoothly glide the navigation pill to the active tab.
  useIsomorphicLayoutEffect(() => {
    const indicator = navIndicatorRef.current;
    if (!indicator) return;
    const tabs: MainTab[] = ["Home", "Explore", "Practice", "Profile"];
    const activeIndex = Math.max(0, tabs.indexOf(tab));
    indicator.style.transform = `translate3d(${activeIndex * 100}%, 0, 0)`;
  }, [tab, ready, splashDone, onboarded]);


  // Nested screens open at the top. Returning to a parent restores the exact
  // scroll position where the user opened the child screen.
  const nestedViewKey = [tab, profileView, settingsCategory ?? "", settingsDocument ?? "", exploreCategory ?? exploreDropId ?? (exploreCompareOpen ? "compare" : exploreCustomOnly ? "my-words" : ""), activeQuiz ?? "", reviewMode ?? "", pronunciationWord ? "pronunciation" : "", profileView === "collection" ? collectionName : "", conversationPracticeOpen ? "conversation" : "", sentenceBuilderOpen ? "sentence" : "", vocabularyJournalOpen ? "journal" : "", flashcardsOpen ? "flashcards" : "", wordCompareOpen ? "compare" : "", microStoryOpen ? "story" : ""].join("|");
  useIsomorphicLayoutEffect(() => {
    const main = mainContentRef.current;
    if (!main) return;
    const history = nestedViewHistory.current;
    if (history.length === 0) {
      history.push(nestedViewKey);
      main.scrollTo({ top: 0, left: 0, behavior: "auto" });
      return;
    }

    // A direct Back transition returns to the immediate parent and restores
    // that parent's saved position. Any newly opened screen starts at its top,
    // even if that screen was visited earlier in this session.
    if (history.length > 1 && history[history.length - 2] === nestedViewKey) {
      history.pop();
      main.scrollTo({ top: nestedScrollPositions.current.get(nestedViewKey) ?? 0, left: 0, behavior: "auto" });
      return;
    }

    if (history[history.length - 1] !== nestedViewKey) {
      history.push(nestedViewKey);
      if (history.length > 60) history.splice(0, history.length - 60);
    }
    main.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [nestedViewKey]);

  useEffect(() => {
    if (!ready || !splashDone || !onboarded || tab === "Home") {
      setShowScrollTop(false);
      return;
    }
    const scrollElement = mainContentRef.current;
    if (!scrollElement) {
      setShowScrollTop(false);
      return;
    }
    const updateVisibility = () => {
      if (pageScrollRafRef.current !== null) return;
      pageScrollRafRef.current = window.requestAnimationFrame(() => {
        pageScrollRafRef.current = null;
        const shouldShow = scrollElement.scrollTop > 560;
        setShowScrollTop((prev) => (prev === shouldShow ? prev : shouldShow));
      });
    };
    scrollElement.addEventListener("scroll", updateVisibility, { passive: true });
    setShowScrollTop(scrollElement.scrollTop > 560);
    return () => {
      scrollElement.removeEventListener("scroll", updateVisibility);
      if (pageScrollRafRef.current !== null) {
        window.cancelAnimationFrame(pageScrollRafRef.current);
        pageScrollRafRef.current = null;
      }
    };
  }, [tab, profileView, activeQuiz, ready, splashDone, onboarded]);

  useEffect(() => {

    if (!ready || !splashDone || !onboarded || tab !== "Home" || streakShownThisRun.current) return;
    streakShownThisRun.current = true;
    const today = getLocalDateKey();
    const key = `worldly-streak-popup-${today}`;
    try {
      if (window.localStorage.getItem(key) !== "yes") {
        setStreakSheetOpen(true);
        window.localStorage.setItem(key, "yes");
      }
    } catch {
      setStreakSheetOpen(true);
    }
  }, [ready, splashDone, onboarded, tab]);

  // The first-run widget invitation is deliberately queued after the streak sheet and the app tour.
  useEffect(() => {
    if (!ready || !splashDone || !onboarded || tab !== "Home" || streakSheetOpen || !isNativeWordly()) return;
    const ownerId = authUser?.uid ?? "guest";
    const key = `wordly-widget-invite-${ownerId}`;
    try {
      if (window.localStorage.getItem(key) === "seen") return;
    } catch { /* the invitation can still be shown if local storage is blocked */ }
    let cancelled = false;
    void WordlyWidget.hasWidget().then(({ added }) => {
      if (cancelled) return;
      setWidgetAlreadyAdded(added);
      try { window.localStorage.setItem(key, "seen"); } catch { /* optional */ }
      if (!added) setWidgetWelcomeOpen(true);
    }).catch(() => undefined);
    return () => { cancelled = true; };
  }, [ready, splashDone, onboarded, tab, streakSheetOpen, authUser?.uid]);

  useEffect(() => {
    if (!streakSheetOpen && !modalWord) return;
    const previousBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (modalWord) setModalWord(null);
        else setStreakSheetOpen(false);
      }
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousBodyOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [streakSheetOpen, modalWord]);

  useEffect(() => () => {
    if (saveBurstTimerRef.current !== null) window.clearTimeout(saveBurstTimerRef.current);
    if (feedScrollRafRef.current !== null) window.cancelAnimationFrame(feedScrollRafRef.current);
    if (dialogCloseTimerRef.current !== null) window.clearTimeout(dialogCloseTimerRef.current);
    if (streakFlareTimerRef.current !== null) window.clearTimeout(streakFlareTimerRef.current);
    if (streakHitTimerRef.current !== null) window.clearTimeout(streakHitTimerRef.current);
    if (reelExpandSideEffectTimerRef.current !== null) window.clearTimeout(reelExpandSideEffectTimerRef.current);
    if (pageScrollRafRef.current !== null) window.cancelAnimationFrame(pageScrollRafRef.current);
    if (toastHideTimerRef.current !== null) window.clearTimeout(toastHideTimerRef.current);
    if (toastExitTimerRef.current !== null) window.clearTimeout(toastExitTimerRef.current);
    if (refreshTimer.current !== null) window.clearTimeout(refreshTimer.current);
    if (networkTimer.current !== null) window.clearTimeout(networkTimer.current);
    if (audioPlayerRef.current) {
      audioPlayerRef.current.pause();
      audioPlayerRef.current = null;
    }
  }, []);

  // Weekly Streak Freeze refill (up to 2 stored) and automatic 1-day gap protection.
  useEffect(() => {
    if (!ready || !accountDataLoaded || !onboarded) return;
    const currentWeek = getLocalWeekKey();
    let freezes = Math.max(0, Math.min(2, Math.trunc(Number(app.streakFreezes ?? 1))));
    const frozenDates = Array.isArray(app.streakFrozenDates) ? app.streakFrozenDates : [];
    let nextWeek = app.lastFreezeWeek ?? "";
    let changed = false;

    if (nextWeek !== currentWeek) {
      if (nextWeek && freezes < 2) freezes = Math.min(2, freezes + 1);
      nextWeek = currentWeek;
      changed = true;
    }

    const autoFreezeDate = getAutoFreezeDate(app.learningLog ?? [], frozenDates, freezes);
    let nextFrozenDates = frozenDates;
    if (autoFreezeDate) {
      nextFrozenDates = [...frozenDates, autoFreezeDate].slice(-60);
      freezes = Math.max(0, freezes - 1);
      changed = true;
      showToast("Streak Freeze protected your streak", "info");
    }

    if (changed) {
      setApp((prev) => ({
        ...prev,
        streakFreezes: freezes,
        streakFrozenDates: nextFrozenDates,
        lastFreezeWeek: nextWeek,
      }));
    }
  }, [ready, accountDataLoaded, onboarded, todayKey, app.learningLog, app.streakFreezes, app.streakFrozenDates, app.lastFreezeWeek, showToast]);

  useEffect(() => {
    if (!toastNotice) return;
    if (toastHideTimerRef.current !== null) window.clearTimeout(toastHideTimerRef.current);
    if (toastExitTimerRef.current !== null) window.clearTimeout(toastExitTimerRef.current);
    const visibleMs = toastNotice.kind === "error" ? 2900 : 2200;
    toastHideTimerRef.current = window.setTimeout(() => {
      setToastLeaving(true);
      toastExitTimerRef.current = window.setTimeout(() => {
        setToastNotice(null);
        setToastLeaving(false);
        toastExitTimerRef.current = null;
      }, 240);
      toastHideTimerRef.current = null;
    }, visibleMs);
    return () => {
      if (toastHideTimerRef.current !== null) { window.clearTimeout(toastHideTimerRef.current); toastHideTimerRef.current = null; }
      if (toastExitTimerRef.current !== null) { window.clearTimeout(toastExitTimerRef.current); toastExitTimerRef.current = null; }
    };
  }, [toastNotice]);

  // If a word opened in details has empty synonyms or antonyms (e.g. online search result), fill them automatically.
  useEffect(() => {
    if (!modalWord || !modalWord.word) return;
    const curSyns = Array.isArray(modalWord.synonyms) ? modalWord.synonyms : [];
    const curAnts = Array.isArray(modalWord.antonyms) ? modalWord.antonyms : [];
    const needSyn = curSyns.length === 0;
    const needAnt = curAnts.length === 0;
    if (!needSyn && !needAnt) return;
    let cancelled = false;
    const activeId = modalWord.id;
    try {
      void fetchWordRelations(modalWord.word, needSyn, needAnt).then((rels) => {
        if (cancelled || !rels) return;
        const foundSyns = Array.isArray(rels.synonyms) ? rels.synonyms : [];
        const foundAnts = Array.isArray(rels.antonyms) ? rels.antonyms : [];
        if (!foundSyns.length && !foundAnts.length) return;
        setModalWord((cur) => {
          if (!cur || cur.id !== activeId) return cur;
          return {
            ...cur,
            synonyms: needSyn && foundSyns.length ? foundSyns : (Array.isArray(cur.synonyms) ? cur.synonyms : []),
            antonyms: needAnt && foundAnts.length ? foundAnts : (Array.isArray(cur.antonyms) ? cur.antonyms : []),
          };
        });
        setApp((prev) => ({
          ...prev,
          remoteWords: (Array.isArray(prev.remoteWords) ? prev.remoteWords : []).map((w) => (
            w && w.id === activeId
              ? {
                ...w,
                synonyms: needSyn && foundSyns.length ? foundSyns : (Array.isArray(w.synonyms) ? w.synonyms : []),
                antonyms: needAnt && foundAnts.length ? foundAnts : (Array.isArray(w.antonyms) ? w.antonyms : []),
              }
              : w
          )),
        }));
      }).catch(() => undefined);
    } catch { /* ignore relation enrichment errors */ }
    return () => { cancelled = true; };
  }, [modalWord?.id]);

  // Congratulate the learner whenever earned XP promotes them to a new level.
  useEffect(() => {
    if (!ready || !accountDataLoaded) return;
    const currentXp = Math.max(0, Math.trunc(app.xp ?? 0));
    const currentRank = getXpRank(currentXp);
    if (prevXpLevelRef.current === null) {
      prevXpLevelRef.current = currentRank.level;
      return;
    }
    if (currentRank.level > prevXpLevelRef.current) {
      prevXpLevelRef.current = currentRank.level;
      void performHaptic(app.preferences.haptics, "success");
      triggerCelebration();
      setLevelUpRank({ level: currentRank.level, title: currentRank.title, xp: currentXp });
    } else if (currentRank.level < prevXpLevelRef.current) {
      prevXpLevelRef.current = currentRank.level;
    }
  }, [app.xp, ready, accountDataLoaded, app.preferences.haptics]);

  useEffect(() => {
    if (activeQuiz !== "challenge" || quizCompleted || quizSelected !== null) return;
    if (quizTime <= 0) { setQuizCompleted(true); return; }
    const timer = window.setTimeout(() => setQuizTime((time) => time - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [activeQuiz, quizTime, quizCompleted, quizSelected]);

  const updateApp = useCallback((updates: Partial<AppState>) => setApp((current) => ({ ...current, ...updates })), []);
  const giveHaptic = useCallback((style: "light" | "medium" | "success" | "selection" = "light") => { void performHaptic(app.preferences.haptics, style); }, [app.preferences.haptics]);
  const dayNumber = Math.floor(new Date(`${todayKey}T12:00:00`).getTime() / 86_400_000);
  const wordCatalogue = useMemo(() => mergeVocabularyWords(app.customWords ?? [], VOCABULARY, app.remoteWords ?? []).slice(0, 12000), [app.customWords, app.remoteWords]);
  const wordCatalogueById = useMemo(() => new Map(wordCatalogue.map((word) => [word.id, word])), [wordCatalogue]);
  const categoryWordCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const word of wordCatalogue) {
      counts.set(word.category, (counts.get(word.category) ?? 0) + 1);
    }
    return counts;
  }, [wordCatalogue]);
  const feedWords = useMemo(() => {
    const priority = [...(app.learningFocus ?? []), ...(app.interests ?? [])].flatMap((item) => FOCUS_CATEGORY_MAP[item] ?? [item]);
    const focusRank = new Map<string, number>();
    priority.forEach((cat, i) => { if (!focusRank.has(cat)) focusRank.set(cat, 100 - i * 4); });
    const interestRank = new Map<string, number>();
    (app.interests ?? []).forEach((cat, i) => { if (!interestRank.has(cat)) interestRank.set(cat, 12 - i); });
    const scoreOf = (word: VocabularyWord) =>
      (focusRank.get(word.category) ?? 0) + (interestRank.get(word.category) ?? 0) + (word.difficulty === app.level ? 8 : 0);
    return [...wordCatalogue].sort((a, b) => {
      const diff = scoreOf(b) - scoreOf(a);
      if (diff !== 0) return diff;
      return a.word < b.word ? -1 : a.word > b.word ? 1 : 0;
    });
  }, [wordCatalogue, app.learningFocus, app.interests, app.level]);
  const dailyInterestCategories = useMemo(() => Array.from(new Set([
    ...(app.interests ?? []),
    ...(app.learningFocus ?? []).flatMap((focus) => FOCUS_CATEGORY_MAP[focus] ?? []),
    ...(app.wordNeeds ?? []).flatMap((need) => WORD_NEED_CATEGORY_MAP[need] ?? []),
  ])), [app.interests, app.learningFocus, app.wordNeeds]);
  const allPreviouslyDiscoveredTerms = useMemo(() => {
    const result = new Set<string>();
    for (const term of app.discoveredTerms ?? []) {
      const clean = term.toLowerCase().trim();
      if (clean) result.add(clean);
    }
    for (const id of app.discovered ?? []) {
      const word = wordCatalogueById.get(id);
      if (!word) continue;
      const w = word.word.toLowerCase().trim();
      if (w) result.add(w);
      for (const syn of word.synonyms ?? []) {
        const s = syn.toLowerCase().trim();
        if (s) result.add(s);
      }
    }
    return Array.from(result);
  }, [wordCatalogueById, app.discovered, app.discoveredTerms]);
  const dailySourceRequestKey = `${learnerProfileId}:${todayKey}:${dailyInterestCategories.join("|") || "Everyday English"}`;
  useEffect(() => {
    if (!ready || !onboarded || !learnerProfileId || typeof navigator !== "undefined" && !navigator.onLine) return;
    if (app.dailySourceKey === dailySourceRequestKey || dailySourceRequestRef.current === dailySourceRequestKey) return;
    dailySourceRequestRef.current = dailySourceRequestKey;
    let cancelled = false;
    const previouslyDiscovered = Array.from(new Set([
      ...(app.discovered ?? []),
      ...allPreviouslyDiscoveredTerms,
      ...(app.dailyFeedLog ?? []).map((entry) => entry.split("@")[0] ?? ""),
    ]));
    void fetchDailyVocabularyWords(dailyInterestCategories, dailySourceRequestKey, [
      ...wordCatalogue.map((word) => word.id),
      ...previouslyDiscovered,
    ])
      .then((freshWords) => {
        if (cancelled) return;
        if (!freshWords.length) {
          dailySourceRequestRef.current = "";
          return;
        }
        setApp((previous) => ({
          ...previous,
          remoteWords: mergeVocabularyWords(previous.remoteWords ?? [], freshWords).slice(-250),
          dailySourceKey: dailySourceRequestKey,
        }));
      })
      .catch(() => {
        dailySourceRequestRef.current = "";
        /* today's locally bundled words remain available when the network source is offline */
      });
    return () => { cancelled = true; };
  }, [ready, onboarded, learnerProfileId, todayKey, dailySourceRequestKey, dailyInterestCategories, wordCatalogue, app.discovered, allPreviouslyDiscoveredTerms, app.dailyFeedLog, app.dailySourceKey, networkNotice]);
  useEffect(() => {
    if (tab !== "Explore" || !exploreCategory || !ready || !learnerProfileId || (typeof navigator !== "undefined" && !navigator.onLine)) return;
    const topicObj = resolveExploreTopic(exploreCategory);
    const fetchCats = topicObj ? [...topicObj.categories] : [exploreCategory];
    const requestKey = `${learnerProfileId}:${todayKey}:explore:${exploreCategory}`;
    if (categorySourceRequestRef.current === requestKey) return;
    categorySourceRequestRef.current = requestKey;
    let cancelled = false;
    void fetchDailyVocabularyWords(fetchCats, requestKey, wordCatalogue.map((word) => word.id))
      .then((categoryWords) => {
        if (cancelled) return;
        if (!categoryWords.length) {
          categorySourceRequestRef.current = "";
          return;
        }
        setApp((previous) => ({
          ...previous,
          remoteWords: mergeVocabularyWords(previous.remoteWords ?? [], categoryWords).slice(-250),
        }));
      })
      .catch(() => {
        categorySourceRequestRef.current = "";
        /* the offline category catalogue remains available */
      });
    return () => { cancelled = true; };
  }, [tab, exploreCategory, ready, learnerProfileId, todayKey, wordCatalogue, networkNotice]);

  // Universal, trending Word of the Day pool — identical for every user worldwide regardless of chosen category.
  const universalWotdPool = useMemo(() => {
    const richUniversal = VOCABULARY.filter((word) => Boolean(word.english && word.hindi && word.example));
    const trendingUniversal = richUniversal.filter((word) => word.popularity >= 84);
    return trendingUniversal.length >= 24 ? trendingUniversal : (richUniversal.length ? richUniversal : VOCABULARY);
  }, []);

  const pickUniversalWordForDate = useCallback((dateKey: string) => {
    const shuffled = seededShuffle(universalWotdPool, `wordly-universal-trending-wotd:${dateKey}`);
    return shuffled[0] ?? getWordAt(dayNumber);
  }, [universalWotdPool, dayNumber]);

  const wordOfTheDay = useMemo(() => {
    const universalScopeKey = `universal:${todayKey}`;
    if (wotdPinRef.current && wotdPinRef.current.key === universalScopeKey) {
      return wotdPinRef.current.word;
    }
    const picked = pickUniversalWordForDate(todayKey);
    wotdPinRef.current = { key: universalScopeKey, word: picked };
    return picked;
  }, [todayKey, pickUniversalWordForDate]);

  // Persist today's locked Word of the Day id into AppState once per calendar day (survives cloud sync).
  useEffect(() => {
    if (!ready || !accountDataLoaded || !wordOfTheDay) return;
    if (app.wotdDateKey === todayKey && app.wotdWordId === wordOfTheDay.id) return;
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(
          getWotdPinKey(learnerProfileId, todayKey),
          JSON.stringify({ id: wordOfTheDay.id, word: wordOfTheDay }),
        );
      } catch { /* optional */ }
    }
    setApp((previous) => {
      if (previous.wotdDateKey === todayKey && previous.wotdWordId === wordOfTheDay.id) return previous;
      return { ...previous, wotdDateKey: todayKey, wotdWordId: wordOfTheDay.id };
    });
  }, [ready, accountDataLoaded, todayKey, learnerProfileId, wordOfTheDay, app.wotdDateKey, app.wotdWordId]);

  const reelSourceWords = useMemo(() => {
    const filtered = feedWords.filter((word) => word.id !== wordOfTheDay.id);
    return filtered.length ? filtered : feedWords;
  }, [feedWords, wordOfTheDay.id]);

  const dailyLearningSet = useMemo(() => createDailyLearningSet(reelSourceWords, {
    learnerId: learnerProfileId,
    dateKey: todayKey,
    dailyGoal: app.dailyGoal,
    interests: dailyInterestCategories,
    level: app.level,
    discoveredIds: Array.from(new Set([
      ...(app.discovered ?? []),
      ...(app.dailyFeedLog ?? []).map((entry) => entry.split("@")[0] ?? ""),
    ])),
    discoveredTerms: allPreviouslyDiscoveredTerms,
    assignedIds: (app.dailyAssignedLog ?? [])
      .filter((entry) => entry.endsWith(`@${todayKey}`))
      .map((entry) => entry.split("@")[0] ?? "")
      .filter((id) => id && id !== wordOfTheDay.id),
    extraPracticeCount: 8,
  }), [reelSourceWords, wordOfTheDay.id, learnerProfileId, todayKey, app.dailyGoal, dailyInterestCategories, app.level, app.dailyAssignedLog, app.discovered, allPreviouslyDiscoveredTerms, app.dailyFeedLog]);

  const reelWords = useMemo(() => {
    const cleanDaily = dailyLearningSet.reelWords.filter((word) => word.id !== wordOfTheDay.id);
    if (cleanDaily.length > 0) return cleanDaily;
    // Guarantee the daily reel is NEVER empty while keeping one fixed set per calendar day and excluding today's word.
    return seededShuffle(reelSourceWords, `${learnerProfileId}:${todayKey}:daily-cycle`).slice(0, Math.max(1, app.dailyGoal));
  }, [dailyLearningSet.reelWords, reelSourceWords, wordOfTheDay.id, learnerProfileId, todayKey, app.dailyGoal]);

  useEffect(() => {
    if (!ready || !learnerProfileId) return;
    const assignmentEntries = dailyLearningSet.exploreWords
      .filter((word) => word.id !== wordOfTheDay.id)
      .map((word) => `${word.id}@${todayKey}`);
    setApp((previous) => {
      const existing = previous.dailyAssignedLog ?? [];
      const missing = assignmentEntries.filter((entry) => !existing.includes(entry));
      if (!missing.length) return previous;
      return { ...previous, dailyAssignedLog: [...existing, ...missing].slice(-500) };
    });
  }, [ready, learnerProfileId, dailyLearningSet, wordOfTheDay.id, todayKey]);

  const safeIndex = Math.max(0, Math.min(feedIndex, reelWords.length - 1));
  const currentWord = reelWords[safeIndex] ?? reelWords[0] ?? getWordAt(safeIndex);
  const learningStreak = getLearningStreak(app.learningLog ?? [], new Date(), app.streakFrozenDates ?? []);
  const recallSummary = getRecallAccuracy(app.recallStats ?? {});

  // Keep Android's launcher widget in sync ONLY when today's pinned word, day, learner, or widget style changes.
  useEffect(() => {
    if (!ready || !onboarded || !isNativeWordly() || !wordOfTheDay) return;
    const syncKey = [
      learnerProfileId || "guest",
      todayKey,
      wordOfTheDay.id,
      app.widgetBackground,
      app.widgetContent,
      app.widgetTextSize,
      app.widgetTheme,
      app.widgetShowDate ? "1" : "0",
      app.accentTheme,
    ].join("|");
    if (lastWidgetSyncRef.current === syncKey) return;
    lastWidgetSyncRef.current = syncKey;

    // Pre-compute the exact universal Word of the Day for today + next 30 calendar days
    // so the home-screen widget ONLY shows the exact Word of the Day even offline across midnight.
    const dailySchedule: Record<string, { word: string; category: string; english: string; hindi: string; example: string }> = {};
    const widgetCandidates: Array<{ word: string; category: string; english: string; hindi: string; example: string }> = [];
    const seenWidgetWords = new Set<string>();
    for (let offset = 0; offset < 30; offset += 1) {
      const dateKey = addDaysToLocalKey(todayKey, offset);
      const wotd = offset === 0 ? wordOfTheDay : pickUniversalWordForDate(dateKey);
      const entry = {
        word: wotd.word,
        category: wotd.category,
        english: wotd.english,
        hindi: wotd.hindi,
        example: wotd.example,
      };
      dailySchedule[dateKey] = entry;
      const lowerKey = wotd.word.toLowerCase();
      if (!seenWidgetWords.has(lowerKey)) {
        seenWidgetWords.add(lowerKey);
        widgetCandidates.push(entry);
      }
    }
    const accent = ACCENT_THEMES.find((item) => item.id === app.accentTheme)?.light ?? "#8B7CF6";
    void WordlyWidget.updateWidget({
      word: wordOfTheDay.word,
      category: wordOfTheDay.category,
      english: wordOfTheDay.english,
      hindi: wordOfTheDay.hindi,
      example: wordOfTheDay.example,
      dateLabel: new Date().toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" }),
      background: app.widgetBackground,
      content: app.widgetContent,
      textSize: app.widgetTextSize,
      theme: app.widgetTheme,
      showDate: app.widgetShowDate,
      accent,
      dailySchedule,
      candidates: widgetCandidates,
      learnerKey: learnerProfileId || "guest",
    }).catch(() => undefined);
    void WordlyWidget.hasWidget().then(({ added }) => setWidgetAlreadyAdded(added)).catch(() => undefined);
  }, [ready, onboarded, todayKey, wordOfTheDay, pickUniversalWordForDate, app.widgetBackground, app.widgetContent, app.widgetTextSize, app.widgetTheme, app.widgetShowDate, app.accentTheme, learnerProfileId]);

  // Local notifications are scheduled on-device using today's daily-goal reel words first.
  useEffect(() => {
    if (!ready || !onboarded || !isNativeWordly()) return;
    const seen = new Set<string>();
    const combined: NotificationWord[] = [];
    const discoveredNotifSet = new Set(app.discovered ?? []);
    const notifCandidates: VocabularyWord[] = [...reelWords, wordOfTheDay];
    for (const w of wordCatalogue) {
      if (notifCandidates.length >= 160) break;
      if (!discoveredNotifSet.has(w.id)) notifCandidates.push(w);
    }
    for (const word of notifCandidates) {
      if (!word || seen.has(word.id)) continue;
      seen.add(word.id);
      combined.push({ id: word.id, word: word.word, english: word.english, hindi: word.hindi, synonyms: word.synonyms });
      if (combined.length >= 240) break;
    }
    const scheduleKey = JSON.stringify([
      app.notificationEnabled, app.notificationTime, app.notificationType,
      app.notificationFrequency, app.notificationShowMeaning,
      app.notificationWordsPerDay ?? 3, app.notificationStreakReminder !== false,
      app.notificationQuizReminder !== false, learningStreak, todayKey,
      learnerProfileId, combined.slice(0, 30).map((word) => word.id),
    ]);
    if (notificationScheduleKey.current === scheduleKey) return;
    notificationScheduleKey.current = scheduleKey;
    void scheduleDailyCuriosityNotifications({
      enabled: app.notificationEnabled,
      time: app.notificationTime,
      type: app.notificationType,
      frequency: app.notificationFrequency,
      showMeaning: app.notificationShowMeaning,
      wordsPerDay: app.notificationWordsPerDay ?? 3,
      streakReminder: app.notificationStreakReminder !== false,
      quizReminder: app.notificationQuizReminder !== false,
      currentStreak: learningStreak,
    }, combined, learnerProfileId || "guest").then((result) => {
      if (result.ok && app.notificationEnabled) setNotificationStatus(`${result.count} smart notifications scheduled across the next 14 days.`);
      else if (!result.ok && app.notificationEnabled) setNotificationStatus(result.reason ?? "Notifications could not be scheduled.");
      else if (!app.notificationEnabled) setNotificationStatus("Notifications are off.");
    });
  }, [ready, onboarded, app.notificationEnabled, app.notificationTime, app.notificationType, app.notificationFrequency, app.notificationShowMeaning, app.notificationWordsPerDay, app.notificationStreakReminder, app.notificationQuizReminder, learningStreak, reelWords, wordOfTheDay, wordCatalogue, app.discovered, learnerProfileId, todayKey]);

  const adaptiveDifficulty = useMemo(() => getAdaptiveDifficulty(app.recallStats ?? {}, app.level), [app.recallStats, app.level]);
  const masteryCounts = useMemo(() => {
    const counts: Record<"New" | "Learning" | "Familiar" | "Mastered", number> = { New: wordCatalogue.length, Learning: 0, Familiar: 0, Mastered: 0 };
    const stats = app.recallStats;
    if (!stats) return counts;
    for (const id of Object.keys(stats)) {
      if (!wordCatalogueById.has(id)) continue;
      const level = getMasteryLevel(stats[id]);
      if (level !== "New") {
        counts[level] += 1;
        counts.New = Math.max(0, counts.New - 1);
      }
    }
    return counts;
  }, [wordCatalogue.length, wordCatalogueById, app.recallStats]);
  const todaySeenIds = useMemo(() => getDailyViewedWordIds(app.dailyFeedLog ?? [], todayKey), [app.dailyFeedLog, todayKey]);
  const todaySeenIdSet = useMemo(() => new Set(todaySeenIds), [todaySeenIds]);
  const todaySeenWords = useMemo(() => {
    const out: VocabularyWord[] = [];
    for (const id of todaySeenIds) {
      const match = wordCatalogueById.get(id);
      if (match) out.push(match);
    }
    return out;
  }, [todaySeenIds, wordCatalogueById]);
  const dailyPracticeWords = useMemo(() => Array.from(new Map([...todaySeenWords, ...dailyLearningSet.extraPracticeWords].map((word) => [word.id, word])).values()), [todaySeenWords, dailyLearningSet.extraPracticeWords]);
  const dailyExploreWords = useMemo(() => {
    if (dailyLearningSet.exploreWords.length >= 8) return dailyLearningSet.exploreWords;
    const extra = seededShuffle(feedWords, `${learnerProfileId}:${todayKey}:explore-daily`);
    return mergeVocabularyWords(dailyLearningSet.exploreWords, extra).slice(0, Math.max(14, app.dailyGoal + 6));
  }, [dailyLearningSet.exploreWords, feedWords, learnerProfileId, todayKey, app.dailyGoal]);
  const todayKnownIds = useMemo(() => new Set(getDailyKnownWordIds(app.knownTodayLog ?? [], todayKey)), [app.knownTodayLog, todayKey]);
  const todayGoalCount = Math.min(app.dailyGoal, todaySeenIdSet.size);
  const dailyGoalReached = todayGoalCount >= app.dailyGoal;
  const todayEarnedXp = useMemo(() => {
    const wordXp = todayGoalCount * XP_AWARDS.discoverWord;
    const quizXp = (app.quizHistory ?? [])
      .filter((entry) => entry.date === todayKey)
      .reduce((sum, entry) => sum + XP_AWARDS.completeQuiz + (entry.score * XP_AWARDS.correctAnswer), 0);
    return Math.max(wordXp + quizXp, todayGoalCount > 0 ? wordXp : Math.max(0, Math.trunc(app.xp ?? 0)));
  }, [todayGoalCount, app.quizHistory, todayKey, app.xp]);
  const todaysQuiz = useMemo(() => (app.quizHistory ?? []).filter((item) => item.date === todayKey), [app.quizHistory, todayKey]);
  const milestonesList = useMemo(() => {
    const disc = Math.max(app.totalDiscovered, app.discovered.length);
    const quizzes = (app.quizHistory ?? []).length;
    const savedLen = app.saved.length;
    const customLen = (app.customWords ?? []).length;
    return [
      {
        id: "first-word",
        title: "First Word",
        summary: "Discover your very first word",
        howTo: "Swipe through your daily reel on Home or open any word in Explore.",
        tip: "Every new word you view counts once toward your discovered total.",
        current: Math.min(1, disc),
        target: 1,
        unlocked: disc >= 1,
        progress: `${Math.min(1, disc)}/1`,
        actionTab: "Home" as MainTab,
        actionLabel: "Open Home reel",
        icon: TextAaIcon as UiIcon,
      },
      {
        id: "rhythm-7",
        title: "7-Day Rhythm",
        summary: "Keep an active streak for 7 days",
        howTo: "Practice or mark a word known for 7 days in a row.",
        tip: "Your weekly Streak Freeze automatically protects 1 missed day so your streak stays safe.",
        current: Math.min(7, learningStreak),
        target: 7,
        unlocked: learningStreak >= 7,
        progress: `${Math.min(7, learningStreak)}/7`,
        actionTab: "Home" as MainTab,
        actionLabel: "Build today's streak",
        icon: Flame,
      },
      {
        id: "words-25",
        title: "25 Words",
        summary: "Discover 25 unique words",
        howTo: "Scroll through your daily reel each day or browse categories in Explore to discover 25 unique words.",
        tip: "At 10 words/day, you unlock this in just 3 days.",
        current: Math.min(25, disc),
        target: 25,
        unlocked: disc >= 25,
        progress: `${Math.min(25, disc)}/25`,
        actionTab: "Explore" as MainTab,
        actionLabel: "Explore words",
        icon: BooksIcon as UiIcon,
      },
      {
        id: "words-100",
        title: "Century Club",
        summary: "Discover 100 unique words",
        howTo: "View 100 unique words across Home and Explore.",
        tip: "Try adding a new topic in Profile → Topics & focus to keep fresh words flowing.",
        current: Math.min(100, disc),
        target: 100,
        unlocked: disc >= 100,
        progress: `${Math.min(100, disc)}/100`,
        actionTab: "Explore" as MainTab,
        actionLabel: "Explore topics",
        icon: Award,
      },
      {
        id: "quiz-5",
        title: "Sharp Recall",
        summary: "Finish 5 practice quizzes",
        howTo: "Finish 5 quick quizzes in Practice.",
        tip: "Quizzes earn XP and help you remember words faster.",
        current: Math.min(5, quizzes),
        target: 5,
        unlocked: quizzes >= 5,
        progress: `${Math.min(5, quizzes)}/5`,
        actionTab: "Practice" as MainTab,
        actionLabel: "Start a quiz",
        icon: Target,
      },
      {
        id: "master-10",
        title: "Word Keeper",
        summary: "Save 10 favourite words",
        howTo: "Double-tap any word slide on Home, or tap the bookmark button on words you want to keep.",
        tip: "You can drill all your saved words anytime inside Practice → Flashcards.",
        current: Math.min(10, savedLen),
        target: 10,
        unlocked: savedLen >= 10,
        progress: `${Math.min(10, savedLen)}/10`,
        actionTab: "Home" as MainTab,
        actionLabel: "Browse & save words",
        icon: Bookmark,
      },
      {
        id: "creator-3",
        title: "Word Collector",
        summary: "Add 3 custom words of your own",
        howTo: "Tap the + button in Explore (or Saved words), type any word you spotted in real life, and tap Auto-fill + Save.",
        tip: "Your custom words automatically appear in Explore → My words and Flashcards.",
        current: Math.min(3, customLen),
        target: 3,
        unlocked: customLen >= 3,
        progress: `${Math.min(3, customLen)}/3`,
        actionTab: "Explore" as MainTab,
        actionLabel: "Add a custom word",
        icon: Plus,
      },
    ];
  }, [app.totalDiscovered, app.discovered.length, app.quizHistory, app.saved.length, app.customWords, learningStreak]);
  // Trigger celebration popup + confetti whenever a new milestone is unlocked!
  useEffect(() => {
    if (!ready || !accountDataLoaded) return;
    const unlockedIds = milestonesList.filter((m) => m.unlocked).map((m) => m.id);
    if (seenMilestonesRef.current === null) {
      seenMilestonesRef.current = new Set(unlockedIds);
      return;
    }
    const newlyUnlocked = milestonesList.find((m) => m.unlocked && !seenMilestonesRef.current!.has(m.id));
    for (const id of unlockedIds) seenMilestonesRef.current.add(id);
    if (newlyUnlocked) {
      void performHaptic(app.preferences.haptics, "success");
      triggerCelebration();
      setUnlockedMilestoneDialog({ title: newlyUnlocked.title, summary: newlyUnlocked.summary });
    }
  }, [milestonesList, ready, accountDataLoaded, app.preferences.haptics, triggerCelebration]);

  const dueReviewWords = useMemo(() => {
    const schedule = app.reviewSchedule;
    if (!schedule) return [] as VocabularyWord[];
    const out: VocabularyWord[] = [];
    for (const [id, entry] of Object.entries(schedule)) {
      if (entry?.dueDate && entry.dueDate <= todayKey) {
        const match = wordCatalogueById.get(id);
        if (match) out.push(match);
      }
    }
    return out;
  }, [wordCatalogueById, app.reviewSchedule, todayKey]);
  const weakWords = useMemo(() => {
    const seen = new Set<string>();
    const out: VocabularyWord[] = [];
    for (const id of app.needsPractice ?? []) {
      if (seen.has(id)) continue;
      const match = wordCatalogueById.get(id);
      if (match) { seen.add(id); out.push(match); }
    }
    const stats = app.recallStats;
    if (stats) {
      for (const [id, recall] of Object.entries(stats)) {
        if (seen.has(id)) continue;
        if (recall && recall.attempts >= 2 && recall.correct / recall.attempts < 0.6) {
          const match = wordCatalogueById.get(id);
          if (match) { seen.add(id); out.push(match); }
        }
      }
    }
    return out;
  }, [wordCatalogueById, app.needsPractice, app.recallStats]);
  const savedWords = useMemo(() => {
    if (!app.saved.length) return [] as VocabularyWord[];
    const out: VocabularyWord[] = [];
    const seen = new Set<string>();
    for (const id of app.saved) {
      if (seen.has(id)) continue;
      const match = wordCatalogueById.get(id);
      if (match) { seen.add(id); out.push(match); }
    }
    return out;
  }, [app.saved, wordCatalogueById]);
  const filteredSaved = useMemo(() => savedWords.filter((word) =>
    (savedFilter === "All categories" || word.category === savedFilter)
    && (`${word.word} ${word.english} ${word.hindi}`.toLowerCase().includes(savedQuery.toLowerCase()))), [savedWords, savedFilter, savedQuery]);
  // Defer search query so typing stays locked at 60fps while filtering 10,000+ words in the background.
  const deferredExploreQuery = useDeferredValue(exploreQuery);

  // Build the 10k-word lowercase search index lazily only when Explore is active (keeps Home startup instant).
  const wordSearchIndex = useMemo(() => {
    if (tab !== "Explore" && !deferredExploreQuery.trim()) return [];
    return wordCatalogue.map((word) => ({
      word,
      term: word.word.toLowerCase(),
      english: word.english.toLowerCase(),
      hindi: word.hindi ? word.hindi.toLowerCase() : "",
      category: word.category.toLowerCase(),
      synonymsJoined: word.synonyms.length ? word.synonyms.join(" ").toLowerCase() : "",
      synonymsLower: word.synonyms.map((s) => s.toLowerCase()),
    }));
  }, [wordCatalogue, tab, deferredExploreQuery]);

  const filteredExplore = useMemo(() => {
    const query = deferredExploreQuery.trim().toLowerCase();
    if (tab !== "Explore" && !query && !exploreCategory && !exploreCustomOnly) return [] as VocabularyWord[];
    const activeTopic = resolveExploreTopic(exploreCategory);
    const activeCatSet = activeTopic ? new Set<string>(activeTopic.categories) : exploreCategory ? new Set<string>([exploreCategory]) : null;

    if (query && !exploreCustomOnly) {
      const scored: Array<{ word: VocabularyWord; score: number }> = [];
      for (let i = 0; i < wordSearchIndex.length; i += 1) {
        const entry = wordSearchIndex[i]!;
        if (activeCatSet && !activeCatSet.has(entry.word.category)) continue;
        if (difficulty && entry.word.difficulty !== difficulty) continue;
        let score = 0;
        if (entry.term === query) score = 100;
        else if (entry.term.startsWith(query)) score = 90;
        else if (entry.term.includes(query)) score = 82;
        else if (entry.synonymsLower.includes(query)) score = 68;
        else if (entry.category.includes(query)) score = 62;
        else if (entry.synonymsJoined.includes(query)) score = 56;
        else if (entry.english.includes(query)) score = 46;
        else if (entry.hindi && entry.hindi.includes(query)) score = 44;
        if (score > 0) scored.push({ word: entry.word, score });
      }
      if (onlineSearchResults.length) {
        const seenIds = new Set(scored.map((s) => s.word.id));
        for (const onlineWord of onlineSearchResults) {
          if (seenIds.has(onlineWord.id)) continue;
          if (activeCatSet && !activeCatSet.has(onlineWord.category)) continue;
          if (difficulty && onlineWord.difficulty !== difficulty) continue;
          seenIds.add(onlineWord.id);
          scored.push({ word: onlineWord, score: getWordSearchScore(onlineWord, query) || 40 });
        }
      }
      scored.sort((a, b) => b.score - a.score);
      return scored.map((item) => item.word);
    }

    const searchSource = exploreCustomOnly ? (app.customWords ?? []) : recentOnly ? dailyExploreWords : wordCatalogue;
    const localMatches = searchSource.filter((word) =>
      (!activeCatSet || activeCatSet.has(word.category))
      && (!difficulty || word.difficulty === difficulty));
    if (exploreCustomOnly) return localMatches;
    return seededShuffle(localMatches, `${learnerProfileId}:${todayKey}:${exploreCategory ?? "all-categories"}:${reelRefreshNonce}`);
  }, [tab, exploreCategory, exploreCustomOnly, difficulty, recentOnly, deferredExploreQuery, app.customWords, dailyExploreWords, wordCatalogue, wordSearchIndex, onlineSearchResults, learnerProfileId, todayKey, reelRefreshNonce]);

  const exploreRelatedWords = useMemo(() => {
    const q = deferredExploreQuery.trim().toLowerCase();
    if (!q || !exploreSearchOpen) return { terms: [] as string[], words: [] as VocabularyWord[] };
    const topMatches = filteredExplore.slice(0, 5);
    const shownIds = new Set(topMatches.map((w) => w.id));
    const shownTerms = new Set(topMatches.map((w) => w.word.toLowerCase()));
    const termSet = new Set<string>();
    const relatedList: VocabularyWord[] = [];
    const seenRelatedIds = new Set<string>();

    for (const match of topMatches.slice(0, 3)) {
      for (const rel of [...(match.synonyms ?? []), ...(match.antonyms ?? [])]) {
        const clean = rel.trim();
        const low = clean.toLowerCase();
        if (clean.length >= 2 && low !== q && !shownTerms.has(low)) {
          termSet.add(clean);
        }
      }
    }

    const topCategories = new Set(topMatches.slice(0, 2).map((w) => w.category));
    const targetLowerTerms = new Set(Array.from(termSet).map((t) => t.toLowerCase()));
    for (let i = 0; i < wordSearchIndex.length; i += 1) {
      if (relatedList.length >= 8) break;
      const entry = wordSearchIndex[i]!;
      if (shownIds.has(entry.word.id) || seenRelatedIds.has(entry.word.id)) continue;
      if (targetLowerTerms.has(entry.term) || entry.synonymsLower.includes(q)) {
        seenRelatedIds.add(entry.word.id);
        relatedList.push(entry.word);
      }
    }
    if (relatedList.length < 6 && topCategories.size > 0) {
      for (let i = 0; i < wordSearchIndex.length; i += 1) {
        if (relatedList.length >= 6) break;
        const entry = wordSearchIndex[i]!;
        if (shownIds.has(entry.word.id) || seenRelatedIds.has(entry.word.id)) continue;
        if (topCategories.has(entry.word.category)) {
          seenRelatedIds.add(entry.word.id);
          relatedList.push(entry.word);
        }
      }
    }

    return {
      terms: Array.from(termSet).slice(0, 8),
      words: relatedList.slice(0, 6),
    };
  }, [deferredExploreQuery, exploreSearchOpen, filteredExplore, wordSearchIndex]);

  useEffect(() => {
    setExploreVisibleLimit(50);
    setSpotlightMatchLimit(10);
    const query = exploreQuery.trim();
    setOnlineSearchResults([]);
    if (query.length < 2) {
      setOnlineSearchBusy(false);
      return;
    }
    let cancelled = false;
    const timer = window.setTimeout(() => {
      setOnlineSearchBusy(true);
      void searchOnlineVocabulary(query, {
        preferredCategories: app.interests,
        limit: 10,
      }).then((results) => {
        if (cancelled) return;
        setOnlineSearchResults(results);
        if (results.length) {
          setApp((previous) => ({
            ...previous,
            remoteWords: mergeVocabularyWords(previous.remoteWords ?? [], results).slice(-250),
          }));
        }
      }).catch(() => {
        // Offline or network error: local 10,000+ word search results remain shown cleanly.
      }).finally(() => {
        if (!cancelled) setOnlineSearchBusy(false);
      });
    }, 420);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [exploreQuery, exploreCategory, app.interests]);

  const recordReelWordView = useCallback((word: VocabularyWord) => {
    const entry = `${word.id}@${getLocalDateKey()}`;
    setApp((previous) => {
      const dailyFeedLog = previous.dailyFeedLog ?? [];
      const discovered = previous.discovered ?? [];
      const alreadyViewedToday = dailyFeedLog.includes(entry);
      const alreadyDiscovered = discovered.includes(word.id);
      const discoveredTerms = previous.discoveredTerms ?? [];
      const nextTerms = Array.from(new Set([
        ...discoveredTerms,
        word.word,
        ...(word.synonyms ?? []),
      ].map((term) => term.toLowerCase().trim()).filter(Boolean)));
      if (alreadyViewedToday && alreadyDiscovered && nextTerms.length === discoveredTerms.length) return previous;
      const xpEvent = `word:${word.id}`;
      const hasWordXp = (previous.xpAwardLog ?? []).includes(xpEvent);
      return {
        ...previous,
        dailyFeedLog: alreadyViewedToday ? dailyFeedLog : [...dailyFeedLog, entry].slice(-1200),
        discovered: alreadyDiscovered ? discovered : [...discovered, word.id],
        discoveredTerms: nextTerms,
        totalDiscovered: alreadyDiscovered ? previous.totalDiscovered : previous.totalDiscovered + 1,
        xp: hasWordXp || alreadyDiscovered ? (previous.xp ?? 0) : (previous.xp ?? 0) + XP_AWARDS.discoverWord,
        xpAwardLog: hasWordXp || alreadyDiscovered
          ? (previous.xpAwardLog ?? [])
          : [...(previous.xpAwardLog ?? []), xpEvent].slice(-10000),
      };
    });
  }, []);

  function changeFeed(direction: number) {
    const next = Math.max(0, Math.min(reelWords.length - 1, safeIndex + direction));
    if (next === safeIndex) {
      if (direction > 0) setToast(`Today's ${app.dailyGoal}-word reel limit is complete. Explore is unlimited.`);
      return;
    }
    lastHapticFeedIndex.current = next;
    const feed = feedScroll.current;
    feed?.scrollTo({ top: next * (feed.clientHeight || 0), behavior: "smooth" });
    setFeedIndex(next);
    const nextWord = reelWords[next];
    if (nextWord) recordReelWordView(nextWord);
  }

  function handleFeedScroll() {
    if (feedScrollRafRef.current !== null) return;
    feedScrollRafRef.current = window.requestAnimationFrame(() => {
      feedScrollRafRef.current = null;
      const feed = feedScroll.current;
      if (!feed || feed.clientHeight === 0) return;
      const index = Math.max(0, Math.min(reelWords.length - 1, Math.round(feed.scrollTop / feed.clientHeight)));
      if (index === lastHapticFeedIndex.current) return;
      lastHapticFeedIndex.current = index;
      setFeedIndex(index);
      const word = reelWords[index];
      // Older Android WebViews may not support IntersectionObserver; keep a
      // scroll-based fallback for those devices.
      if (word && typeof IntersectionObserver === "undefined") recordReelWordView(word);
    });
  }

  // Restore the exact word where the learner left off today, without any scroll animation.
  useEffect(() => {
    if (!ready || !accountDataLoaded || !onboarded || !reelWords.length) return;
    const ownerId = authUser?.uid ?? "guest";
    const key = getReelPosKey(ownerId, todayKey);
    if (reelRestoredForKeyRef.current === key) return;
    reelRestoredForKeyRef.current = key;
    try {
      const savedWordId = window.localStorage.getItem(key);
      if (savedWordId) {
        const foundIndex = reelWords.findIndex((word) => word.id === savedWordId);
        if (foundIndex >= 0) {
          setFeedIndex(foundIndex);
          lastHapticFeedIndex.current = foundIndex;
        }
      }
    } catch { /* storage is optional */ }
  }, [ready, accountDataLoaded, onboarded, authUser?.uid, todayKey, reelWords]);

  useEffect(() => {
    if (!ready || !accountDataLoaded || !onboarded || !reelWords.length) return;
    const activeWord = reelWords[safeIndex];
    if (!activeWord) return;
    const ownerId = authUser?.uid ?? "guest";
    try {
      window.localStorage.setItem(getReelPosKey(ownerId, todayKey), activeWord.id);
    } catch { /* storage is optional */ }
  }, [ready, accountDataLoaded, onboarded, authUser?.uid, todayKey, safeIndex, reelWords]);

  useEffect(() => {
    const feed = feedScroll.current;
    if (tab !== "Home" || !feed || isRefreshing || !ready || !splashDone || !onboarded || !reelWords.length) return;
    if (typeof IntersectionObserver === "undefined") {
      const firstWord = reelWords[safeIndex];
      if (firstWord) recordReelWordView(firstWord);
      setLastSlideSettled(safeIndex === reelWords.length - 1);
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      const mostVisible = entries
        .filter((entry) => entry.isIntersecting && entry.intersectionRatio >= 0.72)
        .sort((left, right) => right.intersectionRatio - left.intersectionRatio)[0];
      if (!mostVisible) return;
      const index = Number((mostVisible.target as HTMLElement).dataset.wordIndex);
      if (!Number.isInteger(index) || index < 0 || index >= reelWords.length) return;
      setFeedIndex(index);
      const word = reelWords[index];
      if (word) recordReelWordView(word);
      setLastSlideSettled(index === reelWords.length - 1 && mostVisible.intersectionRatio >= 0.96);
    }, { root: feed, threshold: [0, 0.5, 0.72, 0.96, 1] });

    feed.querySelectorAll<HTMLElement>(".worldly-feed-slide[data-word-index]").forEach((slide) => observer.observe(slide));
    return () => observer.disconnect();
  }, [tab, ready, splashDone, onboarded, isRefreshing, reelWords, todayKey, recordReelWordView]);

  useEffect(() => {
    if (feedIndex > reelWords.length - 1) setFeedIndex(reelWords.length - 1);
  }, [feedIndex, reelWords.length]);

  useEffect(() => {
    const activeId = reelWords[safeIndex]?.id ?? null;
    setExpandedReelWordId((cur) => (cur && cur !== activeId ? null : cur));
  }, [safeIndex, reelWords]);

  // Quietly pre-enrich the active visible reel word after scrolling settles so
  // tapping Dive Deeper expands smoothly with zero mid-animation layout jumps.
  useEffect(() => {
    if (tab !== "Home" || !ready || !splashDone || !onboarded) return;
    const activeWord = reelWords[safeIndex];
    if (!activeWord) return;
    const timer = window.setTimeout(() => {
      enrichReelWord(reelEnrichedWords[activeWord.id] ?? activeWord);
    }, 220);
    return () => window.clearTimeout(timer);
  }, [tab, ready, splashDone, onboarded, safeIndex, reelWords]);

  // Show daily goal popup ONLY after the final word slide fully covers the screen and settles.
  useEffect(() => {
    if (tab !== "Home" || !ready || !splashDone || !onboarded || !dailyGoalReached || safeIndex !== reelWords.length - 1 || !lastSlideSettled) return;
    if (goalCompletionShownFor.current === todayKey) return;
    const settleTimer = window.setTimeout(() => {
      const feed = feedScroll.current;
      if (feed && feed.clientHeight > 0) {
        const expectedTop = (reelWords.length - 1) * feed.clientHeight;
        if (Math.abs(feed.scrollTop - expectedTop) > 12) return;
      }
      if (goalCompletionShownFor.current === todayKey) return;
      goalCompletionShownFor.current = todayKey;
      triggerCelebration();
      setDailyGoalCompleteOpen(true);
    }, 420);
    return () => window.clearTimeout(settleTimer);
  }, [tab, ready, splashDone, onboarded, dailyGoalReached, safeIndex, lastSlideSettled, reelWords.length, todayKey]);

  // Position the reel instantly on the remembered word (zero top-to-bottom scrolling animation).
  useIsomorphicLayoutEffect(() => {
    const feed = feedScroll.current;
    if (tab !== "Home" || !feed || !ready || !onboarded) return;
    const targetTop = safeIndex * feed.clientHeight;
    if (Math.abs(feed.scrollTop - targetTop) > 2) {
      feed.style.scrollBehavior = "auto";
      feed.scrollTop = targetTop;
    }
  }, [tab, ready, splashDone, onboarded, app.dailyGoal, reelWords.length]);

  useEffect(() => {
    if (tab !== "Home" || !ready || !splashDone || !onboarded) {
      setGoalCounterVisible(false);
      return;
    }
    // Restart the entrance on every new reel word, even when the previous
    // visibility timer has not finished yet.
    setGoalCounterVisible(false);
    const showTimer = window.setTimeout(() => setGoalCounterVisible(true), 28);
    const hideTimer = window.setTimeout(() => setGoalCounterVisible(false), 2028);
    return () => {
      window.clearTimeout(showTimer);
      window.clearTimeout(hideTimer);
    };
  }, [tab, safeIndex, todayGoalCount, ready, splashDone, onboarded]);

  function handleFeedKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.target instanceof HTMLElement && event.target.closest("button, input, select, textarea")) return;
    if (["ArrowDown", "PageDown", " "].includes(event.key)) {
      event.preventDefault();
      changeFeed(1);
    } else if (["ArrowUp", "PageUp"].includes(event.key)) {
      event.preventDefault();
      changeFeed(-1);
    }
  }

  function handleFeedTouchStart(event: React.TouchEvent<HTMLDivElement>) {
    const target = event.target as HTMLElement | null;
    if (target?.closest("button, a, input, select, textarea, [role='button']")) {
      feedTouchStartY.current = null;
      return;
    }
    const feed = feedScroll.current;
    feedTouchStartY.current = feed && feed.scrollTop <= 2 ? (event.touches[0]?.clientY ?? null) : null;
  }

  function handleFeedTouchEnd(event: React.TouchEvent<HTMLDivElement>) {
    const startY = feedTouchStartY.current;
    feedTouchStartY.current = null;
    const endY = event.changedTouches[0]?.clientY;
    if (startY !== null && endY !== undefined && endY - startY > 76) refreshReel();
  }

  function refreshReel() {
    if (isRefreshing) return;
    giveHaptic("light");
    setIsRefreshing(true);
    // Keep today's words fixed and stay on the exact current card; only advance if the calendar day rolled over.
    const latestDate = getLocalDateKey();
    if (latestDate !== todayKey) {
      setTodayKey(latestDate);
    }
    if (refreshTimer.current !== null) window.clearTimeout(refreshTimer.current);
    refreshTimer.current = window.setTimeout(() => {
      setIsRefreshing(false);
      refreshTimer.current = null;
    }, 520);
  }

  function handlePageTouchStart(event: React.TouchEvent<HTMLElement>) {
    pageTouchStartY.current = null;
    pageTouchStartX.current = null;
    const main = mainContentRef.current;
    if (!main || main.scrollTop > 1) return;

    // Never trigger pull-to-refresh inside any studio, sub-page, settings, sheet, or dialog.
    const inSubScreen = Boolean(
      conversationPracticeOpen ||
      sentenceBuilderOpen ||
      wordCompareOpen ||
      microStoryOpen ||
      flashcardsOpen ||
      vocabularyJournalOpen ||
      pronunciationWord ||
      reviewMode ||
      activeQuiz ||
      profileView !== "main" ||
      exploreCategory !== null ||
      exploreDropId !== null ||
      exploreCompareOpen ||
      exploreCustomOnly ||
      exploreSearchOpen ||
      modal ||
      modalWord ||
      milestoneSheet ||
      practiceSheet ||
      synonymLookup ||
      addWordOpen ||
      avatarPickerOpen ||
      streakSheetOpen ||
      confirmAction ||
      deleteAccountDialogOpen ||
      appUpdateAvailable ||
      updateCheckDialog.open ||
      unlockedMilestoneDialog ||
      levelUpRank ||
      dailyGoalCompleteOpen ||
      widgetWelcomeOpen,
    );
    if (inSubScreen) return;

    // Only block pull-to-refresh inside truly scrollable nested containers, horizontal rails, or text inputs.
    let node = event.target as HTMLElement | null;
    while (node && node !== main) {
      if (
        node.matches(
          ".worldly-color-scroll-box, .worldly-sheet-scroll, .worldly-bottom-sheet, .worldly-picker-list, .worldly-bot-thread, .worldly-milestones-scroll, .worldly-category-strip, [role='dialog'], [role='listbox'], input, textarea, select",
        )
      ) {
        return;
      }
      if (node.scrollTop > 0) return;
      if (node.scrollHeight > node.clientHeight + 8) {
        const overflowY = window.getComputedStyle(node).overflowY;
        if (overflowY === "auto" || overflowY === "scroll") return;
      }
      node = node.parentElement;
    }

    const touch = event.touches[0];
    if (!touch) return;
    pageTouchStartY.current = touch.clientY;
    pageTouchStartX.current = touch.clientX;
  }

  function handlePageTouchEnd(event: React.TouchEvent<HTMLElement>) {
    const startY = pageTouchStartY.current;
    const startX = pageTouchStartX.current;
    pageTouchStartY.current = null;
    pageTouchStartX.current = null;
    const main = mainContentRef.current;
    if (!main || main.scrollTop > 2) return;
    const touch = event.changedTouches[0];
    if (startY === null || startX === null || !touch) return;
    const dy = touch.clientY - startY;
    const dx = Math.abs(touch.clientX - startX);
    if (dy < 82 || dx > dy * 0.55) return;
    refreshCurrentPage();
  }

  function refreshCurrentPage() {
    if (tab === "Home" || refreshingPage) return;
    giveHaptic("light");
    setRefreshingPage(tab);
    if (tab === "Explore") {
      setReelRefreshNonce((n) => n + 1);
      categorySourceRequestRef.current = "";
    } else if (tab === "Practice") {
      setQuizRunNonce((n) => n + 1);
    }
    mainContentRef.current?.scrollTo({ top: 0, behavior: "smooth" });
    if (pageRefreshTimer.current !== null) window.clearTimeout(pageRefreshTimer.current);
    pageRefreshTimer.current = window.setTimeout(() => {
      setRefreshingPage(null);
      pageRefreshTimer.current = null;
    }, 640);
  }

  function toggleSaved(word: VocabularyWord, announce = true) {
    giveHaptic("light");
    const exists = app.saved.includes(word.id);
    updateApp({ saved: exists ? app.saved.filter((id) => id !== word.id) : [...app.saved, word.id] });
    if (announce) showToast(exists ? `Removed ${word.word} from saved` : `Saved ${word.word}`, "success", "bottom");
  }

  function startSmartReview(mode: Exclude<ReviewMode, null> = "due") {
    let pool = mode === "due" ? dueReviewWords : mode === "weak" ? weakWords : savedWords;
    if (!pool.length && mode === "due") pool = weakWords.length ? weakWords : savedWords;
    if (!pool.length) {
      setToast(mode === "weak" ? "No weak words right now. Keep practising to build this list." : "No words are due yet. You're all caught up.");
      return;
    }
    const ordered = [...pool].sort((a, b) => {
      const aDue = app.reviewSchedule?.[a.id]?.dueDate ?? "9999-12-31";
      const bDue = app.reviewSchedule?.[b.id]?.dueDate ?? "9999-12-31";
      return aDue.localeCompare(bDue);
    });
    setReviewQueue(ordered);
    setReviewIndex(0);
    setReviewRevealed(false);
    setReviewMode(mode);
    setActiveQuiz(null);
    setPronunciationWord(null);
  }

  function gradeReview(grade: ReviewGrade) {
    const word = reviewQueue[reviewIndex];
    if (!word) return;
    const correct = grade !== "again";
    setApp((previous) => {
      const prior = previous.recallStats?.[word.id];
      const recallStats = { ...(previous.recallStats ?? {}) };
      recallStats[word.id] = {
        attempts: (prior?.attempts ?? 0) + 1,
        correct: (prior?.correct ?? 0) + (correct ? 1 : 0),
        streak: correct ? (prior?.streak ?? 0) + 1 : 0,
        lastOutcome: correct ? "correct" : "incorrect",
        lastReviewed: getLocalDateKey(),
      };
      const reviewSchedule = { ...(previous.reviewSchedule ?? {}) };
      reviewSchedule[word.id] = createNextReviewEntry(reviewSchedule[word.id], grade);
      const needsPractice = correct
        ? previous.needsPractice.filter((id) => id !== word.id)
        : previous.needsPractice.includes(word.id) ? previous.needsPractice : [...previous.needsPractice, word.id];
      const today = getLocalDateKey();
      const learned = correct && !previous.learned.includes(word.id) ? [...previous.learned, word.id] : previous.learned;
      const learningLog = correct && !previous.learningLog.includes(`${word.id}@${today}`)
        ? [...previous.learningLog, `${word.id}@${today}`] : previous.learningLog;
      return { ...previous, recallStats, reviewSchedule, needsPractice, learned, learningLog };
    });
    setReviewRevealed(false);
    if (reviewIndex + 1 >= reviewQueue.length) {
      setReviewMode(null);
      setReviewQueue([]);
      setToast("Revision complete. Your next review dates are saved.");
    } else {
      setReviewIndex((index) => index + 1);
    }
  }

  function startPronunciationPractice(word: VocabularyWord = wordOfTheDay) {
    stopSpeechRecognitionSafely();
    setPronunciationWord(word);
    setPronunciationTranscript("");
    setPronunciationListening(false);
    setReviewMode(null);
    setActiveQuiz(null);
  }

  function movePronunciationWord(direction: -1 | 1) {
    const pool = dailyPracticeWords.length ? dailyPracticeWords : [wordOfTheDay];
    const currentIndex = pool.findIndex((word) => word.id === pronunciationWord?.id);
    const nextIndex = (Math.max(0, currentIndex) + direction + pool.length) % pool.length;
    const nextWord = pool[nextIndex];
    if (nextWord) startPronunciationPractice(nextWord);
  }

  function listenForPronunciation() {
    if (typeof window === "undefined") return;
    const expectedWord = pronunciationWord?.word ?? "";
    const target = expectedWord.toLowerCase().replace(/[^a-z]/g, "");

    if (isNativeWordly()) {
      stopSpeechRecognitionSafely();
      void WordlySpeech.stopSpeaking().catch(() => undefined);
      setPronunciationListening(true);
      void WordlySpeech.startListening({ lang: "en-US" }).then((result) => {
        setPronunciationListening(false);
        if (result.cancelled) return;
        const candidates = [
          ...(Array.isArray(result.matches) ? result.matches : []),
          result.transcript ?? "",
        ].map((item) => item.trim()).filter(Boolean);
        const matchedCandidate = candidates.find((item) => {
          const clean = item.toLowerCase().replace(/[^a-z]/g, "");
          return Boolean(target && clean.includes(target));
        });
        const bestTranscript = matchedCandidate ?? candidates[0] ?? "";
        if (!bestTranscript) {
          showToast("Didn't hear the word clearly. Try again.", "info");
          return;
        }
        setPronunciationTranscript(bestTranscript);
        if (matchedCandidate) showToast("The word was recognised. Nice work!", "success");
        else showToast("Try once more, slowly and clearly.", "info");
      }).catch((err: unknown) => {
        setPronunciationListening(false);
        const msg = err instanceof Error && err.message ? err.message : "Voice input couldn't start. Please try again.";
        showToast(msg, "error");
      });
      return;
    }

    type RecognitionResultLike = { 0: { transcript: string } };
    type RecognitionEventLike = { results: ArrayLike<RecognitionResultLike> };
    type RecognitionLike = {
      lang: string; interimResults: boolean; maxAlternatives: number;
      onresult: ((event: RecognitionEventLike) => void) | null;
      onerror: (() => void) | null; onend: (() => void) | null;
      start: () => void; stop: () => void;
    };
    type RecognitionWindow = Window & { SpeechRecognition?: new () => RecognitionLike; webkitSpeechRecognition?: new () => RecognitionLike };
    const SpeechApi = (window as RecognitionWindow).SpeechRecognition ?? (window as RecognitionWindow).webkitSpeechRecognition;
    if (!SpeechApi) {
      showToast("Voice input isn't available here. Use Listen or Slow instead.", "info");
      return;
    }
    stopSpeechRecognitionSafely();
    const recognition = new SpeechApi();
    speechRecognitionRef.current = recognition;
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    setPronunciationListening(true);
    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript ?? "";
      setPronunciationTranscript(transcript);
      const spoken = transcript.toLowerCase().replace(/[^a-z]/g, "");
      if (target && spoken.includes(target)) showToast("The word was recognised. Nice work!", "success");
      else showToast("Try once more, slowly and clearly.", "info");
    };
    recognition.onerror = () => {
      if (speechRecognitionRef.current === recognition) speechRecognitionRef.current = null;
      setPronunciationListening(false);
      showToast("Voice input couldn't start. Please try again.", "error");
    };
    recognition.onend = () => {
      if (speechRecognitionRef.current === recognition) speechRecognitionRef.current = null;
      setPronunciationListening(false);
    };
    try { recognition.start(); } catch {
      if (speechRecognitionRef.current === recognition) speechRecognitionRef.current = null;
      setPronunciationListening(false);
      showToast("Microphone is already active. Please try again.", "info");
    }
  }

  async function saveOfflineLearning() {
    if (typeof window === "undefined" || !("caches" in window) || !("serviceWorker" in navigator)) {
      setToast("Offline saving is not available right now.");
      return;
    }
    const categories = offlineCategories.length ? offlineCategories : VOCABULARY_CATEGORIES.map((item) => item.name);
    setOfflineSaving(true);
    try {
      const registration = await navigator.serviceWorker.register("/service-worker.js");
      await navigator.serviceWorker.ready;
      const sameOriginAssets = performance.getEntriesByType("resource")
        .map((entry) => entry.name)
        .filter((url) => url.startsWith(window.location.origin) && /\/(assets|src|@vite|@react-refresh|worldly-icon|favicon)/.test(url))
        .map((url) => new URL(url).pathname);
      const shellCache = await caches.open("worldly-app-shell-v1");
      await shellCache.add("/");
      for (const path of [...new Set(sameOriginAssets)]) {
        try { await shellCache.add(path); } catch { /* an individual asset can be fetched again online */ }
      }
      const packCache = await caches.open("worldly-vocabulary-packs-v1");
      for (const category of categories) {
        const words = wordCatalogue.filter((word) => word.category === category);
        const slug = encodeURIComponent(category.toLowerCase().replace(/\s+/g, "-"));
        await packCache.put(`/__worldly_packs__/${slug}.json`, new Response(JSON.stringify({ category, words }), { headers: { "Content-Type": "application/json" } }));
      }
      setApp((previous) => ({ ...previous, offlinePacks: Array.from(new Set([...(previous.offlinePacks ?? []), ...categories])) }));
      registration.active?.postMessage({ type: "CACHE_APP_SHELL", urls: ["/", ...sameOriginAssets] });
      setToast(`${categories.length} vocabulary packs saved for offline access.`);
    } catch {
      setToast("Couldn't save offline content. Open Wordly online and try again.");
    } finally {
      setOfflineSaving(false);
    }
  }

  async function clearAppCache() {
    if (typeof window === "undefined" || !("caches" in window)) {
      setToast("Nothing to clear right now.");
      return;
    }
    const confirmed = true;
    if (!confirmed) return;
    setCacheClearing(true);
    try {
      const cacheNames = await caches.keys();
      const worldlyCaches = cacheNames.filter((name) => name.toLowerCase().includes("worldly"));
      await Promise.all(worldlyCaches.map((name) => caches.delete(name)));
      setApp((previous) => ({ ...previous, offlinePacks: [] }));
      setToast(worldlyCaches.length ? "Temporary files cleared." : "Nothing to clear.");
    } catch {
      setToast("Could not clear right now.");
    } finally {
      setCacheClearing(false);
    }
  }

  function updateRecallFromAttempt(word: VocabularyWord, correct: boolean, kind: QuizKind) {
    setApp((previous) => {
      const prior = previous.recallStats?.[word.id];
      const recallStats = { ...(previous.recallStats ?? {}) };
      recallStats[word.id] = {
        attempts: (prior?.attempts ?? 0) + 1,
        correct: (prior?.correct ?? 0) + (correct ? 1 : 0),
        streak: correct ? (prior?.streak ?? 0) + 1 : 0,
        lastOutcome: correct ? "correct" : "incorrect",
        lastReviewed: getLocalDateKey(),
      };
      const reviewSchedule = { ...(previous.reviewSchedule ?? {}) };
      reviewSchedule[word.id] = createNextReviewEntry(reviewSchedule[word.id], correct ? "good" : "again");
      const needsPractice = correct
        ? previous.needsPractice.filter((id) => id !== word.id)
        : previous.needsPractice.includes(word.id) ? previous.needsPractice : [...previous.needsPractice, word.id];
      const learned = correct && !previous.learned.includes(word.id) ? [...previous.learned, word.id] : previous.learned;
      const date = getLocalDateKey();
      const learningLog = correct && !previous.learningLog.includes(`${word.id}@${date}`)
        ? [...previous.learningLog, `${word.id}@${date}`] : previous.learningLog;
      void kind;
      return { ...previous, recallStats, reviewSchedule, needsPractice, learned, learningLog };
    });
  }

  function recordLearned(word: VocabularyWord, announce = true) {
    void performHaptic(app.preferences.haptics, "success");
    const today = getLocalDateKey();
    setApp((previous) => ({
      ...previous,
      learned: previous.learned.includes(word.id) ? previous.learned : [...previous.learned, word.id],
      learningLog: (previous.learningLog ?? []).includes(`${word.id}@${today}`) ? (previous.learningLog ?? []) : [...(previous.learningLog ?? []), `${word.id}@${today}`],
      knownTodayLog: (previous.knownTodayLog ?? []).includes(`${word.id}@${today}`) ? (previous.knownTodayLog ?? []) : [...(previous.knownTodayLog ?? []), `${word.id}@${today}`],
      needsPractice: previous.needsPractice.filter((id) => id !== word.id),
      reviewSchedule: previous.reviewSchedule?.[word.id] ? previous.reviewSchedule : {
        ...(previous.reviewSchedule ?? {}),
        [word.id]: { intervalDays: 1, ease: 2.35, repetitions: 0, dueDate: addDaysToLocalKey(1), lastGrade: "known" },
      },
    }));
    if (announce) showToast(`${word.word} marked as known`, "success", "bottom");
  }

  function unmarkLearned(word: VocabularyWord) {
    giveHaptic("light");
    const today = getLocalDateKey();
    setApp((previous) => ({
      ...previous,
      learned: previous.learned.filter((id) => id !== word.id),
      // Known marks are independent from the viewed-word daily discovery goal.
      // Keep learningLog as historical activity even if the learner undoes today's Known mark.
      knownTodayLog: (previous.knownTodayLog ?? []).filter((entry) => entry !== `${word.id}@${today}`),
      needsPractice: previous.needsPractice.includes(word.id) ? previous.needsPractice : [...previous.needsPractice, word.id],
    }));
    showToast(`${word.word} moved to revision`, "info", "bottom");
  }

  function addWordToCollection(collection: string, wordId: string) {
    setApp((previous) => {
      const existing = previous.collections[collection] ?? [];
      return { ...previous, collections: { ...previous.collections, [collection]: existing.includes(wordId) ? existing : [...existing, wordId] } };
    });
    setCollectionName(collection);
    setToast(`Added to ${collection}`);
    setModal(null);
    setCollectionWordId(null);
  }

  function createCollection(name: string, wordId?: string | null) {
    const clean = name.trim();
    if (!clean) return;
    setApp((previous) => {
      const current = previous.collections[clean] ?? [];
      const nextWords = wordId && !current.includes(wordId) ? [...current, wordId] : current;
      return { ...previous, collections: { ...previous.collections, [clean]: nextWords } };
    });
    setCollectionName(clean);
    setProfileView("collection");
    setModal(null);
    setCollectionWordId(null);
    setToast(wordId ? `Created ${clean} and added the word` : `${clean} collection created`);
  }

  function renameCollection(oldName: string, nextName: string) {
    const clean = nextName.trim();
    if (!clean) { setToast("Enter a collection name first"); return; }
    if (clean !== oldName && Object.prototype.hasOwnProperty.call(app.collections, clean)) { setToast("A collection with that name already exists"); return; }
    setApp((previous) => {
      const collections = { ...previous.collections };
      const words = collections[oldName] ?? [];
      delete collections[oldName];
      collections[clean] = words;
      return { ...previous, collections };
    });
    setCollectionName(clean);
    setModal(null);
    setToast("Collection renamed");
  }

  function deleteCollection(name: string) {
    setApp((previous) => {
      const collections = { ...previous.collections };
      delete collections[name];
      return { ...previous, collections };
    });
    const remaining = Object.keys(app.collections).filter((item) => item !== name);
    setCollectionName(remaining[0] ?? "");
    setProfileView("main");
    setModal(null);
    setToast("Collection deleted. Your saved words are unchanged.");
  }

  function getActiveVoiceModel(overrideId?: VoiceModelId) {
    const id = overrideId ?? app.voiceModel ?? "emma-us";
    return VOICE_MODELS.find((v) => v.id === id) ?? VOICE_MODELS[0]!;
  }

  function speakWithWebTts(word: VocabularyWord, rate: number, requestId: number, voiceOverride?: VoiceModelId) {
    if (typeof window === "undefined" || !("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window)) {
      if (speakRequestIdRef.current === requestId) { setAudioPlayingId(null); setTestingVoiceId(null); }
      showToast("Pronunciation audio isn't available on this device.", "error");
      return;
    }
    const model = getActiveVoiceModel(voiceOverride);
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(word.word);
    utterance.lang = model.lang;
    utterance.rate = Math.max(0.55, Math.min(1.15, rate < 0.85 ? rate : model.rate));
    utterance.pitch = model.pitch;
    try {
      const voices = window.speechSynthesis.getVoices();
      const matched = voices.find((v) => v.lang.toLowerCase() === model.lang.toLowerCase())
        ?? voices.find((v) => v.lang.toLowerCase().startsWith("en"));
      if (matched) utterance.voice = matched;
    } catch { /* fallback to default voice */ }
    utterance.onend = () => {
      if (speakRequestIdRef.current === requestId) {
        setAudioPlayingId((cur) => cur === word.id ? null : cur);
        setTestingVoiceId(null);
      }
    };
    utterance.onerror = () => {
      if (speakRequestIdRef.current === requestId) {
        setAudioPlayingId((cur) => cur === word.id ? null : cur);
        setTestingVoiceId(null);
      }
      showToast("Couldn't play pronunciation.", "error");
    };
    window.speechSynthesis.speak(utterance);
  }

  function speakWithTtsFallback(word: VocabularyWord, rate: number, requestId: number, voiceOverride?: VoiceModelId) {
    if (speakRequestIdRef.current !== requestId) return;
    const model = getActiveVoiceModel(voiceOverride);
    if (isNativeWordly()) {
      const nativeRate = Math.max(0.55, Math.min(1.15, rate < 0.85 ? rate : model.rate));
      void WordlySpeech.speak({ text: word.word, rate: nativeRate, pitch: model.pitch, lang: model.lang, voiceModel: model.id }).then(() => {
        if (speakRequestIdRef.current === requestId) {
          setAudioPlayingId((cur) => cur === word.id ? null : cur);
          setTestingVoiceId(null);
        }
      }).catch(() => {
        if (speakRequestIdRef.current !== requestId) return;
        speakWithWebTts(word, rate, requestId, voiceOverride);
      });
      return;
    }
    speakWithWebTts(word, rate, requestId, voiceOverride);
  }

  function testVoiceModel(modelId: VoiceModelId) {
    const model = getActiveVoiceModel(modelId);
    const requestId = ++speakRequestIdRef.current;
    if (audioPlayerRef.current) {
      audioPlayerRef.current.pause();
      audioPlayerRef.current = null;
    }
    setTestingVoiceId(model.id);
    speakWithTtsFallback({
      id: `voice-test-${model.id}`,
      word: model.sampleLine,
      pronunciation: "",
      english: "",
      hindi: "",
      example: "",
      synonyms: [],
      antonyms: [],
      category: "Everyday English",
      difficulty: "Beginner",
      daysAgo: 0,
      popularity: 100,
    }, model.rate, requestId, model.id);
  }

  async function applyAppIcon(iconId: AppIconId) {
    giveHaptic("light");
    updateApp({ appIcon: iconId });
    const preset = APP_ICON_PRESETS.find((item) => item.id === iconId);
    if (isNativeWordly()) {
      try {
        await WordlyIcon.setIcon({ iconId });
        showToast(`${preset?.label ?? "App"} icon applied`, "success");
        return;
      } catch {
        showToast("Icon saved — restart launcher if it takes a moment to refresh", "info");
        return;
      }
    }
    showToast(`${preset?.label ?? "App"} icon selected`, "success");
  }

  function speakWord(word: VocabularyWord, rate = 1) {
    if (typeof window === "undefined") return;
    const requestId = ++speakRequestIdRef.current;
    if (audioPlayerRef.current) {
      audioPlayerRef.current.pause();
      audioPlayerRef.current = null;
    }
    if ("speechSynthesis" in window) {
      try { window.speechSynthesis.cancel(); } catch { /* ignore */ }
    }
    if (isNativeWordly()) {
      void WordlySpeech.stopSpeaking().catch(() => undefined);
    }
    setAudioPlayingId(word.id);

    // Use the selected voice model immediately on native Android or when offline/custom voice is chosen.
    if (isNativeWordly() || (app.voiceModel && app.voiceModel !== "emma-us") || (typeof navigator !== "undefined" && !navigator.onLine)) {
      speakWithTtsFallback(word, rate, requestId);
      return;
    }

    void fetchPronunciationAudioUrl(word.word).then((audioUrl) => {
      if (speakRequestIdRef.current !== requestId) return;
      if (!audioUrl) {
        speakWithTtsFallback(word, rate, requestId);
        return;
      }
      try {
        const audio = new Audio(audioUrl);
        audio.playbackRate = Math.max(0.6, Math.min(1.15, rate));
        audioPlayerRef.current = audio;
        audio.onended = () => {
          if (audioPlayerRef.current === audio) audioPlayerRef.current = null;
          if (speakRequestIdRef.current === requestId) setAudioPlayingId((cur) => cur === word.id ? null : cur);
        };
        audio.onerror = () => {
          if (audioPlayerRef.current === audio) audioPlayerRef.current = null;
          speakWithTtsFallback(word, rate, requestId);
        };
        void audio.play().catch(() => {
          if (audioPlayerRef.current === audio) audioPlayerRef.current = null;
          speakWithTtsFallback(word, rate, requestId);
        });
      } catch {
        speakWithTtsFallback(word, rate, requestId);
      }
    }).catch(() => {
      speakWithTtsFallback(word, rate, requestId);
    });
  }

  function openAddCustomWord(prefillWord = "") {
    setCustomWordDraft(prefillWord);
    setCustomPronDraft("");
    setCustomMeaningDraft("");
    setCustomHindiDraft("");
    setCustomExampleDraft("");
    setCustomSynonymsDraft("");
    setCustomAntonymsDraft("");
    setCustomCategoryDraft("Everyday English");
    setCustomDifficultyDraft(app.level);
    setAddWordOpen(true);
  }

  async function autofillCustomWord() {
    const term = customWordDraft.trim();
    if (!term) {
      showToast("Type a word first", "error");
      return;
    }
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      showToast("Connect to internet to auto-fill, or type details manually", "error");
      return;
    }
    setCustomAutofillBusy(true);
    try {
      const details = await lookupCustomWordDetails(term);
      if (!details) {
        showToast("Couldn't find that word online. You can enter the meaning manually.", "error");
        return;
      }
      setCustomWordDraft(details.word);
      setCustomPronDraft(details.pronunciation);
      setCustomMeaningDraft(details.english);
      setCustomHindiDraft(details.hindi);
      setCustomExampleDraft(details.example);
      setCustomSynonymsDraft(details.synonyms.join(", "));
      setCustomAntonymsDraft(details.antonyms.join(", "));
      showToast("Word details filled", "success");
    } catch {
      showToast("Auto-fill failed. Enter the meaning manually.", "error");
    } finally {
      setCustomAutofillBusy(false);
    }
  }

  function saveCustomWord() {
    const cleanWord = customWordDraft.trim();
    const cleanMeaning = customMeaningDraft.trim();
    if (!cleanWord) { showToast("Enter a word first", "error"); return; }
    if (!cleanMeaning) { showToast("Enter the English meaning", "error"); return; }

    const slug = cleanWord.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const id = `custom-${slug || Date.now()}`;
    const formattedWord = cleanWord.charAt(0).toUpperCase() + cleanWord.slice(1);
    const parseList = (raw: string) => raw.split(",").map((s) => s.trim()).filter(Boolean).slice(0, 4);

    const newEntry: VocabularyWord = {
      id,
      word: formattedWord,
      pronunciation: customPronDraft.trim(),
      english: cleanMeaning,
      hindi: customHindiDraft.trim(),
      example: customExampleDraft.trim(),
      synonyms: parseList(customSynonymsDraft),
      antonyms: parseList(customAntonymsDraft),
      category: customCategoryDraft,
      difficulty: customDifficultyDraft,
      daysAgo: 0,
      popularity: 100,
    };

    setApp((prev) => {
      const existingCustom = (prev.customWords ?? []).filter((w) => w.id !== id);
      const savedNext = prev.saved.includes(id) ? prev.saved : [id, ...prev.saved];
      return {
        ...prev,
        customWords: [newEntry, ...existingCustom].slice(0, 300),
        saved: savedNext,
      };
    });
    awardExperience(`custom:${id}`, XP_AWARDS.discoverWord);
    setAddWordOpen(false);
    showToast(`Added "${formattedWord}" to your words`, "success");
  }

  function deleteCustomWord(wordId: string) {
    setApp((prev) => ({
      ...prev,
      customWords: (prev.customWords ?? []).filter((w) => w.id !== wordId),
      saved: prev.saved.filter((id) => id !== wordId),
    }));
    setModalWord(null);
    showToast("Custom word removed", "success");
  }

  function handleFlashcardGrade(word: VocabularyWord, gotIt: boolean) {
    const today = getLocalDateKey();
    const grade: ReviewGrade = gotIt ? "good" : "again";
    setApp((prev) => {
      const currentStat = prev.recallStats?.[word.id] ?? { attempts: 0, correct: 0, streak: 0 };
      const nextStat: RecallStat = {
        attempts: currentStat.attempts + 1,
        correct: currentStat.correct + (gotIt ? 1 : 0),
        streak: gotIt ? currentStat.streak + 1 : 0,
        lastPracticed: today,
      };
      const nextSchedule = createNextReviewEntry(prev.reviewSchedule?.[word.id], grade);
      const nextLearned = gotIt && !prev.learned.includes(word.id) ? [...prev.learned, word.id] : prev.learned;
      const nextNeeds = gotIt
        ? prev.needsPractice.filter((id) => id !== word.id)
        : prev.needsPractice.includes(word.id) ? prev.needsPractice : [...prev.needsPractice, word.id];
      const logEntry = `${word.id}@${today}`;
      const nextLog = gotIt && !(prev.learningLog ?? []).includes(logEntry)
        ? [...(prev.learningLog ?? []), logEntry]
        : (prev.learningLog ?? []);
      return {
        ...prev,
        recallStats: { ...(prev.recallStats ?? {}), [word.id]: nextStat },
        reviewSchedule: { ...(prev.reviewSchedule ?? {}), [word.id]: nextSchedule },
        learned: nextLearned,
        needsPractice: nextNeeds,
        learningLog: nextLog,
      };
    });
  }

  async function createShareCard(word: VocabularyWord, format: ShareCardFormat = shareCardFormat) {
    setShareCardBusy(true);
    try {
      const oled = app.theme === "oled";
      const dark = oled || app.theme === "dark" || (app.theme === "system" && systemDark);
      const accentObj = ACCENT_THEMES.find((item) => item.id === app.accentTheme) ?? ACCENT_THEMES[0]!;
      const bgObj = REEL_BACKGROUNDS.find((item) => item.id === app.reelBackground) ?? REEL_BACKGROUNDS[0]!;
      const result = await generateAndShareWordCard(
        word,
        {
          background: oled ? "#000000" : dark ? bgObj.dark : bgObj.light,
          accent: dark ? accentObj.dark : accentObj.light,
          accentSoft: dark ? accentObj.softDark : accentObj.softLight,
          isDark: dark,
          isOled: oled,
          showHindi: app.preferences.hindi,
          showExample: app.preferences.examples,
        },
        format,
      );
      showToast(result.message, result.ok ? "success" : "error");
    } finally {
      setShareCardBusy(false);
    }
  }

  async function exportPersonalBackup() {
    setBackupBusy(true);
    try {
      const journalEntries = readStoredJournalEntries();
      const payload = buildWordlyBackup(app, SETTINGS_VERSION, journalEntries, searchHistory);
      const { shared } = await downloadOrShareBackupFile(payload, todayKey);
      showToast(shared ? "Backup shared" : `Saved wordly-backup-${todayKey}.json`, "success");
    } catch {
      showToast("Could not export backup.", "error");
    } finally {
      setBackupBusy(false);
    }
  }

  async function importPersonalBackup(file: File) {
    setBackupBusy(true);
    try {
      const rawText = await file.text();
      const result = parseWordlyBackup(rawText);
      if (!result.ok) {
        showToast(result.error, "error");
        return;
      }
      const imported = result.data.appState as Partial<AppState>;
      const ownerId = authUser?.uid ?? "guest";
      const storageKey = getStateStorageKey(ownerId);
      const merged: AppState = {
        ...DEFAULT_STATE,
        ...app,
        ...imported,
        preferences: { ...DEFAULT_PREFERENCES, ...(app.preferences ?? {}), ...(imported.preferences ?? {}) },
      };
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(merged));
      } catch { /* ignore storage quota */ }
      setApp(readInitialState(storageKey));

      if (result.data.journalEntries.length > 0) {
        writeStoredJournalEntries(result.data.journalEntries);
      }
      if (result.data.searchHistory.length > 0) {
        setSearchHistory(result.data.searchHistory);
        try {
          window.localStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(result.data.searchHistory));
        } catch { /* optional */ }
      }
      showToast("Backup restored successfully", "success");
    } catch {
      showToast("Could not read that backup file.", "error");
    } finally {
      setBackupBusy(false);
    }
  }

  function scrollToPageTop() {
    const scrollElement = mainContentRef.current;
    scrollElement?.scrollTo({ top: 0, behavior: "smooth" });
  }

  function stopSpeechRecognitionSafely() {
    if (isNativeWordly()) {
      void WordlySpeech.stopListening().catch(() => undefined);
    }
    const recognition = speechRecognitionRef.current;
    // Clear the ref first. Some browser implementations throw InvalidStateError
    // when stop() is called after a recognition session has already ended.
    speechRecognitionRef.current = null;
    if (!recognition) return;
    try { recognition.stop(); } catch { /* an already-ended session is already stopped */ }
  }

  const saveSearchTerm = useCallback((rawTerm: string) => {
    const clean = rawTerm.trim();
    if (clean.length < 2) return;
    setSearchHistory((prev) => {
      const next = [clean, ...prev.filter((item) => item.toLowerCase() !== clean.toLowerCase())].slice(0, 8);
      try { window.localStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(next)); } catch { /* optional */ }
      return next;
    });
  }, []);

  const dismissActiveKeyboard = useCallback(() => {
    setExploreSearchFocused(false);
    exploreSearchInputRef.current?.blur();
    if (typeof document !== "undefined") {
      const active = document.activeElement;
      if (active instanceof HTMLElement && (active.tagName === "INPUT" || active.tagName === "TEXTAREA" || active.isContentEditable)) {
        active.blur();
      }
      document.documentElement.classList.remove("worldly-keyboard-open");
      window.setTimeout(() => {
        const laterActive = document.activeElement;
        if (laterActive instanceof HTMLElement && (laterActive.tagName === "INPUT" || laterActive.tagName === "TEXTAREA")) {
          laterActive.blur();
        }
        document.documentElement.classList.remove("worldly-keyboard-open");
      }, 20);
    }
  }, []);

  const openRelatedWord = useCallback((rawTerm: string) => {
    dismissActiveKeyboard();
    const clean = rawTerm.trim();
    if (!clean) return;
    const lower = clean.toLowerCase();
    const localMatch = wordCatalogue.find(
      (item) => item.word.toLowerCase() === lower || item.id.toLowerCase() === lower,
    );
    if (localMatch) {
      setSynonymLookup({ term: localMatch.word, loading: false, word: localMatch });
      return;
    }
    setSynonymLookup({ term: clean, loading: true, word: null });
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      setSynonymLookup({ term: clean, loading: false, word: null, note: "Connect to the internet to look up this word." });
      return;
    }
    void lookupCustomWordDetails(clean).then((details) => {
      setSynonymLookup((cur) => {
        if (!cur || cur.term.toLowerCase() !== lower) return cur;
        if (!details) return { term: clean, loading: false, word: null, note: "No quick definition found for this word." };
        const lookupWord: VocabularyWord = {
          id: `lookup-${lower.replace(/[^a-z0-9]+/g, "-")}`,
          word: details.word,
          pronunciation: details.pronunciation,
          english: details.english,
          hindi: details.hindi,
          example: details.example,
          synonyms: details.synonyms,
          antonyms: details.antonyms,
          category: "Everyday English",
          difficulty: "Intermediate",
          daysAgo: 0,
          popularity: 80,
        };
        return { term: details.word, loading: false, word: lookupWord };
      });
    }).catch(() => {
      setSynonymLookup((cur) => cur && cur.term.toLowerCase() === lower ? { term: clean, loading: false, word: null, note: "Couldn't load definition right now." } : cur);
    });
  }, [wordCatalogue, dismissActiveKeyboard]);

  const clearExploreState = useCallback(() => {
    exploreSearchCloseGuardRef.current = Date.now();
    exploreSearchInputRef.current?.blur();
    setExploreQuery("");
    setExploreCategory(null);
    setExploreDropId(null);
    setExploreCompareOpen(false);
    setExploreComparePair(null);
    setExploreCustomOnly(false);
    setExploreDifficulty("All levels");
    setRecentOnly(false);
    setOnlineSearchResults([]);
    setOnlineSearchBusy(false);
    setExploreSearchOpen(false);
  }, []);

  const openExploreSearch = useCallback(() => {
    if (Date.now() - exploreSearchCloseGuardRef.current < 320) return;
    setExploreSearchOpen(true);
    exploreSearchInputRef.current?.focus();
  }, []);

  const closeExploreSearch = useCallback((clearQuery = true) => {
    exploreSearchCloseGuardRef.current = Date.now();
    exploreSearchInputRef.current?.blur();
    dismissActiveKeyboard();
    setExploreSearchOpen(false);
    if (clearQuery) setExploreQuery("");
  }, [dismissActiveKeyboard]);

  // Tapping anywhere on empty space outside the search bar & results closes search cleanly.
  useEffect(() => {
    if (!exploreSearchOpen || tab !== "Explore") return;
    const handleOutsidePointer = (event: PointerEvent) => {
      const wrap = exploreSearchWrapRef.current;
      const target = event.target as Node | null;
      if (wrap && target && wrap.contains(target)) return;
      closeExploreSearch(true);
    };
    document.addEventListener("pointerdown", handleOutsidePointer, true);
    return () => document.removeEventListener("pointerdown", handleOutsidePointer, true);
  }, [exploreSearchOpen, tab, closeExploreSearch]);

  const resetTabScrollMemory = useCallback((targetTab: MainTab) => {
    const prefix = `${targetTab}|`;
    for (const key of Array.from(nestedScrollPositions.current.keys())) {
      if (key.startsWith(prefix)) nestedScrollPositions.current.delete(key);
    }
    nestedViewHistory.current = nestedViewHistory.current.filter((key) => !key.startsWith(prefix));
  }, []);

  const clearPracticeSubViews = useCallback(() => {
    stopSpeechRecognitionSafely();
    setConversationPracticeOpen(false);
    setSentenceBuilderOpen(false);
    setVocabularyJournalOpen(false);
    setFlashcardsOpen(false);
    setWordCompareOpen(false);
    setWordCompareInitialPair(null);
    setMicroStoryOpen(false);
    setPronunciationListening(false);
    setPronunciationWord(null);
    setPronunciationTranscript("");
    setReviewMode(null);
    setReviewQueue([]);
    setReviewIndex(0);
    setReviewRevealed(false);
    setActiveQuiz(null);
    setQuizQuestions([]);
    setQuizChoices([]);
    setQuizIndex(0);
    setQuizSelected(null);
    setQuizCompleted(false);
  }, []);

  function selectTab(nextTab: MainTab, fromBack = false) {
    // Switching sections via bottom nav has NO haptic and loads the destination from top.
    const leavingExplore = tab === "Explore" && nextTab !== "Explore";
    if (leavingExplore) clearExploreState();
    if (!fromBack) {
      resetTabScrollMemory(nextTab);
      if (nextTab === "Home") {
        tabHistoryRef.current = ["Home"];
      } else {
        const filtered = tabHistoryRef.current.filter((item) => item !== nextTab);
        if (filtered[0] !== "Home") filtered.unshift("Home");
        filtered.push(nextTab);
        tabHistoryRef.current = filtered;
      }
    }
    const reTappedExplore = !fromBack && tab === "Explore" && nextTab === "Explore";
    setTab(nextTab);
    setProfileView("main");
    setSettingsCategory(null);
    setSettingsDocument(null);
    setStreakSheetOpen(false);
    setDailyGoalCompleteOpen(false);
    setModal(null);
    if (nextTab !== "Explore") {
      setExploreCategory(null);
      setExploreDropId(null);
      setExploreCompareOpen(false);
      setExploreComparePair(null);
    }
    if (reTappedExplore) {
      setExploreCategory(null);
      setExploreDropId(null);
      setExploreCompareOpen(false);
      setExploreComparePair(null);
      setExploreCustomOnly(false);
      mainContentRef.current?.scrollTo({ top: 0, behavior: "auto" });
      openExploreSearch();
    }
    if (nextTab === "Practice" || tab === "Practice") {
      clearPracticeSubViews();
    }
  }

  const handleGlobalBack = useCallback((): boolean => {
    // Close topmost option picker / overlays / modals first
    if (typeof window !== "undefined" && window.__wordlyClosePicker?.()) {
      giveHaptic("light");
      return true;
    }
    if (appUpdateAvailable) {
      if (!appUpdateApplying) {
        giveHaptic("light");
        if (isNativeWordly()) nativeUpdateDismissedVersionRef.current = nativeUpdateInfo?.versionCode ?? null;
        else updatePromptDismissedRef.current = true;
        setAppUpdateAvailable(false);
      }
      return true;
    }
    if (updateCheckDialog.open) {
      if (!updateCheckDialog.checking) {
        giveHaptic("light");
        setUpdateCheckDialog({ open: false, checking: false, result: null });
      }
      return true;
    }
    if (unlockedMilestoneDialog) { giveHaptic("light"); setUnlockedMilestoneDialog(null); return true; }
    if (levelUpRank) { giveHaptic("light"); setLevelUpRank(null); return true; }
    if (deleteAccountDialogOpen && !accountActionBusy) { giveHaptic("light"); setDeleteAccountDialogOpen(false); return true; }
    if (dailyGoalCompleteOpen) { giveHaptic("light"); setDailyGoalCompleteOpen(false); return true; }
    if (widgetWelcomeOpen) { giveHaptic("light"); setWidgetWelcomeOpen(false); return true; }
    if (streakSheetOpen) { triggerStreakCloseWithFlare(); return true; }
    if (synonymLookup) { giveHaptic("light"); setSynonymLookup(null); return true; }
    if (milestoneSheet) { giveHaptic("light"); setMilestoneSheet(null); return true; }
    if (practiceSheet) { giveHaptic("light"); setPracticeSheet(null); return true; }
    if (addWordOpen) { giveHaptic("light"); setAddWordOpen(false); return true; }
    if (confirmAction) { giveHaptic("light"); setConfirmAction(null); return true; }
    if (avatarPickerOpen) { giveHaptic("light"); setAvatarPickerOpen(false); return true; }
    if (exploreSearchOpen) { giveHaptic("light"); closeExploreSearch(true); return true; }
    if (modalWord) { giveHaptic("light"); setModalWord(null); return true; }
    if (expandedReelWordId) { giveHaptic("light"); setExpandedReelWordId(null); return true; }
    if (modal) { giveHaptic("light"); setModal(null); return true; }

    // Step back within current tab sub-screens (preserving parent scroll position!)
    if (tab === "Profile") {
      if (profileView === "settings") {
        if (settingsDocument) { giveHaptic("light"); setSettingsDocument(null); return true; }
        if (settingsCategory === "levels" && levelsReturnToProfile) {
          giveHaptic("light");
          setLevelsReturnToProfile(false);
          setSettingsCategory(null);
          setProfileView("main");
          return true;
        }
        if (settingsCategory) { giveHaptic("light"); setSettingsCategory(null); return true; }
        giveHaptic("light"); setProfileView("main"); return true;
      }
      if (profileView !== "main") {
        giveHaptic("light"); setProfileView("main"); return true;
      }
    }
    if (tab === "Explore") {
      if (exploreCompareOpen) { giveHaptic("light"); setExploreCompareOpen(false); setExploreComparePair(null); return true; }
      if (exploreDropId) { giveHaptic("light"); setExploreDropId(null); return true; }
      if (exploreCategory) { giveHaptic("light"); setExploreCategory(null); setExploreDifficulty("All levels"); return true; }
      if (exploreCustomOnly) { giveHaptic("light"); setExploreCustomOnly(false); return true; }
      if (exploreQuery.trim() || exploreDifficulty !== "All levels" || recentOnly) {
        giveHaptic("light"); clearExploreState(); return true;
      }
    }
    if (tab === "Practice") {
      if (conversationPracticeOpen) { giveHaptic("light"); setConversationPracticeOpen(false); return true; }
      if (sentenceBuilderOpen) { giveHaptic("light"); setSentenceBuilderOpen(false); return true; }
      if (wordCompareOpen) { giveHaptic("light"); setWordCompareOpen(false); setWordCompareInitialPair(null); return true; }
      if (microStoryOpen) { giveHaptic("light"); setMicroStoryOpen(false); return true; }
      if (flashcardsOpen) { giveHaptic("light"); setFlashcardsOpen(false); return true; }
      if (vocabularyJournalOpen) { giveHaptic("light"); setVocabularyJournalOpen(false); return true; }
      if (pronunciationWord) { giveHaptic("light"); stopSpeechRecognitionSafely(); setPronunciationListening(false); setPronunciationWord(null); setPronunciationTranscript(""); return true; }
      if (reviewMode) { giveHaptic("light"); setReviewMode(null); return true; }
      if (activeQuiz) { giveHaptic("light"); setActiveQuiz(null); setQuizCompleted(false); return true; }
    }

    // Step back across previously visited tabs until we reach Home reel
    if (tab !== "Home") {
      giveHaptic("light");
      const stack = tabHistoryRef.current;
      if (stack.length > 1 && stack[stack.length - 1] === tab) {
        stack.pop();
      }
      const prevTab = stack[stack.length - 1] ?? "Home";
      if (tab === "Explore") clearExploreState();
      setTab(prevTab);
      setProfileView("main");
      setSettingsCategory(null);
      setSettingsDocument(null);
      return true;
    }

    // Already on Home reel with no modals open -> return false so Android exits the app cleanly.
    return false;
  }, [
    appUpdateAvailable, appUpdateApplying, nativeUpdateInfo,
    updateCheckDialog.open, updateCheckDialog.checking,
    unlockedMilestoneDialog, levelUpRank, deleteAccountDialogOpen, accountActionBusy, dailyGoalCompleteOpen,
    widgetWelcomeOpen, streakSheetOpen, confirmAction, avatarPickerOpen, levelsReturnToProfile, exploreSearchOpen, closeExploreSearch, modalWord, expandedReelWordId, modal,
    tab, profileView, settingsDocument, settingsCategory, exploreCategory, exploreDropId, exploreCompareOpen, exploreCustomOnly, exploreQuery,
    exploreDifficulty, recentOnly, conversationPracticeOpen, sentenceBuilderOpen,
    vocabularyJournalOpen, flashcardsOpen, wordCompareOpen, microStoryOpen, addWordOpen, synonymLookup, practiceSheet, milestoneSheet, pronunciationWord, reviewMode, activeQuiz,
    giveHaptic, clearExploreState,
  ]);

  useEffect(() => {
    const win = window as unknown as { __wordlyHandleBack?: () => boolean };
    win.__wordlyHandleBack = handleGlobalBack;
    return () => {
      if (win.__wordlyHandleBack === handleGlobalBack) delete win.__wordlyHandleBack;
    };
  }, [handleGlobalBack]);

  function finishOnboarding() {
    const name = nameInput.trim();
    if (!name) return;
    const focusCategories = selectedFocus.flatMap((focus) => FOCUS_CATEGORY_MAP[focus] ?? []);
    const wordNeedCategories = selectedWordNeeds.flatMap((need) => WORD_NEED_CATEGORY_MAP[need] ?? []);
    const inferredInterests = Array.from(new Set([...selectedCategories, ...focusCategories, ...wordNeedCategories])).slice(0, 8);
    setApp((current) => ({
      ...current,
      name,
      interests: inferredInterests.length ? inferredInterests : ["Everyday English", "Communication & Speaking"],
      learningFocus: selectedFocus.length ? selectedFocus : ["Everyday conversations"],
      struggles: [],
      learningStyle: selectedLearningStyle,
      wordNeeds: selectedWordNeeds,
      level: selectedWordLevel,
      dailyGoal,
      preferences: { ...onboardPrefs, haptics: app.preferences.haptics },
    }));
    setOnboarded(true);
    setTab("Home");
    const ownerId = authUser?.uid ?? "guest";
    try {
      window.localStorage.setItem(getOnboardingStorageKey(ownerId), "yes");
    } catch { /* in-memory flow continues */ }
    setStreakSheetOpen(false);
  }

  function closeDialogAnimated(kind: "streak" | "widget" | "levelup" | "milestone-win" | "goal" | "delete", finish: () => void, durationMs = 200) {
    if (closingDialog === kind) return;
    if (dialogCloseTimerRef.current !== null) window.clearTimeout(dialogCloseTimerRef.current);
    setClosingDialog(kind);
    dialogCloseTimerRef.current = window.setTimeout(() => {
      dialogCloseTimerRef.current = null;
      setClosingDialog(null);
      finish();
    }, durationMs);
  }

  const handleStreakFlareArrive = useCallback(() => {
    if (streakHitTimerRef.current !== null) window.clearTimeout(streakHitTimerRef.current);
    setStreakBoxHit(true);
    streakHitTimerRef.current = window.setTimeout(() => {
      setStreakBoxHit(false);
      streakHitTimerRef.current = null;
    }, 520);
  }, []);

  const handleStreakFlareDone = useCallback(() => {
    setStreakFlareActive(false);
  }, []);

  function triggerStreakCloseWithFlare() {
    if (closingDialog === "streak") return;
    giveHaptic("light");
    if (streakFlareTimerRef.current !== null) window.clearTimeout(streakFlareTimerRef.current);
    if (streakHitTimerRef.current !== null) window.clearTimeout(streakHitTimerRef.current);
    setStreakBoxHit(false);
    setStreakFlareKey((k) => k + 1);
    setStreakFlareActive(true);
    closeDialogAnimated("streak", () => setStreakSheetOpen(false), 260);
  }

  function animateOnboardingTap(_element: HTMLElement) {
    // Pure tactile haptic only — smooth CSS animations handle press/select transitions cleanly.
    void performHaptic(app.preferences.haptics !== false, "light");
  }

  function showWord(word: VocabularyWord) {
    try {
      if (!word || typeof word.word !== "string" || !word.word.trim()) return;
      const safeId = typeof word.id === "string" && word.id.trim()
        ? word.id
        : word.word.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "word";
      const safeWord: VocabularyWord = {
        ...word,
        id: safeId,
        word: word.word.trim(),
        english: typeof word.english === "string" ? word.english : "",
        hindi: typeof word.hindi === "string" ? word.hindi : "",
        pronunciation: typeof word.pronunciation === "string" ? word.pronunciation : "",
        example: typeof word.example === "string" ? word.example : "",
        synonyms: Array.isArray(word.synonyms) ? word.synonyms.filter((item): item is string => typeof item === "string") : [],
        antonyms: Array.isArray(word.antonyms) ? word.antonyms.filter((item): item is string => typeof item === "string") : [],
        category: word.category ?? "Everyday English",
        difficulty: word.difficulty ?? "Intermediate",
      };
      // Open the card FIRST so no downstream state/keyboard/network issue can ever block it.
      wordDetailOpenedAtRef.current = Date.now();
      setModalWord(safeWord);
      try {
        dismissActiveKeyboard();
      } catch { /* keyboard dismissal is best-effort */ }
      try {
        setApp((previous) => {
          const discovered = Array.isArray(previous.discovered) ? previous.discovered : [];
          const xpAwardLog = Array.isArray(previous.xpAwardLog) ? previous.xpAwardLog : [];
          const prevTerms = Array.isArray(previous.discoveredTerms) ? previous.discoveredTerms : [];
          const eventId = `word:${safeWord.id}`;
          const alreadyDiscovered = discovered.includes(safeWord.id);
          const alreadyAwarded = xpAwardLog.includes(eventId);
          const terms = Array.from(new Set(
            [...prevTerms, safeWord.word, ...safeWord.synonyms]
              .map((term) => String(term ?? "").toLowerCase().trim())
              .filter(Boolean),
          ));
          if (alreadyDiscovered && alreadyAwarded && terms.length === prevTerms.length) return previous;
          return {
            ...previous,
            discovered: alreadyDiscovered ? discovered : [...discovered, safeWord.id],
            discoveredTerms: terms,
            totalDiscovered: alreadyDiscovered ? (previous.totalDiscovered ?? 0) : (previous.totalDiscovered ?? 0) + 1,
            xp: alreadyDiscovered || alreadyAwarded ? (previous.xp ?? 0) : (previous.xp ?? 0) + XP_AWARDS.discoverWord,
            xpAwardLog: alreadyDiscovered || alreadyAwarded ? xpAwardLog : [...xpAwardLog, eventId].slice(-10000),
          };
        });
      } catch { /* progress bookkeeping never blocks word details */ }
      const needsEnrich = !safeWord.hindi || !safeWord.example || safeWord.english.includes("— tap to load");
      if (needsEnrich && (typeof navigator === "undefined" || navigator.onLine !== false)) {
        try {
          void lookupCustomWordDetails(safeWord.word).then((details) => {
            if (!details) return;
            const dSyns = Array.isArray(details.synonyms) ? details.synonyms : [];
            const dAnts = Array.isArray(details.antonyms) ? details.antonyms : [];
            const enriched: VocabularyWord = {
              ...safeWord,
              pronunciation: details.pronunciation || safeWord.pronunciation,
              english: details.english || safeWord.english,
              hindi: details.hindi || safeWord.hindi,
              example: details.example || safeWord.example,
              synonyms: dSyns.length ? dSyns : safeWord.synonyms,
              antonyms: dAnts.length ? dAnts : safeWord.antonyms,
            };
            setModalWord((cur) => (cur?.id === safeWord.id ? enriched : cur));
            setApp((prev) => ({
              ...prev,
              remoteWords: mergeVocabularyWords([enriched], Array.isArray(prev.remoteWords) ? prev.remoteWords : []).slice(0, 600),
            }));
          }).catch(() => undefined);
        } catch { /* enrichment is optional */ }
      }
    } catch (error) {
      console.error("Failed to open word details:", error);
      showToast("Couldn't open word details — please try again", "error");
    }
  }

  function openWordFromTap(word: VocabularyWord) {
    const now = Date.now();
    const id = word?.id || word?.word || "";
    if (lastWordOpenFiredRef.current.wordId === id && now - lastWordOpenFiredRef.current.time < 280) {
      return;
    }
    lastWordOpenFiredRef.current = { wordId: id, time: now };
    giveHaptic("light");
    showWord(word);
  }

  function getWordTapProps(word: VocabularyWord) {
    return {
      onPointerDown: (event: React.PointerEvent<HTMLElement>) => {
        event.stopPropagation();
        wordOpenPointerRef.current = {
          x: event.clientX,
          y: event.clientY,
          time: Date.now(),
          wordId: word.id,
        };
      },
      onPointerUp: (event: React.PointerEvent<HTMLElement>) => {
        const start = wordOpenPointerRef.current;
        wordOpenPointerRef.current = null;
        if (!start || start.wordId !== word.id) return;
        const moved = Math.hypot(event.clientX - start.x, event.clientY - start.y);
        if (moved < 12 && Date.now() - start.time < 500) {
          event.stopPropagation();
          openWordFromTap(word);
        }
      },
      onPointerCancel: () => {
        wordOpenPointerRef.current = null;
      },
      onClick: (event: React.MouseEvent<HTMLElement>) => {
        event.stopPropagation();
        openWordFromTap(word);
      },
    };
  }

  function enrichReelWord(word: VocabularyWord) {
    if (!word?.id || reelEnrichedRequestedRef.current.has(word.id)) return;
    const safeSyns = Array.isArray(word.synonyms) ? word.synonyms : [];
    const safeAnts = Array.isArray(word.antonyms) ? word.antonyms : [];
    const needsDict = !word.hindi || !word.example || (word.english ?? "").includes("— tap to load");
    const needsRels = safeSyns.length === 0 || safeAnts.length === 0;
    if (!needsDict && !needsRels) {
      reelEnrichedRequestedRef.current.add(word.id);
      return;
    }
    if (typeof navigator !== "undefined" && navigator.onLine === false) return;
    reelEnrichedRequestedRef.current.add(word.id);

    if (needsDict) {
      try {
        void lookupCustomWordDetails(word.word).then((details) => {
          if (!details) return;
          const dSyns = Array.isArray(details.synonyms) ? details.synonyms : [];
          const dAnts = Array.isArray(details.antonyms) ? details.antonyms : [];
          setReelEnrichedWords((prev) => {
            const cur = prev[word.id] ?? word;
            const merged: VocabularyWord = {
              ...cur,
              pronunciation: details.pronunciation || cur.pronunciation,
              english: details.english || cur.english,
              hindi: details.hindi || cur.hindi,
              example: details.example || cur.example,
              synonyms: dSyns.length ? dSyns : (Array.isArray(cur.synonyms) ? cur.synonyms : []),
              antonyms: dAnts.length ? dAnts : (Array.isArray(cur.antonyms) ? cur.antonyms : []),
            };
            return { ...prev, [word.id]: merged };
          });
        }).catch(() => undefined);
      } catch { /* optional enrichment */ }
    }

    if (needsRels) {
      try {
        void fetchWordRelations(word.word, safeSyns.length === 0, safeAnts.length === 0).then((rels) => {
          if (!rels) return;
          const fSyns = Array.isArray(rels.synonyms) ? rels.synonyms : [];
          const fAnts = Array.isArray(rels.antonyms) ? rels.antonyms : [];
          if (!fSyns.length && !fAnts.length) return;
          setReelEnrichedWords((prev) => {
            const cur = prev[word.id] ?? word;
            return {
              ...prev,
              [word.id]: {
                ...cur,
                synonyms: (Array.isArray(cur.synonyms) && cur.synonyms.length) ? cur.synonyms : fSyns,
                antonyms: (Array.isArray(cur.antonyms) && cur.antonyms.length) ? cur.antonyms : fAnts,
              },
            };
          });
        }).catch(() => undefined);
      } catch { /* optional enrichment */ }
    }
  }

  // Keep tap frame 100% pure for buttery 120fps expand/collapse; defer bookkeeping until after glide settles.
  const toggleReelWordExpandRef = useRef<(word: VocabularyWord) => void>(() => undefined);
  toggleReelWordExpandRef.current = (word: VocabularyWord) => {
    const now = Date.now();
    const id = word?.id || word?.word || "";
    if (lastWordOpenFiredRef.current.wordId === `reel:${id}` && now - lastWordOpenFiredRef.current.time < 220) {
      return;
    }
    lastWordOpenFiredRef.current = { wordId: `reel:${id}`, time: now };
    giveHaptic("light");
    const willExpand = expandedReelWordId !== word.id;
    setExpandedReelWordId(willExpand ? word.id : null);

    if (reelExpandSideEffectTimerRef.current !== null) {
      window.clearTimeout(reelExpandSideEffectTimerRef.current);
      reelExpandSideEffectTimerRef.current = null;
    }
    if (willExpand) {
      const targetWord = reelEnrichedWords[word.id] ?? word;
      reelExpandSideEffectTimerRef.current = window.setTimeout(() => {
        reelExpandSideEffectTimerRef.current = null;
        try {
          recordReelWordView(targetWord);
        } catch { /* best-effort progress log */ }
        enrichReelWord(targetWord);
      }, 420);
    }
  };

  const handleReelToggleStable = useCallback((word: VocabularyWord) => {
    toggleReelWordExpandRef.current(word);
  }, []);

  const handleReelDoubleTapRef = useRef<(event: React.MouseEvent<HTMLElement>, word: VocabularyWord) => void>(() => undefined);
  handleReelDoubleTapRef.current = (event, word) => handleSlideDoubleTap(event, word);
  const handleReelDoubleTapStable = useCallback((event: React.MouseEvent<HTMLElement>, word: VocabularyWord) => {
    handleReelDoubleTapRef.current(event, word);
  }, []);

  const handleReelSpeakRef = useRef<(word: VocabularyWord, rate: number) => void>(() => undefined);
  handleReelSpeakRef.current = (word, rate) => speakWord(word, rate);
  const handleReelSpeakStable = useCallback((word: VocabularyWord, rate: number) => {
    handleReelSpeakRef.current(word, rate);
  }, []);

  const handleReelRelatedRef = useRef<(term: string) => void>(() => undefined);
  handleReelRelatedRef.current = (term) => openRelatedWord(term);
  const handleReelRelatedStable = useCallback((term: string) => {
    handleReelRelatedRef.current(term);
  }, []);

  function shuffleItems<T,>(items: T[]) {
    const shuffled = [...items];
    for (let index = shuffled.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(Math.random() * (index + 1));
      const current = shuffled[index] as T;
      shuffled[index] = shuffled[swapIndex] as T;
      shuffled[swapIndex] = current;
    }
    return shuffled;
  }

  function getQuizAnswer(kind: QuizKind, question: VocabularyWord) {
    if (kind === "hindi" || kind === "fill") return question.word;
    if (kind === "match") return question.hindi;
    return question.english;
  }

  function buildQuizChoices(kind: QuizKind, question: VocabularyWord, wordPool: VocabularyWord[]) {
    const answer = getQuizAnswer(kind, question);
    const distractors = shuffleItems(wordPool.filter((word) => word.id !== question.id))
      .slice(0, 3)
      .map((word) => kind === "hindi" || kind === "fill" ? word.word : kind === "match" ? word.hindi : word.english);
    return shuffleItems([answer, ...distractors]);
  }

  function beginQuiz(kind: QuizKind) {
    if (kind === "daily" && app.quizHistory.some((entry) => entry.date === todayKey && entry.kind === "daily")) {
      setToast("You've completed today's vocabulary test. Come back tomorrow.");
      return;
    }
    const nextNonce = quizRunNonce + 1;
    setQuizRunNonce(nextNonce);
    const quizSeed = `${learnerProfileId}:${todayKey}:${kind}:${nextNonce}`;
    const dailyFallback = seededShuffle(feedWords, `${learnerProfileId}:${todayKey}:quiz-fallback`).slice(0, 16);
    const todayLearningPool = mergeVocabularyWords(dailyPracticeWords, reelWords, dailyFallback);
    let pool = kind === "daily"
      ? todayLearningPool.slice(0, 14)
      : kind === "revision" && dueReviewWords.length
        ? dueReviewWords
        : kind === "revision" && (app.needsPractice.length || app.saved.length)
          ? todayLearningPool.filter((word) => app.needsPractice.includes(word.id) || app.saved.includes(word.id))
          : todayLearningPool;
    if (kind === "hindi" || kind === "match") pool = pool.filter((word) => Boolean(word.hindi.trim()));
    if (kind === "fill") pool = pool.filter((word) => Boolean(word.example.trim()));
    if (pool.length < 4) {
      const backupPool = wordCatalogue.filter((word) =>
        (kind !== "hindi" && kind !== "match" || Boolean(word.hindi.trim())) &&
        (kind !== "fill" || Boolean(word.example.trim()))
      );
      pool = mergeVocabularyWords(pool, seededShuffle(backupPool, `${quizSeed}:backup`)).slice(0, 12);
    }
    if (!pool.length) {
      setToast("Today's word set is still being prepared. Please reopen Practice.");
      return;
    }
    const questions = seededShuffle(pool, `${quizSeed}:questions`).slice(0, Math.min(5, pool.length));
    setQuizQuestions(questions);
    setQuizChoices(questions.map((question, qIdx) => {
      const answer = getQuizAnswer(kind, question);
      const distractors = seededShuffle(
        pool.filter((word) => word.id !== question.id),
        `${quizSeed}:q${qIdx}:distractors`,
      )
        .slice(0, 3)
        .map((word) => kind === "hindi" || kind === "fill" ? word.word : kind === "match" ? word.hindi : word.english);
      return seededShuffle([answer, ...distractors], `${quizSeed}:q${qIdx}:order`);
    }));
    setQuizIndex(0); setQuizScore(0);
    setQuizSelected(null); setQuizCompleted(false); setQuizTime(30); setActiveQuiz(kind);
  }

  function speakPlainWord(wordText: string) {
    const clean = wordText.trim();
    if (!clean) return;
    const match = wordCatalogue.find((w) => w.word.toLowerCase() === clean.toLowerCase());
    if (match) {
      speakWord(match, 1);
      return;
    }
    speakWord({
      id: `plain-${clean.toLowerCase()}`,
      word: clean,
      pronunciation: "",
      english: "",
      hindi: "",
      example: "",
      synonyms: [],
      antonyms: [],
      category: "Everyday English",
      difficulty: "Intermediate",
      daysAgo: 0,
      popularity: 50,
    }, 1);
  }

  // Keep notification deep-link & action handlers pointing to the latest state/functions.
  notifActionsRef.current = {
    onOpenWord: (wordId: string) => {
      const found = wordCatalogueById.get(wordId);
      if (found) {
        setTab("Home");
        showWord(found);
      }
    },
    onSaveWord: (wordId: string) => {
      const found = wordCatalogueById.get(wordId);
      if (found && !app.saved.includes(found.id)) {
        toggleSaved(found, true);
      }
    },
    onMarkKnown: (wordId: string) => {
      const found = wordCatalogueById.get(wordId);
      if (found && !app.learned.includes(found.id)) {
        recordLearned(found, true);
      }
    },
    onOpenCompare: (left: string, right: string) => {
      clearPracticeSubViews();
      setTab("Practice");
      setWordCompareInitialPair({ left, right });
      setWordCompareOpen(true);
    },
    onOpenQuiz: () => {
      clearPracticeSubViews();
      setTab("Practice");
      setPracticeSheet("quiz");
    },
    onOpenStreak: () => {
      setTab("Home");
      setStreakSheetOpen(true);
    },
    onOpenUpdate: () => {
      nativeUpdateDismissedVersionRef.current = null;
      void checkForAppUpdateNow();
    },
  };

  function answerQuiz(option: string) {
    if (quizSelected || quizCompleted) return;
    const question = quizQuestions[quizIndex];
    if (!question) return;
    const correct = getQuizAnswer(activeQuiz ?? "meaning", question);
    const isCorrect = option === correct;
    giveHaptic(isCorrect ? "success" : "medium");
    setQuizSelected(option);
    const nextScore = quizScore + (isCorrect ? 1 : 0);
    if (isCorrect) setQuizScore(nextScore);
    updateRecallFromAttempt(question, isCorrect, activeQuiz ?? "meaning");
    window.setTimeout(() => {
      if (quizIndex + 1 >= quizQuestions.length) {
        setQuizCompleted(true);
        setApp((previous) => ({
          ...previous,
          quizHistory: [...(previous.quizHistory ?? []), {
            date: getLocalDateKey(), kind: activeQuiz ?? "meaning", score: nextScore,
            total: quizQuestions.length, completedAt: new Date().toISOString(),
          }].slice(-250),
          xp: (previous.xp ?? 0) + ((previous.xpAwardLog ?? []).includes(`quiz:${getLocalDateKey()}:${activeQuiz ?? "meaning"}`) ? 0 : XP_AWARDS.completeQuiz + (nextScore * XP_AWARDS.correctAnswer)),
          xpAwardLog: (previous.xpAwardLog ?? []).includes(`quiz:${getLocalDateKey()}:${activeQuiz ?? "meaning"}`)
            ? (previous.xpAwardLog ?? [])
            : [...(previous.xpAwardLog ?? []), `quiz:${getLocalDateKey()}:${activeQuiz ?? "meaning"}`].slice(-10000),
        }));
      } else { setQuizIndex((index) => index + 1); setQuizSelected(null); }
    }, 850);
  }

  function quizOptions(_question: VocabularyWord) {
    return quizChoices[quizIndex] ?? [];
  }

  function quizPrompt(question: VocabularyWord) {
    if (activeQuiz === "hindi") return { eyebrow: "HINDI TO ENGLISH", prompt: question.hindi, correct: question.word };
    if (activeQuiz === "fill") return { eyebrow: "FILL IN THE BLANKS", prompt: question.example.replace(new RegExp(question.word, "gi"), "________"), correct: question.word };
    if (activeQuiz === "match") return { eyebrow: "HINDI MEANING CHECK", prompt: `Choose the Hindi meaning of “${question.word}”.`, correct: question.hindi };
    if (activeQuiz === "revision") return { eyebrow: "REVISION", prompt: `Can you define “${question.word}”?`, correct: question.english };
    if (activeQuiz === "daily") return { eyebrow: "DAILY VOCABULARY TEST", prompt: question.word, correct: question.english };
    return { eyebrow: "MEANING QUIZ", prompt: question.word, correct: question.english };
  }

  function renderWordRow(word: VocabularyWord, trailing?: React.ReactNode) {
    return <div className="worldly-word-row" key={word.id}>
      <button type="button" className="worldly-word-row-main" {...getWordTapProps(word)} aria-label={`Open ${word.word}`}>
        <span className="worldly-word-row-copy">
          <span className="worldly-word-row-name">{word.word}</span>
          <span className="worldly-word-row-meaning">{getOneLineSimpleMeaning(word)}</span>
        </span>
        <ChevronRight size={18} strokeWidth={1.75} className="worldly-row-chev" />
      </button>
      {trailing && <div className="worldly-word-row-trailing">{trailing}</div>}
    </div>;
  }

  function handleSlideDoubleTap(event: React.MouseEvent<HTMLElement>, word: VocabularyWord) {
    const target = event.target as HTMLElement | null;
    if (target?.closest("button, a, input, select, textarea")) return;
    const now = Date.now();
    const prev = lastSlideTapRef.current;
    if (prev.wordId === word.id && now - prev.time < 340) {
      lastSlideTapRef.current = { time: 0, wordId: "" };
      const willBeSaved = !app.saved.includes(word.id);
      giveHaptic(willBeSaved ? "success" : "light");
      toggleSaved(word, false);
      setSaveBurst({ wordId: word.id, saved: willBeSaved, key: now });
      if (saveBurstTimerRef.current !== null) window.clearTimeout(saveBurstTimerRef.current);
      saveBurstTimerRef.current = window.setTimeout(() => {
        setSaveBurst((cur) => (cur?.key === now ? null : cur));
        saveBurstTimerRef.current = null;
      }, 780);
    } else {
      lastSlideTapRef.current = { time: now, wordId: word.id };
    }
  }

  function renderHome() {
    const showHindi = app.preferences?.hindi !== false;
    const showExamples = app.preferences?.examples !== false;
    return <div className="worldly-home-frame">
      <button
        type="button"
        className={`worldly-home-streak worldly-home-streak-clean ${streakBoxHit ? "is-flare-hit" : ""}`}
        aria-label={`${learningStreak} day learning streak. Open streak details.`}
        onClick={() => { giveHaptic("light"); setStreakSheetOpen(true); }}
      >
        <span className="worldly-home-streak-flame-wrap" aria-hidden="true">
          <ReelStreakFlameIcon size={23} active={true} />
        </span>
      </button>
      <div className={`worldly-goal-counter ${goalCounterVisible ? "is-visible" : ""}`} role="status" aria-live="polite" aria-label={`${todayGoalCount} of ${app.dailyGoal} words discovered today`}>
        <span>{todayGoalCount}/{app.dailyGoal}</span>
      </div>
      {isRefreshing && (
        <div className="worldly-page-refresh-indicator" role="status" aria-live="polite">
          <span className="worldly-refresh-spinner" aria-hidden="true" />
          <span>Up to date</span>
        </div>
      )}
      <div className="worldly-home-feed" ref={feedScroll} onScroll={handleFeedScroll} onKeyDown={handleFeedKeyDown} onTouchStart={handleFeedTouchStart} onTouchEnd={handleFeedTouchEnd} aria-label="Word discovery feed. Swipe up or down to move between today's words." tabIndex={0}>
        {reelWords.length === 0 ? (
          <div className="worldly-reel-skeleton" role="status">
            <div className="worldly-word-stage">
              <h2 className="worldly-page-heading">All caught up</h2>
              <p className="worldly-definition">Add more topics in Settings or browse Explore.</p>
            </div>
          </div>
        ) : reelWords.map((baseWord, index) => {
          const word = reelEnrichedWords[baseWord.id] ?? baseWord;
          const burst = saveBurst?.wordId === word.id ? saveBurst : null;
          return (
            <HomeReelSlide
              key={word.id}
              word={word}
              index={index}
              total={reelWords.length}
              contextTag={CATEGORY_TONE_LABEL[word.category] ?? word.category}
              isExpanded={expandedReelWordId === word.id}
              isPlayingAudio={audioPlayingId === word.id}
              showHindi={showHindi}
              showExamples={showExamples}
              saveBurst={burst}
              onToggleExpand={handleReelToggleStable}
              onDoubleTap={handleReelDoubleTapStable}
              onSpeak={handleReelSpeakStable}
              onOpenRelated={handleReelRelatedStable}
            />
          );
        })}
      </div>
    </div>;
  }

  function renderStreakSheet() {
    const activeDates = new Set((app.learningLog ?? []).map((entry) => entry.slice(entry.lastIndexOf("@") + 1)));
    const frozenSet = new Set(app.streakFrozenDates ?? []);
    const freezesLeft = Math.max(0, Math.min(2, Math.trunc(app.streakFreezes ?? 1)));
    const weekdayLetter = ["S", "M", "T", "W", "T", "F", "S"];
    const days = Array.from({ length: 7 }, (_, index) => {
      const date = new Date();
      date.setHours(0, 0, 0, 0);
      date.setDate(date.getDate() - (6 - index));
      const key = getLocalDateKey(date);
      return {
        date,
        dayLabel: weekdayLetter[date.getDay()] ?? "",
        key,
        active: activeDates.has(key),
        frozen: !activeDates.has(key) && frozenSet.has(key),
        isToday: index === 6,
      };
    });
    const activeWeekCount = days.filter((day) => day.active).length;
    const todayActive = Boolean(days[6]?.active);
    const subtitleText = learningStreak > 0
      ? (todayActive ? "Active today — your streak is safe" : "Read 1 word today to keep your streak")
      : "Read today's words to start your streak";
    const closeStreak = () => { triggerStreakCloseWithFlare(); };
    return streakSheetOpen ? <div className={`worldly-streak-backdrop worldly-streak-v3-backdrop ${closingDialog === "streak" ? "is-closing" : ""}`} role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) closeStreak(); }}>
      <section className={`worldly-streak-card-modern worldly-streak-v3 ${closingDialog === "streak" ? "is-closing" : ""}`} role="dialog" aria-modal="true" aria-labelledby="worldly-streak-title">
        <button type="button" className="worldly-streak-v3-close" aria-label="Close streak details" onClick={closeStreak}><X size={18} strokeWidth={2} /></button>

        <div className="worldly-streak-v3-hero">
          <div key={streakAnimKey} className={`worldly-streak-v3-flame ${streakFlameBurning ? "is-burning" : "is-settled"}`} aria-hidden="true">
            <StreakHeroFlameIcon size={54} />
          </div>
          <div className="worldly-streak-v3-count">
            <strong className="worldly-streak-v3-num">{learningStreak}</strong>
            <span id="worldly-streak-title" className="worldly-streak-v3-unit">{learningStreak === 1 ? "day streak" : "days streak"}</span>
          </div>
          <p className="worldly-streak-v3-sub">{subtitleText}</p>
        </div>

        <div className="worldly-streak-v3-week-section">
          <div className="worldly-streak-v3-week-head">
            <span>Last 7 days</span>
            <strong>{activeWeekCount} of 7</strong>
          </div>
          <div className="worldly-streak-v3-days">
            {days.map(({ dayLabel, key, active, frozen, isToday }, idxDay) => (
              <div className="worldly-streak-v3-day" key={key}>
                <div className="worldly-streak-v3-node-row">
                  <span
                    className={`worldly-streak-v3-dot ${active ? "is-active" : frozen ? "is-frozen" : ""} ${isToday ? "is-today" : ""}`}
                    style={active ? ({ "--flame-delay": `${((idxDay * 0.19) % 0.95).toFixed(2)}s` } as React.CSSProperties) : undefined}
                    aria-label={active ? "Active day" : frozen ? "Protected by Streak Freeze" : "Inactive day"}
                  >
                    {active ? (
                      <span className="worldly-streak-v3-mini-flame" aria-hidden="true">
                        <StreakHeroFlameIcon size={24} className="worldly-fire-svg worldly-mini-fire-svg" />
                      </span>
                    ) : frozen ? (
                      <span className="worldly-streak-v3-dot-emoji" aria-hidden="true">❄️</span>
                    ) : null}
                  </span>
                </div>
                <small className={isToday ? "is-today-label" : ""}>{isToday ? "Today" : dayLabel}</small>
              </div>
            ))}
          </div>
        </div>

        <div className="worldly-streak-v3-meta-row">
          <div className="worldly-streak-v3-meta-item">
            <span className="worldly-streak-v3-meta-val">
              <span className="worldly-streak-v3-emoji" aria-hidden="true">❄️</span>
              <strong>{freezesLeft} Freeze</strong>
            </span>
            <small>Auto-protects</small>
          </div>
          <div className="worldly-streak-v3-meta-item">
            <span className="worldly-streak-v3-meta-val">
              <span className="worldly-streak-v3-emoji" aria-hidden="true">🎯</span>
              <strong>{todayGoalCount}/{app.dailyGoal}</strong>
            </span>
            <small>Today's goal</small>
          </div>
        </div>

        <button type="button" className="worldly-streak-v3-cta" onClick={closeStreak}>Build momentum</button>
      </section>
    </div> : null;
  }

  function renderExplore() {
    // 0. Embedded Word Compare Studio opened from Explore ("Don't mix these up")
    if (exploreCompareOpen) {
      const compareFallback = <div className="worldly-section worldly-lazy-loading"><div className="worldly-three-dot-loader"><span /><span /><span /></div></div>;
      return <Suspense fallback={compareFallback}><WordCompareStudio
        key={`explore-compare:${practiceSeed}:${exploreComparePair?.left ?? ""}:${exploreComparePair?.right ?? ""}`}
        catalogue={wordCatalogue}
        dailySeed={practiceSeed}
        initialPair={exploreComparePair}
        showHindi={app.preferences.hindi}
        onSpeakWordText={speakPlainWord}
        onInspectWord={openRelatedWord}
        onBack={() => { giveHaptic("light"); setExploreCompareOpen(false); setExploreComparePair(null); }}
      /></Suspense>;
    }

    // 1. Quick Drop View (8-word curated Gen Z swipe pack)
    if (exploreDropId) {
      const drop = EXPLORE_QUICK_DROPS.find((item) => item.id === exploreDropId);
      if (drop) {
        const dropWords: VocabularyWord[] = [];
        const seenDrop = new Set<string>();
        for (const wid of drop.wordIds) {
          const found = wordCatalogueById.get(wid) ?? wordCatalogue.find((w) => w.word.toLowerCase() === wid.toLowerCase());
          if (found && !seenDrop.has(found.id)) {
            seenDrop.add(found.id);
            dropWords.push(found);
          }
        }
        return <div className="worldly-section worldly-explore-page">
          <button
            type="button"
            className="worldly-back-circle-row"
            onClick={() => { giveHaptic("light"); setExploreDropId(null); }}
          >
            <span className="worldly-back-circle"><ChevronLeft size={20} strokeWidth={2} /></span>
            <span>Explore</span>
          </button>

          <div className="worldly-explore-topic-head">
            <span className={`worldly-explore-drop-head-ico is-${drop.tint}`} aria-hidden="true">{drop.emoji}</span>
            <div className="worldly-explore-topic-head-copy">
              <h1 className="worldly-page-heading">{drop.title}</h1>
              <small>{drop.subtitle} · {dropWords.length} words</small>
            </div>
          </div>

          <div className="worldly-seg-control is-cols-2 worldly-topic-view-toggle" role="tablist" aria-label="Drop browsing mode">
            <span
              className="worldly-seg-indicator"
              aria-hidden="true"
              style={{ transform: `translate3d(${exploreTopicView === "list" ? 100 : 0}%, 0, 0)` }}
            />
            <button
              type="button"
              role="tab"
              aria-selected={exploreTopicView === "swipe"}
              className={exploreTopicView === "swipe" ? "is-active" : ""}
              onClick={() => { giveHaptic("light"); setExploreTopicView("swipe"); }}
            >
              Swipe
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={exploreTopicView === "list"}
              className={exploreTopicView === "list" ? "is-active" : ""}
              onClick={() => { giveHaptic("light"); setExploreTopicView("list"); }}
            >
              List
            </button>
          </div>

          {exploreTopicView === "swipe" ? (
            <TopicSwipeDeck
              words={dropWords}
              topicTitle={drop.title}
              savedIds={app.saved}
              onSpeak={(word) => speakWord(word, 1)}
              onToggleSave={(word) => toggleSaved(word, true)}
              onMarkKnown={(word) => {
                giveHaptic("success");
                recordLearned(word, false);
              }}
              onOpenDetails={(word) => showWord(word)}
              onSwitchToList={() => { giveHaptic("light"); setExploreTopicView("list"); }}
            />
          ) : (
            <div className="worldly-clean-word-list">
              {dropWords.map((word) => renderWordRow(word))}
            </div>
          )}
        </div>;
      }
    }

    // 2. Topic Detail View (tapped one of the 6 Vibe Bento topics) — Swipeable 12-word flip deck + full List toggle
    if (exploreCategory) {
      const words = filteredExplore;
      const topic = resolveExploreTopic(exploreCategory);
      const headingTitle = topic?.title ?? exploreCategory;
      const headingSubtitle = topic?.subtitle ?? "Browse words";
      return <div className="worldly-section worldly-explore-page">
        <button
          type="button"
          className="worldly-back-circle-row"
          onClick={() => { giveHaptic("light"); setExploreCategory(null); setExploreDifficulty("All levels"); }}
        >
          <span className="worldly-back-circle"><ChevronLeft size={20} strokeWidth={2} /></span>
          <span>Explore</span>
        </button>

        <div className="worldly-explore-topic-head">
          <ExploreColoredIcon kind={topic?.iconKind ?? "daily"} size={30} />
          <div className="worldly-explore-topic-head-copy">
            <h1 className="worldly-page-heading">{headingTitle}</h1>
            <small>{headingSubtitle}</small>
          </div>
        </div>

        <div className="worldly-seg-control is-cols-2 worldly-topic-view-toggle" role="tablist" aria-label="Topic browsing mode">
          <span
            className="worldly-seg-indicator"
            aria-hidden="true"
            style={{ transform: `translate3d(${exploreTopicView === "list" ? 100 : 0}%, 0, 0)` }}
          />
          <button
            type="button"
            role="tab"
            aria-selected={exploreTopicView === "swipe"}
            className={exploreTopicView === "swipe" ? "is-active" : ""}
            onClick={() => { giveHaptic("light"); setExploreTopicView("swipe"); }}
          >
            Swipe
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={exploreTopicView === "list"}
            className={exploreTopicView === "list" ? "is-active" : ""}
            onClick={() => { giveHaptic("light"); setExploreTopicView("list"); }}
          >
            List
          </button>
        </div>

        <div className="worldly-pill-row worldly-explore-filters">
          <FilterPill label="All" value="All levels" current={exploreDifficulty} onChange={setExploreDifficulty} />
          {DIFFICULTIES.map((item) => (
            <FilterPill key={item} label={item} value={item} current={exploreDifficulty} onChange={setExploreDifficulty} />
          ))}
        </div>

        {exploreTopicView === "swipe" ? (
          <TopicSwipeDeck
            words={words}
            topicTitle={headingTitle}
            savedIds={app.saved}
            onSpeak={(word) => speakWord(word, 1)}
            onToggleSave={(word) => toggleSaved(word, true)}
            onMarkKnown={(word) => {
              giveHaptic("success");
              recordLearned(word, false);
            }}
            onOpenDetails={(word) => showWord(word)}
            onSwitchToList={() => { giveHaptic("light"); setExploreTopicView("list"); }}
          />
        ) : (
          <>
            <div className="worldly-clean-word-list">
              {words.slice(0, exploreVisibleLimit).map((word) => renderWordRow(word))}
            </div>
            {words.length > exploreVisibleLimit && (
              <button type="button" className="worldly-tonal-btn worldly-load-more-btn" onClick={() => setExploreVisibleLimit((v) => v + 50)}>
                Show more ({Math.min(exploreVisibleLimit, words.length)} of {words.length.toLocaleString()})
              </button>
            )}
            {!words.length && <div className="worldly-empty">No words in this level yet.</div>}
          </>
        )}
      </div>;
    }

    // 3. My Vault View (custom words)
    if (exploreCustomOnly) {
      const customList = app.customWords ?? [];
      return <div className="worldly-section worldly-explore-page">
        <button
          type="button"
          className="worldly-back-circle-row"
          onClick={() => { giveHaptic("light"); setExploreCustomOnly(false); }}
        >
          <span className="worldly-back-circle"><ChevronLeft size={20} strokeWidth={2} /></span>
          <span>Explore</span>
        </button>

        <header className="worldly-explore-mywords-head">
          <div>
            <h1 className="worldly-page-heading">My Vault</h1>
            <small>{customList.length} {customList.length === 1 ? "word saved" : "words saved"}</small>
          </div>
          <button type="button" className="worldly-mywords-add-pill" onClick={() => { giveHaptic("light"); openAddCustomWord(""); }}>
            <Plus size={16} strokeWidth={2.3} />
            <span>Add</span>
          </button>
        </header>

        {customList.length > 0 ? (
          <div className="worldly-clean-word-list">
            {customList.map((word) => renderWordRow(word))}
          </div>
        ) : (
          <div className="worldly-explore-empty-card">
            <strong>Your vault is empty</strong>
            <p>Save sharp words you hear in podcasts, reels, or chats.</p>
            <button type="button" className="worldly-ink-cta" onClick={() => { giveHaptic("light"); openAddCustomWord(""); }}>
              <Plus size={16} /> Add your first word
            </button>
          </div>
        )}
      </div>;
    }

    // 4. Main Explore Hub — Upgraded Search + Slim Daily Drop + Quick Drops + Don't Mix These Up + Bento Vibes + My Vault
    const customCount = (app.customWords ?? []).length;
    const trimmedQuery = exploreQuery.trim();
    const discoveredSet = new Set([...(app.discovered ?? []), ...(app.learned ?? [])]);
    const featuredPairs = EXPLORE_CONFUSED_PAIR_IDS
      .map((pairId) => PRELOADED_COMPARISONS.find((pair) => pair.id === pairId))
      .filter((pair): pair is NonNullable<typeof pair> => Boolean(pair));

    return <div className="worldly-section worldly-explore-page worldly-explore-v2 worldly-explore-v3">
      <header className="worldly-clean-page-head">
        <h1 className="worldly-page-heading">Explore</h1>
      </header>

      {/* Upgraded Search Bar with Guaranteed Single-Tap Close (Cut) Button */}
      <div ref={exploreSearchWrapRef} className="worldly-explore-search-zone">
        <div
          className={`worldly-simple-search-bar worldly-explore-search-v3 ${exploreSearchOpen ? "is-active" : ""}`}
          onClick={(event) => {
            if ((event.target as HTMLElement | null)?.closest("button")) return;
            if (Date.now() - exploreSearchCloseGuardRef.current < 320) return;
            if (!exploreSearchOpen) setExploreSearchOpen(true);
            exploreSearchInputRef.current?.focus();
          }}
        >
          <span className="worldly-simple-search-left" aria-hidden="true">
            <Search size={18} strokeWidth={2.15} />
          </span>
          <input
            ref={exploreSearchInputRef}
            enterKeyHint="search"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            aria-label="Search any word"
            placeholder="Search word, Hindi, or “very…”"
            value={exploreQuery}
            onFocus={() => {
              if (Date.now() - exploreSearchCloseGuardRef.current < 320) {
                exploreSearchInputRef.current?.blur();
                return;
              }
              setExploreSearchOpen(true);
            }}
            onChange={(event) => {
              setExploreQuery(event.target.value);
              if (!exploreSearchOpen) setExploreSearchOpen(true);
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                if (exploreQuery.trim()) saveSearchTerm(exploreQuery);
                dismissActiveKeyboard();
              } else if (event.key === "Escape") {
                closeExploreSearch(true);
              }
            }}
          />
          {(exploreSearchOpen || trimmedQuery.length > 0) && (
            <button
              type="button"
              className="worldly-simple-search-close worldly-search-cut-btn"
              aria-label="Close search"
              onPointerDown={(event) => {
                event.preventDefault();
                event.stopPropagation();
              }}
              onMouseDown={(event) => {
                event.preventDefault();
                event.stopPropagation();
              }}
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
                giveHaptic("light");
                closeExploreSearch(true);
              }}
            >
              <X size={17} strokeWidth={2.35} />
            </button>
          )}
        </div>

        {exploreSearchOpen && (
          <div className="worldly-simple-search-panel worldly-search-panel-v3">
            {!trimmedQuery ? (
              <>
                <div className="worldly-spotlight-block">
                  <div className="worldly-spotlight-block-head">
                    <span>Quick shortcuts</span>
                  </div>
                  <div className="worldly-spotlight-chips">
                    <button
                      type="button"
                      className="worldly-spotlight-chip is-shortcut"
                      onPointerDown={(e) => e.preventDefault()}
                      onClick={() => {
                        giveHaptic("light");
                        closeExploreSearch(true);
                        setExploreTopicView("swipe");
                        setExploreDropId("stop-saying-very");
                      }}
                    >
                      <span>⚡ Replace “very…”</span>
                    </button>
                    <button
                      type="button"
                      className="worldly-spotlight-chip is-shortcut"
                      onPointerDown={(e) => e.preventDefault()}
                      onClick={() => {
                        giveHaptic("light");
                        closeExploreSearch(true);
                        setExploreTopicView("swipe");
                        setExploreDropId("interview-weapons");
                      }}
                    >
                      <span>💼 Interview sharp</span>
                    </button>
                    <button
                      type="button"
                      className="worldly-spotlight-chip is-shortcut"
                      onPointerDown={(e) => e.preventDefault()}
                      onClick={() => {
                        giveHaptic("light");
                        closeExploreSearch(true);
                        setExploreComparePair(null);
                        setExploreCompareOpen(true);
                      }}
                    >
                      <span>⚔️ A vs B pairs</span>
                    </button>
                  </div>
                </div>

                {searchHistory.length > 0 && (
                  <div className="worldly-spotlight-block">
                    <div className="worldly-spotlight-block-head">
                      <span>Recent</span>
                      <button
                        type="button"
                        onPointerDown={(e) => e.preventDefault()}
                        onClick={() => {
                          setSearchHistory([]);
                          try { window.localStorage.removeItem(SEARCH_HISTORY_KEY); } catch { /* optional */ }
                        }}
                      >
                        Clear
                      </button>
                    </div>
                    <div className="worldly-spotlight-chips">
                      {searchHistory.slice(0, 6).map((term) => (
                        <button
                          type="button"
                          key={term}
                          className="worldly-spotlight-chip"
                          onPointerDown={(e) => e.preventDefault()}
                          onClick={() => {
                            giveHaptic("light");
                            setExploreQuery(term);
                          }}
                        >
                          <Clock3 size={13} />
                          <span>{term}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                <div className="worldly-spotlight-block">
                  <div className="worldly-spotlight-block-head">
                    <span>Suggestions</span>
                  </div>
                  <div className="worldly-spotlight-list">
                    {dailyExploreWords.slice(0, 6).map((word) => (
                      <button
                        type="button"
                        key={word.id}
                        className="worldly-spotlight-row"
                        onPointerDown={(e) => e.preventDefault()}
                        onClick={() => {
                          giveHaptic("light");
                          saveSearchTerm(word.word);
                          closeExploreSearch(true);
                          showWord(word);
                        }}
                      >
                        <span className="worldly-spotlight-row-copy">
                          <strong>{word.word}</strong>
                          <small>{getOneLineSimpleMeaning(word)}</small>
                        </span>
                        <ChevronRight size={17} className="worldly-row-chev" />
                      </button>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <>
                {trimmedQuery.length >= 2 && onlineSearchBusy && (
                  <p className="worldly-spotlight-status" role="status">Searching…</p>
                )}

                {filteredExplore.length > 0 ? (
                  <div className="worldly-spotlight-block">
                    <div className="worldly-spotlight-block-head">
                      <span>Matches</span>
                    </div>
                    <div className="worldly-spotlight-list">
                      {filteredExplore.slice(0, spotlightMatchLimit).map((word) => (
                        <button
                          type="button"
                          key={word.id}
                          className="worldly-spotlight-row"
                          onPointerDown={(e) => e.preventDefault()}
                          onClick={() => {
                            giveHaptic("light");
                            saveSearchTerm(trimmedQuery);
                            closeExploreSearch(true);
                            showWord(word);
                          }}
                        >
                          <span className="worldly-spotlight-row-copy">
                            <strong>{word.word}</strong>
                            <small>{getOneLineSimpleMeaning(word)}</small>
                          </span>
                          <ChevronRight size={17} className="worldly-row-chev" />
                        </button>
                      ))}
                    </div>
                    {filteredExplore.length > spotlightMatchLimit && (
                      <button
                        type="button"
                        className="worldly-spotlight-more-btn"
                        onPointerDown={(e) => e.preventDefault()}
                        onClick={() => {
                          giveHaptic("light");
                          setSpotlightMatchLimit((n) => n + 15);
                        }}
                      >
                        Show more matches
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="worldly-spotlight-empty">
                    <strong>No match for “{trimmedQuery}”</strong>
                    <p>Save this word to your vault?</p>
                    <button
                      type="button"
                      className="worldly-ink-cta"
                      onPointerDown={(e) => e.preventDefault()}
                      onClick={() => {
                        closeExploreSearch(true);
                        openAddCustomWord(trimmedQuery);
                      }}
                    >
                      <Plus size={16} /> Add “{trimmedQuery}”
                    </button>
                  </div>
                )}

                {(exploreRelatedWords.terms.length > 0 || exploreRelatedWords.words.length > 0) && (
                  <div className="worldly-spotlight-block worldly-spotlight-related">
                    <div className="worldly-spotlight-block-head">
                      <span>Related words</span>
                    </div>
                    {exploreRelatedWords.terms.length > 0 && (
                      <div className="worldly-spotlight-chips">
                        {exploreRelatedWords.terms.map((term) => (
                          <button
                            type="button"
                            key={term}
                            className="worldly-spotlight-chip is-related"
                            onPointerDown={(e) => e.preventDefault()}
                            onClick={() => {
                              giveHaptic("light");
                              setExploreQuery(term);
                            }}
                          >
                            <span>{term}</span>
                          </button>
                        ))}
                      </div>
                    )}
                    {exploreRelatedWords.words.length > 0 && (
                      <div className="worldly-spotlight-list">
                        {exploreRelatedWords.words.slice(0, 4).map((word) => (
                          <button
                            type="button"
                            key={word.id}
                            className="worldly-spotlight-row"
                            onPointerDown={(e) => e.preventDefault()}
                            onClick={() => {
                              giveHaptic("light");
                              saveSearchTerm(word.word);
                              closeExploreSearch(true);
                              showWord(word);
                            }}
                          >
                            <span className="worldly-spotlight-row-copy">
                              <strong>{word.word}</strong>
                              <small>{getOneLineSimpleMeaning(word)}</small>
                            </span>
                            <ChevronRight size={17} className="worldly-row-chev" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>

      {!exploreSearchOpen && (
        <>
          {/* Slim 1-Line Daily Drop Strip */}
          <div
            className="worldly-daily-drop-strip"
            role="button"
            tabIndex={0}
            onClick={() => openWordFromTap(wordOfTheDay)}
            onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); showWord(wordOfTheDay); } }}
          >
            <div className="worldly-daily-drop-copy">
              <span className="worldly-daily-drop-tag">Today's Drop</span>
              <span className="worldly-daily-drop-sep" aria-hidden="true">·</span>
              <strong className="worldly-daily-drop-word">{wordOfTheDay.word}</strong>
              <span className="worldly-daily-drop-meaning">{getOneLineSimpleMeaning(wordOfTheDay)}</span>
            </div>
            <button
              type="button"
              className="worldly-daily-drop-play"
              aria-label={`Listen to ${wordOfTheDay.word}`}
              onClick={(e) => { e.stopPropagation(); speakWord(wordOfTheDay, 1); }}
            >
              <Volume2 size={15} strokeWidth={2.2} />
            </button>
          </div>

          {/* BLOCK 1: Quick Drops — 8-Word Swipe Packs */}
          <section className="worldly-explore-block" aria-label="Quick Drops">
            <div className="worldly-explore-block-head">
              <h2>Quick Drops</h2>
              <span className="worldly-explore-block-hint">8-word swipe packs</span>
            </div>
            <div className="worldly-quick-drops-rail">
              {EXPLORE_QUICK_DROPS.map((drop) => {
                const doneCount = drop.wordIds.filter((wid) => discoveredSet.has(wid)).length;
                const pct = Math.round((doneCount / drop.wordIds.length) * 100);
                return (
                  <button
                    key={drop.id}
                    type="button"
                    className={`worldly-quick-drop-card is-${drop.tint}`}
                    onClick={() => {
                      giveHaptic("light");
                      setExploreTopicView("swipe");
                      setExploreDropId(drop.id);
                    }}
                  >
                    <div className="worldly-quick-drop-top">
                      <span className="worldly-quick-drop-emoji" aria-hidden="true">{drop.emoji}</span>
                      <span className="worldly-quick-drop-time">{drop.duration}</span>
                    </div>
                    <div className="worldly-quick-drop-copy">
                      <strong>{drop.title}</strong>
                      <small>{drop.subtitle}</small>
                    </div>
                    <div className="worldly-quick-drop-foot">
                      <span className="worldly-quick-drop-progress" aria-hidden="true">
                        <span style={{ width: `${Math.max(pct, doneCount > 0 ? 14 : 0)}%` }} />
                      </span>
                      <span className="worldly-quick-drop-count">{doneCount}/{drop.wordIds.length}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* BLOCK 2: Don't Mix These Up — A vs B Confused Pairs */}
          <section className="worldly-explore-block" aria-label="Don't mix these up">
            <div className="worldly-explore-block-head">
              <h2>Don't mix these up</h2>
              <button
                type="button"
                className="worldly-explore-head-link"
                onClick={() => {
                  giveHaptic("light");
                  setExploreComparePair(null);
                  setExploreCompareOpen(true);
                }}
              >
                <span>All</span>
                <ArrowRight size={14} strokeWidth={2.3} />
              </button>
            </div>
            <div className="worldly-explore-vs-rail">
              {featuredPairs.map((pair) => (
                <button
                  key={pair.id}
                  type="button"
                  className="worldly-explore-vs-card"
                  onClick={() => {
                    giveHaptic("light");
                    setExploreComparePair({ left: pair.left, right: pair.right });
                    setExploreCompareOpen(true);
                  }}
                >
                  <div className="worldly-explore-vs-match">
                    <strong>{pair.left}</strong>
                    <span className="worldly-explore-vs-badge">vs</span>
                    <strong>{pair.right}</strong>
                  </div>
                  <p className="worldly-explore-vs-diff">{pair.keyDifference}</p>
                </button>
              ))}
            </div>
          </section>

          {/* BLOCK 3: Browse by Vibe — Asymmetric Bento Grid */}
          <section className="worldly-explore-block worldly-explore-topics-section" aria-label="Browse by vibe">
            <div className="worldly-explore-block-head">
              <h2>Browse by vibe</h2>
            </div>
            <div className="worldly-explore-bento-grid">
              {EXPLORE_TOPICS.map((topic, tIndex) => {
                const isFeatured = tIndex === 0;
                return (
                  <button
                    key={topic.id}
                    type="button"
                    className={`worldly-explore-topic-card worldly-explore-bento-card is-${topic.tint} ${isFeatured ? "is-featured" : ""}`}
                    onClick={() => {
                      giveHaptic("light");
                      setExploreQuery("");
                      setExploreDifficulty("All levels");
                      setExploreCustomOnly(false);
                      setExploreTopicView("swipe");
                      setExploreCategory(topic.id);
                    }}
                  >
                    <div className="worldly-explore-bento-top">
                      <ExploreColoredIcon kind={topic.iconKind} size={isFeatured ? 28 : 25} />
                      {isFeatured && <span className="worldly-explore-featured-tag">Trending</span>}
                    </div>
                    <div className="worldly-explore-topic-card-copy">
                      <strong>{topic.title}</strong>
                      <small>{topic.subtitle}</small>
                    </div>
                    <div className="worldly-topic-preview-chips" aria-hidden="true">
                      {topic.sampleWords.map((sample) => (
                        <span key={sample}>{sample}</span>
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* BLOCK 4: My Vault — Custom Words Bar */}
          <div className="worldly-explore-mywords-bar worldly-explore-mywords-v2 worldly-explore-vault-bar">
            <button
              type="button"
              className="worldly-explore-mywords-main"
              onClick={() => {
                giveHaptic("light");
                if (customCount > 0) {
                  setExploreCategory(null);
                  setExploreDropId(null);
                  setExploreCustomOnly(true);
                } else {
                  openAddCustomWord("");
                }
              }}
            >
              <ExploreColoredIcon kind="mywords" size={24} />
              <span className="worldly-explore-mywords-copy">
                <strong>My Vault</strong>
                <small>{customCount > 0 ? `${customCount} saved words` : "Save words you hear daily"}</small>
              </span>
            </button>
            <button
              type="button"
              className="worldly-mywords-add-pill"
              onClick={() => { giveHaptic("light"); openAddCustomWord(""); }}
            >
              <Plus size={15} strokeWidth={2.4} />
              <span>Add</span>
            </button>
          </div>
        </>
      )}
    </div>;
  }

  function renderPractice() {
    const practiceSeed = `${dailyLearningSet.seed}:${quizRunNonce}`;
    const practicePool = dailyPracticeWords.length >= 5
      ? dailyPracticeWords
      : mergeVocabularyWords(dailyPracticeWords, reelWords, seededShuffle(feedWords, `${practiceSeed}:pool`).slice(0, 12));
    const lazyFallback = <div className="worldly-section worldly-lazy-loading"><div className="worldly-three-dot-loader"><span /><span /><span /></div></div>;
    if (wordCompareOpen) return <Suspense fallback={lazyFallback}><WordCompareStudio
      key={`${practiceSeed}:${wordCompareInitialPair?.left ?? ""}:${wordCompareInitialPair?.right ?? ""}`}
      catalogue={wordCatalogue}
      dailySeed={practiceSeed}
      initialPair={wordCompareInitialPair}
      showHindi={app.preferences.hindi}
      onSpeakWordText={speakPlainWord}
      onInspectWord={openRelatedWord}
      onBack={() => { giveHaptic("light"); setWordCompareOpen(false); setWordCompareInitialPair(null); }}
    /></Suspense>;
    if (microStoryOpen) return <Suspense fallback={lazyFallback}><DailyMicroStory
      key={practiceSeed}
      words={practicePool}
      dailySeed={practiceSeed}
      showHindi={app.preferences.hindi}
      onSpeak={speakWord}
      onEarnXp={awardExperience}
      onBack={() => { giveHaptic("light"); setMicroStoryOpen(false); }}
    /></Suspense>;
    if (conversationPracticeOpen) return <Suspense fallback={lazyFallback}><ConversationPractice words={practicePool} dailySeed={practiceSeed} onEarnXp={awardExperience} onBack={() => { giveHaptic("light"); setConversationPracticeOpen(false); }} /></Suspense>;
    if (sentenceBuilderOpen) return <Suspense fallback={lazyFallback}><SentenceBuilder key={practiceSeed} words={practicePool} dailySeed={practiceSeed} onEarnXp={awardExperience} onBack={() => { giveHaptic("light"); setSentenceBuilderOpen(false); }} /></Suspense>;
    if (flashcardsOpen) return <Suspense fallback={lazyFallback}><FlashcardSwipeDeck
      key={`${practiceSeed}:${flashcardsPool}`}
      todayWords={practicePool}
      savedWords={savedWords}
      weakWords={weakWords}
      initialPool={flashcardsPool}
      showHindi={app.preferences.hindi}
      onGradeWord={handleFlashcardGrade}
      onSpeak={speakWord}
      onEarnXp={awardExperience}
      onBack={() => { giveHaptic("light"); setFlashcardsOpen(false); }}
    /></Suspense>;
    if (vocabularyJournalOpen) return <Suspense fallback={lazyFallback}><VocabularyJournal words={wordCatalogue} onBack={() => { giveHaptic("light"); setVocabularyJournalOpen(false); }} /></Suspense>;
    const learningStyles = Array.isArray(app.learningStyle) ? app.learningStyle : [];
    const activities = learningStyles.includes("A quick recall challenge")
      ? [...ACTIVITIES].sort((a, b) => Number(b.id === "challenge") - Number(a.id === "challenge"))
      : ACTIVITIES;

    if (reviewMode) {
      const word = reviewQueue[reviewIndex];
      if (!word) return <div className="worldly-section"><p className="worldly-kicker">REVISION</p><h1 className="worldly-page-heading">All caught up</h1><Button className="mt-4 rounded-full" onClick={() => setReviewMode(null)}>Back to Practice</Button></div>;
      const schedule = app.reviewSchedule?.[word.id];
      return <div className="worldly-section worldly-review-session">
        <button type="button" className="worldly-back-circle-row" onClick={() => { giveHaptic("light"); setReviewMode(null); }}><span className="worldly-back-circle"><ChevronLeft size={20} strokeWidth={2} /></span><span>Practice</span></button>
        <div className="worldly-review-session-head">
          <div><p className="worldly-kicker">SMART REVISION</p><h1 className="worldly-page-heading">{reviewIndex + 1} of {reviewQueue.length}</h1></div>
          <span className="worldly-tag">{schedule?.intervalDays ? `Last interval · ${schedule.intervalDays}d` : "First review"}</span>
        </div>
        <div className="worldly-review-card">
          <div className="worldly-word-meta"><span>{word.difficulty}</span><span>{word.category}</span></div>
          <h2>{word.word}</h2>
          {app.preferences.pronunciation && <div className="worldly-review-pronunciation">{word.pronunciation}<button className="worldly-audio-button" onClick={() => speakWord(word)} aria-label="Listen to pronunciation"><Volume2 size={19} /></button></div>}
          {!reviewRevealed ? <div className="worldly-review-prompt"><p>Try to recall the meaning before revealing it.</p><Button className="rounded-full" onClick={() => setReviewRevealed(true)}>Reveal meaning</Button></div> : <>
            <p className="worldly-review-meaning">{word.english}</p>
            {app.preferences.hindi && <p className="worldly-review-hindi" lang="hi">{word.hindi}</p>}
            {app.preferences.examples && <blockquote>“{word.example}”</blockquote>}
            <p className="worldly-kicker worldly-review-rate-label">HOW WELL DID YOU REMEMBER?</p>
            <div className="worldly-review-ratings">
              <button className="is-again" onClick={() => gradeReview("again")}><strong>Again</strong><small>1 day</small></button>
              <button className="is-hard" onClick={() => gradeReview("hard")}><strong>Hard</strong><small>Short interval</small></button>
              <button className="is-good" onClick={() => gradeReview("good")}><strong>Good</strong><small>Next interval</small></button>
              <button className="is-easy" onClick={() => gradeReview("easy")}><strong>Easy</strong><small>Longer interval</small></button>
            </div>
          </>}
        </div>
        <p className="worldly-review-footnote">Your next review date is adjusted from your answer. These reminders stay on this device.</p>
      </div>;
    }

    if (pronunciationWord) {
      const speakingPool = dailyPracticeWords.length ? dailyPracticeWords : [wordOfTheDay];
      const speakingIndex = speakingPool.findIndex((word) => word.id === pronunciationWord.id);
      const target = pronunciationWord.word.toLowerCase().replace(/[^a-z]/g, "");
      const heard = pronunciationTranscript.toLowerCase().replace(/[^a-z]/g, "");
      const recognised = Boolean(target && heard.includes(target));
      return <div className="worldly-section worldly-pronunciation-practice worldly-speaking-page">
        <header className="worldly-speaking-header">
          <button type="button" className="worldly-back-circle-row" onClick={() => { giveHaptic("light"); stopSpeechRecognitionSafely(); setPronunciationListening(false); setPronunciationWord(null); setPronunciationTranscript(""); }}><span className="worldly-back-circle"><ChevronLeft size={20} strokeWidth={2} /></span><span>Practice</span></button>
          <p className="worldly-kicker">SPEAKING PRACTICE</p>
          <h1 className="worldly-page-heading">Pronounce it naturally.</h1>
          <p className="worldly-speaking-subtitle">Listen once, then say it aloud.</p>
        </header>
        <section className="worldly-speaking-card" aria-label={`Pronunciation practice for ${pronunciationWord.word}`}>
          <div className="worldly-speaking-card-top"><span>{pronunciationWord.category}</span><span>{pronunciationWord.difficulty}</span></div>
          <h2>{pronunciationWord.word}</h2>
          <p className="worldly-speaking-phonetic">{pronunciationWord.pronunciation}</p>
          <p className="worldly-speaking-meaning">{pronunciationWord.english}</p>
          <div className="worldly-syllable-guide" aria-label="Phonetic syllable guide">{getSyllableGuide(pronunciationWord).map((part, index) => <span key={`${part}-${index}`}>{part}</span>)}</div>
          <div className="worldly-speaking-audio-row">
            <button type="button" onClick={() => speakWord(pronunciationWord)}><Volume2 size={18} /><span>Listen</span></button>
            <button type="button" onClick={() => speakWord(pronunciationWord, 0.65)}><Play size={17} /><span>Slow</span></button>
          </div>
        </section>
        <nav className="worldly-speaking-word-nav" aria-label="Today's pronunciation words">
          <button type="button" onClick={() => movePronunciationWord(-1)} disabled={speakingPool.length < 2}><ArrowLeft size={15} /> Previous</button>
          <span>{Math.max(0, speakingIndex) + 1} of {speakingPool.length} · today</span>
          <button type="button" onClick={() => movePronunciationWord(1)} disabled={speakingPool.length < 2}>Next word <ArrowRight size={15} /></button>
        </nav>
        <button type="button" className={`worldly-speaking-record ${pronunciationListening ? "is-listening" : ""}`} disabled={pronunciationListening} onClick={listenForPronunciation}>
          <span className="worldly-speaking-record-icon"><Mic2 size={23} /></span>
          <span><strong>{pronunciationListening ? "Listening…" : "Start speaking"}</strong><small>{pronunciationListening ? "Say the word now" : "Say the word shown above"}</small></span>
          <span className="worldly-speaking-record-pulse" aria-hidden="true" />
        </button>
        {pronunciationTranscript && <div className={`worldly-speaking-result ${recognised ? "is-match" : "is-retry"}`} role="status">
          <span className="worldly-speaking-result-mark">{recognised ? <CheckCircle2 size={19} /> : <RotateCcw size={18} />}</span>
          <span><strong>{recognised ? "Nicely done!" : "Let's try once more"}</strong><small>Heard: “{pronunciationTranscript}”</small></span>
        </div>}
      </div>;
    }

    if (activeQuiz) {
      if (quizCompleted) return <div className="worldly-section" style={{ maxWidth: 440, paddingTop: 30 }}>
        <div style={{ textAlign: "center", padding: "42px 10px 22px" }}><div className="worldly-quiz-trophy"><Trophy size={28} strokeWidth={1.85} /></div><p className="worldly-subtle-label">Summary</p><h1 className="worldly-page-heading" style={{ marginTop: 6 }}>Round complete</h1><p className="worldly-onboard-copy" style={{ marginTop: 10 }}>You got <strong style={{ color: "var(--foreground)" }}>{quizScore} of {quizQuestions.length}</strong> right. Your review schedule has been updated.</p></div>
        <div className="worldly-stat" style={{ padding: 20 }}><strong style={{ fontSize: 37 }}>{Math.round((quizScore / Math.max(quizQuestions.length, 1)) * 100)}%</strong><span>this round</span></div>
        {activeQuiz === "daily" && <p className="worldly-daily-test-summary">Saved to your progress.</p>}
        <div className="worldly-flashcards-done-actions">{activeQuiz !== "daily" && <button type="button" className="worldly-flashcards-primary" onClick={() => beginQuiz(activeQuiz)}><RotateCcw size={16} /> Try again</button>}<button type="button" className="worldly-flashcards-secondary" onClick={() => { setActiveQuiz(null); setQuizCompleted(false); }}>Back to Practice</button></div></div>;
      const question = quizQuestions[quizIndex];
      if (!question) return <div className="worldly-section" style={{ maxWidth: 520 }}><p className="worldly-kicker">PRACTICE</p><h1 className="worldly-page-heading">This session couldn't be restored.</h1><p className="worldly-card-copy">Your Practice home is still available. Return there to start a new session.</p><Button className="mt-4 rounded-full" onClick={() => { setActiveQuiz(null); setQuizQuestions([]); setQuizIndex(0); setQuizSelected(null); setQuizCompleted(false); }}>Back to Practice</Button></div>;
      const { eyebrow, prompt, correct } = quizPrompt(question);
      const choices = quizOptions(question);
      const correctedOrder = choices.includes(correct) ? choices : [correct, ...choices.slice(1)];
      return <div className="worldly-section worldly-quiz-view" style={{ maxWidth: 520 }}>
        <button type="button" className="worldly-back-circle-row" onClick={() => { giveHaptic("light"); setActiveQuiz(null); setQuizCompleted(false); }}><span className="worldly-back-circle"><ChevronLeft size={20} strokeWidth={2} /></span><span>Practice</span></button>
        <div className="worldly-section-head">
          <div>
            <p className="worldly-subtle-label">{eyebrow}</p>
            <h1 className="worldly-page-heading" style={{ marginTop: 2 }}>Question {quizIndex + 1} of {quizQuestions.length}</h1>
          </div>
          {activeQuiz === "challenge" && <span className="worldly-tag"><Clock3 size={13} style={{ display: "inline", verticalAlign: "middle", marginRight: 4 }} />{quizTime}s</span>}
        </div>
        <div className="worldly-quiz-progress"><span style={{ width: `${((quizIndex + 1) / quizQuestions.length) * 100}%` }} /></div>
        <div className={`worldly-quiz-prompt-card ${activeQuiz === "meaning" || activeQuiz === "daily" ? "is-word-prompt" : ""}`}>{prompt}</div>
        <p className="worldly-subtle-label">Choose one</p>
        <div className="worldly-quiz-options-list">{correctedOrder.map((option, index) => {
          const isCorrect = quizSelected !== null && option === correct;
          const isWrong = quizSelected === option && option !== correct;
          return <button
            type="button"
            key={`${quizIndex}-${index}-${option}`}
            className="worldly-quiz-option"
            data-state={isCorrect ? "correct" : isWrong ? "incorrect" : quizSelected === option ? "selected" : ""}
            onClick={() => answerQuiz(option)}
            disabled={Boolean(quizSelected)}
          >
            <span className="worldly-quiz-letter">{String.fromCharCode(65 + index)}</span>
            <span className="worldly-quiz-option-text">{option}</span>
            {isCorrect && <span className="worldly-quiz-option-mark is-correct" aria-label="Correct"><Check size={17} strokeWidth={2.6} /></span>}
            {isWrong && <span className="worldly-quiz-option-mark is-incorrect" aria-label="Wrong"><X size={17} strokeWidth={2.6} /></span>}
          </button>;
        })}</div>
        <p className="worldly-quiz-score-foot">{quizScore} of {quizQuestions.length} right so far</p>
      </div>;
    }

    const dueIds = dueReviewWords.length;
    const weakIds = weakWords.length;
    const latestDailyTest = todaysQuiz.find((item) => item.kind === "daily");
    const dailyTestDone = Boolean(latestDailyTest);
    return <div className="worldly-section worldly-practice-hub worldly-practice-v2">
      <header className="worldly-clean-page-head">
        <h1 className="worldly-page-heading">Practice</h1>
        {recallSummary.attempts > 0 && <span className="worldly-header-pill">{recallSummary.accuracy}% accuracy</span>}
      </header>

      <section className="worldly-practice-hero">
        <div className="worldly-practice-hero-top">
          <div>
            <h2>Today's session</h2>
            <p>{dueIds > 0 ? `${dueIds} words ready for spaced revision.` : `${todaySeenWords.length} seen · ${todayKnownIds.size} marked known today.`}</p>
          </div>
          {dailyTestDone && <span className="worldly-done-dot"><CheckCircle2 size={15} /> Done</span>}
        </div>
        <div className="worldly-practice-hero-actions">
          <button type="button" className="worldly-ink-cta" onClick={() => dueIds > 0 ? startSmartReview("due") : (setFlashcardsPool("today"), setFlashcardsOpen(true))}>
            {dueIds > 0 ? "Start revision" : "Start flashcards"} <ArrowRight size={16} />
          </button>
          {!dailyTestDone && (
            <button type="button" className="worldly-tonal-btn" onClick={() => beginQuiz("daily")}>
              Daily test
            </button>
          )}
        </div>
      </section>

      <section className="worldly-practice-grid-2x2" aria-label="Practice modes">
        <button type="button" className="worldly-tonal-tile" onClick={() => { setFlashcardsPool("today"); setFlashcardsOpen(true); }}>
          <span className="worldly-mono-icon"><Layers size={20} strokeWidth={1.85} /></span>
          <strong>Flashcards</strong>
          <small>Flip & swipe recall</small>
        </button>
        <button type="button" className="worldly-tonal-tile" onClick={() => setPracticeSheet("quiz")}>
          <span className="worldly-mono-icon"><Lightbulb size={20} strokeWidth={1.85} /></span>
          <strong>Quick quiz</strong>
          <small>5 focused drills</small>
        </button>
        <button type="button" className="worldly-tonal-tile" onClick={() => startPronunciationPractice(dailyPracticeWords[0] ?? wordOfTheDay)}>
          <span className="worldly-mono-icon"><Mic2 size={20} strokeWidth={1.85} /></span>
          <strong>Speaking</strong>
          <small>Listen & pronounce</small>
        </button>
        <button type="button" className="worldly-tonal-tile" onClick={() => setPracticeSheet("apply")}>
          <span className="worldly-mono-icon"><MessageCircle size={20} strokeWidth={1.85} /></span>
          <strong>Apply</strong>
          <small>Dialogues & sentences</small>
        </button>
      </section>

      <section className="worldly-tonal-group" aria-label="Study tools">
        <button type="button" className="worldly-grouped-row" onClick={() => { setWordCompareInitialPair(null); setWordCompareOpen(true); }}>
          <span className="worldly-mono-icon"><ArrowLeftRight size={19} strokeWidth={1.85} /></span>
          <span className="worldly-grouped-row-copy"><strong>Compare words</strong><small>Type any 2 words or browse 100 pairs</small></span>
          <ChevronRight size={18} className="worldly-row-chev" />
        </button>
        <button type="button" className="worldly-grouped-row" onClick={() => setMicroStoryOpen(true)}>
          <span className="worldly-mono-icon"><BookOpen size={19} strokeWidth={1.85} /></span>
          <span className="worldly-grouped-row-copy"><strong>Daily reading</strong><small>5 fresh words in one short story</small></span>
          <ChevronRight size={18} className="worldly-row-chev" />
        </button>
        <button type="button" className="worldly-grouped-row" onClick={() => setVocabularyJournalOpen(true)}>
          <span className="worldly-mono-icon"><BookMarked size={19} strokeWidth={1.85} /></span>
          <span className="worldly-grouped-row-copy"><strong>Word journal</strong><small>Personal notes & sentences</small></span>
          <ChevronRight size={18} className="worldly-row-chev" />
        </button>
        <button type="button" className="worldly-grouped-row" onClick={() => startSmartReview("weak")}>
          <span className="worldly-mono-icon"><RotateCcw size={19} strokeWidth={1.85} /></span>
          <span className="worldly-grouped-row-copy"><strong>Weak words</strong><small>{weakIds ? `${weakIds} words need review` : "No weak words yet"}</small></span>
          <ChevronRight size={18} className="worldly-row-chev" />
        </button>
      </section>
    </div>;
  }

  function renderPracticeSafely() {
    try {
      const content = renderPractice();
      if (content) return content;
      return <div className="worldly-section worldly-practice-recovery">
        <p className="worldly-kicker">PRACTICE</p>
        <h1 className="worldly-page-heading">Your practice space is ready.</h1>
        <p className="worldly-card-copy">Choose an activity to start learning.</p>
        <Button type="button" className="mt-4 rounded-full" onClick={() => selectTab("Practice")}>Reload Practice</Button>
      </div>;
    } catch (error) {
      console.error("Worldly Practice render failed:", error);
      return <div className="worldly-section worldly-practice-recovery" role="alert">
        <p className="worldly-kicker">PRACTICE</p>
        <h1 className="worldly-page-heading">Practice needs to reload.</h1>
        <p className="worldly-card-copy">Your saved learning progress has not been cleared. Try opening Practice again.</p>
        <Button type="button" className="mt-4 rounded-full" onClick={() => {
          stopSpeechRecognitionSafely();
          setPronunciationListening(false);
          setPronunciationWord(null);
          setPronunciationTranscript("");
          setReviewMode(null);
          setReviewQueue([]);
          setReviewIndex(0);
          setReviewRevealed(false);
          setActiveQuiz(null);
          setQuizQuestions([]);
          setQuizChoices([]);
          setQuizIndex(0);
          setQuizSelected(null);
          setQuizCompleted(false);
          setToast("Practice has been reset. Try again.");
        }}>Try again</Button>
      </div>;
    }
  }

  function renderProfile() {
    if (profileView === "settings") return renderSettings();
    if (profileView === "saved") return renderSavedWords();
    if (profileView === "collection") return renderCollection();
    if (profileView === "history") return renderTrackRecord();
    const weeklyDates = Array.from({ length: 7 }, (_, index) => { const date = new Date(); date.setDate(date.getDate() - (6 - index)); return date; });
    const week = weeklyDates.map((date) => date.toLocaleDateString(undefined, { weekday: "short" }).slice(0, 2));
    const weeklyProgress = weeklyDates.map((date) => countLearnedOnDate(app.learningLog ?? [], getLocalDateKey(date)));
    const maxWeeklyProgress = Math.max(1, ...weeklyProgress);
    const dailyPercent = Math.min(100, Math.round((todayGoalCount / Math.max(app.dailyGoal, 1)) * 100));
    const weeklyTotal = weeklyProgress.reduce((total, value) => total + value, 0);
    const personalPathCategory = [...(app.interests ?? []), ...(app.learningFocus ?? []).flatMap((focus) => FOCUS_CATEGORY_MAP[focus] ?? [])][0] ?? "Everyday English";
    const discoveredCount = Math.max(app.totalDiscovered, app.discovered.length);
    const rank = getXpRank(app.xp ?? 0);
    const xpProg = getXpProgress(app.xp ?? 0);
    return <div className="worldly-section worldly-profile-page worldly-profile-v2">
      <header className="worldly-clean-page-head">
        <h1 className="worldly-page-heading">Profile</h1>
        <button type="button" className="worldly-header-icon-btn" aria-label="Open settings" title="Settings" onClick={() => { setLevelsReturnToProfile(false); setSettingsQuery(""); setSettingsCategory(null); setSettingsDocument(null); setProfileView("settings"); }}>
          <SettingsIcon size={20} strokeWidth={1.85} />
        </button>
      </header>

      <section className="worldly-profile-hero-v2" aria-label="Profile overview">
        <div className="worldly-profile-hero-row">
          <button
            type="button"
            className="worldly-avatar-btn"
            aria-label="Change profile picture"
            onClick={() => { giveHaptic("light"); setAvatarPickerOpen(true); }}
          >
            <span className="worldly-avatar worldly-profile-avatar">
              {app.avatar ? <img src={app.avatar} alt={`${app.name || "Your"} profile`} /> : (app.name || "W").slice(0, 1).toUpperCase()}
            </span>
            <span className="worldly-avatar-edit-pip" aria-hidden="true"><Camera size={11} strokeWidth={2.4} /></span>
          </button>
          <div className="worldly-profile-hero-copy">
            <h2>{app.name || "Learner"}</h2>
            <p>{app.level} · {(app.learningFocus ?? [])[0] || "Daily vocabulary"}</p>
          </div>
          <button type="button" className="worldly-xp-ring-badge" aria-label={`Level ${rank.level} ${rank.title}`} onClick={() => { setLevelsReturnToProfile(true); setSettingsQuery(""); setSettingsDocument(null); setSettingsCategory("levels"); setProfileView("settings"); }}>
            <svg viewBox="0 0 48 48" aria-hidden="true">
              <circle className="worldly-ring-bg" cx="24" cy="24" r="20" />
              <circle className="worldly-ring-fill" cx="24" cy="24" r="20" strokeDasharray={125.7} strokeDashoffset={125.7 - (125.7 * xpProg.percent) / 100} />
            </svg>
            <span>Lv.{rank.level}</span>
          </button>
        </div>

        <button type="button" className="worldly-profile-xp-card" onClick={() => { setLevelsReturnToProfile(true); setSettingsQuery(""); setSettingsDocument(null); setSettingsCategory("levels"); setProfileView("settings"); }}>
          <div className="worldly-profile-xp-meta">
            <span className="worldly-profile-xp-rank"><strong>{rank.title}</strong><small>{app.xp ?? 0} XP</small></span>
            <span className="worldly-profile-xp-next">{xpProg.needed ? `${xpProg.remaining} XP left` : "Max rank"} <ChevronRight size={14} /></span>
          </div>
          <div className="worldly-xp-segments" aria-hidden="true">
            {Array.from({ length: 10 }, (_, segIdx) => {
              const threshold = (segIdx + 1) * 10;
              const filled = xpProg.percent >= threshold;
              const partial = !filled && xpProg.percent > segIdx * 10;
              return <span key={segIdx} className={filled ? "is-filled" : partial ? "is-partial" : ""} />;
            })}
          </div>
        </button>

        <div className="worldly-profile-metric-strip" aria-label="Learning records">
          <div><strong>{discoveredCount}</strong><span>Discovered</span></div>
          <div><strong>{app.learned.length}</strong><span>Known</span></div>
          <button type="button" className="worldly-metric-btn" onClick={() => setStreakSheetOpen(true)}>
            <strong>{learningStreak}</strong>
            <span>Day streak</span>
          </button>
        </div>
      </section>

      <section className="worldly-library-expose" aria-label="Library">
        <button type="button" className="worldly-tonal-tile" onClick={() => setProfileView("saved")}>
          <span className="worldly-mono-icon"><Bookmark size={20} strokeWidth={1.85} /></span>
          <strong>Saved words</strong>
          <small>{app.saved.length} {app.saved.length === 1 ? "word" : "words"}</small>
        </button>
        <button type="button" className="worldly-tonal-tile" onClick={() => { const first = Object.keys(app.collections)[0] ?? "Daily English"; setCollectionName(first); setProfileView("collection"); }}>
          <span className="worldly-mono-icon"><FolderHeart size={20} strokeWidth={1.85} /></span>
          <strong>Collections</strong>
          <small>{Object.keys(app.collections).length} lists</small>
        </button>
      </section>

      <section className="worldly-rhythm-card">
        <div className="worldly-rhythm-head">
          <div>
            <strong>Last 7 days</strong>
            <small>{todayGoalCount}/{app.dailyGoal} today · {weeklyTotal} known this week</small>
          </div>
          <span className="worldly-rhythm-pct">{dailyPercent}%</span>
        </div>
        <div className="worldly-week-chart">
          {week.map((day, index) => (
            <div key={index} className="worldly-week-day">
              <span className="worldly-week-bar-wrap">
                <span className={index === 6 ? "is-today" : ""} style={{ height: `${weeklyProgress[index] ? Math.max(8, (weeklyProgress[index] / maxWeeklyProgress) * 44) : 4}px` }} />
              </span>
              <small>{day}</small>
            </div>
          ))}
        </div>
      </section>

      <section className="worldly-milestones-strip-section">
        <div className="worldly-editorial-list-head">
          <h2>Milestones</h2>
          <button type="button" className="worldly-inline-link-btn" onClick={() => setMilestoneSheet("all")}>
            {milestonesList.filter((m) => m.unlocked).length}/{milestonesList.length} · How to unlock
          </button>
        </div>
        <div className="worldly-milestones-scroll">
          {milestonesList.map((badge) => {
            const BadgeIcon = badge.icon;
            const pct = Math.min(100, Math.round((badge.current / Math.max(1, badge.target)) * 100));
            return <button type="button" key={badge.id} className={`worldly-ms-medal ${badge.unlocked ? "is-unlocked" : "is-locked"}`} onClick={() => setMilestoneSheet(badge.id)}>
              <span className="worldly-ms-clean-icon" aria-hidden="true"><BadgeIcon size={25} strokeWidth={1.85} /></span>
              <strong>{badge.title}</strong>
              <small>{badge.unlocked ? "Unlocked" : badge.progress}</small>
              <span className="worldly-ms-mini-bar" aria-hidden="true"><span style={{ width: `${pct}%` }} /></span>
            </button>;
          })}
        </div>
      </section>

      <section className="worldly-tonal-group">
        <button type="button" className="worldly-grouped-row" onClick={() => { setSelectedCategories(app.interests ?? []); setSelectedFocus(app.learningFocus ?? []); setModal("interests"); }}>
          <span className="worldly-mono-icon"><Compass size={19} strokeWidth={1.85} /></span>
          <span className="worldly-grouped-row-copy">
            <strong>Topics & focus</strong>
            <small>{(app.interests ?? []).length ? `${app.interests.slice(0, 2).join(", ")}${app.interests.length > 2 ? ` +${app.interests.length - 2}` : ""}` : personalPathCategory}</small>
          </span>
          <ChevronRight size={18} className="worldly-row-chev" />
        </button>
        <button type="button" className="worldly-grouped-row" onClick={() => { setCollectionWordId(null); setCollectionName(""); setModal("collection"); }}>
          <span className="worldly-mono-icon"><Plus size={19} strokeWidth={1.85} /></span>
          <span className="worldly-grouped-row-copy">
            <strong>New collection</strong>
            <small>Group your favourite words</small>
          </span>
          <ChevronRight size={18} className="worldly-row-chev" />
        </button>
        <button type="button" className="worldly-grouped-row" onClick={() => { giveHaptic("light"); setProfileView("history"); }}>
          <span className="worldly-mono-icon"><History size={19} strokeWidth={1.85} /></span>
          <span className="worldly-grouped-row-copy">
            <strong>Track record & history</strong>
            <small>{discoveredCount} words · {recallSummary.attempts ? `${recallSummary.accuracy}% accuracy` : `${(app.quizHistory ?? []).length} quizzes`}</small>
          </span>
          <ChevronRight size={18} className="worldly-row-chev" />
        </button>
      </section>
    </div>;
  }

  function renderTrackRecord() {
    const discoveredCount = Math.max(app.totalDiscovered, app.discovered.length);
    const quizEntries = [...(app.quizHistory ?? [])].reverse();
    const totalQuizQuestions = quizEntries.reduce((sum, q) => sum + (q.total || 0), 0);
    const totalQuizCorrect = quizEntries.reduce((sum, q) => sum + (q.score || 0), 0);
    const totalRight = Math.max(recallSummary.correct, totalQuizCorrect);
    const totalAnswered = Math.max(recallSummary.attempts, totalQuizQuestions);
    const overallAccuracy = totalAnswered > 0 ? Math.round((totalRight / totalAnswered) * 100) : 0;
    const recentLearnedEntries = [...(app.learningLog ?? [])].reverse().slice(0, 24);
    const discoveredSet = new Set(app.discovered);
    const learnedSet = new Set(app.learned);
    const catCountMap = new Map<string, { seen: number; known: number }>();
    for (const w of wordCatalogue) {
      const isSeen = discoveredSet.has(w.id);
      const isKnown = learnedSet.has(w.id);
      if (!isSeen && !isKnown) continue;
      const bucket = catCountMap.get(w.category) ?? { seen: 0, known: 0 };
      if (isSeen) bucket.seen += 1;
      if (isKnown) bucket.known += 1;
      catCountMap.set(w.category, bucket);
    }
    const categoryStats = Array.from(catCountMap.entries())
      .map(([name, counts]) => ({ name, seen: counts.seen, known: counts.known }))
      .sort((a, b) => (b.known + b.seen) - (a.known + a.seen));

    const quizNameMap: Record<QuizKind, string> = {
      meaning: "Meaning quiz",
      hindi: "Hindi to English",
      fill: "Fill in the blanks",
      match: "Hindi check",
      challenge: "Timed sprint",
      revision: "Smart revision",
      daily: "Daily test",
    };

    return (
      <div className="worldly-section worldly-history-page">
        <button type="button" className="worldly-back-circle-row" onClick={() => { giveHaptic("light"); setProfileView("main"); }}>
          <span className="worldly-back-circle"><ChevronLeft size={20} strokeWidth={2} /></span>
          <span>Profile</span>
        </button>
        <header className="worldly-clean-page-head">
          <div>
            <h1 className="worldly-page-heading">Track record</h1>
            <p className="worldly-card-copy">Your complete learning stats and history.</p>
          </div>
          <span className="worldly-tag">Lv.{getXpRank(app.xp ?? 0).level}</span>
        </header>

        <section className="worldly-history-grid" aria-label="Overall statistics">
          <div className="worldly-history-stat-card"><strong>{discoveredCount}</strong><span>Words viewed</span></div>
          <div className="worldly-history-stat-card"><strong>{app.learned.length}</strong><span>Words known</span></div>
          <div className="worldly-history-stat-card"><strong>{totalRight}/{totalAnswered}</strong><span>Right answers</span></div>
          <div className="worldly-history-stat-card"><strong>{overallAccuracy}%</strong><span>Accuracy</span></div>
          <div className="worldly-history-stat-card"><strong>{quizEntries.length}</strong><span>Quizzes done</span></div>
          <div className="worldly-history-stat-card"><strong>{app.xp ?? 0}</strong><span>Total XP</span></div>
        </section>

        {categoryStats.length > 0 && (
          <section className="worldly-history-section">
            <div className="worldly-editorial-list-head">
              <h2>By topic</h2>
              <span>{categoryStats.length} active</span>
            </div>
            <div className="worldly-tonal-group worldly-history-topic-list">
              {categoryStats.map((cat) => (
                <div key={cat.name} className="worldly-history-topic-row">
                  <div className="worldly-history-topic-top">
                    <strong>{cat.name}</strong>
                    <small>{cat.known} known · {cat.seen} seen</small>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="worldly-history-section">
          <div className="worldly-editorial-list-head">
            <h2>Quiz history</h2>
            <span>{quizEntries.length}</span>
          </div>
          {quizEntries.length > 0 ? (
            <div className="worldly-tonal-group worldly-history-log-list">
              {quizEntries.slice(0, 20).map((entry, idxEntry) => {
                const pct = entry.total > 0 ? Math.round((entry.score / entry.total) * 100) : 0;
                return (
                  <div key={`${entry.completedAt}-${idxEntry}`} className="worldly-history-log-row">
                    <div className="worldly-history-log-copy">
                      <strong>{quizNameMap[entry.kind] ?? "Quiz"}</strong>
                      <small>{entry.date}</small>
                    </div>
                    <span className="worldly-history-score-pill">{entry.score}/{entry.total} · {pct}%</span>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="worldly-empty">Complete a quiz in Practice to see your scores here.</div>
          )}
        </section>

        <section className="worldly-history-section">
          <div className="worldly-editorial-list-head">
            <h2>Recent known words</h2>
            <span>{recentLearnedEntries.length}</span>
          </div>
          {recentLearnedEntries.length > 0 ? (
            <div className="worldly-tonal-group worldly-history-log-list">
              {recentLearnedEntries.map((entry, idxEntry) => {
                const sep = entry.lastIndexOf("@");
                const wordId = sep > 0 ? entry.slice(0, sep) : entry;
                const dateLabel = sep > 0 ? entry.slice(sep + 1) : "";
                const found = wordCatalogueById.get(wordId);
                return (
                  <button
                    key={`${entry}-${idxEntry}`}
                    type="button"
                    className="worldly-history-log-row is-clickable"
                    onClick={() => { if (found) showWord(found); }}
                  >
                    <div className="worldly-history-log-copy">
                      <strong>{found?.word ?? wordId}</strong>
                      <small>{found?.english ?? "Learned word"}</small>
                    </div>
                    <span className="worldly-history-date">{dateLabel}</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="worldly-empty">Mark words as Known on Home to build your word timeline.</div>
          )}
        </section>
      </div>
    );
  }

  function renderSavedWords() {
    const categories = ["All categories", ...Array.from(new Set(savedWords.map((word) => word.category)))];
    return <div className="worldly-section"><button type="button" className="worldly-back-circle-row" onClick={() => { giveHaptic("light"); setProfileView("main"); }}><span className="worldly-back-circle"><ChevronLeft size={20} strokeWidth={2} /></span><span>Profile</span></button><div className="worldly-section-head"><div><h1 className="worldly-page-heading">Saved words</h1></div><span className="worldly-tag">{savedWords.length} saved</span></div>
      <label className="worldly-search"><Search size={17} /><input aria-label="Search saved words" placeholder="Search your words…" value={savedQuery} onChange={(event) => setSavedQuery(event.target.value)} /></label>
      <div className="worldly-pill-row">{categories.map((category) => <FilterPill label={category === "All categories" ? category : category.replace(" & Speaking", "")} value={category} current={savedFilter} onChange={setSavedFilter} key={category} />)}</div>
      {filteredSaved.length ? <div className="worldly-clean-word-list">{filteredSaved.map((word) => renderWordRow(word, <span onClick={(event) => event.stopPropagation()} style={{ display: "flex", gap: 6 }}><button className={`worldly-action-label ${app.learned.includes(word.id) ? "is-active" : ""}`} aria-label={app.learned.includes(word.id) ? `Mark ${word.word} as needing practice` : `Mark ${word.word} as learned`} title="Mark learned" onClick={() => app.learned.includes(word.id) ? unmarkLearned(word) : recordLearned(word)}><CheckCheck size={18} strokeWidth={1.9} /></button><button className="worldly-action-label" aria-label={`Remove ${word.word}`} title="Remove saved word" onClick={() => setConfirmAction({ title: "Remove saved word?", message: `Remove “${word.word}” from your saved words?`, confirmLabel: "Remove", onConfirm: () => toggleSaved(word) })}><X size={17} strokeWidth={1.9} /></button></span>))}</div> : <div className="worldly-empty">{savedWords.length ? "No saved words match that search." : "No saved words yet."}</div>}
      <div className="worldly-saved-footer-actions">
        {savedWords.length > 0 && <Button className="rounded-full" onClick={() => { setFlashcardsPool("saved"); setTab("Practice"); setProfileView("main"); setFlashcardsOpen(true); }}><Layers size={17} className="mr-2" />Flashcard drill</Button>}
        <Button variant="outline" className="rounded-full" onClick={() => openAddCustomWord()}><Plus size={18} className="mr-1" />Add custom word</Button>
        <Button variant="outline" className="rounded-full" onClick={() => { setCollectionWordId(null); setCollectionName(""); setModal("collection"); }}><FolderHeart size={17} className="mr-2" />New collection</Button>
      </div>
    </div>;
  }

  function renderCollection() {
    const collectionWordSet = new Set(app.collections[collectionName] ?? []);
    const collectionWords = wordCatalogue.filter((word) => collectionWordSet.has(word.id));
    return <div className="worldly-section"><button type="button" className="worldly-back-circle-row" onClick={() => { giveHaptic("light"); setProfileView("main"); }}><span className="worldly-back-circle"><ChevronLeft size={20} strokeWidth={2} /></span><span>Profile</span></button><div className="worldly-section-head"><div><h1 className="worldly-page-heading">{collectionName}</h1></div><FolderHeart size={22} strokeWidth={1.8} className="text-primary" /></div><div className="worldly-collection-tools"><button className="worldly-text-button" onClick={() => { setCollectionDraft(collectionName); setModal("rename-collection"); }}>Rename collection</button><button className="worldly-text-button worldly-danger-text" onClick={() => setModal("delete-collection")}>Delete collection</button></div><p className="worldly-setting-note">{collectionWords.length} saved {collectionWords.length === 1 ? "word" : "words"} in this collection.</p>{collectionWords.length ? <div className="worldly-clean-word-list">{collectionWords.map((word) => renderWordRow(word, <button className="worldly-icon-button" aria-label={`Remove ${word.word} from ${collectionName}`} onClick={(event) => { event.stopPropagation(); setConfirmAction({ title: "Remove from collection?", message: `Remove “${word.word}” from ${collectionName}?`, confirmLabel: "Remove", onConfirm: () => { updateApp({ collections: { ...app.collections, [collectionName]: (app.collections[collectionName] ?? []).filter((id) => id !== word.id) } }); showToast(`Removed ${word.word}`, "info"); } }); }}><X size={18} strokeWidth={2} /></button>))}</div> : <div className="worldly-empty">This collection is empty. Open a word and add it here.</div>}<Button variant="outline" className="w-full" onClick={() => { setCollectionWordId(null); setCollectionName(""); setModal("collection"); }}><Plus size={19} className="mr-2" />Create another collection</Button></div>;
  }

  function getFirebaseErrorCode(error: unknown): string {
    return error && typeof error === "object" && "code" in error
      ? String((error as { code?: unknown }).code ?? "")
      : "";
  }

  function hasPasswordProvider(user: User | null): boolean {
    return Boolean(user?.providerData?.some((item) => item?.providerId === "password"));
  }

  function hasGoogleProvider(user: User | null): boolean {
    return Boolean(user?.providerData?.some((item) => item?.providerId === "google.com"));
  }

  async function reauthenticateCurrentUser(user: User, passwordInput?: string): Promise<void> {
    if (hasPasswordProvider(user)) {
      const pwd = (passwordInput ?? "").trim();
      if (!pwd) {
        throw new Error("Enter your current password to confirm this change.");
      }
      if (!user.email) {
        throw new Error("No email is attached to this account.");
      }
      const credential = EmailAuthProvider.credential(user.email, pwd);
      await reauthenticateWithCredential(user, credential);
      return;
    }
    if (hasGoogleProvider(user)) {
      if (isNativeGoogleAuthConfigured()) {
        const res = await WordlyGoogleAuth.signIn({ serverClientId: GOOGLE_WEB_CLIENT_ID });
        if (res.cancelled) throw new Error("Verification was cancelled.");
        if (res.idToken) {
          await reauthenticateWithCredential(user, GoogleAuthProvider.credential(res.idToken));
          return;
        }
      }
      await reauthenticateWithPopup(user, googleProvider);
      return;
    }
    throw new Error("Please sign out and sign in again to verify your account.");
  }

  function formatAccountActionError(error: unknown, fallback: string): string {
    const code = getFirebaseErrorCode(error);
    switch (code) {
      case "auth/wrong-password":
      case "auth/invalid-credential":
        return "Current password is incorrect.";
      case "auth/weak-password":
        return "Choose a stronger password (at least 6 characters).";
      case "auth/email-already-in-use":
        return "That email is already linked to another account.";
      case "auth/invalid-email":
        return "Enter a valid email address.";
      case "auth/requires-recent-login":
        return "Please confirm your current password (or sign in again) to continue.";
      case "auth/popup-closed-by-user":
      case "auth/cancelled-popup-request":
        return "Verification was cancelled.";
      case "auth/network-request-failed":
        return "No internet connection. Check your network and try again.";
      default:
        return error instanceof Error && error.message ? error.message : fallback;
    }
  }

  async function updateAccountEmail() {
    setAccountMessage("");
    const user = auth?.currentUser ?? authUser;
    if (!user) { const m = "Sign in to change email."; setAccountMessage(m); showToast(m, "error"); return; }
    const email = accountEmailDraft.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { const m = "Enter a valid email address."; setAccountMessage(m); showToast(m, "error"); return; }
    setAccountActionBusy(true);
    try {
      try {
        await verifyBeforeUpdateEmail(user, email);
      } catch (firstError) {
        if (getFirebaseErrorCode(firstError) === "auth/requires-recent-login") {
          await reauthenticateCurrentUser(user, currentPasswordDraft);
          await verifyBeforeUpdateEmail(user, email);
        } else {
          throw firstError;
        }
      }
      setCurrentPasswordDraft("");
      const m = "Verification link sent to new email.";
      setAccountMessage(m);
      showToast(m, "success");
    } catch (error) {
      const m = formatAccountActionError(error, "Could not update email.");
      setAccountMessage(m);
      showToast(m, "error");
    } finally { setAccountActionBusy(false); }
  }

  async function updateAccountPassword() {
    setAccountMessage("");
    const user = auth?.currentUser ?? authUser;
    if (!user) { const m = "Sign in to change password."; setAccountMessage(m); showToast(m, "error"); return; }
    if (accountPasswordDraft.length < 6) { const m = "Use at least 6 characters."; setAccountMessage(m); showToast(m, "error"); return; }
    setAccountActionBusy(true);
    try {
      if (hasPasswordProvider(user) && currentPasswordDraft.trim()) {
        await reauthenticateCurrentUser(user, currentPasswordDraft);
      }
      try {
        await updatePassword(user, accountPasswordDraft);
      } catch (firstError) {
        if (getFirebaseErrorCode(firstError) === "auth/requires-recent-login") {
          await reauthenticateCurrentUser(user, currentPasswordDraft);
          await updatePassword(user, accountPasswordDraft);
        } else {
          throw firstError;
        }
      }
      setAccountPasswordDraft("");
      setCurrentPasswordDraft("");
      const m = "Password updated successfully.";
      setAccountMessage(m);
      showToast(m, "success");
    } catch (error) {
      const m = formatAccountActionError(error, "Could not update password.");
      setAccountMessage(m);
      showToast(m, "error");
    } finally { setAccountActionBusy(false); }
  }

  async function signOutAccount() {
    if (!auth || !authUser) {
      setGuestMode(false);
      try { window.localStorage.removeItem(GUEST_MODE_KEY); } catch { /* optional */ }
      showToast("Signed out", "success");
      return;
    }
    setAccountActionBusy(true);
    try { window.localStorage.removeItem(GUEST_MODE_KEY); } catch { /* optional */ }
    try {
      try { window.localStorage.removeItem(LAST_AUTH_UID_KEY); } catch { /* optional */ }
      await signOut(auth);
      if (isNativeWordly()) {
        void WordlyGoogleAuth.signOut().catch(() => undefined);
      }
      showToast("Signed out", "success");
    } catch (error) {
      const m = error instanceof Error ? error.message : "Sign out failed.";
      setAccountMessage(m);
      showToast(m, "error");
    }
    setAccountActionBusy(false);
  }

  async function deleteAccount() {
    const user = auth?.currentUser ?? authUser;
    const firebaseAuth = auth;
    const firestore = db;
    if (!user || !firebaseAuth) {
      setAccountMessage("Sign in to the account you want to delete.");
      return;
    }

    setAccountMessage("");
    setAccountActionBusy(true);
    const uid = user.uid;
    const accountRef = firestore ? doc(firestore, "users", uid) : null;

    try {
      // Re-authenticate up front if password was entered so Firebase permits deletion smoothly.
      if (hasPasswordProvider(user) && deletePasswordDraft.trim()) {
        await reauthenticateCurrentUser(user, deletePasswordDraft);
      }

      // Best-effort cloud record cleanup: never block account deletion if Firestore rules are unconfigured or offline.
      if (firestore && accountRef) {
        try {
          await withStartupTimeout(deleteDoc(accountRef), 3500, "Cloud cleanup timed out.");
        } catch {
          // Proceed with deleting the Firebase Auth account cleanly.
        }
      }

      try {
        await deleteUser(user);
      } catch (firstError) {
        if (getFirebaseErrorCode(firstError) === "auth/requires-recent-login") {
          await reauthenticateCurrentUser(user, deletePasswordDraft);
          if (firestore && accountRef) {
            try { await deleteDoc(accountRef); } catch { /* non-blocking */ }
          }
          await deleteUser(user);
        } else {
          throw firstError;
        }
      }

      try {
        window.localStorage.removeItem(getStateStorageKey(uid));
        window.localStorage.removeItem(getOnboardingStorageKey(uid));
        window.localStorage.removeItem(getTutorialStorageKey(uid));
        window.localStorage.removeItem(GUEST_MODE_KEY);
      } catch { /* local cleanup optional */ }

      setDeletePasswordDraft("");
      setDeleteAccountDialogOpen(false);
      setAccountMessage("");
      setGuestMode(false);
      setAuthUser(null);
      setAccountDataLoaded(true);
      setOnboarded(false);
      setApp(DEFAULT_STATE);
      setProfileView("main");
      setSettingsCategory(null);
      setSettingsDocument(null);
      setCloudWriteEnabled(false);
      setCloudHydrationComplete(true);
      setCloudSyncStatus("disabled");
      showToast("Account deleted", "success");
    } catch (error) {
      const m = formatAccountActionError(error, "Could not delete account. Please try again.");
      setAccountMessage(m);
      showToast(m, "error");
    } finally {
      setAccountActionBusy(false);
    }
  }

  async function addWidgetToHomeScreen() {
    if (!isNativeWordly()) {
      setWidgetStatus("Install the Android app to add a home-screen widget.");
      return;
    }
    setWidgetPinBusy(true);
    setWidgetStatus("");
    try {
      const result = await WordlyWidget.requestPin();
      if (!result.supported) {
        setWidgetStatus("This launcher does not support the quick-add prompt. Long-press the home screen, open Widgets, then choose Wordly.");
      } else if (result.accepted) {
        setWidgetStatus("Android opened its confirmation. Tap Add to place Wordly on your home screen.");
      } else {
        setWidgetStatus("The widget request was not accepted. You can add Wordly from your launcher's Widgets list.");
      }
    } catch {
      setWidgetStatus("Couldn't open the widget picker. Long-press your home screen and choose Widgets → Wordly.");
    } finally {
      setWidgetPinBusy(false);
    }
  }

  function renderSettings() {
    const preferenceLabels: [keyof Preferences, string, string][] = [
      ["hindi", "Hindi meaning", "Show Hindi translation"],
      ["pronunciation", "Pronunciation", "Phonetics and audio"],
      ["examples", "Examples", "Sample sentences"],
      ["synonyms", "Similar words", "Show synonyms"],
      ["antonyms", "Opposite words", "Show antonyms"],
      ["haptics", "Haptics", "Touch feedback"],
    ];
    const query = settingsQuery.trim().toLowerCase();
    const categoryInfo = SETTINGS_CATEGORIES.find((item) => item.id === settingsCategory);
    const categoryQueryMatch = Boolean(categoryInfo && categoryInfo.title.toLowerCase().includes(query));
    const settingMatches = (...parts: string[]) => !query || categoryQueryMatch || parts.join(" ").toLowerCase().includes(query);
    const categoryCards = SETTINGS_CATEGORIES.filter((item) => !query || `${item.title} ${item.note} ${item.keywords}`.toLowerCase().includes(query));
    const pageBack = () => {
      giveHaptic("light");
      if (settingsDocument) setSettingsDocument(null);
      else if (settingsCategory === "levels" && levelsReturnToProfile) {
        setLevelsReturnToProfile(false);
        setSettingsCategory(null);
        setProfileView("main");
      } else if (settingsCategory) setSettingsCategory(null);
      else setProfileView("main");
    };
    const pageTitle = settingsDocument === "about-wordly" ? "About Wordly" : settingsDocument === "data-safety" ? "Data safety" : settingsDocument === "privacy-policy" ? "Privacy policy" : settingsDocument === "terms" ? "Terms & conditions" : categoryInfo?.title ?? "Settings";

    if (settingsDocument) {
      return <div className="worldly-section worldly-settings-page worldly-settings-document">
        <div className="worldly-settings-heading"><button type="button" className="worldly-settings-back" aria-label="Back" onClick={pageBack}><ChevronLeft size={21} strokeWidth={2} /></button><div><h1 className="worldly-page-heading">{pageTitle}</h1><p className="worldly-kicker">WORDLY · VERSION {SETTINGS_VERSION}</p></div></div>
        {settingsDocument === "about-wordly" && <div className="worldly-settings-panel worldly-policy-content worldly-about-doc">
          <div className="worldly-about-doc-hero">
            <div className="worldly-about-mark"><span>w</span></div>
            <h2>wordly</h2>
            <p className="worldly-about-doc-tagline">Scroll smarter.</p>
            <span className="worldly-tag">Version {SETTINGS_VERSION}</span>
          </div>
          <div className="worldly-about-doc-card">
            <h3>What is Wordly?</h3>
            <p>Wordly turns quick daily scrolling into a simple English vocabulary habit. Swipe through clear words, Hindi meanings, everyday examples, and voice audio.</p>
          </div>
          <div className="worldly-about-doc-card">
            <h3>How it helps you grow</h3>
            <p><strong>Daily Word Reel:</strong> Swipe vertically through fresh words tailored to your level and topics without repeating words you already discovered.</p>
            <p><strong>Active Practice:</strong> Remember words with quick quizzes, flashcards, conversations, sentence building, word comparisons, and speaking practice.</p>
            <p><strong>Personal Word Library:</strong> Bookmark words, organise custom collections, and keep personal notes in your Vocabulary Journal.</p>
            <p><strong>Home-Screen Widget & Reminders:</strong> Keep a daily word right on your phone's home screen with clean custom themes and optional gentle daily reminders.</p>
          </div>
          <div className="worldly-about-doc-card">
            <h3>Built for focus & privacy</h3>
            <p>Guest mode keeps your progress private on your phone, and signing in syncs your words, streak, and preferences across devices.</p>
          </div>
          <div className="worldly-about-doc-card">
            <h3>Support & feedback</h3>
            <p>Have a suggestion, bug report, or question? Reach out directly via email and help shape future updates.</p>
            <a className="worldly-settings-contact" href="mailto:contactus.sunyy@gmail.com?subject=Wordly%20Support"><span className="worldly-settings-contact-icon"><Mail size={18} /></span><span><strong>Email support</strong><small>contactus.sunyy@gmail.com</small></span><ChevronRight size={18} /></a>
          </div>
        </div>}
        {settingsDocument === "data-safety" && <div className="worldly-settings-panel worldly-policy-content">
          <p className="worldly-policy-lead">Your learning data stays private and under your control.</p>
          <h3>On your phone</h3><p>Your name, profile picture, saved words, collections, streak, XP, and app preferences stay stored privately on your phone.</p>
          <h3>Account sync</h3><p>When you sign in, your progress syncs securely to your private account so you can restore it anytime. Guest mode keeps everything on your phone only.</p>
          <h3>Microphone & voice</h3><p>Speaking practice asks for microphone access only when you tap Start speaking. Wordly never saves or uploads voice recordings.</p>
          <h3>Deleting your data</h3><p>You can clear saved words, reset progress, or delete your account anytime in Settings.</p>
        </div>}
        {settingsDocument === "privacy-policy" && <div className="worldly-settings-panel worldly-policy-content">
          <p className="worldly-policy-lead">Wordly respects your privacy and keeps your learning data simple and secure.</p>
          <h3>What is saved</h3><p>Wordly saves your name, profile picture, learning goals, saved words, collections, quiz history, streak, XP, and appearance preferences.</p>
          <h3>How it is used</h3><p>Your data is used only to personalise your daily words, track your progress, and remember your settings.</p>
          <h3>Permissions</h3><p>Notifications are requested only if you turn on daily reminders. Microphone access is requested only when you use Speaking practice.</p>
          <h3>Your control</h3><p>You can export a backup, reset your progress, or permanently delete your account anytime inside Settings.</p>
          <h3>Contact</h3><p>Questions about privacy can be sent to <a href="mailto:contactus.sunyy@gmail.com">contactus.sunyy@gmail.com</a>.</p>
          <p className="worldly-policy-updated">Last updated: 8 December 2026</p>
        </div>}
        {settingsDocument === "terms" && <div className="worldly-settings-panel worldly-policy-content">
          <p className="worldly-policy-lead">By using Wordly, you agree to use the app responsibly for personal learning.</p>
          <h3>Learning content</h3><p>Definitions, translations, pronunciations and examples are provided for educational use. Language can vary by context and region, so check important meanings against trusted learning references.</p>
          <h3>Personal use</h3><p>Use the app and its learning content lawfully. Do not attempt to disrupt the app, interfere with other users or misuse any connected browser feature.</p>
          <h3>Your data</h3><p>Guest progress stays on your phone, while signed-in progress syncs to your account. Use Export backup anytime to keep an extra copy.</p>
          <h3>Availability</h3><p>Some voice and online features depend on your phone settings and internet connection.</p>
          <h3>Contact</h3><p>Questions about these terms can be sent to <a href="mailto:contactus.sunyy@gmail.com">contactus.sunyy@gmail.com</a>.</p>
          <p className="worldly-policy-updated">Last updated: 8 December 2026</p>
        </div>}
      </div>;
    }

    const settingsGroups: Array<"Learning" | "Appearance" | "Account & App"> = ["Learning", "Appearance", "Account & App"];
    return <div className="worldly-section worldly-settings-page worldly-settings-v2">
      <div className="worldly-settings-heading"><button type="button" className="worldly-settings-back" aria-label={settingsCategory ? "Back to settings" : "Back to profile"} onClick={pageBack}><ChevronLeft size={21} strokeWidth={2} /></button><div><h1 className="worldly-page-heading">{pageTitle}</h1></div></div>
      {!settingsCategory && (
        <label className="worldly-settings-search">
          <Search size={18} strokeWidth={1.9} aria-hidden="true" />
          <input aria-label="Search settings" placeholder="Search settings" value={settingsQuery} onChange={(event) => setSettingsQuery(event.target.value)} />
          {settingsQuery && <button type="button" className="worldly-search-clear-btn" aria-label="Clear settings search" onClick={() => setSettingsQuery("")}><X size={16} /></button>}
        </label>
      )}

      {!settingsCategory && <>
        <div className="worldly-settings-groups-v2">
          {settingsGroups.map((groupName) => {
            const items = categoryCards.filter((item) => item.group === groupName);
            if (!items.length) return null;
            return <div key={groupName} className="worldly-settings-group-block">
              <div className="worldly-settings-group-label">{groupName}</div>
              <div className="worldly-tonal-group">
                {items.map((item) => {
                  const Icon = item.icon;
                  return <button type="button" className="worldly-grouped-row" key={item.id} onClick={() => { setSettingsQuery(""); setSettingsCategory(item.id); }}>
                    <span className="worldly-mono-icon"><Icon size={20} strokeWidth={1.75} /></span>
                    <span className="worldly-grouped-row-copy"><strong>{item.title}</strong><small>{item.note}</small></span>
                    <ChevronRight size={18} className="worldly-row-chev" />
                  </button>;
                })}
              </div>
            </div>;
          })}
        </div>
        {query && categoryCards.length === 0 && <div className="worldly-empty">No settings match “{settingsQuery}”.</div>}
      </>}

      {settingsCategory === "account" && <section className="worldly-settings-group">
        <div className="worldly-settings-panel">
          {settingMatches("profile photo", "avatar", "display name", "profile") && <div className="worldly-settings-account-row"><label className="worldly-avatar worldly-settings-avatar" style={{ cursor: "pointer" }} aria-label="Change profile picture">{avatarPreview || app.avatar ? <img src={avatarPreview || app.avatar} alt="Profile preview" /> : (app.name || "W").slice(0, 1).toUpperCase()}<input type="file" accept="image/*" className="worldly-sr-file" onChange={(event) => { const file = event.target.files?.[0]; if (!file) return; const reader = new FileReader(); reader.onload = () => { const preview = typeof reader.result === "string" ? reader.result : ""; setAvatarPreview(preview); updateApp({ avatar: preview }); showToast("Profile photo updated", "success"); }; reader.readAsDataURL(file); }} /></label><div className="worldly-settings-account-copy"><strong>{app.name || "Learner"}</strong><span>{authUser ? authUser.email : "Guest · This device"}</span></div></div>}
          {settingMatches("display name", "name") && <label className="worldly-settings-field worldly-account-input">Name<input aria-label="Edit your name" maxLength={30} value={app.name} onChange={(event) => updateApp({ name: event.target.value })} /></label>}
          {settingMatches("level", "xp", "rank") && <SettingRow title={`Level ${getXpRank(app.xp ?? 0).level} · ${getXpRank(app.xp ?? 0).title}`} note={`${app.xp ?? 0} XP · Tap to view all levels`} onClick={() => setSettingsCategory("levels")} trailing={<ChevronRight size={17} />} />}
          <div className="worldly-settings-subtitle worldly-settings-subtitle-spaced">Account</div>
          {authUser ? <>
            <div className="worldly-account-status-row"><span className="worldly-account-status-dot" /><span><strong>Signed in</strong><small>{authUser.emailVerified ? "Verified" : "Verification pending"}</small></span></div>
            {settingMatches("email", "change email", "address") && <label className="worldly-settings-field worldly-account-input">Email<input aria-label="Account email address" type="email" autoComplete="email" value={accountEmailDraft} onChange={(event) => setAccountEmailDraft(event.target.value)} /></label>}
            {settingMatches("email", "change email", "address") && <button type="button" className="worldly-settings-text-action worldly-settings-action-row" disabled={accountActionBusy || accountEmailDraft.trim().toLowerCase() === (authUser.email ?? "").toLowerCase()} onClick={() => void updateAccountEmail()}><span>Update email</span><ChevronRight size={18} /></button>}
            {settingMatches("password", "change password", "security") && <>
              {hasPasswordProvider(authUser) && <label className="worldly-settings-field worldly-account-input"><span>Current password</span><span className="worldly-settings-password-wrap"><input aria-label="Current account password" type={showCurrentPassword ? "text" : "password"} autoComplete="current-password" placeholder="Enter current password" value={currentPasswordDraft} onChange={(event) => setCurrentPasswordDraft(event.target.value)} /><button type="button" className="worldly-password-toggle" aria-label={showCurrentPassword ? "Hide current password" : "Show current password"} onClick={() => setShowCurrentPassword((v) => !v)}>{showCurrentPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button></span></label>}
              <label className="worldly-settings-field worldly-account-input"><span>New password</span><span className="worldly-settings-password-wrap"><input aria-label="New account password" type={showAccountPassword ? "text" : "password"} autoComplete="new-password" minLength={6} placeholder="Min 6 characters" value={accountPasswordDraft} onChange={(event) => setAccountPasswordDraft(event.target.value)} /><button type="button" className="worldly-password-toggle" aria-label={showAccountPassword ? "Hide password" : "Show password"} onClick={() => setShowAccountPassword((v) => !v)}>{showAccountPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button></span></label>
              <button type="button" className="worldly-settings-text-action worldly-settings-action-row" disabled={accountActionBusy || accountPasswordDraft.length < 6} onClick={() => void updateAccountPassword()}><span>{accountActionBusy ? "Updating…" : "Change password"}</span><ChevronRight size={18} /></button>
            </>}
            <div className="worldly-account-sync-card"><span><strong>Cloud sync</strong><small>{cloudSyncStatus === "saving" ? "Saving…" : cloudSyncStatus === "synced" ? "Up to date" : cloudSyncStatus === "loading" ? "Loading…" : cloudSyncStatus === "error" ? "Sync error" : "Local only"}</small></span><span className={`worldly-account-sync-pill is-${cloudSyncStatus}`}>{cloudSyncStatus === "synced" ? "Synced" : cloudSyncStatus === "saving" ? "Saving" : cloudSyncStatus === "error" ? "Error" : cloudSyncStatus === "loading" ? "Loading" : "Local"}</span></div>
            <button type="button" className="worldly-settings-text-action worldly-settings-action-row" disabled={accountActionBusy} onClick={() => void signOutAccount()}><span>Sign out</span><ArrowRight size={18} /></button>
            <button type="button" className="worldly-settings-text-action worldly-settings-action-row worldly-account-danger" disabled={accountActionBusy} onClick={() => { setAccountMessage(""); setDeleteAccountDialogOpen(true); }}><span>Delete account</span><X size={18} /></button>
          </> : <>
            <div className="worldly-account-sync-card"><span><strong>Guest mode</strong><small>Saved on this device only</small></span><span className="worldly-account-sync-pill is-disabled">Guest</span></div>
            <button type="button" className="worldly-settings-text-action" onClick={() => { setGuestMode(false); try { window.localStorage.removeItem(GUEST_MODE_KEY); } catch { /* optional */ } }}>Sign in or create account <ArrowRight size={16} /></button>
          </>}
          {accountMessage && <div className="worldly-inline-banner is-info" role="status"><span className="worldly-inline-banner-icon"><CheckCircle2 size={15} /></span><span>{accountMessage}</span></div>}
        </div>
      </section>}

      {settingsCategory === "levels" && (() => {
        const currentXp = Math.max(0, Math.trunc(app.xp ?? 0));
        const currentRank = getXpRank(currentXp);
        const progress = getXpProgress(currentXp);
        return <section className="worldly-settings-group">
          <div className="worldly-settings-panel worldly-levels-panel">
            <div className="worldly-levels-showcase">
              <div className="worldly-levels-gauge">
                <svg viewBox="0 0 112 112" aria-hidden="true">
                  <circle className="worldly-ring-bg" cx="56" cy="56" r="46" />
                  <circle className="worldly-ring-fill" cx="56" cy="56" r="46" strokeDasharray={289} strokeDashoffset={289 - (289 * progress.percent) / 100} />
                </svg>
                <div className="worldly-levels-gauge-core">
                  <small>LVL</small>
                  <strong>{currentRank.level}</strong>
                </div>
              </div>
              <div className="worldly-levels-showcase-copy">
                <span className="worldly-kicker">RANK</span>
                <h2>{currentRank.title}</h2>
                <p className="worldly-levels-xp-line"><strong>{currentXp}</strong> XP total · {progress.needed ? `${progress.remaining} XP to Lvl ${currentRank.level + 1}` : "Top rank"}</p>
                <div className="worldly-xp-segments" aria-hidden="true">
                  {Array.from({ length: 10 }, (_, segIdx) => {
                    const filled = progress.percent >= (segIdx + 1) * 10;
                    const partial = !filled && progress.percent > segIdx * 10;
                    return <span key={segIdx} className={filled ? "is-filled" : partial ? "is-partial" : ""} />;
                  })}
                </div>
              </div>
            </div>

            <div className="worldly-settings-subtitle worldly-settings-subtitle-spaced">Progression path</div>
            <div className="worldly-levels-timeline">
              {XP_RANKS.map((rank) => {
                const isCurrent = rank.level === currentRank.level;
                const isUnlocked = currentXp >= rank.minXp;
                const xpNeeded = Math.max(0, rank.minXp - currentXp);
                return <div key={rank.level} className={`worldly-level-node ${isCurrent ? "is-current" : isUnlocked ? "is-unlocked" : "is-locked"}`}>
                  <div className="worldly-level-rail" aria-hidden="true">
                    <span className="worldly-level-dot">
                      {isUnlocked && !isCurrent ? <Check size={12} strokeWidth={3} /> : rank.level}
                    </span>
                  </div>
                  <div className="worldly-level-node-card">
                    <div className="worldly-level-copy">
                      <strong>{rank.title}</strong>
                      <small>{rank.nextXp !== null ? `${rank.minXp} – ${rank.nextXp} XP` : `${rank.minXp}+ XP`}</small>
                    </div>
                    <span className="worldly-level-chip">
                      {isCurrent ? `${Math.round(progress.percent)}%` : isUnlocked ? "Done" : `-${xpNeeded}`}
                    </span>
                  </div>
                </div>;
              })}
            </div>

            <div className="worldly-settings-subtitle worldly-settings-subtitle-spaced">Word difficulty</div>
            <div className="worldly-seg-control is-cols-3 worldly-text-size-seg" role="radiogroup" aria-label="Word difficulty">
              <span className="worldly-seg-indicator" aria-hidden="true" style={{ transform: `translate3d(${Math.max(0, DIFFICULTIES.indexOf(app.level)) * 100}%, 0, 0)` }} />
              {DIFFICULTIES.map((lvl) => <button type="button" key={lvl} className={app.level === lvl ? "is-active" : ""} aria-pressed={app.level === lvl} onClick={() => { updateApp({ level: lvl }); showToast(`Difficulty set to ${lvl}`, "success"); }}>
                <strong>{lvl}</strong>
              </button>)}
            </div>
          </div>
        </section>;
      })()}

      {settingsCategory === "learning" && <section className="worldly-settings-group">
        <div className="worldly-settings-panel">
          {settingMatches("daily goal", "daily words", "remembered", "goal", "known") && <><div className="worldly-settings-subtitle">Daily goal</div><div className="worldly-settings-row"><div><strong>Words per day</strong><span>Target unique words on Home</span></div><input aria-label="Daily word goal" type="number" inputMode="numeric" min={1} max={40} step={1} value={Math.min(40, app.dailyGoal)} onChange={(event) => { const value = Number(event.target.value); if (Number.isFinite(value)) { updateApp({ dailyGoal: Math.max(1, Math.min(40, Math.trunc(value))) }); goalCompletionShownFor.current = ""; setDailyGoalCompleteOpen(false); } }} /></div></>}
          {settingMatches("word display", "hindi", "pronunciation", "examples", "synonyms", "antonyms", "haptics", "vibration") && <><div className="worldly-settings-subtitle worldly-settings-subtitle-spaced">Display & feedback</div>{preferenceLabels.filter(([key, label, note]) => settingMatches(label, note, key)).map(([key, label, note]) => <SettingRow key={key} title={label} note={note} toggle={app.preferences[key]} onToggle={() => { updateApp({ preferences: { ...app.preferences, [key]: !app.preferences[key] } }); }} />)}</>}
          {settingMatches("interests", "learning purpose", "focus", "topics") && <><div className="worldly-settings-subtitle worldly-settings-subtitle-spaced">Topics</div><div className="worldly-tag-row worldly-settings-tags">{app.interests.map((interest) => <span className="worldly-tag" key={interest}>{interest}</span>)}{(app.learningFocus ?? []).map((focus) => <span className="worldly-tag worldly-tag-muted" key={focus}>{focus}</span>)}</div><button className="worldly-settings-text-action" onClick={() => { setSelectedCategories(app.interests); setSelectedFocus(app.learningFocus ?? []); setModal("interests"); }}>Edit topics <ChevronRight size={16} /></button></>}
        </div>
      </section>}

      {settingsCategory === "widget" && <section className="worldly-settings-group">
        <div className="worldly-settings-panel worldly-widget-settings">
          <div className="worldly-settings-subtitle">Home-screen widget</div>
          <button type="button" className="worldly-widget-add-button" onClick={() => { giveHaptic("light"); void addWidgetToHomeScreen(); }} disabled={widgetPinBusy}>
            <span className="worldly-widget-add-icon"><Smartphone size={19} /></span>
            <span><strong>{widgetPinBusy ? "Opening…" : widgetAlreadyAdded ? "Add another widget" : "Add to home screen"}</strong><small>{widgetAlreadyAdded ? "Widget active" : "Place daily word on home screen"}</small></span>
            <ChevronRight size={18} />
          </button>
          {widgetStatus && <p className="worldly-settings-help-note" role="status">{widgetStatus}</p>}
          <div className={`worldly-widget-preview worldly-widget-centered is-${app.widgetBackground} is-${app.widgetTheme}`}>
            <span className="worldly-widget-preview-pill">Word of the day{app.widgetShowDate ? ` · ${new Date().toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" })}` : ""}</span>
            <div className="worldly-widget-preview-body">
              <strong className={`size-${app.widgetTextSize}`}>{wordOfTheDay.word}</strong>
              {app.widgetContent !== "word" && <span className="worldly-widget-preview-divider" aria-hidden="true" />}
              {app.widgetContent !== "word" && <p>{wordOfTheDay.english}</p>}
              {app.widgetContent === "example" && <small className="worldly-widget-preview-example">“{wordOfTheDay.example || "A new word today."}”</small>}
            </div>
          </div>
          <div className="worldly-settings-subtitle worldly-settings-subtitle-spaced">Style</div>
          <div className="worldly-settings-row">
            <div><strong>Background</strong></div>
            <OptionPicker
              title="Widget background"
              ariaLabel="Widget card background"
              value={app.widgetBackground}
              options={[
                { value: "frosted", label: "Frosted obsidian" },
                { value: "wordly", label: "Wordly violet" },
                { value: "aurora", label: "Aurora indigo" },
                { value: "ocean", label: "Deep ocean" },
                { value: "forest", label: "Forest pine" },
                { value: "sunset", label: "Rose sunset" },
                { value: "obsidian", label: "Obsidian dark" },
                { value: "midnight", label: "Midnight" },
                { value: "paper", label: "Warm paper" },
                { value: "lavender", label: "Lavender" },
                { value: "sage", label: "Soft sage" },
                { value: "blush", label: "Blush" },
              ]}
              onChange={(next) => { updateApp({ widgetBackground: next as AppState["widgetBackground"] }); showToast("Widget updated", "success"); }}
            />
          </div>
          <div className="worldly-settings-row">
            <div><strong>Word size</strong></div>
            <OptionPicker
              title="Word size"
              ariaLabel="Widget text size"
              value={app.widgetTextSize}
              options={[
                { value: "small", label: "Compact" },
                { value: "medium", label: "Medium" },
                { value: "large", label: "Large" },
              ]}
              onChange={(next) => { updateApp({ widgetTextSize: next as AppState["widgetTextSize"] }); showToast("Widget updated", "success"); }}
            />
          </div>
          <div className="worldly-settings-row">
            <div><strong>Theme</strong></div>
            <OptionPicker
              title="Widget theme"
              ariaLabel="Widget theme"
              value={app.widgetTheme}
              options={[
                { value: "system", label: "System" },
                { value: "light", label: "Light" },
                { value: "dark", label: "Dark" },
              ]}
              onChange={(next) => { updateApp({ widgetTheme: next as AppState["widgetTheme"] }); showToast("Widget updated", "success"); }}
            />
          </div>
          <SettingRow title="Show meaning" note="Display definition below the word" toggle={app.widgetContent !== "word"} onToggle={() => { updateApp({ widgetContent: app.widgetContent === "word" ? "meaning" : "word" }); }} />
          <SettingRow title="Show date" note="Show today's date on widget" toggle={app.widgetShowDate} onToggle={() => { updateApp({ widgetShowDate: !app.widgetShowDate }); }} />
        </div>
      </section>}

      {settingsCategory === "notification" && <section className="worldly-settings-group">
        <div className="worldly-settings-panel worldly-notification-settings">
          <SettingRow title="Notifications" note="Word drops, streak & quiz alerts" toggle={app.notificationEnabled} onToggle={() => { updateApp({ notificationEnabled: !app.notificationEnabled }); notificationScheduleKey.current = ""; }} />

          <div className="worldly-settings-subtitle worldly-settings-subtitle-spaced">Daily word drops</div>
          <div className="worldly-settings-row">
            <div>
              <strong>Words per day</strong>
              <span>Sends daily-goal words with meaning only</span>
            </div>
            <OptionPicker
              title="Words per day"
              ariaLabel="Words sent per day via notification"
              value={String(app.notificationWordsPerDay ?? 3)}
              options={[
                { value: "0", label: "Off" },
                { value: "1", label: "1 word" },
                { value: "2", label: "2 words" },
                { value: "3", label: "3 words" },
                { value: "4", label: "4 words" },
                { value: "5", label: "5 words" },
              ]}
              onChange={(next) => { updateApp({ notificationWordsPerDay: Number(next) }); notificationScheduleKey.current = ""; }}
            />
          </div>
          <div className="worldly-settings-row">
            <div>
              <strong>First alert time</strong>
              <span>Remaining words space out through the day</span>
            </div>
            <input aria-label="First notification time" type="time" value={app.notificationTime} onChange={(event) => { updateApp({ notificationTime: event.target.value || "08:30" }); notificationScheduleKey.current = ""; }} />
          </div>
          <div className="worldly-settings-row">
            <div><strong>Active days</strong></div>
            <OptionPicker
              title="Active days"
              ariaLabel="Notification frequency"
              value={app.notificationFrequency}
              options={[
                { value: "daily", label: "Every day" },
                { value: "weekdays", label: "Weekdays", note: "Mon – Fri" },
                { value: "weekends", label: "Weekends", note: "Sat – Sun" },
              ]}
              onChange={(next) => { updateApp({ notificationFrequency: next as NotificationFrequency }); notificationScheduleKey.current = ""; }}
            />
          </div>

          <div className="worldly-settings-subtitle worldly-settings-subtitle-spaced">Smart reminders</div>
          <SettingRow title="Streak nudge" note="Evening reminder to protect your streak" toggle={app.notificationStreakReminder !== false} onToggle={() => { updateApp({ notificationStreakReminder: !(app.notificationStreakReminder !== false) }); notificationScheduleKey.current = ""; }} />
          <SettingRow title="Quiz & recall challenge" note="Afternoon quick test & flashcard nudge" toggle={app.notificationQuizReminder !== false} onToggle={() => { updateApp({ notificationQuizReminder: !(app.notificationQuizReminder !== false) }); notificationScheduleKey.current = ""; }} />
          <div className="worldly-settings-row">
            <div>
              <strong>Prompt style</strong>
              <span>Fresh hooks so alerts never repeat</span>
            </div>
            <OptionPicker
              title="Prompt style"
              ariaLabel="Notification style"
              value={app.notificationType}
              options={[
                { value: "mixed", label: "Exciting mix", note: "Curiosity, comparisons & quiz hooks" },
                { value: "word_drop", label: "Word + meaning only", note: "Direct scannable definitions" },
                { value: "meaning", label: "Curiosity hooks", note: "Quick guess prompts" },
                { value: "quiz", label: "Quiz challenges", note: "Fast recall nudges" },
                { value: "usage", label: "Real-life usage", note: "Everyday conversation prompts" },
                { value: "comparison", label: "Word comparisons", note: "Difference between tricky pairs" },
              ]}
              onChange={(next) => { updateApp({ notificationType: next as NotificationType }); notificationScheduleKey.current = ""; }}
            />
          </div>

          <button type="button" className="worldly-ink-cta worldly-full-cta" onClick={() => {
            notificationScheduleKey.current = "";
            const seen = new Set<string>();
            const candidates: NotificationWord[] = [];
            const discoveredNotifSet = new Set(app.discovered ?? []);
    const notifCandidates: VocabularyWord[] = [...reelWords, wordOfTheDay];
    for (const w of wordCatalogue) {
      if (notifCandidates.length >= 160) break;
      if (!discoveredNotifSet.has(w.id)) notifCandidates.push(w);
    }
    for (const word of notifCandidates) {
              if (!word || seen.has(word.id)) continue;
              seen.add(word.id);
              candidates.push({ id: word.id, word: word.word, english: word.english, hindi: word.hindi, synonyms: word.synonyms });
              if (candidates.length >= 240) break;
            }
            void scheduleDailyCuriosityNotifications({
              enabled: app.notificationEnabled,
              time: app.notificationTime,
              type: app.notificationType,
              frequency: app.notificationFrequency,
              showMeaning: app.notificationShowMeaning,
              wordsPerDay: app.notificationWordsPerDay ?? 3,
              streakReminder: app.notificationStreakReminder !== false,
              quizReminder: app.notificationQuizReminder !== false,
              currentStreak: learningStreak,
            }, candidates, learnerProfileId || "guest").then((result) => {
              const message = result.ok ? (app.notificationEnabled ? `${result.count} notifications scheduled` : "Notifications turned off") : result.reason ?? "Could not update schedule";
              setNotificationStatus(message);
              showToast(message, result.ok ? "success" : "error");
            });
          }}>
            <CalendarClock size={17} /> Save schedule
          </button>
          {notificationStatus && <p className="worldly-settings-help-note" role="status">{notificationStatus}</p>}
        </div>
      </section>}

      {settingsCategory === "appearance" && (() => {
        const bgName = REEL_BACKGROUNDS.find((item) => item.id === (app.reelBackground ?? "pure-monochrome"))?.label ?? "Black & White";
        const accentName = ACCENT_THEMES.find((item) => item.id === (app.accentTheme ?? "pure-monochrome"))?.label ?? "Black & White";
        const fontName = FONT_STYLES.find((item) => item.id === (app.fontStyle ?? "rounded"))?.label ?? "Rounded";
        const sizeName = TEXT_SIZE_OPTIONS.find((item) => item.id === (app.textSize ?? "medium"))?.label ?? "Medium";
        const modeName = app.theme === "oled" ? "OLED Black" : app.theme === "dark" ? "Dark" : app.theme === "light" ? "Light" : "System";
        const comboName = THEME_COMBOS.find((c) => c.bg === (app.reelBackground ?? "pure-monochrome") && c.accent === (app.accentTheme ?? "pure-monochrome"))?.label ?? "Custom mix";
        const voiceName = VOICE_MODELS.find((v) => v.id === (app.voiceModel ?? "emma-us"))?.name ?? "Emma";
        const iconName = APP_ICON_PRESETS.find((i) => i.id === (app.appIcon ?? "default"))?.label ?? "Obsidian";
        const activeAccentObj = ACCENT_THEMES.find((item) => item.id === (app.accentTheme ?? "pure-monochrome")) ?? ACCENT_THEMES[0]!;
        const activeAccentDot = isOledAppearance ? activeAccentObj.oled : isDarkAppearance ? activeAccentObj.dark : activeAccentObj.light;
        const isOpen = (id: "mode" | "combos" | "background" | "accent" | "voice" | "icon" | "font" | "textSize") => Boolean(query) || customisationOpen === id;
        const toggleGroup = (id: "mode" | "combos" | "background" | "accent" | "voice" | "icon" | "font" | "textSize") => setCustomisationOpen((cur) => cur === id ? null : id);
        return <section className="worldly-settings-group">
          <div className="worldly-settings-panel worldly-customisation-panel">
            {settingMatches("theme mode", "system", "light mode", "dark mode", "oled", "black", "amoled") && <div className={`worldly-custom-accordion ${isOpen("mode") ? "is-open" : ""}`}>
              <button type="button" className="worldly-custom-accordion-head" aria-expanded={isOpen("mode")} onClick={() => toggleGroup("mode")}>
                <span><strong>App mode</strong><small>{modeName}</small></span>
                <ChevronDown size={19} className="worldly-custom-chevron" />
              </button>
              <div className={`worldly-accordion-collapse ${isOpen("mode") ? "is-open" : ""}`} aria-hidden={!isOpen("mode")}><div className="worldly-custom-accordion-body">
                <div className="worldly-theme-options worldly-theme-options-4" role="radiogroup" aria-label="App mode">
                  <button type="button" className={`worldly-theme-option ${app.theme === "system" ? "is-active" : ""}`} aria-pressed={app.theme === "system"} onClick={() => selectAppModeFast("system")}><Monitor size={19} /><span>System</span></button>
                  <button type="button" className={`worldly-theme-option ${app.theme === "light" ? "is-active" : ""}`} aria-pressed={app.theme === "light"} onClick={() => selectAppModeFast("light")}><Sun size={19} /><span>Light</span></button>
                  <button type="button" className={`worldly-theme-option ${app.theme === "dark" ? "is-active" : ""}`} aria-pressed={app.theme === "dark"} onClick={() => selectAppModeFast("dark")}><Moon size={19} /><span>Dark</span></button>
                  <button type="button" className={`worldly-theme-option ${app.theme === "oled" ? "is-active" : ""}`} aria-pressed={app.theme === "oled"} onClick={() => selectAppModeFast("oled")}><Moon size={19} fill="currentColor" /><span>OLED</span></button>
                </div>
              </div></div>
            </div>}

            {settingMatches("frosted", "glass", "glassmorphism", "blur", "translucent", "surface", "theme") && (
              <SettingRow
                title="Frosted glass theme"
                note="Translucent frosted blur on cards, nav bar & popups"
                toggle={app.frostedGlass !== false}
                onToggle={() => {
                  const next = app.frostedGlass === false;
                  giveHaptic("light");
                  updateApp({ frostedGlass: next });
                  showToast(next ? "Frosted glass enabled" : "Solid matte enabled", "info");
                }}
              />
            )}

            {settingMatches("combo", "preset", "pair", "theme", "background", "colour", "color", "edition", "bold", "warm", "cool", "other", "custom") && <div className={`worldly-custom-accordion ${isOpen("combos") ? "is-open" : ""}`}>
              <button type="button" className="worldly-custom-accordion-head" aria-expanded={isOpen("combos")} onClick={() => toggleGroup("combos")}>
                <span><strong>Colour combos</strong><small>{comboName}</small></span>
                <ChevronDown size={19} className="worldly-custom-chevron" />
              </button>
              <div className={`worldly-accordion-collapse ${isOpen("combos") ? "is-open" : ""}`} aria-hidden={!isOpen("combos")}><div className="worldly-custom-accordion-body">
                <div className="worldly-seg-control is-cols-4 worldly-tone-filter-bar" role="tablist" aria-label="Filter colour combos">
                  <span
                    className="worldly-seg-indicator"
                    aria-hidden="true"
                    style={{ transform: `translate3d(${TONE_FILTER_OPTIONS.findIndex((o) => o.id === comboToneFilter) * 100}%, 0, 0)` }}
                  />
                  {TONE_FILTER_OPTIONS.map((opt) => (
                    <button key={opt.id} type="button" role="tab" aria-selected={comboToneFilter === opt.id} className={comboToneFilter === opt.id ? "is-active" : ""} onClick={() => setComboToneFilter(opt.id)}>
                      {opt.label}
                    </button>
                  ))}
                </div>
                <div className="worldly-color-scroll-box"><div className="worldly-edition-grid" key={`combos-${comboToneFilter}`}>
                  {THEME_COMBOS.filter((combo) => comboToneFilter === "all" || combo.tone === comboToneFilter).map((combo) => {
                    const active = (app.reelBackground ?? "pure-monochrome") === combo.bg && (app.accentTheme ?? "pure-monochrome") === combo.accent;
                    const prevBg = isOledAppearance ? "#000000" : isDarkAppearance ? "#0C0C0C" : "#F6F6F6";
                    const prevCard = isOledAppearance ? "#0E0E12" : isDarkAppearance ? "#17171A" : "#FFFFFF";
                    const prevAccent = isOledAppearance ? combo.oledAccentSwatch : isDarkAppearance ? combo.darkAccentSwatch : combo.accentSwatch;
                    const prevText = isDarkAppearance ? "#F4F4F6" : "#111111";
                    const darkCheckOnLight = isDarkAppearance && ["pure-monochrome", "bold-gold", "bold-emerald", "bold-cyan", "warm-amber", "cool-ocean"].includes(combo.id);
                    return (
                      <button
                        type="button"
                        key={combo.id}
                        className={`worldly-edition-card ${active ? "is-active" : ""}`}
                        aria-pressed={active}
                        onClick={() => {
                          giveHaptic("light");
                          updateApp({ reelBackground: combo.bg, accentTheme: combo.accent });
                          showToast(`${combo.label} applied`, "success");
                        }}
                      >
                        <span className="worldly-edition-preview" style={{ background: prevBg }}>
                          <span className="worldly-edition-mini-card" style={{ background: prevCard }}>
                            <span className="worldly-edition-mini-top">
                              <span className="worldly-edition-mini-aa" style={{ color: prevText }}>Aa</span>
                              <span className="worldly-edition-mini-dot" style={{ background: prevAccent }} />
                            </span>
                            <span className="worldly-edition-mini-track" style={{ background: isDarkAppearance ? "rgba(255,255,255,0.12)" : "rgba(18,18,17,0.09)" }}>
                              <span style={{ background: prevAccent }} />
                            </span>
                            <span className="worldly-edition-mini-cta" style={{ background: prevAccent }} />
                          </span>
                          {active && (
                            <span className="worldly-edition-check" style={{ background: prevAccent, color: darkCheckOnLight ? "#111111" : "#FFFFFF" }} aria-hidden="true">
                              <Check size={11} strokeWidth={3} />
                            </span>
                          )}
                        </span>
                        <span className="worldly-edition-meta">
                          <strong>{combo.label}</strong>
                          <small>{combo.note}</small>
                        </span>
                      </button>
                    );
                  })}
                </div></div>
              </div></div>
            </div>}

            {settingMatches("reel background", "background", "reel", "bold", "warm", "cool", ...REEL_BACKGROUNDS.map((item) => item.terms)) && <div className={`worldly-custom-accordion ${isOpen("background") ? "is-open" : ""}`}>
              <button type="button" className="worldly-custom-accordion-head" aria-expanded={isOpen("background")} onClick={() => toggleGroup("background")}>
                <span><strong>Reel background</strong><small>{bgName}</small></span>
                <ChevronDown size={19} className="worldly-custom-chevron" />
              </button>
              <div className={`worldly-accordion-collapse ${isOpen("background") ? "is-open" : ""}`} aria-hidden={!isOpen("background")}><div className="worldly-custom-accordion-body">
                <div className="worldly-seg-control is-cols-4 worldly-tone-filter-bar" role="tablist" aria-label="Filter reel backgrounds">
                  <span
                    className="worldly-seg-indicator"
                    aria-hidden="true"
                    style={{ transform: `translate3d(${TONE_FILTER_OPTIONS.findIndex((o) => o.id === bgToneFilter) * 100}%, 0, 0)` }}
                  />
                  {TONE_FILTER_OPTIONS.map((opt) => (
                    <button key={opt.id} type="button" role="tab" aria-selected={bgToneFilter === opt.id} className={bgToneFilter === opt.id ? "is-active" : ""} onClick={() => setBgToneFilter(opt.id)}>
                      {opt.label}
                    </button>
                  ))}
                </div>
                <div className="worldly-color-scroll-box"><div className="worldly-swatch-grid worldly-background-swatches" key={`bg-${bgToneFilter}`}>
                  {REEL_BACKGROUNDS.filter((item) => !item.legacy && (bgToneFilter === "all" || item.tone === bgToneFilter)).map((item) => {
                    const active = (app.reelBackground ?? "pure-monochrome") === item.id;
                    const bgFill = isOledAppearance ? item.oled : isDarkAppearance ? item.dark : item.light;
                    return (
                      <button type="button" className={`worldly-swatch-option ${active ? "is-active" : ""}`} aria-pressed={active} key={item.id} onClick={() => { giveHaptic("light"); updateApp({ reelBackground: item.id }); }}>
                        <span className="worldly-background-swatch" style={{ background: bgFill }}>
                          <span className="worldly-bg-swatch-pip" style={{ background: item.swatch }} />
                        </span>
                        <strong>{item.label}</strong>
                      </button>
                    );
                  })}
                </div></div>
              </div></div>
            </div>}

            {settingMatches("accent colour", "accent color", "colour theme", "color theme", "theme colour", "theme color", "bold", "warm", "cool", ...ACCENT_THEMES.map((item) => item.terms)) && <div className={`worldly-custom-accordion ${isOpen("accent") ? "is-open" : ""}`}>
              <button type="button" className="worldly-custom-accordion-head" aria-expanded={isOpen("accent")} onClick={() => toggleGroup("accent")}>
                <span><strong>Accent colour</strong><small className="worldly-accent-head-preview"><span className="worldly-head-color-pip" style={{ background: activeAccentDot }} />{accentName}</small></span>
                <ChevronDown size={19} className="worldly-custom-chevron" />
              </button>
              <div className={`worldly-accordion-collapse ${isOpen("accent") ? "is-open" : ""}`} aria-hidden={!isOpen("accent")}><div className="worldly-custom-accordion-body">
                <div className="worldly-seg-control is-cols-4 worldly-tone-filter-bar" role="tablist" aria-label="Filter accent colours">
                  <span
                    className="worldly-seg-indicator"
                    aria-hidden="true"
                    style={{ transform: `translate3d(${TONE_FILTER_OPTIONS.findIndex((o) => o.id === accentToneFilter) * 100}%, 0, 0)` }}
                  />
                  {TONE_FILTER_OPTIONS.map((opt) => (
                    <button key={opt.id} type="button" role="tab" aria-selected={accentToneFilter === opt.id} className={accentToneFilter === opt.id ? "is-active" : ""} onClick={() => setAccentToneFilter(opt.id)}>
                      {opt.label}
                    </button>
                  ))}
                </div>
                <div className="worldly-color-scroll-box"><div className="worldly-swatch-grid worldly-accent-swatches" key={`acc-${accentToneFilter}`}>
                  {ACCENT_THEMES.filter((item) => !item.legacy && (accentToneFilter === "all" || item.tone === accentToneFilter)).map((item) => {
                    const active = (app.accentTheme ?? "pure-monochrome") === item.id;
                    const dotColor = isOledAppearance ? item.oled : isDarkAppearance ? item.dark : item.light;
                    return (
                      <button type="button" className={`worldly-accent-option ${active ? "is-active" : ""}`} aria-pressed={active} key={item.id} onClick={() => { giveHaptic("light"); updateApp({ accentTheme: item.id }); }}>
                        <span className="worldly-accent-swatch" style={{ background: dotColor }} />
                        <strong>{item.label}</strong>
                      </button>
                    );
                  })}
                </div></div>
              </div></div>
            </div>}

            {settingMatches("voice", "voice model", "speech", "pronunciation", "listen", "audio", "accent", ...VOICE_MODELS.map((v) => v.name.toLowerCase())) && <div className={`worldly-custom-accordion ${isOpen("voice") ? "is-open" : ""}`}>
              <button type="button" className="worldly-custom-accordion-head" aria-expanded={isOpen("voice")} onClick={() => toggleGroup("voice")}>
                <span><strong>Voice model</strong><small>{voiceName}</small></span>
                <ChevronDown size={19} className="worldly-custom-chevron" />
              </button>
              <div className={`worldly-accordion-collapse ${isOpen("voice") ? "is-open" : ""}`} aria-hidden={!isOpen("voice")}><div className="worldly-custom-accordion-body">
                <div className="worldly-voice-list">
                  {VOICE_MODELS.map((model) => {
                    const active = (app.voiceModel ?? "emma-us") === model.id;
                    const isTesting = testingVoiceId === model.id;
                    return (
                      <div key={model.id} className={`worldly-voice-row ${active ? "is-active" : ""}`}>
                        <button
                          type="button"
                          className="worldly-voice-select"
                          aria-pressed={active}
                          onClick={() => {
                            giveHaptic("light");
                            updateApp({ voiceModel: model.id });
                            showToast(`Voice set to ${model.name}`, "success");
                          }}
                        >
                          <span className="worldly-voice-copy">
                            <strong>{model.name}</strong>
                            <small>{model.accent} · {model.note}</small>
                          </span>
                          {active && <span className="worldly-voice-check" aria-hidden="true"><Check size={14} strokeWidth={2.8} /></span>}
                        </button>
                        <button
                          type="button"
                          className={`worldly-voice-test-btn ${isTesting ? "is-playing" : ""}`}
                          aria-label={`Test ${model.name} voice`}
                          onClick={() => testVoiceModel(model.id)}
                        >
                          {isTesting ? <span className="worldly-eq-bars" aria-hidden="true"><i /><i /><i /></span> : <><Volume2 size={14} /><span>Test</span></>}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div></div>
            </div>}

            {settingMatches("app icon", "icon", "logo", "launcher", "colour", "color", ...APP_ICON_PRESETS.map((i) => i.label.toLowerCase())) && <div className={`worldly-custom-accordion ${isOpen("icon") ? "is-open" : ""}`}>
              <button type="button" className="worldly-custom-accordion-head" aria-expanded={isOpen("icon")} onClick={() => toggleGroup("icon")}>
                <span><strong>App icon</strong><small>{iconName}</small></span>
                <ChevronDown size={19} className="worldly-custom-chevron" />
              </button>
              <div className={`worldly-accordion-collapse ${isOpen("icon") ? "is-open" : ""}`} aria-hidden={!isOpen("icon")}><div className="worldly-custom-accordion-body">
                <div className="worldly-app-icon-grid">
                  {APP_ICON_PRESETS.map((preset) => {
                    const active = (app.appIcon ?? "default") === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        className={`worldly-app-icon-tile ${active ? "is-active" : ""}`}
                        aria-pressed={active}
                        onClick={() => void applyAppIcon(preset.id)}
                      >
                        <img src={preset.preview} alt={`${preset.label} Wordly icon`} className="worldly-app-icon-img" />
                        <strong>{preset.label}</strong>
                      </button>
                    );
                  })}
                </div>
              </div></div>
            </div>}

            {settingMatches("font", "fonts", "typography", ...FONT_STYLES.map((item) => item.label)) && <div className={`worldly-custom-accordion ${isOpen("font") ? "is-open" : ""}`}>
              <button type="button" className="worldly-custom-accordion-head" aria-expanded={isOpen("font")} onClick={() => toggleGroup("font")}>
                <span><strong>Font style</strong><small>{fontName}</small></span>
                <ChevronDown size={19} className="worldly-custom-chevron" />
              </button>
              <div className={`worldly-accordion-collapse ${isOpen("font") ? "is-open" : ""}`} aria-hidden={!isOpen("font")}><div className="worldly-custom-accordion-body">
                <div className="worldly-font-choice-list">{FONT_STYLES.map((item) => <button type="button" className="worldly-font-choice" aria-pressed={(app.fontStyle ?? "rounded") === item.id} key={item.id} onClick={() => updateApp({ fontStyle: item.id })}><span style={{ fontFamily: item.word }}>{item.sample}</span><strong>{item.label}</strong></button>)}</div>
              </div></div>
            </div>}

            {settingMatches("text size", "small", "medium", "large", "reading size") && <div className={`worldly-custom-accordion ${isOpen("textSize") ? "is-open" : ""}`}>
              <button type="button" className="worldly-custom-accordion-head" aria-expanded={isOpen("textSize")} onClick={() => toggleGroup("textSize")}>
                <span><strong>Text size</strong><small>{sizeName}</small></span>
                <ChevronDown size={19} className="worldly-custom-chevron" />
              </button>
              <div className={`worldly-accordion-collapse ${isOpen("textSize") ? "is-open" : ""}`} aria-hidden={!isOpen("textSize")}><div className="worldly-custom-accordion-body">
                <div className="worldly-seg-control is-cols-3 worldly-text-size-seg" role="radiogroup" aria-label="Text size">
                  <span className="worldly-seg-indicator" aria-hidden="true" style={{ transform: `translate3d(${Math.max(0, TEXT_SIZE_OPTIONS.findIndex((o) => o.id === (app.textSize ?? "medium"))) * 100}%, 0, 0)` }} />
                  {TEXT_SIZE_OPTIONS.map((item) => <button type="button" className={(app.textSize ?? "medium") === item.id ? "is-active" : ""} aria-pressed={(app.textSize ?? "medium") === item.id} key={item.id} onClick={() => updateApp({ textSize: item.id })}><strong>{item.label}</strong><small>{item.note}</small></button>)}
                </div>
              </div></div>
            </div>}
          </div>
        </section>;
      })()}

      {settingsCategory === "offline" && <section className="worldly-settings-group"><div className="worldly-settings-panel">
        <div className="worldly-offline-head-row">
          <span className="worldly-settings-group-label">Categories</span>
          <span className="worldly-subtle-label">{(app.offlinePacks ?? []).length}/{VOCABULARY_CATEGORIES.length} saved</span>
        </div>
        <div className="worldly-tonal-group worldly-offline-group">
          {VOCABULARY_CATEGORIES.map((category) => {
            const selected = offlineCategories.includes(category.name);
            const saved = (app.offlinePacks ?? []).includes(category.name);
            const count = categoryWordCounts.get(category.name) ?? 0;
            return <button
              type="button"
              key={category.name}
              className={`worldly-grouped-row worldly-offline-row ${selected ? "is-selected" : ""}`}
              aria-pressed={selected}
              onClick={() => setOfflineCategories((current) => selected ? current.filter((name) => name !== category.name) : [...current, category.name])}
            >
              <span className={`worldly-offline-check ${selected ? "is-checked" : ""}`} aria-hidden="true">
                {selected && <Check size={14} strokeWidth={2.8} />}
              </span>
              <span className="worldly-grouped-row-copy">
                <strong>{category.name}</strong>
                <small>{count} words{saved ? " · saved offline" : ""}</small>
              </span>
            </button>;
          })}
        </div>
        <button type="button" className="worldly-ink-cta worldly-full-cta" disabled={offlineSaving} onClick={() => void saveOfflineLearning()}>
          <Download size={17} /> {offlineSaving ? "Saving…" : "Save selected offline"}
        </button>
        <div className="worldly-settings-group-label worldly-settings-subtitle-spaced">Storage</div>
        <SettingRow title="Clear temporary files" note="Progress and saved words stay safe" onClick={() => setConfirmAction({ title: "Clear temporary files?", message: "Your saved words and progress stay completely safe.", confirmLabel: "Clear", onConfirm: () => void clearAppCache() })} trailing={<span className="worldly-setting-trailing">{cacheClearing ? "Clearing…" : <><span>Clear</span><ChevronRight size={17} /></>}</span>} />
      </div></section>}

      {settingsCategory === "privacy" && <section className="worldly-settings-group"><div className="worldly-settings-panel">
        {settingMatches("backup", "export", "import", "restore", "json", "save", "data") && <>
          <div className="worldly-settings-subtitle">Personal backup</div>
          <SettingRow
            title={backupBusy ? "Preparing backup…" : "Export backup"}
            note="Save words, collections, XP, streak & journal"
            onClick={() => void exportPersonalBackup()}
            trailing={<Download size={18} />}
          />
          <SettingRow
            title="Import backup"
            note="Restore progress from a backup file"
            onClick={() => backupInputRef.current?.click()}
            trailing={<Upload size={18} />}
          />
          <input
            ref={backupInputRef}
            type="file"
            accept=".json,application/json"
            className="worldly-sr-file"
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (file) void importPersonalBackup(file);
            }}
          />
          <div className="worldly-settings-subtitle worldly-settings-subtitle-spaced">Privacy & data</div>
        </>}
        {settingMatches("data safety", "microphone", "speech", "sharing", "local storage", "device") && <SettingRow title="Data safety" note="How your data stays safe" onClick={() => setSettingsDocument("data-safety")} trailing={<ChevronRight size={17} />} />}
        {settingMatches("privacy policy", "privacy", "stored data") && <SettingRow title="Privacy policy" note="What is stored" onClick={() => setSettingsDocument("privacy-policy")} trailing={<ChevronRight size={17} />} />}
        {settingMatches("terms", "conditions", "use") && <SettingRow title="Terms" note="Usage terms" onClick={() => setSettingsDocument("terms")} trailing={<ChevronRight size={17} />} />}
        {settingMatches("clear saved words", "bookmarks", "saved") && <SettingRow title="Clear saved words" note="Remove bookmarks" onClick={() => setModal("clear-saved")} trailing={<ChevronRight size={17} />} />}
        {settingMatches("reset learning progress", "reset", "progress", "history") && <SettingRow title="Reset progress" note="Clear learning history" onClick={() => setModal("reset")} trailing={<ChevronRight size={17} />} />}
        {settingMatches("reset introduction", "onboarding", "tour") && <SettingRow title="Reset setup" note="Redo setup choices" onClick={() => setModal("reset-onboarding")} trailing={<ChevronRight size={17} />} />}
      </div></section>}

      {settingsCategory === "about" && <section className="worldly-settings-group"><div className="worldly-settings-panel worldly-about-panel">
        <div className="worldly-about-hero-box">
          <strong className="worldly-about-hero-title">wordly</strong>
          <span className="worldly-about-hero-version">Version {SETTINGS_VERSION}</span>
        </div>
        {settingMatches("update", "version", "check", "latest", "download") && <SettingRow title={manualUpdateChecking ? "Checking for updates…" : "Check for updates"} note={`Version ${SETTINGS_VERSION}`} onClick={() => void checkForAppUpdateNow()} trailing={<ChevronRight size={17} />} />}
        {settingMatches("about", "version", "app information") && <SettingRow title="About Wordly" note="App overview & details" onClick={() => setSettingsDocument("about-wordly")} trailing={<ChevronRight size={17} />} />}
        {settingMatches("contact", "developer", "support", "gmail", "email") && <a className="worldly-settings-contact worldly-contact-simple" href="mailto:contactus.sunyy@gmail.com?subject=Wordly%20Support"><strong>Contact developer</strong><ChevronRight size={18} /></a>}
      </div></section>}

      {settingsCategory === "about" && <p className="worldly-settings-version">wordly {SETTINGS_VERSION}</p>}
    </div>;
  }

  function renderWordDetailDialog() {
    if (!modalWord) return null;
    const closeDetails = () => {
      giveHaptic("light");
      setModalWord(null);
    };
    const handleBackdropClick = (event: React.MouseEvent<HTMLDivElement>) => {
      if (event.target !== event.currentTarget) return;
      if (Date.now() - wordDetailOpenedAtRef.current < 320) return;
      closeDetails();
    };
    const backdropStyle: React.CSSProperties = {
      position: "fixed",
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      width: "100%",
      height: "100%",
      zIndex: 9990,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: "rgba(8, 8, 12, 0.68)",
      opacity: 1,
      visibility: "visible",
      pointerEvents: "auto",
    };
    const sheetStyle: React.CSSProperties = {
      position: "relative",
      zIndex: 1,
      width: "min(calc(100% - 28px), 480px)",
      maxHeight: "84vh",
      display: "flex",
      flexDirection: "column",
      overflow: "hidden",
      opacity: 1,
      visibility: "visible",
    };
    try {
      let usageDetails: ReturnType<typeof getWordUsageDetails> = null;
      try {
        usageDetails = getWordUsageDetails(modalWord.id);
      } catch {
        usageDetails = null;
      }
      let modalMastery = "New";
      try {
        modalMastery = getMasteryLevel(app.recallStats?.[modalWord.id]);
      } catch {
        modalMastery = "New";
      }
      const modalSyns = Array.isArray(modalWord.synonyms) ? modalWord.synonyms.filter((item): item is string => typeof item === "string" && item.trim().length > 0) : [];
      const modalAnts = Array.isArray(modalWord.antonyms) ? modalWord.antonyms.filter((item): item is string => typeof item === "string" && item.trim().length > 0) : [];
      const savedList = Array.isArray(app.saved) ? app.saved : [];
      const learnedList = Array.isArray(app.learned) ? app.learned : [];
      const customList = Array.isArray(app.customWords) ? app.customWords : [];
      const showHindi = app.preferences?.hindi !== false;
      const showExamples = app.preferences?.examples !== false;
      const collocations = usageDetails && Array.isArray(usageDetails.collocations) ? usageDetails.collocations : [];
      const wordForms = usageDetails && Array.isArray(usageDetails.forms) ? usageDetails.forms : [];

      return (
        <div
          key={`word-detail-overlay-${modalWord.id}`}
          className="worldly-word-detail-backdrop"
          style={backdropStyle}
          role="presentation"
          onClick={handleBackdropClick}
        >
          <section
            className="worldly-word-detail-sheet"
            style={sheetStyle}
            role="dialog"
            aria-modal="true"
            aria-labelledby="worldly-word-detail-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="worldly-word-detail-header">
              <h2 id="worldly-word-detail-title" className="worldly-modal-title">{modalWord.word}</h2>
              <button type="button" className="worldly-icon-button" aria-label="Close" onClick={closeDetails}>
                <X size={18} strokeWidth={2} />
              </button>
            </div>
            <div className="worldly-word-detail-body">
              <div className="worldly-tag-row">
                {modalWord.difficulty && <span className="worldly-tag">{modalWord.difficulty}</span>}
                {modalWord.category && <span className="worldly-tag">{modalWord.category}</span>}
                <span className="worldly-tag">Mastery · {modalMastery}</span>
              </div>
              <div className="worldly-modal-pron-row">
                {modalWord.pronunciation && <span className="worldly-pronounce">{modalWord.pronunciation}</span>}
                <button type="button" className={`worldly-inline-listen ${audioPlayingId === modalWord.id ? "is-playing" : ""}`} title="Listen" aria-label={`Play pronunciation for ${modalWord.word}`} onClick={() => speakWord(modalWord, 1)}>
                  {audioPlayingId === modalWord.id ? <span className="worldly-eq-bars" aria-hidden="true"><i /><i /><i /></span> : <Volume2 size={17} strokeWidth={2.1} />}
                </button>
                <button type="button" className="worldly-inline-slow" title="Slow pronunciation" aria-label={`Play slow pronunciation for ${modalWord.word}`} onClick={() => speakWord(modalWord, 0.7)}>0.7×</button>
              </div>
              <div className="worldly-dive-meaning-card">
                <p className="worldly-modal-meaning">{modalWord.english || "Meaning loading…"}</p>
                {showHindi && <p className="worldly-modal-hindi" lang="hi">{modalWord.hindi || "हिंदी अर्थ अभी उपलब्ध नहीं है।"}</p>}
              </div>
              {showExamples && (modalWord.example ? <blockquote className="worldly-example">“{modalWord.example}”</blockquote> : <p className="worldly-modal-body">No example is available yet.</p>)}
              {(modalSyns.length > 0 || modalAnts.length > 0) && <div className="worldly-modal-relations">
                {modalSyns.length > 0 && <div className="worldly-modal-rel-group"><p className="worldly-subtle-label">Similar words</p><div className="worldly-tag-row">{modalSyns.map((syn) => <button type="button" key={syn} className="worldly-rel-token" onClick={() => { setModalWord(null); openRelatedWord(syn); }}>{syn}</button>)}</div></div>}
                {modalAnts.length > 0 && <div className="worldly-modal-rel-group"><p className="worldly-subtle-label">Opposite words</p><div className="worldly-tag-row">{modalAnts.map((ant) => <button type="button" key={ant} className="worldly-rel-token" onClick={() => { setModalWord(null); openRelatedWord(ant); }}>{ant}</button>)}</div></div>}
              </div>}
              {usageDetails && <section className="worldly-usage-details">
                <h3>Real-life usage</h3>
                {usageDetails.memoryHook && (
                  <div className="worldly-memory-hook-box">
                    <strong>Memory hook & root</strong>
                    <p>{usageDetails.memoryHook}</p>
                  </div>
                )}
                {collocations.length > 0 && <div><strong>Common combinations</strong><div className="worldly-tag-row">{collocations.map((item) => <span className="worldly-tag" key={item}>{item}</span>)}</div></div>}
                {wordForms.length > 0 && <div><strong>Word forms</strong><p>{wordForms.join(" · ")}</p></div>}
                {usageDetails.register && <div><strong>Where it fits</strong><p>{usageDetails.register}</p></div>}
                {usageDetails.commonMistake && <div className="worldly-usage-mistake"><strong>Common mistake</strong><p>{usageDetails.commonMistake}</p></div>}
              </section>}
              <div className="worldly-word-action-row">
                <Button className={`worldly-word-action-icon ${savedList.includes(modalWord.id) ? "is-active" : ""}`} aria-label={savedList.includes(modalWord.id) ? "Remove from saved words" : "Save word"} title={savedList.includes(modalWord.id) ? "Remove from saved words" : "Save word"} onClick={() => toggleSaved(modalWord)}><Bookmark size={21} fill={savedList.includes(modalWord.id) ? "currentColor" : "none"} /></Button>
                <Button variant="outline" aria-label="Hear pronunciation" title="Hear pronunciation" className="worldly-word-action-icon" onClick={() => speakWord(modalWord, 1)}><Volume2 size={21} /></Button>
                <Button variant="outline" aria-label="Slow pronunciation" title="0.7x slow pronunciation" className="worldly-word-action-icon worldly-word-slow-icon" onClick={() => speakWord(modalWord, 0.7)}>0.7×</Button>
                <Button variant="outline" aria-label={learnedList.includes(modalWord.id) ? "Move to revision" : "Mark as learned"} title={learnedList.includes(modalWord.id) ? "Move to revision" : "Mark as learned"} className={`worldly-word-action-icon ${learnedList.includes(modalWord.id) ? "is-active" : ""}`} onClick={() => learnedList.includes(modalWord.id) ? unmarkLearned(modalWord) : recordLearned(modalWord)}><Check size={21} /></Button>
                <Button variant="outline" aria-label="Share this word" title="Share this word" className="worldly-word-action-icon" onClick={() => { setShareWord(modalWord); setModalWord(null); setModal("share"); }}><Share2 size={21} /></Button>
              </div>
              <Button variant="outline" className="worldly-word-collection-button" onClick={() => { setCollectionWordId(modalWord.id); setCollectionName(""); setModalWord(null); setModal("collection"); }}><FolderHeart size={19} />Add to collection</Button>
              {customList.some((w) => w && w.id === modalWord.id) && <Button variant="ghost" className="mt-2 w-full rounded-full worldly-danger-text" onClick={() => setConfirmAction({ title: "Delete custom word?", message: `Permanently delete “${modalWord.word}” from your custom words?`, confirmLabel: "Delete", onConfirm: () => deleteCustomWord(modalWord.id) })}>Remove custom word</Button>}
            </div>
          </section>
        </div>
      );
    } catch (error) {
      console.error("Word detail render fallback:", error);
      return (
        <div
          key={`word-detail-fallback-${modalWord.id}`}
          className="worldly-word-detail-backdrop"
          style={backdropStyle}
          role="presentation"
          onClick={handleBackdropClick}
        >
          <section
            className="worldly-word-detail-sheet worldly-word-detail-card-fallback"
            style={sheetStyle}
            role="dialog"
            aria-modal="true"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="worldly-word-detail-header">
              <h2 className="worldly-modal-title">{modalWord.word || "Word details"}</h2>
              <button type="button" className="worldly-icon-button" aria-label="Close" onClick={closeDetails}>
                <X size={18} strokeWidth={2} />
              </button>
            </div>
            <div className="worldly-word-detail-body">
              <div className="worldly-dive-meaning-card">
                <p className="worldly-modal-meaning">{modalWord.english || "Meaning unavailable right now."}</p>
                {modalWord.hindi && <p className="worldly-modal-hindi" lang="hi">{modalWord.hindi}</p>}
              </div>
              <Button className="w-full rounded-full" onClick={closeDetails}>Close</Button>
            </div>
          </section>
        </div>
      );
    }
  }

  function renderModals() {
    if (!modal) return null;
    if (modal === "share" && shareWord) return <Modal key="modal-share" title="Share word" onClose={() => setModal(null)}>
      <div className="worldly-seg-control is-cols-2 worldly-share-format-tabs" role="tablist" aria-label="Card format">
        <span className="worldly-seg-indicator" aria-hidden="true" style={{ transform: `translate3d(${shareCardFormat === "post" ? 100 : 0}%, 0, 0)` }} />
        <button type="button" role="tab" aria-selected={shareCardFormat === "story"} className={shareCardFormat === "story" ? "is-active" : ""} onClick={() => setShareCardFormat("story")}>9:16 Story</button>
        <button type="button" role="tab" aria-selected={shareCardFormat === "post"} className={shareCardFormat === "post" ? "is-active" : ""} onClick={() => setShareCardFormat("post")}>4:5 Card</button>
      </div>
      <div className={`worldly-share-preview ${shareCardFormat === "story" ? "is-story" : "is-post"}`}>
        <span className="worldly-share-preview-pill">{shareWord.difficulty} · {shareWord.category}</span>
        <strong>{shareWord.word}</strong>
        {shareWord.pronunciation && <span className="worldly-share-preview-pron">{shareWord.pronunciation}</span>}
        <p>{shareWord.english}</p>
        {shareWord.example && <small>“{shareWord.example}”</small>}
        <span className="worldly-share-preview-brand">wordly</span>
      </div>
      <Button className="mt-3 w-full rounded-full" disabled={shareCardBusy} onClick={() => { void createShareCard(shareWord, shareCardFormat).then(() => setModal(null)); }}>
        <Download size={16} className="mr-2" />{shareCardBusy ? "Creating card…" : shareCardFormat === "story" ? "Share / Save 9:16 Story" : "Share / Save 4:5 Card"}
      </Button>
      <Button variant="outline" className="mt-2 w-full rounded-full" onClick={() => { const text = `${shareWord.word} ${shareWord.pronunciation} — ${shareWord.english} | wordly`; if (navigator.share) void navigator.share({ title: shareWord.word, text }).catch(() => undefined); else void navigator.clipboard?.writeText(text).then(() => showToast("Copied to clipboard", "success"), () => showToast("Could not copy", "error")); setModal(null); }}>
        <Share2 size={16} className="mr-2" />Share text
      </Button>
    </Modal>;
    if (modal === "rename-collection") return <Modal key="modal-rename" title="Rename collection" onClose={() => setModal(null)}><label style={{ display: "block", margin: "8px 0", fontSize: 14, fontWeight: 550 }}>Name</label><input aria-label="New collection name" value={collectionDraft} onChange={(event) => setCollectionDraft(event.target.value)} className="worldly-modal-text-input" /><Button className="mt-4 w-full rounded-full" onClick={() => renameCollection(collectionName, collectionDraft)}>Save</Button></Modal>;
    if (modal === "delete-collection") return <Modal key="modal-delcol" title="Delete collection?" onClose={() => setModal(null)}><p className="worldly-modal-body">Your saved words stay safe.</p><div style={{ display: "flex", gap: 9, marginTop: 20 }}><Button className="flex-1 rounded-full" variant="outline" onClick={() => setModal(null)}>Cancel</Button><Button className="flex-1 rounded-full" variant="destructive" onClick={() => deleteCollection(collectionName)}>Delete</Button></div></Modal>;
    if (modal === "interests") return <Modal
      key="modal-interests"
      title="Topics"
      onClose={() => setModal(null)}
      sheetClassName="worldly-topics-sheet"
      footer={
        <button
          type="button"
          className="worldly-ink-cta worldly-full-cta"
          onClick={() => {
            updateApp({
              interests: selectedCategories.length ? selectedCategories : app.interests,
              learningFocus: selectedFocus.length ? selectedFocus : app.learningFocus,
            });
            setModal(null);
            showToast("Topics updated", "success");
          }}
        >
          Save
        </button>
      }
    >
      <div className="worldly-topics-section">
        <p className="worldly-subtle-label worldly-topics-label">Goals</p>
        <div className="worldly-topics-goals-list">
          {LEARNING_FOCI.map((focus) => {
            const active = selectedFocus.includes(focus);
            return (
              <button
                type="button"
                key={focus}
                className={`worldly-topics-goal-card ${active ? "is-selected" : ""}`}
                aria-pressed={active}
                onClick={() => setSelectedFocus((current) => current.includes(focus) ? current.filter((item) => item !== focus) : [...current, focus])}
              >
                <span>{focus}</span>
                <span className="worldly-topics-check" aria-hidden="true">
                  {active && <Check size={14} strokeWidth={2.75} />}
                </span>
              </button>
            );
          })}
        </div>
      </div>
      <div className="worldly-topics-section">
        <p className="worldly-subtle-label worldly-topics-label">Categories</p>
        <div className="worldly-topics-cat-grid">
          {VOCABULARY_CATEGORIES.map((category) => {
            const selected = selectedCategories.includes(category.name);
            const Icon = CATEGORY_ICONS[category.icon] ?? BookOpen;
            return (
              <button
                type="button"
                key={category.name}
                className={`worldly-topics-cat-card ${selected ? "is-selected" : ""}`}
                aria-pressed={selected}
                onClick={() => setSelectedCategories((current) => selected ? current.filter((name) => name !== category.name) : [...current, category.name])}
              >
                <span className="worldly-topics-cat-icon" aria-hidden="true">
                  <Icon size={17} strokeWidth={1.9} />
                </span>
                <span className="worldly-topics-cat-copy">
                  <strong>{category.name}</strong>
                  <small>{category.count}</small>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </Modal>;
    if (modal === "collection") return <Modal key="modal-collection" title={collectionWordId ? "Add to collection" : "New collection"} onClose={() => { setModal(null); setCollectionWordId(null); }}>{collectionWordId && <div style={{ display: "grid", gap: 7, marginTop: 10 }}>{Object.entries(app.collections).map(([name, ids]) => <button type="button" key={name} className="worldly-collection-chip" onClick={() => addWordToCollection(name, collectionWordId)}><span><span className="worldly-card-title" style={{ display: "block" }}>{name}</span><span className="worldly-kicker">{ids.length} {ids.length === 1 ? "word" : "words"}</span></span><Plus size={20} /></button>)}</div>}<label style={{ display: "block", margin: "16px 0 7px", fontSize: 14, fontWeight: 550 }}>Collection name</label><input aria-label="New collection name" value={collectionName} onChange={(event) => setCollectionName(event.target.value)} className="worldly-modal-text-input" /><Button className="mt-4 w-full rounded-full" onClick={() => createCollection(collectionName, collectionWordId)}>{collectionWordId ? "Create & add" : "Create"}</Button></Modal>;
    if (modal === "about") return <Modal key="modal-about" title="About Wordly" onClose={() => setModal(null)}><div className="worldly-brand" style={{ fontSize: 24 }}>wordly</div><p className="worldly-modal-body" style={{ marginTop: 12 }}>Daily English vocabulary, one word at a time.</p><p className="worldly-modal-body" style={{ marginTop: 8 }}>Version {SETTINGS_VERSION}</p><Button className="mt-4 w-full" onClick={() => setModal(null)}>Close</Button></Modal>;
    return <Modal title={modal === "clear-saved" ? "Clear saved words?" : modal === "reset-onboarding" ? "Reset setup?" : "Reset progress?"} onClose={() => setModal(null)}><p className="worldly-modal-body">{modal === "clear-saved" ? "Removes your saved bookmarks." : modal === "reset-onboarding" ? "Re-opens setup questions. Saved words stay safe." : "Clears saved words, history and settings on this device."}</p><div style={{ display: "flex", gap: 9, marginTop: 20 }}><Button className="flex-1 rounded-full" variant="outline" onClick={() => setModal(null)}>Cancel</Button><Button className="flex-1 rounded-full" variant="destructive" onClick={() => {
      if (modal === "clear-saved") { updateApp({ saved: [] }); showToast("Saved words cleared", "success"); }
      else if (modal === "reset-onboarding") { setOnboarded(false); setOnboardStep(0); setNameInput(app.name); setSelectedCategories(app.interests); setSelectedFocus(app.learningFocus ?? DEFAULT_STATE.learningFocus); setSelectedLearningStyle(app.learningStyle ?? []); setSelectedWordNeeds(app.wordNeeds ?? []); setSelectedWordLevel(app.level); setDailyGoal(app.dailyGoal); setOnboardPrefs(app.preferences); try { window.localStorage.removeItem(getOnboardingStorageKey(authUser?.uid ?? "guest")); } catch { /* no-op */ } showToast("Setup reset", "success"); }
      else { updateApp({ ...DEFAULT_STATE, theme: app.theme }); setOnboarded(false); setOnboardStep(0); setNameInput(""); setSelectedCategories([]); setSelectedFocus([]); setSelectedLearningStyle([]); setSelectedWordNeeds([]); setSelectedWordLevel("Beginner"); setDailyGoal(DEFAULT_STATE.dailyGoal); setOnboardPrefs(DEFAULT_STATE.preferences); try { window.localStorage.removeItem(getOnboardingStorageKey(authUser?.uid ?? "guest")); window.localStorage.removeItem(getTutorialStorageKey(authUser?.uid ?? "guest")); } catch { /* no-op */ } showToast("Progress reset", "success"); }
      setModal(null);
    }}>Reset</Button></div></Modal>;
  }

  const isOledAppearance = app.theme === "oled";
  const isDarkAppearance = isOledAppearance || app.theme === "dark" || (app.theme === "system" && systemDark);
  const selectedAccent = ACCENT_THEMES.find((item) => item.id === app.accentTheme) ?? ACCENT_THEMES[0]!;
  const selectedReelBackground = REEL_BACKGROUNDS.find((item) => item.id === app.reelBackground) ?? REEL_BACKGROUNDS[0]!;
  const selectedFontStyle = FONT_STYLES.find((item) => item.id === app.fontStyle) ?? FONT_STYLES[0]!;
  // Selective Accent Architecture: keep global canvas, cards, and ALL reading text clean & neutral.
  // Apply user-chosen colours ONLY to prominent focal elements (CTAs, active nav, progress, XP, toggles, streak, reel backdrop).
  const paletteBg = isOledAppearance ? "#000000" : isDarkAppearance ? "#0C0C0C" : "#F6F6F6";
  const paletteSurface = isOledAppearance ? "#0D0D10" : isDarkAppearance ? "#151515" : "#FFFFFF";
  const paletteElevated = isOledAppearance ? "#19191F" : isDarkAppearance ? "#212121" : "#ECECEC";
  const paletteText = isOledAppearance ? "#F8F8FA" : isDarkAppearance ? "#F2F2F2" : "#111111";
  const paletteMuted = isOledAppearance ? "#AEAEB8" : isDarkAppearance ? "#A8A8B3" : "#555560";
  const paletteAccent = isOledAppearance ? selectedAccent.oled : isDarkAppearance ? selectedAccent.dark : selectedAccent.light;
  const paletteAccentFg = isOledAppearance ? selectedAccent.primaryFgOled : isDarkAppearance ? selectedAccent.primaryFgDark : selectedAccent.primaryFgLight;
  const paletteCtaBg = isOledAppearance ? selectedAccent.ctaOled : isDarkAppearance ? selectedAccent.ctaDark : selectedAccent.ctaLight;
  const paletteCtaFg = isOledAppearance ? selectedAccent.ctaFgOled : isDarkAppearance ? selectedAccent.ctaFgDark : selectedAccent.ctaFgLight;
  const reelBackdrop = isOledAppearance
    ? selectedReelBackground.oled
    : isDarkAppearance
      ? selectedReelBackground.dark
      : selectedReelBackground.light;
  const activeAppIconSrc = APP_ICON_PRESETS.find((item) => item.id === (app.appIcon ?? "default"))?.preview ?? "/icons/icon-default.png";
  const isCustomAccent = (app.accentTheme ?? "pure-monochrome") !== "pure-monochrome";
  const searchThemeTint = isCustomAccent ? paletteAccent : paletteCtaBg;
  const appStyle = {
    "--background": paletteBg,
    "--card": paletteSurface,
    "--popover": paletteSurface,
    "--secondary": paletteElevated,
    "--muted": paletteElevated,
    "--foreground": paletteText,
    "--card-foreground": paletteText,
    "--popover-foreground": paletteText,
    "--muted-foreground": paletteMuted,
    "--primary": paletteAccent,
    "--primary-foreground": paletteAccentFg,
    "--ring": paletteAccent,
    "--accent": paletteElevated,
    "--accent-foreground": paletteText,
    "--worldly-accent": paletteAccent,
    "--worldly-accent-soft": paletteElevated,
    "--worldly-accent-highlight": paletteAccent,
    "--worldly-accent-foreground": paletteAccentFg,
    "--wl-cta-bg": paletteCtaBg,
    "--wl-cta-fg": paletteCtaFg,
    "--wl-brand-start": paletteCtaBg,
    "--wl-brand-end": paletteCtaBg,
    "--wl-surface": paletteSurface,
    "--wl-elevated": paletteElevated,
    "--worldly-reel-bg": reelBackdrop,
    "--wl-search-tint": searchThemeTint,
    "--worldly-word-font": selectedFontStyle.word,
    "--font-display": selectedFontStyle.display,
    "--font-sans": selectedFontStyle.body,
  } as unknown as React.CSSProperties;

  useEffect(() => {
    const root = document.documentElement;
    for (const [prop, val] of Object.entries(appStyle as Record<string, string>)) {
      if (prop.startsWith("--") && typeof val === "string") {
        root.style.setProperty(prop, val);
      }
    }
  }, [
    paletteBg, paletteSurface, paletteElevated, paletteText, paletteMuted,
    paletteAccent, paletteAccentFg, paletteCtaBg, paletteCtaFg,
    reelBackdrop, searchThemeTint, selectedFontStyle,
  ]);

  const applyAvailableAppUpdate = () => {
    if (isNativeWordly()) {
      if (!nativeUpdateInfo) {
        setAppUpdateAvailable(false);
        return;
      }
      setUpdateDownloadProgress({ percent: 0, downloadedBytes: 0, totalBytes: 0 });
      setAppUpdateApplying(true);
      void (async () => {
        // Re-verify live before downloading so if an even newer release was uploaded after an earlier missed update,
        // the user ALWAYS downloads the latest version, never an older APK.
        let targetUpdate = nativeUpdateInfo;
        try {
          const fresher = await checkNativeAppUpdate();
          if (fresher && fresher.versionCode > targetUpdate.versionCode) {
            targetUpdate = fresher;
            setNativeUpdateInfo(fresher);
          }
        } catch {
          // Proceed with the currently loaded update if the quick re-check times out.
        }
        const result = await downloadAndInstallNativeUpdate(targetUpdate.apkUrl);
        setAppUpdateApplying(false);
        setUpdateDownloadProgress(null);
        if (result.permissionRequired) {
          setToast("Allow update installs in settings, then tap Update now again.");
          return;
        }
        if (result.installerOpened) {
          setAppUpdateAvailable(false);
          setToast("Tap Install to finish updating.");
        }
      })().catch((error: unknown) => {
        setAppUpdateApplying(false);
        setUpdateDownloadProgress(null);
        setToast(error instanceof Error ? error.message : "The update could not be downloaded.");
      });
      return;
    }

    const waitingWorker = updateWorkerRef.current ?? updateRegistrationRef.current?.waiting ?? null;
    if (!waitingWorker) {
      setAppUpdateAvailable(false);
      return;
    }
    updateApplyingRef.current = true;
    setAppUpdateApplying(true);
    waitingWorker.postMessage({ type: "SKIP_WAITING" });
  };

  const checkForAppUpdateNow = async () => {
    if (manualUpdateChecking) return;
    giveHaptic("light");
    setManualUpdateChecking(true);
    setUpdateCheckDialog({ open: true, checking: true, result: null });

    const startedAt = Date.now();
    try {
      const result = await inspectNativeAppUpdate(SETTINGS_VERSION);
      // Keep the checking animation visible for at least 420ms so the user sees live progress cleanly.
      const elapsed = Date.now() - startedAt;
      if (elapsed < 420) {
        await new Promise((resolve) => window.setTimeout(resolve, 420 - elapsed));
      }
      if (result.status === "available") {
        nativeUpdateDismissedVersionRef.current = null;
        setNativeUpdateInfo((prev) => (prev && prev.versionCode > result.update.versionCode ? prev : result.update));
        setUpdateCheckDialog({ open: false, checking: false, result });
        setAppUpdateAvailable(true);
        void notifyAppUpdateAvailable(result.update.versionName, result.update.releaseNotes, result.update.changes);
      } else {
        setUpdateCheckDialog({ open: true, checking: false, result });
      }
    } catch {
      setUpdateCheckDialog({
        open: true,
        checking: false,
        result: { status: "none", installedVersion: SETTINGS_VERSION },
      });
    } finally {
      setManualUpdateChecking(false);
    }
  };

  const dismissAppUpdate = () => {
    if (isNativeWordly()) {
      nativeUpdateDismissedVersionRef.current = nativeUpdateInfo?.versionCode ?? null;
    } else {
      updatePromptDismissedRef.current = true;
    }
    setAppUpdateAvailable(false);
  };

  if (!splashDone || !ready || !authReady || ((authUser || guestMode) && !accountDataLoaded)) return <SplashScreen />;

  if (!authUser && !guestMode) return <div className="worldly-app worldly-auth-app" style={appStyle} data-accent={app.accentTheme ?? "pure-monochrome"}>
    <AuthScreen
      animateFromSplash={enteredAuthFromSplash}
      onNotify={(message, kind) => showToast(message, kind)}
      onGuest={() => { try { window.localStorage.setItem(GUEST_MODE_KEY, "yes"); } catch { /* in-memory guest mode still works */ } setGuestMode(true); setAccountDataLoaded(true); setLearnerProfileId(getOrCreateLearnerId()); showToast("Continuing as guest", "info"); }}
    />
    {networkNotice && <div className={`worldly-network-notice is-${networkNotice} ${networkLeaving ? "is-leaving" : ""}`} role="status" aria-live="polite">
      {networkNotice === "disconnected" ? <><WifiOff size={16} strokeWidth={2.2} /><span>Connection lost</span></> : <><Wifi size={16} strokeWidth={2.2} /><span>Connection restored</span></>}
    </div>}
    {toastNotice && <button type="button" className={`worldly-hud-toast is-${toastNotice.kind} ${toastNotice.position === "bottom" ? "is-bottom" : ""} ${toastLeaving ? "is-leaving" : ""}`} role={toastNotice.kind === "error" ? "alert" : "status"} onClick={dismissToast}>
      <span className="worldly-hud-toast-badge" aria-hidden="true">
        {toastNotice.kind === "success" ? <Check size={14} strokeWidth={2.8} /> : toastNotice.kind === "error" ? <AlertCircle size={14} strokeWidth={2.5} /> : <InfoCircleIcon size={14} strokeWidth={2} />}
      </span>
      <span className="worldly-hud-toast-text">{toastNotice.text}</span>
    </button>}
    {appUpdateAvailable && <AppUpdatePrompt updating={appUpdateApplying} progress={updateDownloadProgress} nativeUpdate={isNativeWordly() ? nativeUpdateInfo : null} currentVersion={SETTINGS_VERSION} appIconSrc={activeAppIconSrc} onUpdate={applyAvailableAppUpdate} onLater={dismissAppUpdate} />}
  </div>;

  if (!onboarded) return <div className="worldly-app worldly-onboarding-app" style={appStyle}>
    <Onboarding
      step={onboardStep}
      setStep={setOnboardStep}
      selectedFocus={selectedFocus}
      onToggleFocus={(focus) => setSelectedFocus((current) => current.includes(focus) ? current.filter((item) => item !== focus) : [...current, focus])}
      selectedWordLevel={selectedWordLevel}
      onSelectWordLevel={setSelectedWordLevel}
      selectedLearningStyle={selectedLearningStyle}
      onToggleLearningStyle={(style) => setSelectedLearningStyle((current) => current.includes(style) ? current.filter((item) => item !== style) : [...current, style])}
      selectedWordNeeds={selectedWordNeeds}
      onToggleWordNeed={(need) => setSelectedWordNeeds((current) => current.includes(need) ? current.filter((item) => item !== need) : [...current, need])}
      dailyGoal={dailyGoal}
      setDailyGoal={setDailyGoal}
      haptics={app.preferences.haptics}
      name={nameInput}
      setName={setNameInput}
      onFinish={finishOnboarding}
      onTap={animateOnboardingTap}
    />
    {appUpdateAvailable && <AppUpdatePrompt updating={appUpdateApplying} progress={updateDownloadProgress} nativeUpdate={isNativeWordly() ? nativeUpdateInfo : null} currentVersion={SETTINGS_VERSION} appIconSrc={activeAppIconSrc} onUpdate={applyAvailableAppUpdate} onLater={dismissAppUpdate} />}
  </div>;

  return <div className="worldly-app" style={appStyle} data-accent={app.accentTheme ?? "pure-monochrome"} data-text-size={app.textSize ?? "medium"} data-reel-background={app.reelBackground ?? "pure-monochrome"}>
    <div className={`worldly-edge-fade-top ${tab === "Home" ? "is-reel" : ""}`} aria-hidden="true" />
    <div className={`worldly-edge-fade-bottom ${tab === "Home" ? "is-reel" : ""}`} aria-hidden="true" />
    <div className="worldly-shell">
      <main
        ref={mainContentRef}
        className={`worldly-main ${tab === "Home" ? "worldly-main-feed" : ""} ${refreshingPage === tab && tab !== "Home" ? "worldly-main-refreshing" : ""}`}
        key={tab}
        onScroll={(event) => { nestedScrollPositions.current.set(nestedViewKey, event.currentTarget.scrollTop); }}
        onTouchStart={tab === "Home" ? undefined : handlePageTouchStart}
        onTouchEnd={tab === "Home" ? undefined : handlePageTouchEnd}
      >
        {tab === "Home" ? renderHome() : tab === "Explore" ? renderExplore() : tab === "Practice" ? renderPracticeSafely() : renderProfile()}
      </main>
    </div>
    {refreshingPage === tab && tab !== "Home" && (
      <div className="worldly-page-refresh-indicator" role="status" aria-live="polite">
        <span className="worldly-refresh-spinner" aria-hidden="true" />
        <span>Refreshing</span>
      </div>
    )}
    <nav className="worldly-nav" aria-label="Main navigation">
      <div className="worldly-nav-track" ref={navTrackRef}>
        <span className="worldly-nav-indicator" ref={navIndicatorRef} aria-hidden="true" />
        {(["Home", "Explore", "Practice", "Profile"] as MainTab[]).map((item) => {
          const Icon = item === "Home" ? NavHomeIcon : item === "Explore" ? NavExploreIcon : item === "Practice" ? NavPracticeIcon : NavProfileIcon;
          const active = tab === item;
          return <button type="button" key={item} data-nav-tab={item} className="worldly-nav-item" aria-label={item} aria-current={active ? "page" : undefined} onClick={() => selectTab(item)}>
            <span className={`worldly-nav-icon ${active ? "is-active" : ""}`}><Icon size={25} filled={active} strokeWidth={1.85} /></span>
          </button>;
        })}
      </div>
    </nav>
    {tab !== "Home" && showScrollTop && <button className="worldly-scroll-top" type="button" aria-label="Scroll to top" title="Back to top" onClick={scrollToPageTop}><ArrowUp size={21} strokeWidth={2.1} /></button>}
    {renderStreakSheet()}
    {streakFlareActive && (
      <StreakFlareOverlay
        flareKey={streakFlareKey}
        onArrive={handleStreakFlareArrive}
        onDone={handleStreakFlareDone}
      />
    )}
    {renderWordDetailDialog()}
    {widgetWelcomeOpen && <div className={`worldly-widget-welcome-backdrop ${closingDialog === "widget" ? "is-closing" : ""}`} role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) closeDialogAnimated("widget", () => setWidgetWelcomeOpen(false)); }}>
      <section className={`worldly-widget-welcome-card ${closingDialog === "widget" ? "is-closing" : ""}`} role="dialog" aria-modal="true" aria-labelledby="worldly-widget-welcome-title">
        <div className="worldly-widget-welcome-mark"><Smartphone size={23} /></div>
        <h2 id="worldly-widget-welcome-title">Add the Wordly widget</h2>
        <p>Put today's word right on your home screen.</p>
        <div className="worldly-widget-welcome-preview worldly-widget-centered"><strong>{wordOfTheDay.word}</strong><small>{wordOfTheDay.english}</small></div>
        <button type="button" className="worldly-widget-welcome-primary" onClick={() => { setWidgetWelcomeOpen(false); void addWidgetToHomeScreen(); }}>Add to home screen <ArrowRight size={16} /></button>
        <button type="button" className="worldly-widget-welcome-secondary" onClick={() => closeDialogAnimated("widget", () => setWidgetWelcomeOpen(false))}>Not now</button>
      </section>
    </div>}
    {networkNotice && <div className={`worldly-network-notice is-${networkNotice} ${networkLeaving ? "is-leaving" : ""}`} role="status" aria-live="polite">
      {networkNotice === "disconnected" ? <><WifiOff size={16} strokeWidth={2.2} /><span>Connection lost</span></> : <><Wifi size={16} strokeWidth={2.2} /><span>Connection restored</span></>}
    </div>}
    {unlockedMilestoneDialog && !levelUpRank && <div className={`worldly-levelup-backdrop ${closingDialog === "milestone-win" ? "is-closing" : ""}`} role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) closeDialogAnimated("milestone-win", () => setUnlockedMilestoneDialog(null)); }}>
      <section className={`worldly-levelup-dialog worldly-celebration-card ${closingDialog === "milestone-win" ? "is-closing" : ""}`} role="dialog" aria-modal="true" aria-labelledby="worldly-milestone-win-title">
        <div className="worldly-levelup-badge is-celebrating"><Trophy size={30} /></div>
        <span className="worldly-kicker">MILESTONE UNLOCKED</span>
        <h2 id="worldly-milestone-win-title">{unlockedMilestoneDialog.title}</h2>
        <p>{unlockedMilestoneDialog.summary}</p>
        <button type="button" className="worldly-levelup-primary" onClick={() => { giveHaptic("light"); closeDialogAnimated("milestone-win", () => setUnlockedMilestoneDialog(null)); }}>Awesome!</button>
      </section>
    </div>}
    <CelebrationOverlay burstKey={celebrationBurst} onDone={clearCelebration} />
    {levelUpRank && <div className={`worldly-levelup-backdrop ${closingDialog === "levelup" ? "is-closing" : ""}`} role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) closeDialogAnimated("levelup", () => setLevelUpRank(null)); }}>
      <section className={`worldly-levelup-dialog ${closingDialog === "levelup" ? "is-closing" : ""}`} role="dialog" aria-modal="true" aria-labelledby="worldly-levelup-title">
        <div className="worldly-levelup-badge"><Award size={30} /></div>
        <span className="worldly-kicker">LEVEL {levelUpRank.level} UNLOCKED</span>
        <h2 id="worldly-levelup-title">Congratulations!</h2>
        <p>You reached <strong>{levelUpRank.title}</strong> with {levelUpRank.xp} XP.</p>
        <button type="button" className="worldly-levelup-primary" onClick={() => { giveHaptic("light"); closeDialogAnimated("levelup", () => setLevelUpRank(null)); }}>Keep going</button>
      </section>
    </div>}
    {appUpdateAvailable && <AppUpdatePrompt updating={appUpdateApplying} progress={updateDownloadProgress} nativeUpdate={isNativeWordly() ? nativeUpdateInfo : null} currentVersion={SETTINGS_VERSION} appIconSrc={activeAppIconSrc} onUpdate={applyAvailableAppUpdate} onLater={dismissAppUpdate} />}
    {updateCheckDialog.open && (
      <div
        className="worldly-update-backdrop worldly-update-backdrop-v3"
        role="presentation"
        onMouseDown={(event) => {
          if (event.target === event.currentTarget && !updateCheckDialog.checking) {
            setUpdateCheckDialog({ open: false, checking: false, result: null });
          }
        }}
      >
        <section className="worldly-update-dialog worldly-update-v3 worldly-update-check-v3" role="dialog" aria-modal="true" aria-labelledby="worldly-update-check-title">
          <div className="worldly-update-hero-glow" aria-hidden="true" />
          <header className="worldly-update-brand-row-v3">
            <div className="worldly-update-brand-left">
              <img src={activeAppIconSrc} alt="Wordly" className="worldly-update-app-logo-v3" />
              <div className="worldly-update-brand-copy-v3">
                <strong>wordly</strong>
                <span>v{SETTINGS_VERSION}</span>
              </div>
            </div>
            {!updateCheckDialog.checking && (
              <button
                type="button"
                className="worldly-update-close-btn"
                aria-label="Close"
                onClick={() => setUpdateCheckDialog({ open: false, checking: false, result: null })}
              >
                <X size={16} strokeWidth={2.2} />
              </button>
            )}
          </header>
          {updateCheckDialog.checking ? (
            <div className="worldly-update-check-body">
              <div className="worldly-update-status-ring is-checking" aria-hidden="true">
                <Download size={22} strokeWidth={2.1} />
              </div>
              <h2 id="worldly-update-check-title">Checking for updates</h2>
              <div className="worldly-three-dot-loader" aria-label="Checking">
                <span /><span /><span />
              </div>
            </div>
          ) : updateCheckDialog.result?.status === "error" ? (
            <div className="worldly-update-check-body">
              <div className="worldly-update-status-ring is-ok" aria-hidden="true">
                <AlertCircle size={22} strokeWidth={2.3} />
              </div>
              <h2 id="worldly-update-check-title">Couldn&apos;t check</h2>
              <p className="worldly-card-copy" style={{ textAlign: "center", margin: "0 0 6px" }}>{updateCheckDialog.result.reason}</p>
              <button
                type="button"
                className="worldly-update-primary-v3 worldly-update-check-ok"
                onClick={() => void checkForAppUpdateNow()}
              >
                Try again
              </button>
            </div>
          ) : (
            <div className="worldly-update-check-body">
              <div className="worldly-update-status-ring is-ok" aria-hidden="true">
                <Check size={22} strokeWidth={2.6} />
              </div>
              <h2 id="worldly-update-check-title">No update available</h2>
              <button
                type="button"
                className="worldly-update-primary-v3 worldly-update-check-ok"
                onClick={() => setUpdateCheckDialog({ open: false, checking: false, result: null })}
              >
                OK
              </button>
            </div>
          )}
        </section>
      </div>
    )}
    {globalLoading && <div className="worldly-loading-backdrop" role="status" aria-label="Loading">
      <div className="worldly-three-dot-loader"><span /><span /><span /></div>
    </div>}
    {dailyGoalCompleteOpen && <div className={`worldly-goal-complete-backdrop worldly-goal-v9-backdrop ${closingDialog === "goal" ? "is-closing" : ""}`} role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) { giveHaptic("light"); closeDialogAnimated("goal", () => setDailyGoalCompleteOpen(false), 190); } }}>
      <section className={`worldly-goal-complete-dialog worldly-goal-v9 ${closingDialog === "goal" ? "is-closing" : ""}`} role="dialog" aria-modal="true" aria-labelledby="worldly-goal-complete-title">
        <button
          type="button"
          className="worldly-goal-v9-close"
          aria-label="Close"
          onClick={() => { giveHaptic("light"); closeDialogAnimated("goal", () => setDailyGoalCompleteOpen(false), 190); }}
        >
          <X size={18} strokeWidth={2} />
        </button>

        <div className="worldly-goal-v9-hero">
          <div className="worldly-goal-v9-tick" aria-hidden="true">
            <GoalAchievedTickIcon size={56} />
          </div>
          <div className="worldly-goal-v9-heading-block">
            <h2 id="worldly-goal-complete-title" className="worldly-goal-v9-title">Goal Achieved</h2>
            <p className="worldly-goal-v9-sub">{todayGoalCount} of {app.dailyGoal} {app.dailyGoal === 1 ? "word" : "words"} finished today</p>
          </div>
        </div>

        <div className="worldly-goal-v9-progress-section">
          <div className="worldly-goal-v9-progress-head">
            <span className="worldly-goal-v9-progress-label">
              <span className="worldly-goal-v9-emoji" aria-hidden="true">🎯</span>
              <span>Daily goal</span>
            </span>
            <strong>{todayGoalCount} of {app.dailyGoal}</strong>
          </div>
          <div className="worldly-goal-v9-segments" aria-hidden="true">
            {Array.from({ length: Math.max(5, Math.min(10, app.dailyGoal)) }).map((_, segIdx) => (
              <span
                key={segIdx}
                className="worldly-goal-v9-seg"
                style={{ animationDelay: `${0.06 + segIdx * 0.03}s` }}
              />
            ))}
          </div>
        </div>

        <div className="worldly-goal-v9-meta-row">
          <div className="worldly-goal-v9-meta-item" aria-label={`Plus ${todayEarnedXp} Exp earned`}>
            <span className="worldly-goal-v9-xp-val">
              <strong>+ {todayEarnedXp} Exp</strong>
              <span>earned</span>
            </span>
          </div>
          <div className="worldly-goal-v9-meta-item" aria-label={`${learningStreak} day streak`}>
            <span className="worldly-goal-v9-streak-val">
              <span className="worldly-goal-v9-flame" aria-hidden="true">
                <ReelStreakFlameIcon size={22} active={true} />
              </span>
              <strong>{learningStreak}</strong>
            </span>
          </div>
        </div>

        <div className="worldly-goal-v9-actions">
          <button
            type="button"
            className="worldly-goal-v9-primary"
            onClick={() => {
              giveHaptic("light");
              setDailyGoalCompleteOpen(false);
              setExploreQuery("");
              setExploreCategory(null);
              selectTab("Explore");
            }}
          >
            <span>Explore more words</span>
            <ArrowRight size={17} strokeWidth={2.2} />
          </button>
          <button
            type="button"
            className="worldly-goal-v9-secondary"
            onClick={() => {
              giveHaptic("light");
              setDailyGoalCompleteOpen(false);
              selectTab("Practice");
            }}
          >
            <span>Practice learned words</span>
            <BookOpenCheck size={17} strokeWidth={1.9} />
          </button>
          <button
            type="button"
            className="worldly-goal-v9-done"
            onClick={() => { giveHaptic("light"); closeDialogAnimated("goal", () => setDailyGoalCompleteOpen(false), 190); }}
          >
            Done
          </button>
        </div>
      </section>
    </div>}
    {milestoneSheet && (() => {
      const selected = milestoneSheet === "all" ? null : milestonesList.find((m) => m.id === milestoneSheet) ?? null;
      const unlockedTotal = milestonesList.filter((m) => m.unlocked).length;
      const shown = milestonesList.filter((m) => milestoneFilter === "all" ? true : milestoneFilter === "unlocked" ? m.unlocked : !m.unlocked);
      return <SwipeSheet
        onClose={() => { giveHaptic("light"); setMilestoneSheet(null); }}
        ariaLabel={selected ? selected.title : "Milestones"}
        sheetClassName={selected ? "" : "worldly-milestones-sheet"}
        header={(close) => (
          <div className="worldly-ms-pinned-head">
            <div className="worldly-modal-top">
              <h2 className="worldly-modal-title">{selected ? selected.title : "Milestones"}</h2>
              <button type="button" className="worldly-icon-button" aria-label="Close" onClick={close}><X size={18} strokeWidth={2} /></button>
            </div>
            {!selected && (
              <>
                <div className="worldly-ms-vault-summary">
                  <div>
                    <strong>{unlockedTotal} of {milestonesList.length} unlocked</strong>
                    <small>Tap any medal to see steps & progress</small>
                  </div>
                  <span className="worldly-tag">{Math.round((unlockedTotal / Math.max(1, milestonesList.length)) * 100)}%</span>
                </div>
                <div className="worldly-seg-control is-cols-3 worldly-ms-filter-tabs" role="tablist" aria-label="Filter milestones">
                  <span
                    className="worldly-seg-indicator"
                    aria-hidden="true"
                    style={{ transform: `translate3d(${(milestoneFilter === "all" ? 0 : milestoneFilter === "unlocked" ? 1 : 2) * 100}%, 0, 0)` }}
                  />
                  <button type="button" role="tab" aria-selected={milestoneFilter === "all"} className={milestoneFilter === "all" ? "is-active" : ""} onClick={() => setMilestoneFilter("all")}>All</button>
                  <button type="button" role="tab" aria-selected={milestoneFilter === "unlocked"} className={milestoneFilter === "unlocked" ? "is-active" : ""} onClick={() => setMilestoneFilter("unlocked")}>Unlocked</button>
                  <button type="button" role="tab" aria-selected={milestoneFilter === "locked"} className={milestoneFilter === "locked" ? "is-active" : ""} onClick={() => setMilestoneFilter("locked")}>In progress</button>
                </div>
              </>
            )}
          </div>
        )}
      >
        {selected ? (() => {
          const Icon = selected.icon;
          const pct = Math.min(100, Math.round((selected.current / Math.max(1, selected.target)) * 100));
          return <div className="worldly-ms-detail">
            <div className={`worldly-ms-hero-ring-card ${selected.unlocked ? "is-unlocked" : ""}`}>
              <span className="worldly-ms-hero-clean-icon" aria-hidden="true"><Icon size={36} strokeWidth={1.85} /></span>
              <strong>{selected.summary}</strong>
              <span className="worldly-ms-pill-stat">{selected.unlocked ? "Unlocked" : `${selected.progress} · ${pct}%`}</span>
              <div className="worldly-ms-hero-bar" aria-hidden="true"><span style={{ width: `${pct}%` }} /></div>
            </div>
            <div className="worldly-ms-howto-box">
              <span className="worldly-subtle-label">How to unlock</span>
              <p>{selected.howTo}</p>
              <small>{selected.tip}</small>
            </div>
            <div className="worldly-ms-actions">
              {!selected.unlocked && (
                <button type="button" className="worldly-ink-cta" onClick={() => {
                  const targetTab = selected.actionTab;
                  setMilestoneSheet(null);
                  if (selected.id === "creator-3") {
                    openAddCustomWord();
                  } else {
                    selectTab(targetTab);
                  }
                }}>
                  {selected.actionLabel} <ArrowRight size={16} />
                </button>
              )}
              <button type="button" className="worldly-tonal-btn" onClick={() => setMilestoneSheet("all")}>
                All milestones ({unlockedTotal}/{milestonesList.length})
              </button>
            </div>
          </div>;
        })() : (
          <div className="worldly-ms-vault">
            {shown.length > 0 ? (
              <div className="worldly-ms-medal-grid" key={`ms-${milestoneFilter}`}>
                {shown.map((m) => {
                  const Icon = m.icon;
                  const pct = Math.min(100, Math.round((m.current / Math.max(1, m.target)) * 100));
                  return <button type="button" key={m.id} className={`worldly-ms-grid-card ${m.unlocked ? "is-unlocked" : ""}`} onClick={() => setMilestoneSheet(m.id)}>
                    <span className="worldly-ms-clean-icon" aria-hidden="true"><Icon size={28} strokeWidth={1.85} /></span>
                    <strong>{m.title}</strong>
                    <small>{m.unlocked ? "Done" : m.progress}</small>
                    <span className="worldly-ms-mini-bar" aria-hidden="true"><span style={{ width: `${pct}%` }} /></span>
                  </button>;
                })}
              </div>
            ) : (
              <div className="worldly-empty">No milestones in this tab yet.</div>
            )}
          </div>
        )}
      </SwipeSheet>;
    })()}
    {practiceSheet === "quiz" && <SwipeSheet
      onClose={() => { giveHaptic("light"); setPracticeSheet(null); }}
      ariaLabel="Choose a quiz"
      header={(close) => (
        <div className="worldly-modal-top">
          <h2 className="worldly-modal-title">Quick quiz</h2>
          <button type="button" className="worldly-icon-button" aria-label="Close" onClick={close}><X size={18} strokeWidth={2} /></button>
        </div>
      )}
    >
      <div className="worldly-tonal-group">
        {ACTIVITIES.filter((a) => a.id !== "revision").map(({ id, title, subtitle, icon: Icon }) => (
          <button type="button" key={id} className="worldly-grouped-row" onClick={() => { setPracticeSheet(null); beginQuiz(id); }}>
            <span className="worldly-mono-icon"><Icon size={20} strokeWidth={1.75} /></span>
            <span className="worldly-grouped-row-copy"><strong>{title}</strong><small>{subtitle}</small></span>
            <ChevronRight size={18} className="worldly-row-chev" />
          </button>
        ))}
      </div>
    </SwipeSheet>}
    {practiceSheet === "apply" && <SwipeSheet
      onClose={() => { giveHaptic("light"); setPracticeSheet(null); }}
      ariaLabel="Apply words"
      header={(close) => (
        <div className="worldly-modal-top">
          <h2 className="worldly-modal-title">Apply words</h2>
          <button type="button" className="worldly-icon-button" aria-label="Close" onClick={close}><X size={18} strokeWidth={2} /></button>
        </div>
      )}
    >
      <div className="worldly-tonal-group">
        <button type="button" className="worldly-grouped-row" onClick={() => { setPracticeSheet(null); setConversationPracticeOpen(true); }}>
          <span className="worldly-mono-icon"><MessageCircle size={19} strokeWidth={1.85} /></span>
          <span className="worldly-grouped-row-copy"><strong>Conversation</strong><small>Use words in real dialogues</small></span>
          <ChevronRight size={18} className="worldly-row-chev" />
        </button>
        <button type="button" className="worldly-grouped-row" onClick={() => { setPracticeSheet(null); setSentenceBuilderOpen(true); }}>
          <span className="worldly-mono-icon"><BookOpenCheck size={19} strokeWidth={1.85} /></span>
          <span className="worldly-grouped-row-copy"><strong>Sentence builder</strong><small>Arrange words in context</small></span>
          <ChevronRight size={18} className="worldly-row-chev" />
        </button>
        <button type="button" className="worldly-grouped-row" onClick={() => { setPracticeSheet(null); setMicroStoryOpen(true); }}>
          <span className="worldly-mono-icon"><BookOpen size={19} strokeWidth={1.85} /></span>
          <span className="worldly-grouped-row-copy"><strong>Daily reading</strong><small>5 today's words in a short passage</small></span>
          <ChevronRight size={18} className="worldly-row-chev" />
        </button>
        <button type="button" className="worldly-grouped-row" onClick={() => { setPracticeSheet(null); setWordCompareInitialPair(null); setWordCompareOpen(true); }}>
          <span className="worldly-mono-icon"><ArrowLeftRight size={19} strokeWidth={1.85} /></span>
          <span className="worldly-grouped-row-copy"><strong>Compare words</strong><small>Side-by-side meanings & easy examples</small></span>
          <ChevronRight size={18} className="worldly-row-chev" />
        </button>
      </div>
    </SwipeSheet>}
    {synonymLookup && <SwipeSheet
      onClose={() => { giveHaptic("light"); setSynonymLookup(null); }}
      ariaLabel={synonymLookup.term}
      header={(close) => (
        <div className="worldly-modal-top">
          <h2 className="worldly-modal-title">{synonymLookup.word?.word ?? synonymLookup.term}</h2>
          <button type="button" className="worldly-icon-button" aria-label="Close" onClick={close}><X size={18} strokeWidth={2} /></button>
        </div>
      )}
    >
      {synonymLookup.loading ? (
        <div className="worldly-lookup-loading"><div className="worldly-three-dot-loader"><span /><span /><span /></div></div>
      ) : synonymLookup.word ? (
        <div className="worldly-lookup-body">
          {synonymLookup.word.pronunciation && (
            <div className="worldly-lookup-pron">
              <span>{synonymLookup.word.pronunciation}</span>
              <button type="button" className="worldly-inline-listen" aria-label={`Listen to ${synonymLookup.word.word}`} onClick={() => speakWord(synonymLookup.word!, 1)}>
                <Volume2 size={16} />
              </button>
            </div>
          )}
          <p className="worldly-lookup-def">{synonymLookup.word.english}</p>
          {app.preferences.hindi && synonymLookup.word.hindi && <p className="worldly-lookup-hi" lang="hi">{synonymLookup.word.hindi}</p>}
          {synonymLookup.word.example && <blockquote className="worldly-editorial-quote">“{synonymLookup.word.example}”</blockquote>}
          <div className="worldly-lookup-actions">
            <button type="button" className="worldly-ink-cta" onClick={() => {
              const targetWord = synonymLookup.word!;
              if (!wordCatalogue.some((w) => w.id === targetWord.id)) {
                setApp((prev) => ({
                  ...prev,
                  remoteWords: mergeVocabularyWords(prev.remoteWords ?? [], [targetWord]).slice(-250),
                }));
              }
              toggleSaved(targetWord);
              setSynonymLookup(null);
            }}>
              <Bookmark size={16} /> Save word
            </button>
          </div>
        </div>
      ) : (
        <p className="worldly-modal-body">{synonymLookup.note ?? "No definition available."}</p>
      )}
    </SwipeSheet>}
    {addWordOpen && <SwipeSheet
      onClose={() => { giveHaptic("light"); setAddWordOpen(false); }}
      labelledBy="worldly-add-word-title"
      sheetClassName="worldly-add-word-sheet"
      header={(close) => (
        <div className="worldly-modal-top">
          <h2 id="worldly-add-word-title" className="worldly-modal-title">Add custom word</h2>
          <button type="button" className="worldly-icon-button" aria-label="Close" onClick={close}><X size={18} strokeWidth={2} /></button>
        </div>
      )}
      footer={
        <button type="button" className="worldly-add-word-submit" disabled={!customWordDraft.trim() || !customMeaningDraft.trim()} onClick={saveCustomWord}>
          Save word (+5 XP)
        </button>
      }
    >
      <div className="worldly-add-word-form">
        <div className="worldly-add-word-top-row">
          <input aria-label="Word" placeholder="Type a word (e.g. Lucid)" value={customWordDraft} maxLength={42} onChange={(e) => setCustomWordDraft(e.target.value)} />
          <button type="button" className="worldly-autofill-btn" disabled={customAutofillBusy || !customWordDraft.trim()} onClick={() => void autofillCustomWord()}>
            {customAutofillBusy ? "Finding…" : "Auto-fill"}
          </button>
        </div>
        <label className="worldly-add-word-field">
          <span>English meaning *</span>
          <AutoGrowTextarea minRows={2} maxHeight={150} placeholder="Simple meaning in English" maxLength={240} value={customMeaningDraft} onChange={(e) => setCustomMeaningDraft(e.target.value)} />
        </label>
        <div className="worldly-add-word-grid-2">
          <label className="worldly-add-word-field">
            <span>Hindi meaning</span>
            <input placeholder="हिंदी अर्थ (optional)" maxLength={160} value={customHindiDraft} onChange={(e) => setCustomHindiDraft(e.target.value)} />
          </label>
          <label className="worldly-add-word-field">
            <span>Pronunciation</span>
            <input placeholder="/ˈluː.sɪd/" maxLength={60} value={customPronDraft} onChange={(e) => setCustomPronDraft(e.target.value)} />
          </label>
        </div>
        <label className="worldly-add-word-field">
          <span>Example sentence</span>
          <AutoGrowTextarea minRows={2} maxHeight={150} placeholder="A short everyday sentence…" maxLength={240} value={customExampleDraft} onChange={(e) => setCustomExampleDraft(e.target.value)} />
        </label>
        <div className="worldly-add-word-grid-2">
          <div className="worldly-add-word-field">
            <span>Category</span>
            <OptionPicker
              title="Category"
              ariaLabel="Word category"
              value={customCategoryDraft}
              variant="field"
              options={VOCABULARY_CATEGORIES.map((c) => ({ value: c.name, label: c.name }))}
              onChange={(next) => setCustomCategoryDraft(next as VocabularyCategory)}
            />
          </div>
          <div className="worldly-add-word-field">
            <span>Difficulty</span>
            <OptionPicker
              title="Difficulty"
              ariaLabel="Word difficulty"
              value={customDifficultyDraft}
              variant="field"
              options={DIFFICULTIES.map((d) => ({ value: d, label: d }))}
              onChange={(next) => setCustomDifficultyDraft(next as Difficulty)}
            />
          </div>
        </div>
        <div className="worldly-add-word-grid-2">
          <label className="worldly-add-word-field">
            <span>Similar words</span>
            <input placeholder="Clear, Simple" maxLength={100} value={customSynonymsDraft} onChange={(e) => setCustomSynonymsDraft(e.target.value)} />
          </label>
          <label className="worldly-add-word-field">
            <span>Opposite words</span>
            <input placeholder="Vague, Unclear" maxLength={100} value={customAntonymsDraft} onChange={(e) => setCustomAntonymsDraft(e.target.value)} />
          </label>
        </div>
      </div>
    </SwipeSheet>}
    {deleteAccountDialogOpen && <div className={`worldly-account-delete-backdrop ${closingDialog === "delete" ? "is-closing" : ""}`} role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && !accountActionBusy) closeDialogAnimated("delete", () => { setDeletePasswordDraft(""); setDeleteAccountDialogOpen(false); }); }}>
      <section className={`worldly-account-delete-dialog ${closingDialog === "delete" ? "is-closing" : ""}`} role="dialog" aria-modal="true" aria-labelledby="delete-account-title" aria-describedby="delete-account-description">
        <div className="worldly-account-delete-icon"><X size={22} /></div>
        <h2 id="delete-account-title">Delete account?</h2>
        <p id="delete-account-description">This permanently deletes your Wordly account and saved cloud data. This cannot be undone.</p>
        {hasPasswordProvider(authUser) && (
          <label className="worldly-account-delete-field">
            <span>Confirm your password</span>
            <span className="worldly-settings-password-wrap">
              <input
                type={showDeletePassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Current password"
                value={deletePasswordDraft}
                onChange={(event) => setDeletePasswordDraft(event.target.value)}
              />
              <button type="button" className="worldly-password-toggle" aria-label={showDeletePassword ? "Hide password" : "Show password"} onClick={() => setShowDeletePassword((v) => !v)}>
                {showDeletePassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </span>
          </label>
        )}
        {accountMessage && <p className="worldly-auth-message is-error" role="alert"><AlertCircle size={15} /><span>{accountMessage}</span></p>}
        <div className="worldly-account-delete-actions">
          <button type="button" className="worldly-account-delete-cancel" disabled={accountActionBusy} onClick={() => closeDialogAnimated("delete", () => { setDeletePasswordDraft(""); setDeleteAccountDialogOpen(false); })}>Cancel</button>
          <button type="button" className="worldly-account-delete-confirm" disabled={accountActionBusy} onClick={() => void deleteAccount()}>{accountActionBusy ? "Deleting…" : "Delete"}</button>
        </div>
      </section>
    </div>}
    {avatarPickerOpen && <SwipeSheet
      onClose={() => { giveHaptic("light"); setAvatarPickerOpen(false); }}
      ariaLabel="Choose profile picture"
      sheetClassName="worldly-avatar-sheet"
      header={(close) => (
        <div className="worldly-ms-pinned-head">
          <div className="worldly-modal-top">
            <h2 className="worldly-modal-title">Profile picture</h2>
            <button type="button" className="worldly-icon-button" aria-label="Close" onClick={close}><X size={18} strokeWidth={2} /></button>
          </div>
          <div className="worldly-avatar-cat-rail" role="tablist" aria-label="Avatar style">
            {AVATAR_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={avatarCategory === cat}
                className={`worldly-bot-chip ${avatarCategory === cat ? "is-active" : ""}`}
                onClick={() => setAvatarCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      )}
      footer={(close) => (
        <div className="worldly-avatar-sheet-footer">
          <input
            ref={profileAvatarInputRef}
            type="file"
            accept="image/*"
            className="worldly-sr-file"
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (!file) return;
              const reader = new FileReader();
              reader.onload = () => {
                if (typeof reader.result === "string") {
                  updateApp({ avatar: reader.result });
                  showToast("Profile photo updated", "success");
                  close();
                }
              };
              reader.readAsDataURL(file);
            }}
          />
          <button type="button" className="worldly-tonal-btn" onClick={() => profileAvatarInputRef.current?.click()}>
            <Upload size={15} /> Upload photo
          </button>
          {app.avatar && (
            <button
              type="button"
              className="worldly-tonal-btn worldly-danger-text"
              onClick={() => {
                updateApp({ avatar: "" });
                showToast("Avatar cleared", "info");
                close();
              }}
            >
              Remove
            </button>
          )}
        </div>
      )}
    >
      <div className="worldly-avatar-grid" key={`av-${avatarCategory}`}>
        {PROFILE_AVATARS.filter((av) => avatarCategory === "All" || av.category === avatarCategory).map((av) => {
          const active = app.avatar === av.src;
          return (
            <button
              key={av.id}
              type="button"
              className={`worldly-avatar-tile ${active ? "is-active" : ""}`}
              aria-pressed={active}
              onClick={() => {
                giveHaptic("light");
                updateApp({ avatar: av.src });
                showToast(`${av.label} selected`, "success");
                setAvatarPickerOpen(false);
              }}
            >
              <img src={av.src} alt={av.label} loading="lazy" />
              <span>{av.label}</span>
            </button>
          );
        })}
      </div>
    </SwipeSheet>}
    <ConfirmDialog
      open={Boolean(confirmAction)}
      title={confirmAction?.title ?? "Confirm delete?"}
      message={confirmAction?.message ?? ""}
      confirmLabel={confirmAction?.confirmLabel ?? "Delete"}
      onCancel={() => setConfirmAction(null)}
      onConfirm={() => {
        const fn = confirmAction?.onConfirm;
        setConfirmAction(null);
        fn?.();
      }}
    />
    {renderModals()}
    {toastNotice && <button type="button" className={`worldly-hud-toast is-${toastNotice.kind} ${toastNotice.position === "bottom" ? "is-bottom" : ""} ${toastLeaving ? "is-leaving" : ""}`} role={toastNotice.kind === "error" ? "alert" : "status"} onClick={dismissToast}>
      <span className="worldly-hud-toast-badge" aria-hidden="true">
        {toastNotice.kind === "success" ? <Check size={14} strokeWidth={2.8} /> : toastNotice.kind === "error" ? <AlertCircle size={14} strokeWidth={2.5} /> : <InfoCircleIcon size={14} strokeWidth={2} />}
      </span>
      <span className="worldly-hud-toast-text">{toastNotice.text}</span>
    </button>}
  </div>;
}


const HomeReelSlide = memo(function HomeReelSlide({
  word,
  index,
  total,
  contextTag,
  isExpanded,
  isPlayingAudio,
  showHindi,
  showExamples,
  saveBurst,
  onToggleExpand,
  onDoubleTap,
  onSpeak,
  onOpenRelated,
}: {
  word: VocabularyWord;
  index: number;
  total: number;
  contextTag: string;
  isExpanded: boolean;
  isPlayingAudio: boolean;
  showHindi: boolean;
  showExamples: boolean;
  saveBurst: { wordId: string; saved: boolean; key: number } | null;
  onToggleExpand: (word: VocabularyWord) => void;
  onDoubleTap: (event: React.MouseEvent<HTMLElement>, word: VocabularyWord) => void;
  onSpeak: (word: VocabularyWord, rate: number) => void;
  onOpenRelated: (term: string) => void;
}) {
  const pointerRef = useRef<{ x: number; y: number; time: number } | null>(null);
  const basicMeaning = useMemo(() => getBasicViewMeaning(word), [word.id, word.word, word.english]);
  const expandedMeaning = useMemo(() => getExpandedSimpleMeaning(word), [word.id, word.word, word.english]);
  const syns = useMemo(
    () => (Array.isArray(word.synonyms) ? word.synonyms.filter((item): item is string => typeof item === "string" && item.trim().length > 0).slice(0, 2) : []),
    [word.synonyms],
  );
  const ants = useMemo(
    () => (Array.isArray(word.antonyms) ? word.antonyms.filter((item): item is string => typeof item === "string" && item.trim().length > 0).slice(0, 2) : []),
    [word.antonyms],
  );

  const handleTogglePointerDown = (event: React.PointerEvent<HTMLElement>) => {
    event.stopPropagation();
    pointerRef.current = { x: event.clientX, y: event.clientY, time: Date.now() };
  };
  const handleTogglePointerUp = (event: React.PointerEvent<HTMLElement>) => {
    const start = pointerRef.current;
    pointerRef.current = null;
    if (!start) return;
    const dx = Math.abs(event.clientX - start.x);
    const dy = Math.abs(event.clientY - start.y);
    if (dx < 10 && dy < 10 && Date.now() - start.time < 460) {
      event.stopPropagation();
      onToggleExpand(word);
    }
  };
  const handleTogglePointerCancel = () => {
    pointerRef.current = null;
  };
  const handleToggleClick = (event: React.MouseEvent<HTMLElement>) => {
    event.stopPropagation();
    onToggleExpand(word);
  };

  return (
    <section
      className={`worldly-feed-slide ${isExpanded ? "is-word-expanded" : ""}`}
      data-word-index={index}
      onClick={(event) => onDoubleTap(event, word)}
      aria-label={`Word ${index + 1} of ${total}`}
    >
      {saveBurst && (
        <div className={`worldly-doubletap-burst ${saveBurst.saved ? "is-saved" : "is-removed"}`} key={saveBurst.key} aria-hidden="true">
          <BookmarkMarkIcon size={34} filled={saveBurst.saved} strokeWidth={1.9} />
          <span>{saveBurst.saved ? "Saved" : "Removed"}</span>
        </div>
      )}
      <div className={`worldly-word-stage worldly-editorial-stage worldly-minimal-reel-stage ${isExpanded ? "is-expanded" : ""}`}>
        <div className="worldly-word-context-line">
          <span>{contextTag}</span>
        </div>
        <div className="worldly-word-pair worldly-editorial-quote-pair">
          <button
            type="button"
            className="worldly-word-open"
            onPointerDown={handleTogglePointerDown}
            onPointerUp={handleTogglePointerUp}
            onPointerCancel={handleTogglePointerCancel}
            onClick={handleToggleClick}
            aria-expanded={isExpanded}
            aria-label={isExpanded ? `Switch ${word.word} back to basic view` : `Dive deeper into ${word.word}`}
          >
            <h2 className="worldly-word">{word.word}</h2>
          </button>
          <span className={`worldly-reel-editorial-rule ${isExpanded ? "is-compact" : ""}`} aria-hidden="true" />
          <div className={`worldly-basic-meaning-wrap ${isExpanded ? "is-hidden" : ""}`} aria-hidden={isExpanded}>
            <div className="worldly-basic-meaning-inner">
              <button
                type="button"
                className="worldly-definition-open"
                onPointerDown={handleTogglePointerDown}
                onPointerUp={handleTogglePointerUp}
                onPointerCancel={handleTogglePointerCancel}
                onClick={handleToggleClick}
                tabIndex={isExpanded ? -1 : 0}
                aria-label={`Dive deeper into ${word.word}`}
              >
                <p className="worldly-definition">{basicMeaning}</p>
              </button>
            </div>
          </div>
        </div>

        <div className={`worldly-reel-expand-wrap ${isExpanded ? "is-open" : ""}`} aria-hidden={!isExpanded}>
          <div className="worldly-reel-expand-inner">
            <div className="worldly-reel-expand-card" onTouchStart={(event) => event.stopPropagation()}>
              <div className="worldly-reel-expand-audio">
                {word.pronunciation && <span className="worldly-pronounce">{word.pronunciation}</span>}
                <button
                  type="button"
                  className={`worldly-inline-listen ${isPlayingAudio ? "is-playing" : ""}`}
                  title="Listen"
                  aria-label={`Play pronunciation for ${word.word}`}
                  tabIndex={isExpanded ? 0 : -1}
                  onClick={(event) => { event.stopPropagation(); onSpeak(word, 1); }}
                >
                  {isPlayingAudio ? <span className="worldly-eq-bars" aria-hidden="true"><i /><i /><i /></span> : <Volume2 size={16} strokeWidth={2.1} />}
                </button>
                <button
                  type="button"
                  className="worldly-inline-slow"
                  title="Slow pronunciation"
                  aria-label={`Play slow pronunciation for ${word.word}`}
                  tabIndex={isExpanded ? 0 : -1}
                  onClick={(event) => { event.stopPropagation(); onSpeak(word, 0.7); }}
                >
                  0.7×
                </button>
              </div>

              <div className="worldly-reel-expand-meaning-box">
                <p className="worldly-reel-expand-english">{expandedMeaning}</p>
                {showHindi && word.hindi && (
                  <p className="worldly-reel-expand-hindi" lang="hi">{word.hindi}</p>
                )}
              </div>

              {showExamples && word.example && (
                <div className="worldly-reel-expand-example-box">
                  <span className="worldly-reel-example-label">Example</span>
                  <blockquote className="worldly-reel-expand-quote">“{word.example}”</blockquote>
                </div>
              )}

              {(syns.length > 0 || ants.length > 0) && (
                <div className={`worldly-reel-expand-relations ${syns.length > 0 && ants.length > 0 ? "is-two-col" : "is-one-col"}`}>
                  {syns.length > 0 && (
                    <div className="worldly-reel-rel-col">
                      <span className="worldly-rel-label">Similar</span>
                      <div className="worldly-rel-tokens">
                        {syns.map((syn) => (
                          <button
                            type="button"
                            key={syn}
                            className="worldly-rel-token"
                            tabIndex={isExpanded ? 0 : -1}
                            onClick={(event) => {
                              event.stopPropagation();
                              onOpenRelated(syn);
                            }}
                          >
                            {syn}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  {ants.length > 0 && (
                    <div className="worldly-reel-rel-col">
                      <span className="worldly-rel-label">Opposite</span>
                      <div className="worldly-rel-tokens">
                        {ants.map((ant) => (
                          <button
                            type="button"
                            key={ant}
                            className="worldly-rel-token"
                            tabIndex={isExpanded ? 0 : -1}
                            onClick={(event) => {
                              event.stopPropagation();
                              onOpenRelated(ant);
                            }}
                          >
                            {ant}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        <button
          type="button"
          className={`worldly-dive-deeper-btn ${isExpanded ? "is-expanded" : ""}`}
          aria-expanded={isExpanded}
          onPointerDown={handleTogglePointerDown}
          onPointerUp={handleTogglePointerUp}
          onPointerCancel={handleTogglePointerCancel}
          onClick={handleToggleClick}
        >
          <span className="worldly-dive-label-stack">
            <span className={`worldly-dive-label-item ${isExpanded ? "is-out" : "is-in"}`} aria-hidden={isExpanded}>Dive Deeper</span>
            <span className={`worldly-dive-label-item ${isExpanded ? "is-in" : "is-out"}`} aria-hidden={!isExpanded}>Basic View</span>
          </span>
          <ChevronDown size={17} strokeWidth={2.35} className="worldly-dive-arrow" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
});

function Button({ children, onClick, variant = "default", className = "", ...rest }: { children: React.ReactNode; onClick?: () => void; variant?: "default" | "outline" | "ghost" | "destructive"; className?: string; [key: string]: unknown }) {
  return <button type="button" className={`worldly-ui-btn is-${variant} ${className}`} onClick={onClick} {...rest}>{children}</button>;
}

function FilterPill({ label, value, current, onChange }: { label: string; value: string; current: string; onChange: (value: string) => void }) {
  return <button type="button" className="worldly-filter-pill" aria-pressed={current === value} onClick={() => onChange(value)}>{label}</button>;
}

function SettingRow({ title, note, toggle, onToggle, onClick, trailing, children }: { title: string; note?: string; toggle?: boolean; onToggle?: () => void; onClick?: () => void; trailing?: React.ReactNode; children?: React.ReactNode }) {
  if (onClick && !onToggle && !children) {
    return <button type="button" className="worldly-setting-row worldly-setting-row-clickable" onClick={onClick}>
      <span className="worldly-setting-row-copy"><strong>{title}</strong>{note && <small>{note}</small>}</span>
      <span className="worldly-setting-trailing">{trailing ?? <ChevronRight size={17} />}</span>
    </button>;
  }
  return <div className={`worldly-setting-row ${onToggle ? "is-toggle-row" : ""}`} onClick={onToggle ? onToggle : undefined}>
    <button type="button" onClick={onToggle ? (event) => { event.stopPropagation(); onToggle(); } : onClick} disabled={!onClick && !onToggle} className="worldly-setting-row-label">
      <span className="worldly-setting-copy">{title}</span>{note && <span className="worldly-setting-note">{note}</span>}
    </button>
    {onToggle ? <button type="button" className="worldly-switch" role="switch" aria-checked={Boolean(toggle)} aria-label={title} onClick={(event) => { event.stopPropagation(); onToggle(); }}><span /></button> : children ?? trailing ?? null}
  </div>;
}
