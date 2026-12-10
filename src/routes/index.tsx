import { createFileRoute } from "@tanstack/react-router";
import { gsap } from "gsap";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Bookmark,
  BookOpen,
  BookOpenCheck,
  Compass,
  House,
  UserRound,
  Check,
  CheckCheck,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Brain,
  BriefcaseBusiness,
  Feather,
  Gem,
  GraduationCap,
  Languages,
  MessagesSquare,
  CheckCircle2,
  Download,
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
  SlidersHorizontal,
  Send,
  Share2,
  Sparkles,
  Sun,
  Target,
  Trophy,
  Volume2,
  Wifi,
  WifiOff,
  WandSparkles,
  X,
  type LucideIcon,
  BookMarked,
  Bell,
  Smartphone,
  CalendarClock,
} from "lucide-react";
import {
  useCallback,
  useEffect,
  useMemo,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { getWordAt, VOCABULARY, VOCABULARY_CATEGORIES, type Difficulty, type VocabularyWord } from "@/lib/worldly-data";
import { countLearnedOnDate, getLearningStreak, getLocalDateKey } from "@/lib/learning-stats";
import { getDailyKnownWordIds, getDailyViewedWordIds } from "@/lib/daily-goal";
import { getWordUsageDetails } from "@/lib/word-learning-details";
import { ConversationPractice } from "@/components/ConversationPractice";
import { SentenceBuilder } from "@/components/SentenceBuilder";
import { WordMasteryStudio } from "@/components/WordMasteryStudio";
import { VocabularyJournal } from "@/components/VocabularyJournal";
import { AuthScreen } from "@/components/AuthScreen";
import { auth, db } from "@/lib/firebase";
import type { User } from "firebase/auth";
import { onAuthStateChanged, signOut, verifyBeforeUpdateEmail, updatePassword, deleteUser } from "firebase/auth";
import { doc, getDoc, setDoc, deleteDoc, serverTimestamp } from "firebase/firestore";
import { addDaysToLocalKey, createNextReviewEntry, getAdaptiveDifficulty, getMasteryLevel, getRecallAccuracy, type RecallStat, type ReviewGrade, type ReviewScheduleEntry } from "@/lib/learning-engine";
import { createDailyLearningSet, getOrCreateLearnerId, seededShuffle } from "@/lib/daily-learning";
import { fetchDailyVocabularyWords, mergeVocabularyWords, searchOnlineVocabulary } from "@/lib/word-source";
import { getXpRank, getXpProgress, XP_AWARDS } from "@/lib/xp-system";
import { isNativeWordly, performHaptic, scheduleDailyCuriosityNotifications, syncNativeSystemBars, WordlyWidget, type NotificationFrequency, type NotificationType } from "@/lib/native-engagement";
import { checkNativeAppUpdate, downloadAndInstallNativeUpdate, nativeUpdatesConfigured, type NativeUpdateInfo } from "@/lib/native-updater";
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
type ProfileView = "main" | "saved" | "settings" | "collection";
type SettingsCategory = "account" | "learning" | "widget" | "notification" | "appearance" | "offline" | "privacy" | "about";
type SettingsDocument = "data-safety" | "privacy-policy" | "terms";
type QuizKind = "meaning" | "hindi" | "fill" | "match" | "challenge" | "revision" | "daily";
type ReviewMode = "due" | "weak" | "saved" | null;
type QuizHistoryEntry = { date: string; kind: QuizKind; score: number; total: number; completedAt: string };
type Preferences = { hindi: boolean; pronunciation: boolean; examples: boolean; synonyms: boolean; antonyms: boolean; haptics: boolean };
type AppState = {
  name: string; level: Difficulty; interests: string[]; learningFocus: string[]; dailyGoal: number;
  preferences: Preferences; theme: "system" | "light" | "dark"; saved: string[]; learned: string[]; learningLog: string[]; dailyFeedLog: string[]; dailyAssignedLog: string[];
  remoteWords: VocabularyWord[]; dailySourceKey: string;
  needsPractice: string[]; totalDiscovered: number; discovered: string[]; discoveredTerms: string[]; collections: Record<string, string[]>;
  struggles: string[]; learningStyle: string[]; wordNeeds: string[];
  reminder: boolean; reminderTime: string; avatar: string;
  recallStats: Record<string, RecallStat>; reviewSchedule: Record<string, ReviewScheduleEntry>;
  quizHistory: QuizHistoryEntry[]; offlinePacks: string[]; xp: number; xpAwardLog: string[];
  knownTodayLog: string[]; reelBackground: string; accentTheme: string; fontStyle: string; textSize: "small" | "medium" | "large";
  widgetBackground: "paper" | "midnight" | "lavender" | "sage" | "blush"; widgetContent: "word" | "meaning" | "example"; widgetTextSize: "small" | "medium" | "large"; widgetTheme: "system" | "light" | "dark"; widgetShowDate: boolean;
  notificationEnabled: boolean; notificationTime: string; notificationType: NotificationType; notificationFrequency: NotificationFrequency; notificationShowMeaning: boolean;
};

const DEFAULT_PREFERENCES: Preferences = { hindi: true, pronunciation: true, examples: true, synonyms: true, antonyms: true, haptics: true };
const DEFAULT_STATE: AppState = {
  name: "", level: "Intermediate", interests: [], learningFocus: [],
  dailyGoal: 10, preferences: DEFAULT_PREFERENCES, theme: "system", saved: [], learned: [], learningLog: [], dailyFeedLog: [], dailyAssignedLog: [], remoteWords: [], dailySourceKey: "",
  needsPractice: [], totalDiscovered: 0, discovered: [], discoveredTerms: [], collections: { "Daily English": [], "Difficult Words": [], "Interview Vocabulary": [], "New Discoveries": [] },
  struggles: [], learningStyle: [], wordNeeds: [], reminder: false, reminderTime: "08:00", avatar: "",
  recallStats: {}, reviewSchedule: {}, quizHistory: [], offlinePacks: [], xp: 0, xpAwardLog: [], knownTodayLog: [],
  reelBackground: "paper", accentTheme: "violet", fontStyle: "editorial", textSize: "medium",
  widgetBackground: "paper", widgetContent: "meaning", widgetTextSize: "medium", widgetTheme: "system", widgetShowDate: true,
  notificationEnabled: false, notificationTime: "08:00", notificationType: "mixed", notificationFrequency: "daily", notificationShowMeaning: false,
};
const SETTINGS_VERSION = "5.9.8";
const SETTINGS_CATEGORIES: { id: SettingsCategory; title: string; note: string; icon: LucideIcon; keywords: string }[] = [
  { id: "account", title: "Account", note: "Email, password, cloud sync and account access", icon: UserRound, keywords: "account profile avatar name display level beginner intermediate advanced email password sign in sign out logout sync cloud guest delete recovery security" },
  { id: "learning", title: "Learning preferences", note: "Daily goal, word display and learning interests", icon: BookOpenCheck, keywords: "learning daily goal words remembered hindi pronunciation examples synonyms antonyms haptics vibration interests purpose" },
  { id: "widget", title: "Widget", note: "Add and customise your daily word home-screen widget", icon: Smartphone, keywords: "widget home screen add customise customize background card content word meaning example font text size date theme launcher" },
  { id: "notification", title: "Notifications", note: "Choose when and which daily word prompts you receive", icon: Bell, keywords: "notification notifications daily reminder word time enabled disabled meaning usage comparison mixed weekdays weekends meaning" },
  { id: "appearance", title: "Appearance & customisation", note: "Reel backgrounds, colours, fonts and text size", icon: Palette, keywords: "appearance customize customise background reel colours colors theme accent violet indigo rose teal amber ocean font typography text size small medium large light dark system" },
  { id: "offline", title: "Offline & storage", note: "Save vocabulary packs on this device", icon: Download, keywords: "offline download storage cache vocabulary packs internet device" },
  { id: "privacy", title: "Privacy & safety", note: "Data safety, privacy policy and learning data controls", icon: ShieldCheck, keywords: "privacy safety data safety policy terms conditions clear saved reset progress browser device microphone speech share" },
  { id: "about", title: "About & support", note: "App information, version and contact", icon: Mail, keywords: "about support contact gmail email version app introduction tour" },
];
const REEL_BACKGROUNDS = [
  { id: "paper", label: "Warm paper", light: "#F4F0E7", dark: "#29262D", swatch: "#F4F0E7", terms: "paper beige current" },
  { id: "pearl", label: "Soft pearl", light: "#F4F4F1", dark: "#26292B", swatch: "#F4F4F1", terms: "pearl grey neutral" },
  { id: "lilac", label: "Lilac mist", light: "#F0EAF7", dark: "#2D2735", swatch: "#F0EAF7", terms: "lilac lavender purple" },
  { id: "sage", label: "Quiet sage", light: "#EAF1E9", dark: "#252E2B", swatch: "#EAF1E9", terms: "sage green" },
  { id: "blue", label: "Blue haze", light: "#EAF0F6", dark: "#252B34", swatch: "#EAF0F6", terms: "blue mist sky" },
  { id: "blush", label: "Soft blush", light: "#F7ECEE", dark: "#33272D", swatch: "#F7ECEE", terms: "blush rose pink" },
  { id: "sand", label: "Golden sand", light: "#F5EDE0", dark: "#322B24", swatch: "#F5EDE0", terms: "sand cream gold warm" },
];
const ACCENT_THEMES = [
  { id: "violet", label: "Violet", light: "#7838C8", dark: "#C5A0F4", softLight: "#EFE5FB", softDark: "#463451", swatch: "#7838C8", terms: "violet purple" },
  { id: "indigo", label: "Indigo", light: "#4E5DC5", dark: "#AAB6FF", softLight: "#E8EBFF", softDark: "#343A5A", swatch: "#4E5DC5", terms: "indigo blue" },
  { id: "rose", label: "Rose", light: "#C34878", dark: "#F0A4C0", softLight: "#FBE7EF", softDark: "#54313F", swatch: "#C34878", terms: "rose pink" },
  { id: "teal", label: "Teal", light: "#167F79", dark: "#83D2C8", softLight: "#DFF4F0", softDark: "#294A48", swatch: "#167F79", terms: "teal green" },
  { id: "amber", label: "Amber", light: "#A66A13", dark: "#E9BD72", softLight: "#F8EEDB", softDark: "#51412B", swatch: "#A66A13", terms: "amber orange gold" },
  { id: "ocean", label: "Ocean", light: "#267BA5", dark: "#8CC9E9", softLight: "#E1F1F8", softDark: "#2B4655", swatch: "#267BA5", terms: "ocean blue cyan" },
];
const FONT_STYLES = [
  { id: "editorial", label: "Editorial", display: "Outfit, sans-serif", body: "Roboto, 'Noto Sans Devanagari', system-ui, sans-serif", word: "Georgia, 'Times New Roman', serif", sample: "Aa" },
  { id: "modern", label: "Modern", display: "Outfit, sans-serif", body: "Outfit, 'Noto Sans Devanagari', system-ui, sans-serif", word: "Outfit, sans-serif", sample: "Aa" },
  { id: "rounded", label: "Rounded", display: "'Trebuchet MS', Arial, sans-serif", body: "'Trebuchet MS', 'Noto Sans Devanagari', sans-serif", word: "'Trebuchet MS', Arial, sans-serif", sample: "Aa" },
  { id: "classic", label: "Classic", display: "'Palatino Linotype', 'Book Antiqua', serif", body: "'Palatino Linotype', 'Noto Serif Devanagari', serif", word: "'Palatino Linotype', 'Book Antiqua', serif", sample: "Aa" },
  { id: "clean", label: "Clean", display: "Arial, Helvetica, sans-serif", body: "Arial, 'Noto Sans Devanagari', sans-serif", word: "Arial, Helvetica, sans-serif", sample: "Aa" },
];
const TEXT_SIZE_OPTIONS = [
  { id: "small", label: "Small", note: "Compact reading" },
  { id: "medium", label: "Medium", note: "Current size" },
  { id: "large", label: "Large", note: "More comfortable reading" },
] as const;
const STATE_KEY = "worldly-v1";
const ONBOARDING_KEY = "worldly-onboarded-v4";
const GUEST_MODE_KEY = "worldly-guest-mode-v1";
const getOnboardingStorageKey = (ownerId: string) => `${ONBOARDING_KEY}:${ownerId}`;
const getStateStorageKey = (ownerId: string) => `${STATE_KEY}:${ownerId}`;
const TUTORIAL_KEY = "worldly-tutorial-v1";
const getTutorialStorageKey = (ownerId: string) => `${TUTORIAL_KEY}:${ownerId}`;
const DIFFICULTIES: Difficulty[] = ["Beginner", "Intermediate", "Advanced"];
const ACTIVITIES: { id: QuizKind; title: string; subtitle: string; icon: LucideIcon; tint: string }[] = [
  { id: "meaning", title: "Meaning Quiz", subtitle: "Pick the right definition", icon: Lightbulb, tint: "lavender" },
  { id: "hindi", title: "Hindi to English", subtitle: "Find the English word", icon: Globe2, tint: "mint" },
  { id: "fill", title: "Fill in the Blanks", subtitle: "Complete the sentence", icon: BookOpen, tint: "pink" },
  { id: "match", title: "Hindi Meaning Check", subtitle: "Choose the matching Hindi meaning", icon: Target, tint: "sky" },
  { id: "challenge", title: "Word Challenge", subtitle: "A quick little brain sprint", icon: Flame, tint: "yellow" },
  { id: "revision", title: "Smart revision", subtitle: "Review words when they are due", icon: RotateCcw, tint: "rose" },
  { id: "daily", title: "Daily vocabulary test", subtitle: "Check the words you discovered today", icon: Trophy, tint: "yellow" },
];
const TUTORIAL_STEPS = [
  { title: "Your learning feed", body: "Every screen introduces one new English word.", icon: BookOpen },
  { title: "Swipe to discover", body: "Swipe up for your next word, or down to revisit the last one.", icon: ArrowUp },
  { title: "Explore your way", body: "Discover words by category, difficulty and interest.", icon: Search },
  { title: "Practice makes it stick", body: "Test yourself and revise what you've learned.", icon: Target },
  { title: "All yours", body: "Your learning journey lives here: saved words, progress and settings.", icon: Heart },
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
const CATEGORY_ICONS: Record<string, LucideIcon> = {
  sparkles: Sparkles, gem: Gem, messages: MessagesSquare, heart: Heart,
  briefcase: BriefcaseBusiness, book: GraduationCap, globe: Languages,
  target: Target, flame: Flame, feather: Feather,
};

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

function getTutorialStep(step: number) {
  const content = TUTORIAL_STEPS[step] ?? TUTORIAL_STEPS[0];
  if (!content) throw new Error("worldly needs at least one tutorial step.");
  return content;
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
        reelBackground: parsed.reelBackground ?? "paper",
        accentTheme: parsed.accentTheme ?? "violet",
        fontStyle: parsed.fontStyle ?? "editorial",
        textSize: parsed.textSize === "small" || parsed.textSize === "large" ? parsed.textSize : "medium",
        widgetBackground: parsed.widgetBackground === "midnight" || parsed.widgetBackground === "lavender" || parsed.widgetBackground === "sage" || parsed.widgetBackground === "blush" ? parsed.widgetBackground : "paper",
        widgetContent: parsed.widgetContent === "word" || parsed.widgetContent === "example" ? parsed.widgetContent : "meaning",
        widgetTextSize: parsed.widgetTextSize === "small" || parsed.widgetTextSize === "large" ? parsed.widgetTextSize : "medium",
        widgetTheme: parsed.widgetTheme === "light" || parsed.widgetTheme === "dark" ? parsed.widgetTheme : "system",
        widgetShowDate: parsed.widgetShowDate !== false,
        notificationEnabled: parsed.notificationEnabled === true,
        notificationTime: typeof parsed.notificationTime === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(parsed.notificationTime) ? parsed.notificationTime : "08:00",
        notificationType: parsed.notificationType === "meaning" || parsed.notificationType === "usage" || parsed.notificationType === "comparison" ? parsed.notificationType : "mixed",
        notificationFrequency: parsed.notificationFrequency === "weekdays" || parsed.notificationFrequency === "weekends" ? parsed.notificationFrequency : "daily",
        notificationShowMeaning: parsed.notificationShowMeaning === true,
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
  const [onlineSearchNotice, setOnlineSearchNotice] = useState("");
  const [learnerProfileId, setLearnerProfileId] = useState("local-profile");
  const authUserId = authUser?.uid ?? null;
  const [todayKey, setTodayKey] = useState(() => getLocalDateKey());
  const [splashDone, setSplashDone] = useState(false);
  const [systemDark, setSystemDark] = useState(false);
  const [tab, setTab] = useState<MainTab>("Home");
  const [onboarded, setOnboarded] = useState(false);
  const [tutorial, setTutorial] = useState(false);
  const [tutorialStep, setTutorialStep] = useState(0);
  const [onboardStep, setOnboardStep] = useState(0);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedFocus, setSelectedFocus] = useState<string[]>([]);
  const [selectedWordLevel, setSelectedWordLevel] = useState<Difficulty>("Beginner");
  const [selectedLearningStyle, setSelectedLearningStyle] = useState<string[]>([]);
  const [selectedWordNeeds, setSelectedWordNeeds] = useState<string[]>([]);
  const [dailyGoal, setDailyGoal] = useState(10);
  const [streakSheetOpen, setStreakSheetOpen] = useState(false);
  const [widgetWelcomeOpen, setWidgetWelcomeOpen] = useState(false);
  const [widgetPinBusy, setWidgetPinBusy] = useState(false);
  const [widgetAlreadyAdded, setWidgetAlreadyAdded] = useState(false);
  const [widgetStatus, setWidgetStatus] = useState("");
  const [notificationStatus, setNotificationStatus] = useState("");
  const [onboardPrefs, setOnboardPrefs] = useState<Preferences>(DEFAULT_PREFERENCES);
  const [nameInput, setNameInput] = useState("");
  const [profileView, setProfileView] = useState<ProfileView>("main");
  const [settingsQuery, setSettingsQuery] = useState("");
  const [settingsCategory, setSettingsCategory] = useState<SettingsCategory | null>(null);
  const [settingsDocument, setSettingsDocument] = useState<SettingsDocument | null>(null);
  const [collectionName, setCollectionName] = useState(COLLECTIONS[0] ?? "Daily English");
  const [collectionDraft, setCollectionDraft] = useState("");
  const [collectionWordId, setCollectionWordId] = useState<string | null>(null);
  const [feedIndex, setFeedIndex] = useState(0);
  const [exploreQuery, setExploreQuery] = useState("");
  const [exploreCategory, setExploreCategory] = useState<string | null>(null);
  const [exploreDifficulty, setExploreDifficulty] = useState("All levels");
  const [recentOnly, setRecentOnly] = useState(false);
  const [savedQuery, setSavedQuery] = useState("");
  const [savedFilter, setSavedFilter] = useState("All categories");
  const [modalWord, setModalWord] = useState<VocabularyWord | null>(null);
  const [modal, setModal] = useState<"share" | "collection" | "reset" | "reset-onboarding" | "clear-saved" | "about" | "interests" | "rename-collection" | "delete-collection" | null>(null);
  const [shareWord, setShareWord] = useState<VocabularyWord | null>(null);
  const [toast, setToast] = useState("");
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [goalCounterVisible, setGoalCounterVisible] = useState(true);
  const [dailyGoalCompleteOpen, setDailyGoalCompleteOpen] = useState(false);
  const [networkNotice, setNetworkNotice] = useState<"connected" | "disconnected" | null>(null);
  const [appUpdateAvailable, setAppUpdateAvailable] = useState(false);
  const [appUpdateApplying, setAppUpdateApplying] = useState(false);
  const [nativeUpdateInfo, setNativeUpdateInfo] = useState<NativeUpdateInfo | null>(null);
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
  const [wordMasteryOpen, setWordMasteryOpen] = useState(false);
  const [vocabularyJournalOpen, setVocabularyJournalOpen] = useState(false);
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
  const notificationScheduleKey = useRef("");
  const dailySourceRequestRef = useRef("");
  const categorySourceRequestRef = useRef("");
  const saveHoldTimer = useRef<number | null>(null);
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
  const pageRefreshTimer = useRef<number | null>(null);
  const suppressSaveClick = useRef(false);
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
      setSelectedStruggles(initial.struggles ?? []);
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
    if (!auth) {
      try { setGuestMode(window.localStorage.getItem(GUEST_MODE_KEY) === "yes"); } catch { setGuestMode(false); }
      setAuthUser(null);
      setAuthReady(true);
      return;
    }
    const authFallbackTimer = window.setTimeout(() => {
      // Let the local/guest experience render if Firebase auth initialisation stalls.
      setAuthReady(true);
    }, 4200);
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
        try { window.localStorage.removeItem(GUEST_MODE_KEY); } catch { /* storage is optional */ }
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
      setSelectedStruggles(state.struggles ?? []);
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
          "Firebase is taking too long to respond. Your local learning data is available.",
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
            "Firebase account setup is taking too long. Your local learning data is available.",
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
    try {
      window.localStorage.setItem(getStateStorageKey(ownerId), JSON.stringify(app));
      window.localStorage.setItem(getOnboardingStorageKey(ownerId), onboarded ? "yes" : "no");
    } catch { /* in-memory interactions remain available */ }
  }, [app, onboarded, ready, accountDataLoaded, authUserId, guestMode, cloudHydrationComplete]);

  // Every learner sees the guided tour once after completing their own first-run setup.
  // The completion flag is scoped to the guest profile or Firebase UID, not shared globally.
  useEffect(() => {
    if (!ready || !authReady || !accountDataLoaded || (!authUser && !guestMode) || (authUser && !cloudHydrationComplete) || !onboarded) return;
    const ownerId = authUser?.uid ?? "guest";
    const tutorialKey = getTutorialStorageKey(ownerId);
    let status: string | null = null;
    try {
      status = window.localStorage.getItem(tutorialKey);
      if (status === "done") return;
      if (status !== "pending") window.localStorage.setItem(tutorialKey, "pending");
    } catch { /* the tour still works when local storage is unavailable */ }
    setTutorialStep(0);
    setTutorial(true);
  }, [ready, authReady, accountDataLoaded, cloudHydrationComplete, onboarded, authUserId, guestMode]);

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
        setAccountMessage(`Cloud sync needs attention: ${error instanceof Error ? error.message : "Unknown Firestore error"}`);
      }
    }, 900);
    return () => window.clearTimeout(timer);
  }, [app, onboarded, authUserId, accountDataLoaded, cloudHydrationComplete, cloudWriteEnabled]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const showConnectionNotice = (online: boolean) => {
      if (networkTimer.current !== null) window.clearTimeout(networkTimer.current);
      setNetworkNotice(online ? "connected" : "disconnected");
      if (online) {
        networkTimer.current = window.setTimeout(() => {
          setNetworkNotice((current) => current === "connected" ? null : current);
          networkTimer.current = null;
        }, 1900);
      }
    };
    if (!window.navigator.onLine) showConnectionNotice(false);
    const handleOnline = () => showConnectionNotice(true);
    const handleOffline = () => showConnectionNotice(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      if (networkTimer.current !== null) window.clearTimeout(networkTimer.current);
    };
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      const nextDate = getLocalDateKey();
      setTodayKey((current) => current === nextDate ? current : nextDate);
    }, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    setFeedIndex(0);
    if (feedScroll.current) feedScroll.current.scrollTo({ top: 0, behavior: "auto" });
  }, [todayKey]);

  useEffect(() => {
    if (!ready || !isNativeWordly() || !nativeUpdatesConfigured()) return;
    let disposed = false;
    let updateInterval: number | null = null;

    const checkForNativeUpdate = async () => {
      if (disposed || nativeUpdateCheckBusyRef.current) return;
      if (!navigator.onLine || document.visibilityState !== "visible") return;
      nativeUpdateCheckBusyRef.current = true;
      try {
        const update = await checkNativeAppUpdate();
        if (!disposed && update && update.versionCode !== nativeUpdateDismissedVersionRef.current) {
          setNativeUpdateInfo(update);
          setAppUpdateAvailable(true);
        }
      } catch {
        // Update checks are optional. Keep the installed app fully usable offline.
      } finally {
        nativeUpdateCheckBusyRef.current = false;
      }
    };

    void checkForNativeUpdate();
    updateInterval = window.setInterval(() => void checkForNativeUpdate(), 15 * 60 * 1000);
    window.addEventListener("focus", checkForNativeUpdate);
    window.addEventListener("online", checkForNativeUpdate);
    document.addEventListener("visibilitychange", checkForNativeUpdate);

    return () => {
      disposed = true;
      if (updateInterval !== null) window.clearInterval(updateInterval);
      window.removeEventListener("focus", checkForNativeUpdate);
      window.removeEventListener("online", checkForNativeUpdate);
      document.removeEventListener("visibilitychange", checkForNativeUpdate);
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

  useEffect(() => {
    if (!ready) return;
    const useDark = app.theme === "dark" || (app.theme === "system" && systemDark);
    document.documentElement.classList.toggle("dark", useDark);
    document.documentElement.style.colorScheme = useDark ? "dark" : "light";
  }, [app, ready, systemDark]);

  useEffect(() => {
    if (!ready) return;
    const useDark = app.theme === "dark" || (app.theme === "system" && systemDark);
    void syncNativeSystemBars(useDark);
  }, [app.theme, ready, systemDark]);

  useEffect(() => {
    if (!ready || splashDone) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Independent failsafe: animation callbacks must not be able to trap startup.
    const fallbackTimer = window.setTimeout(() => setSplashDone(true), reducedMotion ? 650 : 3000);
    if (reducedMotion) {
      gsap.set(".worldly-splash-letter", { autoAlpha: 1, y: 0, rotateX: 0, filter: "blur(0px)" });
      return () => window.clearTimeout(fallbackTimer);
    }
    const context = gsap.context(() => {
      const timeline = gsap.timeline({ onComplete: () => setSplashDone(true) });
      timeline.fromTo(".worldly-splash-letter", {
        autoAlpha: 0, y: 30, rotateX: -55, filter: "blur(9px)",
      }, {
        autoAlpha: 1, y: 0, rotateX: 0, filter: "blur(0px)",
        duration: 0.72, stagger: 0.075, ease: "power4.out",
      });
      timeline.to(".worldly-splash-word", {
        scale: 1.025, duration: 0.24, ease: "power2.out", yoyo: true, repeat: 1,
      }, "-=0.12");
      timeline.to({}, { duration: 0.34 });
    });
    return () => { window.clearTimeout(fallbackTimer); context.revert(); };
  }, [ready, splashDone]);


  // Nested screens open at the top. Returning to a parent restores the exact
  // scroll position where the user opened the child screen.
  const nestedViewKey = [tab, profileView, settingsCategory ?? "", settingsDocument ?? "", exploreCategory ?? "", activeQuiz ?? "", reviewMode ?? "", pronunciationWord ? "pronunciation" : "", profileView === "collection" ? collectionName : "", conversationPracticeOpen ? "conversation" : "", sentenceBuilderOpen ? "sentence" : "", wordMasteryOpen ? "mastery" : "", vocabularyJournalOpen ? "journal" : ""].join("|");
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
    const updateVisibility = () => setShowScrollTop(scrollElement.scrollTop > 560);
    scrollElement.addEventListener("scroll", updateVisibility, { passive: true });
    updateVisibility();
    return () => scrollElement.removeEventListener("scroll", updateVisibility);
  }, [tab, profileView, activeQuiz, ready, splashDone, onboarded]);

  useEffect(() => {
    const main = mainContentRef.current;
    if (!main || !ready || !splashDone || !onboarded) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    gsap.fromTo(main, { autoAlpha: reducedMotion ? 1 : 0.94, y: reducedMotion ? 0 : 3 }, {
      autoAlpha: 1, y: 0, duration: reducedMotion ? 0 : 0.16, ease: "power1.out", overwrite: "auto", force3D: true,
    });
    return () => { gsap.killTweensOf(main); };
  }, [tab, ready, splashDone, onboarded, profileView]);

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
    if (!ready || !splashDone || !onboarded || tab !== "Home" || streakSheetOpen || tutorial || !isNativeWordly()) return;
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
  }, [ready, splashDone, onboarded, tab, streakSheetOpen, tutorial, authUser?.uid]);

  useEffect(() => {
    if (!streakSheetOpen) return;
    const previousBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setStreakSheetOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousBodyOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [streakSheetOpen]);

  useEffect(() => () => {
    if (saveHoldTimer.current !== null) window.clearTimeout(saveHoldTimer.current);
    if (refreshTimer.current !== null) window.clearTimeout(refreshTimer.current);
    if (networkTimer.current !== null) window.clearTimeout(networkTimer.current);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 2200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (activeQuiz !== "challenge" || quizCompleted || quizSelected !== null) return;
    if (quizTime <= 0) { setQuizCompleted(true); return; }
    const timer = window.setTimeout(() => setQuizTime((time) => time - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [activeQuiz, quizTime, quizCompleted, quizSelected]);

  const updateApp = useCallback((updates: Partial<AppState>) => setApp((current) => ({ ...current, ...updates })), []);
  const giveHaptic = useCallback((style: "light" | "medium" | "success" | "selection" = "light") => { void performHaptic(app.preferences.haptics, style); }, [app.preferences.haptics]);
  const dayNumber = Math.floor(new Date(`${todayKey}T12:00:00`).getTime() / 86_400_000);
  const wordCatalogue = useMemo(() => mergeVocabularyWords(VOCABULARY, app.remoteWords ?? []).slice(0, 1200), [app.remoteWords]);
  const feedWords = useMemo(() => {
    const priority = [...(app.learningFocus ?? []), ...(app.interests ?? [])].flatMap((item) => FOCUS_CATEGORY_MAP[item] ?? [item]);
    const rank = (word: VocabularyWord) => {
      const focusIndex = priority.indexOf(word.category);
      const interestIndex = (app.interests ?? []).indexOf(word.category);
      const levelScore = word.difficulty === app.level ? 8 : 0;
      return (focusIndex < 0 ? 0 : 100 - focusIndex * 4) + (interestIndex < 0 ? 0 : 12 - interestIndex) + levelScore;
    };
    return [...wordCatalogue].sort((a, b) => rank(b) - rank(a) || a.word.localeCompare(b.word));
  }, [wordCatalogue, app.learningFocus, app.interests, app.level]);
  const dailyInterestCategories = useMemo(() => Array.from(new Set([
    ...(app.interests ?? []),
    ...(app.learningFocus ?? []).flatMap((focus) => FOCUS_CATEGORY_MAP[focus] ?? []),
    ...(app.wordNeeds ?? []).flatMap((need) => WORD_NEED_CATEGORY_MAP[need] ?? []),
  ])), [app.interests, app.learningFocus, app.wordNeeds]);
  const allPreviouslyDiscoveredTerms = useMemo(() => Array.from(new Set([
    ...(app.discoveredTerms ?? []),
    ...wordCatalogue
      .filter((word) => (app.discovered ?? []).includes(word.id))
      .flatMap((word) => [word.word, ...(word.synonyms ?? [])]),
  ].map((term) => term.toLowerCase().trim()).filter(Boolean))), [wordCatalogue, app.discovered, app.discoveredTerms]);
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
    const requestKey = `${learnerProfileId}:${todayKey}:explore:${exploreCategory}`;
    if (categorySourceRequestRef.current === requestKey) return;
    categorySourceRequestRef.current = requestKey;
    let cancelled = false;
    void fetchDailyVocabularyWords([exploreCategory], requestKey, wordCatalogue.map((word) => word.id))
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

  const dailyLearningSet = useMemo(() => createDailyLearningSet(feedWords, {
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
    assignedIds: (app.dailyAssignedLog ?? []).filter((entry) => entry.endsWith(`@${todayKey}`)).map((entry) => entry.split("@")[0] ?? ""),
    extraPracticeCount: 8,
  }), [feedWords, learnerProfileId, todayKey, app.dailyGoal, dailyInterestCategories, app.level, app.dailyAssignedLog, app.discovered, allPreviouslyDiscoveredTerms, app.dailyFeedLog]);
  const reelWords = dailyLearningSet.reelWords;
  useEffect(() => {
    if (!ready || !learnerProfileId) return;
    const assignmentEntries = dailyLearningSet.exploreWords.map((word) => `${word.id}@${todayKey}`);
    setApp((previous) => {
      const existing = previous.dailyAssignedLog ?? [];
      const missing = assignmentEntries.filter((entry) => !existing.includes(entry));
      if (!missing.length) return previous;
      return { ...previous, dailyAssignedLog: [...existing, ...missing].slice(-500) };
    });
  }, [ready, learnerProfileId, dailyLearningSet, todayKey]);
  const safeIndex = Math.max(0, Math.min(feedIndex, reelWords.length - 1));
  const currentWord = reelWords[safeIndex] ?? dailyLearningSet.reelWords[0] ?? getWordAt(safeIndex);
  const learningStreak = getLearningStreak(app.learningLog ?? []);
  const wordOfTheDay = dailyLearningSet.reelWords[0] ?? getWordAt(dayNumber);
  const recallSummary = getRecallAccuracy(app.recallStats ?? {});

  // Keep Android's launcher widget in sync with the live app settings and today's word.
  useEffect(() => {
    if (!ready || !onboarded || !isNativeWordly() || !wordOfTheDay) return;
    const freshPool = wordCatalogue
      .filter((word) => !(app.discovered ?? []).includes(word.id))
      .slice(0, 180)
      .map((word) => ({ word: word.word, english: word.english, hindi: word.hindi, example: word.example }));
    const widgetCandidates = [
      { word: wordOfTheDay.word, english: wordOfTheDay.english, hindi: wordOfTheDay.hindi, example: wordOfTheDay.example },
      ...freshPool.filter((word) => word.word.toLowerCase() !== wordOfTheDay.word.toLowerCase()),
    ];
    const accent = ACCENT_THEMES.find((item) => item.id === app.accentTheme)?.light ?? "#7838C8";
    void WordlyWidget.updateWidget({
      word: wordOfTheDay.word,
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
      candidates: widgetCandidates,
      learnerKey: learnerProfileId || "guest",
    }).catch(() => undefined);
    void WordlyWidget.hasWidget().then(({ added }) => setWidgetAlreadyAdded(added)).catch(() => undefined);
  }, [ready, onboarded, wordOfTheDay, wordCatalogue, app.discovered, app.widgetBackground, app.widgetContent, app.widgetTextSize, app.widgetTheme, app.widgetShowDate, app.accentTheme, learnerProfileId]);

  // Local notifications are scheduled on-device in a rolling 30-day window.
  useEffect(() => {
    if (!ready || !onboarded || !isNativeWordly()) return;
    const availableWords = [wordOfTheDay, ...wordCatalogue.filter((word) => !(app.discovered ?? []).includes(word.id))]
      .filter((word, index, list) => list.findIndex((candidate) => candidate.id === word.id) === index)
      .slice(0, 300)
      .map((word) => ({ id: word.id, word: word.word, english: word.english, hindi: word.hindi, synonyms: word.synonyms }));
    const scheduleKey = JSON.stringify([
      app.notificationEnabled, app.notificationTime, app.notificationType,
      app.notificationFrequency, app.notificationShowMeaning, todayKey,
      learnerProfileId, availableWords.slice(0, 60).map((word) => word.id),
    ]);
    if (notificationScheduleKey.current === scheduleKey) return;
    notificationScheduleKey.current = scheduleKey;
    void scheduleDailyCuriosityNotifications({
      enabled: app.notificationEnabled,
      time: app.notificationTime,
      type: app.notificationType,
      frequency: app.notificationFrequency,
      showMeaning: app.notificationShowMeaning,
    }, availableWords, learnerProfileId || "guest").then((result) => {
      if (result.ok && app.notificationEnabled) setNotificationStatus(`${result.count} daily word notifications are scheduled on this device.`);
      else if (!result.ok && app.notificationEnabled) setNotificationStatus(result.reason ?? "Notifications could not be scheduled.");
      else if (!app.notificationEnabled) setNotificationStatus("Daily word notifications are off.");
    });
  }, [ready, onboarded, app.notificationEnabled, app.notificationTime, app.notificationType, app.notificationFrequency, app.notificationShowMeaning, wordOfTheDay, wordCatalogue, app.discovered, learnerProfileId, todayKey]);
  const adaptiveDifficulty = getAdaptiveDifficulty(app.recallStats ?? {}, app.level);
  const masteryCounts = wordCatalogue.reduce((counts, word) => {
    const level = getMasteryLevel(app.recallStats?.[word.id]);
    counts[level] = (counts[level] ?? 0) + 1;
    return counts;
  }, { New: 0, Learning: 0, Familiar: 0, Mastered: 0 } as Record<"New" | "Learning" | "Familiar" | "Mastered", number>);
  const todaySeenIds = getDailyViewedWordIds(app.dailyFeedLog ?? [], todayKey);
  const todaySeenIdSet = new Set(todaySeenIds);
  const todaySeenWords = wordCatalogue.filter((word) => todaySeenIdSet.has(word.id));
  const dailyPracticeWords = Array.from(new Map([...todaySeenWords, ...dailyLearningSet.extraPracticeWords].map((word) => [word.id, word])).values());
  const dailyExploreWords = dailyLearningSet.exploreWords;
  const todayKnownIds = new Set(getDailyKnownWordIds(app.knownTodayLog ?? [], todayKey));
  const todayGoalCount = Math.min(app.dailyGoal, todaySeenIdSet.size);
  const dailyGoalReached = todayGoalCount >= app.dailyGoal;
  const todaysQuiz = (app.quizHistory ?? []).filter((item) => item.date === todayKey);
  const dueReviewWords = wordCatalogue.filter((word) => {
    const due = app.reviewSchedule?.[word.id]?.dueDate;
    return Boolean(due && due <= todayKey);
  });
  const weakWords = wordCatalogue.filter((word) => {
    const recall = app.recallStats?.[word.id];
    return (app.needsPractice ?? []).includes(word.id) || Boolean(recall && recall.attempts >= 2 && recall.correct / recall.attempts < 0.6);
  });
  const tutorialContent = getTutorialStep(tutorialStep);
  const savedWords = useMemo(() => wordCatalogue.filter((word) => app.saved.includes(word.id)), [app.saved, wordCatalogue]);
  const filteredSaved = useMemo(() => savedWords.filter((word) =>
    (savedFilter === "All categories" || word.category === savedFilter)
    && (`${word.word} ${word.english} ${word.hindi}`.toLowerCase().includes(savedQuery.toLowerCase()))), [savedWords, savedFilter, savedQuery]);
  const filteredExplore = useMemo(() => {
    const query = exploreQuery.trim().toLowerCase();
    const searchSource = query ? wordCatalogue : recentOnly ? dailyExploreWords : wordCatalogue;
    const matchesQuery = (word: VocabularyWord) => `${word.word} ${word.english} ${word.hindi} ${word.category} ${word.difficulty} ${word.example} ${word.synonyms.join(" ")} ${word.antonyms.join(" ")}`.toLowerCase().includes(query);
    const localMatches = searchSource.filter((word) =>
      (Boolean(query) || !exploreCategory || word.category === exploreCategory)
      && (Boolean(query) || !difficulty || word.difficulty === difficulty)
      && (!query || matchesQuery(word)));
    const candidates = query ? mergeVocabularyWords(localMatches, onlineSearchResults) : localMatches;
    if (query) return candidates.sort((a, b) => getWordSearchScore(b, query) - getWordSearchScore(a, query));
    return seededShuffle(candidates, `${learnerProfileId}:${todayKey}:${exploreCategory ?? "all-categories"}`);
  }, [exploreCategory, difficulty, recentOnly, exploreQuery, dailyExploreWords, wordCatalogue, onlineSearchResults, learnerProfileId, todayKey]);

  useEffect(() => {
    const query = exploreQuery.trim();
    setOnlineSearchResults([]);
    setOnlineSearchNotice("");
    if (query.length < 2) {
      setOnlineSearchResults([]);
      setOnlineSearchNotice("");
      setOnlineSearchBusy(false);
      return;
    }
    let cancelled = false;
    const timer = window.setTimeout(() => {
      setOnlineSearchBusy(true);
      setOnlineSearchNotice("");
      void searchOnlineVocabulary(query, {
        preferredCategories: app.interests,
        limit: 10,
      }).then((results) => {
        if (cancelled) return;
        setOnlineSearchResults(results);
        setOnlineSearchNotice(results.length ? `Found ${results.length} additional online matches.` : "No additional online matches were found. Showing words already in Wordly.");
        if (results.length) {
          setApp((previous) => ({
            ...previous,
            remoteWords: mergeVocabularyWords(previous.remoteWords ?? [], results).slice(-250),
          }));
        }
      }).catch(() => {
        if (!cancelled) setOnlineSearchNotice("Online word search is unavailable right now. Your saved vocabulary still works.");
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
    giveHaptic("selection");
    lastHapticFeedIndex.current = next;
    const feed = feedScroll.current;
    feed?.scrollTo({ top: next * (feed.clientHeight || 0), behavior: "smooth" });
    setFeedIndex(next);
    const nextWord = reelWords[next];
    if (nextWord) recordReelWordView(nextWord);
  }

  function handleFeedScroll() {
    const feed = feedScroll.current;
    if (!feed || feed.clientHeight === 0) return;
    const index = Math.max(0, Math.min(reelWords.length - 1, Math.round(feed.scrollTop / feed.clientHeight)));
    if (index !== lastHapticFeedIndex.current) { giveHaptic("selection"); lastHapticFeedIndex.current = index; }
    setFeedIndex(index);
    const word = reelWords[index];
    // Older Android WebViews may not support IntersectionObserver; keep a
    // scroll-based fallback for those devices.
    if (word && typeof IntersectionObserver === "undefined") recordReelWordView(word);
  }

  useEffect(() => {
    const feed = feedScroll.current;
    if (tab !== "Home" || !feed || isRefreshing || !ready || !splashDone || !onboarded || !reelWords.length) return;
    if (typeof IntersectionObserver === "undefined") {
      const firstWord = reelWords[safeIndex];
      if (firstWord) recordReelWordView(firstWord);
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      const mostVisible = entries
        .filter((entry) => entry.isIntersecting && entry.intersectionRatio >= 0.62)
        .sort((left, right) => right.intersectionRatio - left.intersectionRatio)[0];
      if (!mostVisible) return;
      const index = Number((mostVisible.target as HTMLElement).dataset.wordIndex);
      if (!Number.isInteger(index) || index < 0 || index >= reelWords.length) return;
      setFeedIndex(index);
      const word = reelWords[index];
      if (word) recordReelWordView(word);
    }, { root: feed, threshold: [0, 0.35, 0.62, 0.8, 1] });

    feed.querySelectorAll<HTMLElement>(".worldly-feed-slide[data-word-index]").forEach((slide) => observer.observe(slide));
    return () => observer.disconnect();
  }, [tab, ready, splashDone, onboarded, isRefreshing, reelWords, todayKey, recordReelWordView]);

  useEffect(() => {
    if (feedIndex > reelWords.length - 1) setFeedIndex(reelWords.length - 1);
  }, [feedIndex, reelWords.length]);

  useEffect(() => {
    if (tab !== "Home" || !ready || !splashDone || !onboarded || !dailyGoalReached || safeIndex !== reelWords.length - 1) return;
    if (goalCompletionShownFor.current === todayKey) return;
    goalCompletionShownFor.current = todayKey;
    setDailyGoalCompleteOpen(true);
  }, [tab, ready, splashDone, onboarded, dailyGoalReached, safeIndex, reelWords.length, todayKey]);

  useEffect(() => {
    if (tab !== "Home" || !feedScroll.current) return;
    feedScroll.current.scrollTop = safeIndex * feedScroll.current.clientHeight;
    handleFeedScroll();
  }, [tab, ready, onboarded, app.dailyGoal]);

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
    setIsRefreshing(true);
    setGlobalLoading(true);
    setFeedIndex(0);
    feedScroll.current?.scrollTo({ top: 0, behavior: "auto" });
    const firstWord = reelWords[0];
    if (firstWord) recordReelWordView(firstWord);
    if (refreshTimer.current !== null) window.clearTimeout(refreshTimer.current);
    refreshTimer.current = window.setTimeout(() => {
      setIsRefreshing(false);
      setGlobalLoading(false);
      refreshTimer.current = null;
    }, 780);
  }

  function handlePageTouchStart(event: React.TouchEvent<HTMLElement>) {
    const main = mainContentRef.current;
    pageTouchStartY.current = main && main.scrollTop <= 2
      ? (event.touches[0]?.clientY ?? null)
      : null;
  }

  function handlePageTouchEnd(event: React.TouchEvent<HTMLElement>) {
    const startY = pageTouchStartY.current;
    pageTouchStartY.current = null;
    const endY = event.changedTouches[0]?.clientY;
    if (startY === null || endY === undefined || endY - startY < 76) return;
    refreshCurrentPage();
  }

  function refreshCurrentPage() {
    if (tab === "Home" || refreshingPage) return;
    setRefreshingPage(tab);
    mainContentRef.current?.scrollTo({ top: 0, behavior: "smooth" });
    if (pageRefreshTimer.current !== null) window.clearTimeout(pageRefreshTimer.current);
    pageRefreshTimer.current = window.setTimeout(() => {
      setRefreshingPage(null);
      pageRefreshTimer.current = null;
    }, 720);
  }

  function toggleSaved(word: VocabularyWord, announce = true) {
    giveHaptic("light");
    const exists = app.saved.includes(word.id);
    updateApp({ saved: exists ? app.saved.filter((id) => id !== word.id) : [...app.saved, word.id] });
    if (announce) setToast(exists ? `${word.word} removed from saved` : `Saved ${word.word} ✨`);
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
      setToast("Voice input isn't available here. Use Listen or Slow instead.");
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
      const target = (pronunciationWord?.word ?? "").toLowerCase().replace(/[^a-z]/g, "");
      const spoken = transcript.toLowerCase().replace(/[^a-z]/g, "");
      if (target && spoken.includes(target)) setToast("The word was recognised. Nice work!");
      else setToast("Try once more, slowly and clearly.");
    };
    recognition.onerror = () => {
      if (speechRecognitionRef.current === recognition) speechRecognitionRef.current = null;
      setPronunciationListening(false);
      setToast("Voice input couldn't start. Please try again.");
    };
    recognition.onend = () => {
      if (speechRecognitionRef.current === recognition) speechRecognitionRef.current = null;
      setPronunciationListening(false);
    };
    try { recognition.start(); } catch {
      if (speechRecognitionRef.current === recognition) speechRecognitionRef.current = null;
      setPronunciationListening(false);
      setToast("Microphone is already active. Please try again.");
    }
  }

  async function saveOfflineLearning() {
    if (typeof window === "undefined" || !("caches" in window) || !("serviceWorker" in navigator)) {
      setToast("Offline storage needs a supported browser and localhost or HTTPS.");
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
      setToast("This browser does not expose app cache storage.");
      return;
    }
    const confirmed = window.confirm("Clear Wordly's cached app files? Your account, saved words and learning progress will not be deleted.");
    if (!confirmed) return;
    setCacheClearing(true);
    try {
      const cacheNames = await caches.keys();
      const worldlyCaches = cacheNames.filter((name) => name.toLowerCase().includes("worldly"));
      await Promise.all(worldlyCaches.map((name) => caches.delete(name)));
      setApp((previous) => ({ ...previous, offlinePacks: [] }));
      setToast(worldlyCaches.length ? "App cache cleared. Wordly will download fresh files next time." : "No Wordly cache files were found.");
    } catch {
      setToast("Couldn't clear the app cache. Please try again.");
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
    giveHaptic("success");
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
    if (announce) setToast(`${word.word} added to your learned words`);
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
    setToast(`${word.word} moved to your revision list`);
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

  function speakWord(word: VocabularyWord, rate = 0.88) {
    if (typeof window === "undefined" || !("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window)) {
      setToast("Pronunciation audio isn't available in this browser.");
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(word.word);
    utterance.lang = "en-US";
    utterance.rate = Math.max(0.55, Math.min(1.05, rate));
    utterance.pitch = 1;
    utterance.onerror = () => setToast("Couldn't play pronunciation. Please try again.");
    window.speechSynthesis.speak(utterance);
  }

  async function createShareCard(word: VocabularyWord) {
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1350;
    const context = canvas.getContext("2d");
    if (!context) { setToast("Couldn't create the word card on this device."); return; }
    const paper = "#F4F0E7";
    const ink = "#292720";
    const muted = "#716A60";
    const violet = "#7958A4";
    context.fillStyle = paper;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = violet;
    context.fillRect(84, 92, 62, 8);
    context.fillStyle = muted;
    context.font = "600 28px Arial";
    context.fillText("WORDLY  ·  A WORD TO KEEP", 84, 158);
    context.fillStyle = ink;
    context.font = "600 86px Georgia";
    const maxWidth = 900;
    const words = word.word.split(" ");
    let line = "";
    let y = 440;
    for (const part of words) {
      const test = line ? `${line} ${part}` : part;
      if (context.measureText(test).width > maxWidth && line) {
        context.fillText(line, 84, y);
        line = part;
        y += 100;
      } else line = test;
    }
    if (line) context.fillText(line, 84, y);
    context.fillStyle = violet;
    context.font = "32px Georgia";
    context.fillText(word.pronunciation, 88, y + 82);
    context.fillStyle = ink;
    context.font = "42px Arial";
    const wrap = (text: string, max: number) => {
      const result: string[] = [];
      let current = "";
      text.split(/\s+/).forEach((part) => {
        const test = current ? `${current} ${part}` : part;
        if (context.measureText(test).width > max && current) { result.push(current); current = part; }
        else current = test;
      });
      if (current) result.push(current);
      return result;
    };
    let textY = y + 205;
    wrap(word.english, 900).forEach((row) => { context.fillText(row, 88, textY); textY += 60; });
    context.fillStyle = muted;
    context.font = "30px Arial";
    wrap(word.hindi, 900).forEach((row) => { context.fillText(row, 88, textY + 10); textY += 52; });
    context.strokeStyle = "#D8CDBD";
    context.lineWidth = 2;
    context.beginPath(); context.moveTo(88, 1050); context.lineTo(992, 1050); context.stroke();
    context.fillStyle = muted;
    context.font = "italic 30px Georgia";
    wrap(`“${word.example}”`, 900).slice(0, 2).forEach((row, index) => context.fillText(row, 88, 1112 + index * 46));
    context.fillStyle = violet;
    context.font = "600 30px Arial";
    context.fillText("worldly", 88, 1280);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
    if (!blob) { setToast("Couldn't export the word card."); return; }
    const file = new File([blob], `${word.id}-worldly.png`, { type: "image/png" });
    if (navigator.share && navigator.canShare?.({ files: [file] })) {
      try { await navigator.share({ title: `${word.word} · Wordly`, files: [file] }); return; } catch { /* fallback to download */ }
    }
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${word.id}-worldly.png`;
    anchor.click();
    URL.revokeObjectURL(url);
    setToast("Your shareable word card has been saved.");
  }

  function scrollToPageTop() {
    const scrollElement = mainContentRef.current;
    scrollElement?.scrollTo({ top: 0, behavior: "smooth" });
  }

  function stopSpeechRecognitionSafely() {
    const recognition = speechRecognitionRef.current;
    // Clear the ref first. Some browser implementations throw InvalidStateError
    // when stop() is called after a recognition session has already ended.
    speechRecognitionRef.current = null;
    if (!recognition) return;
    try { recognition.stop(); } catch { /* an already-ended session is already stopped */ }
  }

  function selectTab(nextTab: MainTab) {
    giveHaptic("light");
    // Change the visible page independently of cleanup so a browser speech API
    // cannot abort navigation before the Practice screen is selected.
    setTab(nextTab);
    setProfileView("main");
    setStreakSheetOpen(false);
    setDailyGoalCompleteOpen(false);
    setModal(null);
    if (nextTab !== "Explore") setExploreCategory(null);

    if (nextTab === "Practice") {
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
    }
  }

  function startTutorial() { setTutorialStep(0); setTutorial(true); }

  function finishTutorial() {
    setTutorial(false);
    try { window.localStorage.setItem(getTutorialStorageKey(authUser?.uid ?? "guest"), "done"); } catch { /* no-op */ }
    if (authUser && db && cloudHydrationComplete && cloudWriteEnabled) {
      void setDoc(doc(db, "users", authUser.uid), {
        tutorialComplete: true,
        updatedAt: serverTimestamp(),
      }, { merge: true }).catch((error: unknown) => {
        setAccountMessage(`The guide is marked complete on this device, but could not sync to your account: ${error instanceof Error ? error.message : "Cloud sync unavailable"}`);
      });
    }
    setToast("You're all set. Let's start learning!");
  }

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
      window.localStorage.setItem(getTutorialStorageKey(ownerId), "pending");
    } catch { /* in-memory flow continues */ }
    setTutorialStep(0);
    setTutorial(true);
  }

  function animateOnboardingTap(element: HTMLElement) {
    giveHaptic("selection");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.fromTo(element, { scale: 0.975 }, { scale: 1, duration: 0.18, ease: "back.out(2)" });
  }

  function startSavePress(word: VocabularyWord) {
    if (saveHoldTimer.current !== null) window.clearTimeout(saveHoldTimer.current);
    suppressSaveClick.current = false;
    saveHoldTimer.current = window.setTimeout(() => {
      suppressSaveClick.current = true;
      setCollectionWordId(word.id);
      setCollectionName("");
      setModal("collection");
    }, 560);
  }

  function endSavePress() {
    if (saveHoldTimer.current !== null) {
      window.clearTimeout(saveHoldTimer.current);
      saveHoldTimer.current = null;
    }
  }

  function activateSave(word: VocabularyWord) {
    if (suppressSaveClick.current) {
      suppressSaveClick.current = false;
      return;
    }
    toggleSaved(word);
  }

  function showWord(word: VocabularyWord) {
    setApp((previous) => {
      const discovered = previous.discovered ?? [];
      const eventId = `word:${word.id}`;
      const alreadyDiscovered = discovered.includes(word.id);
      const alreadyAwarded = (previous.xpAwardLog ?? []).includes(eventId);
      const terms = Array.from(new Set([...(previous.discoveredTerms ?? []), word.word, ...(word.synonyms ?? [])].map((term) => term.toLowerCase().trim()).filter(Boolean)));
      if (alreadyDiscovered && alreadyAwarded && terms.length === (previous.discoveredTerms ?? []).length) return previous;
      return {
        ...previous,
        discovered: alreadyDiscovered ? discovered : [...discovered, word.id],
        discoveredTerms: terms,
        totalDiscovered: alreadyDiscovered ? previous.totalDiscovered : previous.totalDiscovered + 1,
        xp: alreadyDiscovered || alreadyAwarded ? (previous.xp ?? 0) : (previous.xp ?? 0) + XP_AWARDS.discoverWord,
        xpAwardLog: alreadyDiscovered || alreadyAwarded ? (previous.xpAwardLog ?? []) : [...(previous.xpAwardLog ?? []), eventId].slice(-10000),
      };
    });
    setModalWord(word);
  }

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
    const todayLearningPool = dailyPracticeWords.length >= 4 ? dailyPracticeWords : dailyLearningSet.reelWords;
    let pool = kind === "daily"
      ? todayLearningPool
      : kind === "revision" && dueReviewWords.length
        ? dueReviewWords
        : kind === "revision" && (app.needsPractice.length || app.saved.length)
          ? todayLearningPool.filter((word) => app.needsPractice.includes(word.id) || app.saved.includes(word.id))
          : todayLearningPool;
    if (kind === "hindi" || kind === "match") pool = pool.filter((word) => Boolean(word.hindi.trim()));
    if (kind === "fill") pool = pool.filter((word) => Boolean(word.example.trim()));
    if (!pool.length) {
      setToast(kind === "hindi" || kind === "match"
        ? "Hindi meanings are not available for today's practice words yet. Try another practice mode."
        : kind === "fill"
          ? "Example sentences are not available for today's practice words yet. Try another practice mode."
          : "Today's word set is still being prepared. Please reopen Practice.");
      return;
    }
    if (pool.length < 4) pool = Array.from(new Map([...pool, ...dailyLearningSet.reelWords].map((word) => [word.id, word])).values());
    const questions = shuffleItems(pool).slice(0, Math.min(5, pool.length));
    setQuizQuestions(questions);
    setQuizChoices(questions.map((question) => buildQuizChoices(kind, question, pool)));
    setQuizIndex(0); setQuizScore(0);
    setQuizSelected(null); setQuizCompleted(false); setQuizTime(30); setActiveQuiz(kind);
  }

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

  function renderCategoryGrid(onSelect: (category: string) => void) {
    return <div className="worldly-grid">{VOCABULARY_CATEGORIES.map((category) => {
      const Icon = CATEGORY_ICONS[category.icon] ?? Sparkles;
      const count = wordCatalogue.filter((word) => word.category === category.name).length;
      return <button className={`worldly-category-card worldly-tint-${category.tint}`} key={category.name} onClick={() => onSelect(category.name)}>
        <span className="worldly-category-mark"><Icon size={17} strokeWidth={1.8} /></span>
        <span className="worldly-category-title">{category.name}</span>
        <span className="worldly-category-foot">{count} words · {category.count}</span>
      </button>;
    })}</div>;
  }

  function renderWordRow(word: VocabularyWord, trailing?: React.ReactNode) {
    return <div className="worldly-word-row" key={word.id}>
      <button className="worldly-word-row-main" onClick={() => showWord(word)} aria-label={`Open ${word.word}`}>
        <span style={{ minWidth: 0 }}><span className="worldly-word-row-name">{word.word}</span><span className="worldly-word-row-meaning" style={{ display: "block" }}>{word.english}</span><span className="worldly-kicker">{word.category} · {word.difficulty} · {getMasteryLevel(app.recallStats?.[word.id])}</span></span>
        <ChevronRight size={20} className="shrink-0 text-muted-foreground" />
      </button>
      {trailing && <div className="worldly-word-row-trailing">{trailing}</div>}
    </div>;
  }

  function renderHome() {
    return <div className="worldly-home-frame">
      <button type="button" className="worldly-home-streak" aria-label={`${learningStreak} day learning streak. Open streak details.`} onClick={() => setStreakSheetOpen(true)}>
        <Flame size={21} strokeWidth={1.9} />
        <span className="worldly-home-streak-count">{learningStreak}</span>
      </button>
      <div className={`worldly-goal-counter ${goalCounterVisible ? "is-visible" : ""}`} role="status" aria-live="polite" aria-label={`${todayGoalCount} of ${app.dailyGoal} words discovered today`}>
        <span>{todayGoalCount}/{app.dailyGoal}</span>
      </div>
      <div className="worldly-home-feed" ref={feedScroll} onScroll={handleFeedScroll} onKeyDown={handleFeedKeyDown} onTouchStart={handleFeedTouchStart} onTouchEnd={handleFeedTouchEnd} aria-label="Word discovery feed. Pull down at the top to refresh." tabIndex={0}>
        {isRefreshing ? <div className="worldly-reel-skeleton" aria-label="Loading words" aria-busy="true">
          <div className="worldly-skeleton-chip-row"><span /><span /></div>
          <div className="worldly-skeleton-title" />
          <div className="worldly-skeleton-pronunciation" />
          <div className="worldly-skeleton-copy"><span /><span /></div>
          <div className="worldly-skeleton-example"><span /><span /><span /></div>
          <div className="worldly-skeleton-relations"><span /><span /></div>
        </div> : reelWords.length === 0 ? <div className="worldly-reel-skeleton" role="status"><div className="worldly-word-stage"><p className="worldly-kicker">FRESH VOCABULARY</p><h2 className="worldly-page-heading">You’ve explored all words currently available in this category.</h2><p className="worldly-definition">Wordly won’t repeat an already-discovered word. Try adding more learning interests or come back when the online word source has more fresh matches.</p></div></div> : reelWords.map((word, index) => {
          const isSaved = app.saved.includes(word.id);
          const isKnownToday = todayKnownIds.has(word.id);
          return <section className="worldly-feed-slide" key={word.id} data-word-index={index} aria-label={`Word ${index + 1} of ${reelWords.length}`}>
            <div className="worldly-word-stage">
              <div className="worldly-word-meta"><span className="worldly-word-meta-level">{word.difficulty}</span><span className="worldly-word-meta-category">{word.category}</span></div>
              <button className="worldly-word-open" onClick={() => showWord(word)} aria-label={`Open details for ${word.word}`}>
                <h2 className="worldly-word">{word.word}</h2>
              </button>
              <div className="worldly-pronunciation-row">
                {app.preferences.pronunciation && <span className="worldly-pronounce">{word.pronunciation}</span>}
                {app.preferences.pronunciation && <button className="worldly-audio-button" title="Play pronunciation" aria-label={`Play pronunciation for ${word.word}`} onClick={() => speakWord(word)}><Volume2 size={21} strokeWidth={1.9} /></button>}
              </div>
              <div className="worldly-word-copy">
                <p className="worldly-definition">{word.english}</p>
                {app.preferences.hindi && <p className="worldly-translation" lang="hi">{word.hindi || "हिंदी अर्थ अभी उपलब्ध नहीं है।"}</p>}
                {app.preferences.examples && <div className="worldly-example-block"><span className="worldly-example-label">EXAMPLE</span><p className="worldly-example">{word.example ? `“${word.example}”` : "No example is available for this word yet."}</p></div>}
                <div className="worldly-word-relations">
                  {app.preferences.synonyms && <div className="worldly-word-relation"><span>SIMILAR</span><p>{word.synonyms.join(" · ")}</p></div>}
                  {app.preferences.antonyms && <div className="worldly-word-relation"><span>OPPOSITE</span><p>{word.antonyms.join(" · ")}</p></div>}
                </div>
              </div>
            </div>
            <div className="worldly-home-actions" aria-label="Word actions">
              <button
                className={`worldly-primary-word-action ${isSaved ? "is-active" : ""}`}
                onPointerDown={() => startSavePress(word)}
                onPointerUp={endSavePress}
                onPointerCancel={endSavePress}
                onPointerLeave={endSavePress}
                onContextMenu={(event) => { event.preventDefault(); endSavePress(); suppressSaveClick.current = true; setCollectionWordId(word.id); setCollectionName(""); setModal("collection"); }}
                onClick={() => activateSave(word)}
                aria-pressed={isSaved}
                aria-label={isSaved ? `Remove ${word.word} from saved words. Hold to choose a collection.` : `Save ${word.word}. Hold to choose a collection.`}
              >
                <Bookmark size={23} strokeWidth={1.9} fill={isSaved ? "currentColor" : "none"} />
              </button>
              <button className={`worldly-learned-action ${isKnownToday ? "is-active" : ""}`} onClick={() => isKnownToday ? unmarkLearned(word) : recordLearned(word)} aria-pressed={isKnownToday} aria-label={isKnownToday ? `Undo today's Known mark for ${word.word}` : `Mark ${word.word} as known today`}>
                <CheckCheck size={23} strokeWidth={1.9} />
              </button>
            </div>
          </section>;
        })}
      </div>
    </div>;
  }

  function renderStreakSheet() {
    const activeDates = new Set((app.learningLog ?? []).map((entry) => entry.slice(entry.lastIndexOf("@") + 1)));
    const days = Array.from({ length: 7 }, (_, index) => {
      const date = new Date();
      date.setHours(0, 0, 0, 0);
      date.setDate(date.getDate() - (6 - index));
      return { date, key: getLocalDateKey(date), active: activeDates.has(getLocalDateKey(date)) };
    });
    return streakSheetOpen ? <div className="worldly-streak-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setStreakSheetOpen(false); }}>
      <section className="worldly-streak-sheet" role="dialog" aria-modal="true" aria-labelledby="worldly-streak-title">
        <button className="worldly-streak-close" aria-label="Close streak details" onClick={() => setStreakSheetOpen(false)}><X size={19} /></button>
        <div className="worldly-streak-hero-icon"><Flame size={28} fill="currentColor" /></div>
        <p className="worldly-kicker">YOUR LEARNING RHYTHM</p>
        <h2 id="worldly-streak-title">{learningStreak} day{learningStreak === 1 ? "" : "s"} in a row</h2>
        <p className="worldly-streak-subtitle">A little vocabulary, every day. Your last seven days are here.</p>
        <div className="worldly-streak-week">
          {days.map(({ date, key, active }) => <div className="worldly-streak-day" key={key}>
            <span className={`worldly-streak-day-box ${active ? "is-active" : ""}`} aria-label={active ? "Learning activity recorded" : "No learning activity recorded"}>{active ? <Flame size={19} fill="currentColor" /> : <span className="worldly-streak-day-empty">·</span>}</span>
            <small>{String(date.getDate()).padStart(2, "0")}/{String(date.getMonth() + 1).padStart(2, "0")}</small>
          </div>)}
        </div>
        <div className="worldly-streak-foot"><span>{days.filter((day) => day.active).length} active days this week</span><span>{todayGoalCount}/{app.dailyGoal} today</span></div>
        <Button className="worldly-streak-done" onClick={() => setStreakSheetOpen(false)}>Keep going</Button>
      </section>
    </div> : null;
  }

  function renderExplore() {
    if (exploreCategory) {
      const words = filteredExplore;
      const categoryInfo = VOCABULARY_CATEGORIES.find((category) => category.name === exploreCategory);
      const Icon = CATEGORY_ICONS[categoryInfo?.icon ?? "sparkles"] ?? Sparkles;
      return <div className="worldly-section worldly-explore-page">
        <Button variant="ghost" className="worldly-back-button" onClick={() => setExploreCategory(null)}><ArrowLeft size={17} />Explore</Button>
        <div className="worldly-explore-category-heading">
          <span className="worldly-category-mark"><Icon size={22} /></span>
          <div><h1 className="worldly-page-heading">{exploreCategory}</h1></div>
          <span className="worldly-tag">{words.length} words</span>
        </div>
        <label className="worldly-search worldly-explore-search"><Search size={19} /><input aria-label={`Search ${exploreCategory}`} placeholder="Search all vocabulary, meanings or ideas" value={exploreQuery} onChange={(event) => setExploreQuery(event.target.value)} /></label>{exploreQuery.trim().length >= 2 && <p className="worldly-kicker" role="status">{onlineSearchBusy ? "Searching the online word source…" : onlineSearchNotice}</p>}
        <div className="worldly-pill-row worldly-explore-filters"><FilterPill label="All levels" value="All levels" current={exploreDifficulty} onChange={setExploreDifficulty} />{DIFFICULTIES.map((item) => <FilterPill key={item} label={item} value={item} current={exploreDifficulty} onChange={setExploreDifficulty} />)}</div>
        {words.map((word) => renderWordRow(word))}{!words.length && <div className="worldly-empty">No words found for this path yet.</div>}
      </div>;
    }

    const pickedCategories = VOCABULARY_CATEGORIES.filter((category) => app.interests.includes(category.name));
    const paths = [...pickedCategories, ...VOCABULARY_CATEGORIES.filter((category) => !app.interests.includes(category.name))];
    const showResults = Boolean(exploreQuery.trim()) || exploreDifficulty !== "All levels" || recentOnly;
    return <div className="worldly-section worldly-explore-page">
      <label className="worldly-search worldly-explore-search"><Search size={19} /><input aria-label="Search vocabulary" placeholder="Search words, meanings or ideas" value={exploreQuery} onChange={(event) => setExploreQuery(event.target.value)} /></label>{exploreQuery.trim().length >= 2 && <p className="worldly-kicker" role="status">{onlineSearchBusy ? "Searching the online word source…" : onlineSearchNotice}</p>}
      {exploreQuery.trim() && filteredExplore.length > 0 && <section className="worldly-search-suggestions"><span className="worldly-kicker">TOP SUGGESTIONS</span>{filteredExplore.slice(0, 4).map((word) => <button key={word.id} onClick={() => showWord(word)}><span><strong>{word.word}</strong><small>{word.english}</small></span><ChevronRight size={17} /></button>)}</section>}
      {!exploreQuery.trim() && <button className="worldly-featured-word" onClick={() => showWord(wordOfTheDay)}>
        <span className="worldly-featured-word-kicker"><Sparkles size={14} /> WORD OF THE DAY</span>
        <strong>{wordOfTheDay.word}</strong>
        <span>{wordOfTheDay.english}</span>
        <small>{dailyExploreWords.length} words selected for you today · Open word <ArrowRight size={13} /></small>
      </button>}
      {!showResults && app.interests.length > 0 && <section className="worldly-recommendation-strip">
        <div className="worldly-section-heading"><div><span className="worldly-kicker">TODAY’S PERSONAL WORD SET</span><h2>Fresh words for you</h2></div><span className="worldly-tag">{adaptiveDifficulty}</span></div>
        <div className="worldly-recommended-word-list">{dailyExploreWords.filter((word) => getMasteryLevel(app.recallStats?.[word.id]) !== "Mastered")
          .slice(0, 4).map((word, index) => <button type="button" key={word.id} className="worldly-recommended-word-card" onClick={() => showWord(word)}>
            <span className="worldly-recommended-word-top"><span className="worldly-recommended-word-index">{String(index + 1).padStart(2, "0")}</span><span className="worldly-recommended-word-category">{word.category}</span><span className="worldly-recommended-word-arrow"><ChevronRight size={19} /></span></span>
            <span className="worldly-recommended-word-name">{word.word}</span>
            <span className="worldly-recommended-word-meaning">{word.english}</span>
            <span className="worldly-recommended-word-meta"><span>{word.difficulty}</span><span className="worldly-recommended-word-meta-dot" aria-hidden="true">·</span><span>{getMasteryLevel(app.recallStats?.[word.id])}</span></span>
          </button>)}</div>
      </section>}
      {showResults ? <>
        <div className="worldly-explore-results-head"><span className="worldly-kicker">MATCHING WORDS</span><span className="worldly-tag">{filteredExplore.length} found</span></div>
        <div className="worldly-pill-row worldly-explore-filters"><FilterPill label="All levels" value="All levels" current={exploreDifficulty} onChange={setExploreDifficulty} />{DIFFICULTIES.map((item) => <FilterPill key={item} label={item} value={item} current={exploreDifficulty} onChange={setExploreDifficulty} />)}<button className="worldly-filter-pill" aria-pressed={recentOnly} onClick={() => setRecentOnly((value) => !value)}>New words</button></div>
        {filteredExplore.map((word) => renderWordRow(word))}{!filteredExplore.length && <div className="worldly-empty">No words match that search. Try another phrase or topic.</div>}
      </> : <>
        <section className="worldly-explore-block">
          <div className="worldly-explore-section-title"><div><p className="worldly-kicker">EXPLORE BY INTENTION</p><h2 className="worldly-section-title-text">Choose a direction</h2></div><span className="worldly-section-count">{paths.length} paths</span></div>
          <div className="worldly-explore-paths">{paths.map((category, index) => {
            const Icon = CATEGORY_ICONS[category.icon] ?? Sparkles;
            const count = wordCatalogue.filter((word) => word.category === category.name).length;
            const isPicked = app.interests.includes(category.name);
            return <button className={`worldly-explore-path worldly-tint-${category.tint} ${isPicked ? "is-personal" : ""}`} data-path-index={index % 6} key={category.name} onClick={() => { setExploreCategory(category.name); setExploreDifficulty("All levels"); setRecentOnly(false); }}>
              <span className="worldly-explore-path-top">
                <span className="worldly-explore-path-icon"><Icon size={20} strokeWidth={1.8} /></span>
                <span className="worldly-explore-path-number">{String(index + 1).padStart(2, "0")}</span>
              </span>
              <span className="worldly-explore-path-copy"><strong>{category.name}</strong><small>{category.count}</small></span>
              <span className="worldly-explore-path-foot"><span>{count} {count === 1 ? "word" : "words"}{isPicked ? " · for you" : ""}</span><ChevronRight size={17} /></span>
            </button>;
          })}</div>
        </section>
      </>}
    </div>;
  }

  function renderPractice() {
    if (conversationPracticeOpen) return <ConversationPractice words={dailyPracticeWords} dailySeed={dailyLearningSet.seed} onEarnXp={awardExperience} onBack={() => setConversationPracticeOpen(false)} />;
    if (sentenceBuilderOpen) return <SentenceBuilder words={dailyPracticeWords} dailySeed={dailyLearningSet.seed} onEarnXp={awardExperience} onBack={() => setSentenceBuilderOpen(false)} />;
    if (wordMasteryOpen) return <WordMasteryStudio words={dailyPracticeWords} dailySeed={dailyLearningSet.seed} onEarnXp={awardExperience} onBack={() => setWordMasteryOpen(false)} />;
    if (vocabularyJournalOpen) return <VocabularyJournal words={wordCatalogue} onBack={() => setVocabularyJournalOpen(false)} />;
    const learningStyles = Array.isArray(app.learningStyle) ? app.learningStyle : [];
    const activities = learningStyles.includes("A quick recall challenge")
      ? [...ACTIVITIES].sort((a, b) => Number(b.id === "challenge") - Number(a.id === "challenge"))
      : ACTIVITIES;

    if (reviewMode) {
      const word = reviewQueue[reviewIndex];
      if (!word) return <div className="worldly-section"><p className="worldly-kicker">REVISION</p><h1 className="worldly-page-heading">All caught up</h1><Button className="mt-4 rounded-full" onClick={() => setReviewMode(null)}>Back to Practice</Button></div>;
      const schedule = app.reviewSchedule?.[word.id];
      return <div className="worldly-section worldly-review-session">
        <Button variant="ghost" className="-ml-3 h-9 text-xs" onClick={() => setReviewMode(null)}><ArrowLeft size={15} className="mr-2" />Practice</Button>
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
          <Button variant="ghost" className="worldly-speaking-back" onClick={() => { stopSpeechRecognitionSafely(); setPronunciationListening(false); setPronunciationWord(null); setPronunciationTranscript(""); }}><ArrowLeft size={17} />Practice</Button>
          <p className="worldly-kicker">SPEAKING PRACTICE</p>
          <h1 className="worldly-page-heading">Pronounce it naturally.</h1>
          <p className="worldly-speaking-subtitle">Listen, break it down, then say it aloud.</p>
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
        <div style={{ textAlign: "center", padding: "42px 10px 22px" }}><div className="worldly-category-mark worldly-tint-lavender" style={{ margin: "0 auto 18px", width: 62, height: 62, borderRadius: 22 }}><Trophy size={28} /></div><p className="worldly-kicker">THAT'S A WRAP</p><h1 className="worldly-page-heading" style={{ marginTop: 6 }}>Nice work, {app.name || "word lover"}!</h1><p className="worldly-onboard-copy" style={{ marginTop: 10 }}>You got <strong style={{ color: "var(--foreground)" }}>{quizScore} of {quizQuestions.length}</strong> right. Every little practice adds up.</p></div>
        <div className="worldly-stat" style={{ padding: 20, marginBottom: 15 }}><strong style={{ fontSize: 37 }}>{Math.round((quizScore / Math.max(quizQuestions.length, 1)) * 100)}%</strong><span>this round</span></div>
        {activeQuiz === "daily" && <p className="worldly-daily-test-summary">Today's test is saved in your learning history. Your next review dates have been updated from your answers.</p>}
        {activeQuiz !== "daily" && <Button className="w-full rounded-full" onClick={() => beginQuiz(activeQuiz)}><RotateCcw size={16} className="mr-2" />Try Again</Button>}<Button className={`${activeQuiz === "daily" ? "w-full" : "mt-2 w-full"} rounded-full`} variant="outline" onClick={() => { setActiveQuiz(null); setQuizCompleted(false); }}>Back to practice</Button></div>;
      const question = quizQuestions[quizIndex];
      if (!question) return <div className="worldly-section" style={{ maxWidth: 520 }}><p className="worldly-kicker">PRACTICE</p><h1 className="worldly-page-heading">This session couldn't be restored.</h1><p className="worldly-card-copy">Your Practice home is still available. Return there to start a new session.</p><Button className="mt-4 rounded-full" onClick={() => { setActiveQuiz(null); setQuizQuestions([]); setQuizIndex(0); setQuizSelected(null); setQuizCompleted(false); }}>Back to Practice</Button></div>;
      const { eyebrow, prompt, correct } = quizPrompt(question);
      const choices = quizOptions(question);
      const correctedOrder = choices.includes(correct) ? choices : [correct, ...choices.slice(1)];
      return <div className="worldly-section" style={{ maxWidth: 520 }}><Button variant="ghost" className="-ml-3 h-9 text-xs" onClick={() => { setActiveQuiz(null); setQuizCompleted(false); }}><ArrowLeft size={15} className="mr-2" />Practice</Button>
        <div className="worldly-section-head" style={{ marginTop: 12 }}><div><p className="worldly-kicker">{eyebrow}</p><h1 className="worldly-page-heading" style={{ marginTop: 5 }}>Question {quizIndex + 1} of {quizQuestions.length}</h1></div>{activeQuiz === "challenge" && <span className="worldly-tag"><Clock3 size={13} style={{ display: "inline", verticalAlign: "middle" }} /> {quizTime}s</span>}</div>
        <div className="worldly-quiz-progress" style={{ marginBottom: 26 }}><span style={{ width: `${((quizIndex + 1) / quizQuestions.length) * 100}%` }} /></div>
        <div style={{ minHeight: 150, padding: "22px 18px", display: "grid", placeItems: "center", border: "1px solid var(--border)", borderRadius: 22, background: "var(--lavender-soft)", textAlign: "center", fontFamily: "var(--font-display)", fontSize: activeQuiz === "meaning" ? 27 : 19, lineHeight: 1.45, animation: "wl-card-in .25s ease" }}>{prompt}</div>
        <p className="worldly-kicker" style={{ margin: "19px 0 9px" }}>CHOOSE ONE</p><div style={{ display: "grid", gap: 9 }}>{correctedOrder.map((option, index) => {
          const isCorrect = quizSelected !== null && option === correct;
          const isWrong = quizSelected === option && option !== correct;
          return <button key={`${quizIndex}-${index}-${option}`} className="worldly-quiz-option" data-state={isCorrect ? "correct" : isWrong ? "incorrect" : quizSelected === option ? "selected" : ""} onClick={() => answerQuiz(option)} disabled={Boolean(quizSelected)}><span style={{ color: "var(--muted-foreground)", marginRight: 10 }}>{String.fromCharCode(65 + index)}.</span>{option}{isCorrect && <Check size={16} style={{ float: "right", color: "var(--primary)" }} />}{isWrong && <X size={16} style={{ float: "right" }} />}</button>;
        })}</div>
        {quizSelected && <p className="worldly-kicker" style={{ marginTop: 13, textAlign: "center", color: quizSelected === correct ? "var(--foreground)" : "var(--muted-foreground)" }}>{quizSelected === correct ? "Exactly right — look at you." : `The answer was ${correct}. You'll remember it next time.`}</p>}
        <p className="worldly-kicker" style={{ marginTop: 14, textAlign: "center" }}>{quizScore} right so far</p>
      </div>;
    }

    const dueIds = dueReviewWords.length;
    const weakIds = weakWords.length;
    const latestDailyTest = todaysQuiz.find((item) => item.kind === "daily");
    const dailyTestDone = Boolean(latestDailyTest);
    const accuracyLabel = recallSummary.attempts ? `${recallSummary.accuracy}% recall accuracy` : "Your recall insights will appear after practice";
    const recommendedPath = [...(app.interests ?? []), ...(app.learningFocus ?? []).flatMap((focus) => FOCUS_CATEGORY_MAP[focus] ?? [])].find((category) => wordCatalogue.some((word) => word.category === category)) ?? "Everyday English";
    return <div className="worldly-section worldly-practice-hub">
      <div className="worldly-practice-streak">
        <span className="worldly-category-mark worldly-tint-yellow"><Flame size={19} /></span>
        <div><p className="worldly-card-title">{learningStreak > 0 ? `${learningStreak}-day learning streak` : "Start your learning streak"}</p><p className="worldly-card-copy">A little practice makes new words stay.</p></div>
      </div>

      <section className="worldly-daily-recap-card">
        <div className="worldly-daily-recap-head"><div><span className="worldly-kicker">TODAY'S RECAP</span><h2>Your learning so far</h2></div><span className="worldly-tag">{todayKey}</span></div>
        <div className="worldly-daily-recap-stats">
          <div><strong>{todaySeenWords.length}</strong><span>Words seen</span></div>
          <div><strong>{todayKnownIds.size}</strong><span>Remembered</span></div>
          <div><strong>{latestDailyTest ? `${latestDailyTest.score}/${latestDailyTest.total}` : "—"}</strong><span>Daily test</span></div>
        </div>
        <p>{todaySeenWords.length ? `${todaySeenWords.length} unique words have appeared in your reel today.` : "Open Home and discover your first word to start today's recap."}</p>
        {dailyTestDone && <span className="worldly-daily-test-complete"><CheckCircle2 size={15} /> Today's vocabulary test completed</span>}
      </section>

      <section className="worldly-practice-actions-grid">
        <button className="worldly-practice-feature worldly-feature-conversation" onClick={() => setConversationPracticeOpen(true)}>
          <span className="worldly-practice-feature-icon"><MessageCircle size={20} /></span><strong>Real-life conversation</strong><small>Practise everyday English</small>
        </button>
        <button className="worldly-practice-feature worldly-feature-sentence" onClick={() => setSentenceBuilderOpen(true)}>
          <span className="worldly-practice-feature-icon"><BookOpenCheck size={20} /></span><strong>Sentence builder</strong><small>Arrange words into natural sentences</small>
        </button>
        <button className="worldly-practice-feature worldly-feature-mastery" onClick={() => setWordMasteryOpen(true)}>
          <span className="worldly-practice-feature-icon"><Brain size={20} /></span><strong>Word mastery studio</strong><small>Compare confusing words and test your knowledge</small>
        </button>
        <button className="worldly-practice-feature worldly-feature-journal" onClick={() => setVocabularyJournalOpen(true)}>
          <span className="worldly-practice-feature-icon"><BookMarked size={20} /></span><strong>Vocabulary journal</strong><small>Save your own meanings, sentences and notes</small>
        </button>
        <button className="worldly-practice-feature worldly-feature-revision" onClick={() => startSmartReview("due")}>
          <span className="worldly-practice-feature-icon"><RotateCcw size={20} /></span><strong>Smart revision</strong><small>{dueIds} due now · spaced review</small>
        </button>
        <button className="worldly-practice-feature worldly-feature-weak" onClick={() => startSmartReview("weak")}>
          <span className="worldly-practice-feature-icon"><Target size={20} /></span><strong>Weak words</strong><small>{weakIds} words to strengthen</small>
        </button>
        <button className="worldly-practice-feature worldly-feature-pronunciation" onClick={() => startPronunciationPractice(dailyPracticeWords[0] ?? wordOfTheDay)}>
          <span className="worldly-practice-feature-icon"><Mic2 size={20} /></span><strong>Pronunciation</strong><small>Listen, speak and check</small>
        </button>
        <button className="worldly-practice-feature worldly-feature-wordday" onClick={() => showWord(wordOfTheDay)}>
          <span className="worldly-practice-feature-icon"><Sparkles size={20} /></span><strong>Word of the day</strong><small>{wordOfTheDay.word}</small>
        </button>
      </section>

      <section className="worldly-practice-insight-line"><Brain size={17} /><span>{accuracyLabel}</span><span className="worldly-practice-level-chip">Suggested level: {adaptiveDifficulty}</span></section>
      <div className="worldly-practice-list">{activities.map(({ id, title, subtitle, icon: Icon }) => <button key={id} className="worldly-practice-row" onClick={() => id === "revision" ? startSmartReview("due") : beginQuiz(id)}><span className="worldly-practice-row-icon"><Icon size={22} strokeWidth={1.9} /></span><span className="worldly-practice-row-copy"><span className="worldly-card-title">{title}</span><span className="worldly-card-copy">{subtitle}</span></span>{id === "daily" && dailyTestDone ? <Check size={18} /> : <ChevronRight size={20} />}</button>)}</div>
      <div className="worldly-practice-saved-row"><span className="worldly-category-mark worldly-tint-mint"><Bookmark size={17} /></span><div><p className="worldly-card-title">Your saved words</p><p className="worldly-card-copy">{app.saved.length} ready when you are</p></div><button className="worldly-text-button" onClick={() => { setTab("Profile"); setProfileView("saved"); }}>Review <ArrowRight size={13} /></button></div>
      <section className="worldly-learning-path-card"><span className="worldly-kicker">YOUR PERSONAL LEARNING PATH</span><h2>{recommendedPath}</h2><p>Word suggestions follow your interests, learning purpose, recall results and recommended challenge level.</p><Button variant="outline" className="rounded-full" onClick={() => { setTab("Explore"); setExploreCategory(recommendedPath); }}>Continue this path <ArrowRight size={15} className="ml-1" /></Button></section>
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
    const weeklyDates = Array.from({ length: 7 }, (_, index) => { const date = new Date(); date.setDate(date.getDate() - (6 - index)); return date; });
    const week = weeklyDates.map((date) => date.toLocaleDateString(undefined, { weekday: "short" }).slice(0, 2));
    const weeklyProgress = weeklyDates.map((date) => countLearnedOnDate(app.learningLog ?? [], getLocalDateKey(date)));
    const maxWeeklyProgress = Math.max(1, ...weeklyProgress);
    const dailyPercent = Math.min(100, Math.round((todayGoalCount / Math.max(app.dailyGoal, 1)) * 100));
    const weeklyTotal = weeklyProgress.reduce((total, value) => total + value, 0);
    const categoryInsights = VOCABULARY_CATEGORIES.map((category) => {
      const categoryWords = wordCatalogue.filter((word) => word.category === category.name);
      const records = categoryWords.map((word) => app.recallStats?.[word.id]).filter((record): record is RecallStat => Boolean(record && record.attempts));
      const attempts = records.reduce((total, record) => total + record.attempts, 0);
      const correct = records.reduce((total, record) => total + record.correct, 0);
      return { name: category.name, attempts, accuracy: attempts ? Math.round((correct / attempts) * 100) : 0, mastered: categoryWords.filter((word) => getMasteryLevel(app.recallStats?.[word.id]) === "Mastered").length };
    }).filter((item) => item.attempts > 0).sort((a, b) => b.accuracy - a.accuracy);
    const strongestCategory = categoryInsights[0];
    const growthCategory = [...categoryInsights].sort((a, b) => a.accuracy - b.accuracy)[0];
    const personalPathCategory = [...(app.interests ?? []), ...(app.learningFocus ?? []).flatMap((focus) => FOCUS_CATEGORY_MAP[focus] ?? [])].find((category) => wordCatalogue.some((word) => word.category === category)) ?? "Everyday English";
    const personalPathWords = wordCatalogue.filter((word) => word.category === personalPathCategory);
    const personalPathMastered = personalPathWords.filter((word) => getMasteryLevel(app.recallStats?.[word.id]) === "Mastered").length;
    return <div className="worldly-section worldly-profile-page worldly-profile-redesign">
      <header className="worldly-profile-header worldly-profile-utility-row">
        <h1 className="worldly-page-heading worldly-profile-title">Profile</h1>
        <button className="worldly-profile-settings" aria-label="Open settings" title="Settings" onClick={() => { setSettingsQuery(""); setSettingsCategory(null); setSettingsDocument(null); setProfileView("settings"); }}><SettingsIcon size={21} strokeWidth={1.8} /></button>
      </header>

      <section className="worldly-profile-overview" aria-label="Your profile overview">
        <div className="worldly-profile-overview-top">
          <span className="worldly-avatar worldly-profile-avatar">{app.avatar ? <img src={app.avatar} alt={`${app.name || "Your"} profile`} /> : (app.name || "W").slice(0, 1).toUpperCase()}</span>
          <div className="worldly-profile-overview-copy">
            <span className="worldly-profile-level">{app.level} learner</span>
            <h2>{app.name || "Word lover"}</h2>
            <p>{(app.learningFocus ?? []).slice(0, 2).join(" · ") || "Building a word habit"}</p>
          </div>
          <div className="worldly-profile-streak-panel"><Flame size={17} fill="currentColor" /><strong>{learningStreak}</strong><span>day streak</span></div>
        </div>
        <div className="worldly-profile-stats" aria-label="Learning records">
          <div><strong>{Math.max(app.totalDiscovered, app.discovered.length)}</strong><span>Discovered</span></div>
          <div><strong>{app.learned.length}</strong><span>Known</span></div>
          <div><strong>{app.saved.length}</strong><span>Saved</span></div>
        </div>
      </section>

      <section className="worldly-xp-panel" aria-label="Experience and level">
        <div className="worldly-xp-top">
          <div><p className="worldly-kicker">YOUR JOURNEY</p><h2>{getXpRank(app.xp ?? 0).title}</h2><span>Level {getXpRank(app.xp ?? 0).level}</span></div>
          <div className="worldly-xp-total"><strong>{app.xp ?? 0}</strong><small>XP</small></div>
        </div>
        <div className="worldly-xp-track"><span style={{ width: `${getXpProgress(app.xp ?? 0).percent}%` }} /></div>
        <div className="worldly-xp-bottom"><span>{getXpProgress(app.xp ?? 0).current} / {getXpProgress(app.xp ?? 0).needed || "—"} XP</span><span>{getXpProgress(app.xp ?? 0).needed ? `${getXpProgress(app.xp ?? 0).remaining} XP to next level` : "Top level reached"}</span></div>
        <p>Discover new words and complete practice to earn XP.</p>
      </section>

      <section className="worldly-profile-progress-section">
        <div className="worldly-profile-section-head"><div><p className="worldly-kicker">SHOWING UP ADDS UP</p><h2>Your progress</h2></div><span className="worldly-profile-streak"><Flame size={15} />{learningStreak} day streak</span></div>
        <div className="worldly-profile-goal-grid">
          <div className="worldly-goal-card worldly-profile-daily-goal">
            <div className="worldly-goal-card-top"><div><span className="worldly-goal-eyebrow">WORDS DISCOVERED TODAY</span><strong>{todayGoalCount}<small> / {app.dailyGoal}</small></strong></div><span className="worldly-goal-percent">{dailyPercent}%</span></div>
            <div className="worldly-profile-progress"><span style={{ width: `${dailyPercent}%` }} /></div>
            <p>{dailyPercent >= 100 ? "Today's target is complete." : `${Math.max(0, app.dailyGoal - todayGoalCount)} more words to discover today.`}</p>
          </div>
          <div className="worldly-goal-card worldly-profile-weekly-goal worldly-weekly-summary">
            <div className="worldly-goal-card-top"><div><span className="worldly-goal-eyebrow">THIS WEEK</span><strong>{weeklyTotal}</strong></div><span className="worldly-goal-percent">7 days</span></div>
            <p>Words marked as known over the last seven days.</p>
          </div>
        </div>
        <div className="worldly-week-card worldly-profile-week-card">
          <div className="worldly-week-card-heading"><div><strong>Your learning rhythm</strong><span>{weeklyTotal} words learned in seven days</span></div><span className="worldly-week-target">7 days</span></div>
          <div className="worldly-week-chart">{week.map((day, index) => <div key={index} className="worldly-week-day"><span className="worldly-week-bar-wrap"><span className={index === 6 ? "is-today" : ""} style={{ height: `${weeklyProgress[index] ? Math.max(8, (weeklyProgress[index] / maxWeeklyProgress) * 48) : 3}px` }} /></span><small>{day}</small></div>)}</div>
        </div>
      </section>

      <section className="worldly-profile-insights">
        <div className="worldly-profile-section-head"><div><p className="worldly-kicker">LEARNING INTELLIGENCE</p><h2>Your learning insights</h2></div><span className="worldly-tag">{recallSummary.attempts} recalls</span></div>
        <div className="worldly-insight-metrics">
          <div><strong>{recallSummary.attempts ? `${recallSummary.accuracy}%` : "—"}</strong><span>Recall accuracy</span></div>
          <div><strong>{masteryCounts.Mastered}</strong><span>Mastered</span></div>
          <div><strong>{weakWords.length}</strong><span>Weak words</span></div>
        </div>
        <div className="worldly-mastery-breakdown">
          {(["New", "Learning", "Familiar", "Mastered"] as const).map((level) => <div className="worldly-mastery-row" key={level}>
            <span>{level}</span><div><i style={{ width: `${(masteryCounts[level] / Math.max(1, wordCatalogue.length)) * 100}%` }} /></div><strong>{masteryCounts[level]}</strong>
          </div>)}
        </div>
        <div className="worldly-category-insights">
          <div><span>Strongest category</span><strong>{strongestCategory ? `${strongestCategory.name} · ${strongestCategory.accuracy}%` : "Not enough practice yet"}</strong></div>
          <div><span>Needs more practice</span><strong>{growthCategory ? `${growthCategory.name} · ${growthCategory.accuracy}%` : "Not enough practice yet"}</strong></div>
        </div>
        <p className="worldly-profile-insight-note">{recallSummary.attempts >= 8 ? `Your recent recall suggests ${adaptiveDifficulty.toLowerCase()} vocabulary is a suitable next challenge. The app adjusts recommendations; your selected level is not changed automatically.` : "Complete a few quizzes and revision rounds. Wordly will use your actual recall results to estimate a useful challenge level."}</p>
        <Button variant="outline" className="rounded-full" onClick={() => selectTab("Practice")}>Open practice insights <ArrowRight size={15} className="ml-1" /></Button>
      </section>

      <section className="worldly-profile-library">
        <div className="worldly-profile-section-head"><div><p className="worldly-kicker">KEEP WHAT YOU DISCOVER</p><h2>Your word library</h2></div><span className="worldly-section-count">{app.saved.length} saved</span></div>
        <div className="worldly-profile-shortcuts">
          <button className="worldly-profile-shortcut" onClick={() => setProfileView("saved")}>
            <span className="worldly-profile-shortcut-icon"><Bookmark size={20} /></span>
            <span className="worldly-profile-shortcut-copy"><strong>Saved words</strong><small>{app.saved.length} words you have kept</small></span>
            <ChevronRight size={18} />
          </button>
          <button className="worldly-profile-shortcut" onClick={() => { const first = Object.keys(app.collections)[0] ?? "Daily English"; setCollectionName(first); setProfileView("collection"); }}>
            <span className="worldly-profile-shortcut-icon"><FolderHeart size={20} /></span>
            <span className="worldly-profile-shortcut-copy"><strong>Collections</strong><small>{Object.keys(app.collections).length} personal word shelves</small></span>
            <ChevronRight size={18} />
          </button>
        </div>
        <div className="worldly-collection-grid">{Object.entries(app.collections).map(([name, ids]) => <button className="worldly-collection-chip" key={name} onClick={() => { setCollectionName(name); setProfileView("collection"); }}><span><strong>{name}</strong><small>{ids.length} {ids.length === 1 ? "word" : "words"}</small></span><ChevronRight size={17} /></button>)}</div>
        <Button variant="outline" className="worldly-create-collection" onClick={() => { setCollectionWordId(null); setCollectionName(""); setModal("collection"); }}><Plus size={17} />Create a collection</Button>
      </section>

      <section className="worldly-profile-interests">
        <div className="worldly-profile-section-head"><div><p className="worldly-kicker">MADE AROUND YOU</p><h2>Your learning direction</h2></div></div>
        {(app.interests ?? []).length > 0 ? <div className="worldly-tag-row">{app.interests.map((interest) => <span className="worldly-tag" key={interest}>{interest}</span>)}</div> : <p className="worldly-profile-empty-note">Your interests will appear here as you shape your learning path.</p>}
        {(app.struggles ?? []).length > 0 && <p className="worldly-profile-note">Your word feed also pays attention to: {(app.struggles ?? []).slice(0, 2).join(" · ").toLowerCase()}.</p>}
        {(app.learningStyle ?? []).length > 0 && <div className="worldly-profile-learning-style"><span className="worldly-kicker">HOW YOU LIKE TO LEARN</span><div className="worldly-tag-row">{app.learningStyle.map((style) => <span className="worldly-tag" key={style}>{style}</span>)}</div></div>}
        <div className="worldly-profile-path-card"><div><span className="worldly-kicker">YOUR NEXT LEARNING PATH</span><strong>{personalPathCategory}</strong><small>{personalPathMastered} of {personalPathWords.length} words in this path mastered · suggested challenge: {adaptiveDifficulty}.</small><div className="worldly-path-progress"><span style={{ width: `${(personalPathMastered / Math.max(1, personalPathWords.length)) * 100}%` }} /></div></div><Button variant="outline" className="rounded-full" onClick={() => { setTab("Explore"); setExploreCategory(personalPathCategory); }}>Continue <ArrowRight size={15} className="ml-1" /></Button></div>
        <button className="worldly-profile-edit-interests" onClick={() => { setSelectedCategories(app.interests ?? []); setSelectedFocus(app.learningFocus ?? []); setModal("interests"); }}>Edit learning preferences <ArrowRight size={15} /></button>
      </section>
    </div>;
  }

  function renderSavedWords() {
    const categories = ["All categories", ...Array.from(new Set(savedWords.map((word) => word.category)))];
    return <div className="worldly-section"><Button variant="ghost" className="-ml-3 h-9 text-xs" onClick={() => setProfileView("main")}><ArrowLeft size={15} className="mr-2" />Profile</Button><div className="worldly-section-head" style={{ marginTop: 10 }}><div><p className="worldly-kicker">KEEP THE GOOD ONES CLOSE</p><h1 className="worldly-page-heading" style={{ marginTop: 5 }}>Saved words</h1></div><span className="worldly-tag">{savedWords.length} saved</span></div>
      <label className="worldly-search"><Search size={17} /><input aria-label="Search saved words" placeholder="Search your words…" value={savedQuery} onChange={(event) => setSavedQuery(event.target.value)} /></label>
      <div className="worldly-pill-row" style={{ margin: "13px 0 14px" }}>{categories.map((category) => <FilterPill label={category === "All categories" ? category : category.replace(" & Speaking", "")} value={category} current={savedFilter} onChange={setSavedFilter} key={category} />)}</div>
      {filteredSaved.length ? filteredSaved.map((word) => renderWordRow(word, <span onClick={(event) => event.stopPropagation()} style={{ display: "flex", gap: 5 }}><button className={`worldly-action-label ${app.learned.includes(word.id) ? "is-active" : ""}`} aria-label={app.learned.includes(word.id) ? `Mark ${word.word} as needing practice` : `Mark ${word.word} as learned`} title="Mark learned" onClick={() => app.learned.includes(word.id) ? unmarkLearned(word) : recordLearned(word)}><CheckCheck size={19} /></button><button className="worldly-action-label" aria-label={`Remove ${word.word}`} title="Remove saved word" onClick={() => toggleSaved(word)}><X size={18} /></button></span>)) : <div className="worldly-empty">{savedWords.length ? "No saved words match that search." : "Your saved words will feel right at home here."}</div>}
      <Button variant="outline" className="mt-5 w-full rounded-full" onClick={() => { setCollectionWordId(null); setCollectionName(""); setModal("collection"); }}><Plus size={19} className="mr-2" />Make a collection</Button>
    </div>;
  }

  function renderCollection() {
    const collectionWords = wordCatalogue.filter((word) => (app.collections[collectionName] ?? []).includes(word.id));
    return <div className="worldly-section"><Button variant="ghost" className="-ml-3 h-9 text-xs" onClick={() => setProfileView("main")}><ArrowLeft size={18} className="mr-2" />Profile</Button><div className="worldly-section-head" style={{ marginTop: 10 }}><div><p className="worldly-kicker">YOUR PERSONAL WORD SHELF</p><h1 className="worldly-page-heading" style={{ marginTop: 5 }}>{collectionName}</h1></div><FolderHeart size={24} className="text-primary" /></div><div className="worldly-collection-tools"><button className="worldly-text-button" onClick={() => { setCollectionDraft(collectionName); setModal("rename-collection"); }}>Rename collection</button><button className="worldly-text-button worldly-danger-text" onClick={() => setModal("delete-collection")}>Delete collection</button></div><p className="worldly-setting-note" style={{ marginBottom: 12 }}>{collectionWords.length} saved {collectionWords.length === 1 ? "word" : "words"} in this collection.</p>{collectionWords.length ? collectionWords.map((word) => renderWordRow(word, <button className="worldly-icon-button" aria-label={`Remove ${word.word} from ${collectionName}`} onClick={(event) => { event.stopPropagation(); updateApp({ collections: { ...app.collections, [collectionName]: (app.collections[collectionName] ?? []).filter((id) => id !== word.id) } }); setToast(`Removed ${word.word} from ${collectionName}`); }}><X size={20} /></button>)) : <div className="worldly-empty">This collection is empty. Open a word and add it here.</div>}<Button variant="outline" className="mt-5 w-full rounded-full" onClick={() => { setCollectionWordId(null); setCollectionName(""); setModal("collection"); }}><Plus size={19} className="mr-2" />Create another collection</Button></div>;
  }

  async function updateAccountEmail() {
    setAccountMessage("");
    if (!authUser) { setAccountMessage("Sign in with a connected account to change your email."); return; }
    const email = accountEmailDraft.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setAccountMessage("Enter a valid email address."); return; }
    setAccountActionBusy(true);
    try {
      await verifyBeforeUpdateEmail(authUser, email);
      setAccountMessage("Email change verification sent. Check your new inbox to confirm the address.");
    } catch (error) {
      setAccountMessage(error instanceof Error ? error.message : "Email could not be updated.");
    } finally { setAccountActionBusy(false); }
  }

  async function updateAccountPassword() {
    setAccountMessage("");
    if (!authUser) { setAccountMessage("Sign in with a connected account to change your password."); return; }
    if (accountPasswordDraft.length < 8) { setAccountMessage("Use at least 8 characters for your new password."); return; }
    setAccountActionBusy(true);
    try {
      await updatePassword(authUser, accountPasswordDraft);
      setAccountPasswordDraft("");
      setAccountMessage("Your password has been updated.");
    } catch (error) {
      setAccountMessage(error instanceof Error ? error.message : "Password could not be updated.");
    } finally { setAccountActionBusy(false); }
  }

  async function signOutAccount() {
    if (!auth || !authUser) {
      setGuestMode(false);
      try { window.localStorage.removeItem(GUEST_MODE_KEY); } catch { /* optional */ }
      return;
    }
    setAccountActionBusy(true);
    try { window.localStorage.removeItem(GUEST_MODE_KEY); } catch { /* optional */ }
    try { await signOut(auth); } catch (error) { setAccountMessage(error instanceof Error ? error.message : "Sign out failed."); }
    setAccountActionBusy(false);
  }

  async function deleteAccount() {
    const user = authUser;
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
    let previousCloudData: Record<string, unknown> | null = null;
    let cloudDocumentDeleted = false;

    try {
      // Delete the owner's Firestore record first, while the user's session is
      // still authenticated. Then delete the Firebase Authentication account.
      if (firestore && accountRef) {
        const snapshot = await getDoc(accountRef);
        if (snapshot.exists()) {
          previousCloudData = snapshot.data();
          await deleteDoc(accountRef);
          cloudDocumentDeleted = true;
        }
      }

      // Do not open a Google account picker or ask for a second account. Firebase
      // may still reject an old session with auth/requires-recent-login.
      await deleteUser(user);

      try {
        window.localStorage.removeItem(getStateStorageKey(uid));
        window.localStorage.removeItem(getOnboardingStorageKey(uid));
        window.localStorage.removeItem(getTutorialStorageKey(uid));
        window.localStorage.removeItem(GUEST_MODE_KEY);
      } catch { /* the remote account deletion has already succeeded */ }

      setDeleteAccountDialogOpen(false);
      setAccountMessage("Your Wordly account and cloud learning data have been deleted.");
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
    } catch (error) {
      let rollbackFailed = false;
      if (cloudDocumentDeleted && previousCloudData && accountRef && firebaseAuth.currentUser?.uid === uid) {
        try {
          await setDoc(accountRef, previousCloudData);
        } catch {
          rollbackFailed = true;
        }
      }

      const code = error && typeof error === "object" && "code" in error
        ? String((error as { code?: unknown }).code ?? "")
        : "";
      let message = error instanceof Error ? error.message : "Account deletion failed. Please try again.";
      if (code === "auth/requires-recent-login") {
        message = "Firebase requires a recent sign-in before it can delete this account. Your account was not deleted. Sign out, sign in again, then press Delete account → Continue.";
      } else if (code === "permission-denied" || code === "firestore/permission-denied") {
        message = "Firebase blocked deletion of the cloud learning record. Check that the latest firestore.rules are published, then try again.";
      }
      if (rollbackFailed) message += " The cloud record could not be restored automatically; contact support before retrying.";
      setAccountMessage(message);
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
      ["hindi", "Hindi meanings", "Show a Hindi translation under each definition."],
      ["pronunciation", "Pronunciation", "Show phonetic spelling and the audio control."],
      ["examples", "Example sentences", "See how each word is used in context."],
      ["synonyms", "Synonyms", "Include words with a similar meaning."],
      ["antonyms", "Antonyms", "Include words with an opposite meaning."],
      ["haptics", "Allow haptics in app", "Use subtle touch feedback across Wordly interactions. This setting applies to the whole app."],
    ];
    const query = settingsQuery.trim().toLowerCase();
    const categoryInfo = SETTINGS_CATEGORIES.find((item) => item.id === settingsCategory);
    const categoryQueryMatch = Boolean(categoryInfo && categoryInfo.title.toLowerCase().includes(query));
    const settingMatches = (...parts: string[]) => !query || categoryQueryMatch || parts.join(" ").toLowerCase().includes(query);
    const categoryCards = SETTINGS_CATEGORIES.filter((item) => !query || `${item.title} ${item.note} ${item.keywords}`.toLowerCase().includes(query));
    const pageBack = () => {
      if (settingsDocument) setSettingsDocument(null);
      else if (settingsCategory) setSettingsCategory(null);
      else setProfileView("main");
    };
    const pageTitle = settingsDocument === "data-safety" ? "Data safety" : settingsDocument === "privacy-policy" ? "Privacy policy" : settingsDocument === "terms" ? "Terms & conditions" : categoryInfo?.title ?? "Settings";

    if (settingsDocument) {
      return <div className="worldly-section worldly-settings-page worldly-settings-document">
        <div className="worldly-settings-heading"><button className="worldly-settings-back" aria-label="Back" onClick={pageBack}><ArrowLeft size={20} /></button><div><h1 className="worldly-page-heading">{pageTitle}</h1><p className="worldly-kicker">WORDLY · VERSION {SETTINGS_VERSION}</p></div></div>
        {settingsDocument === "data-safety" && <div className="worldly-settings-panel worldly-policy-content">
          <p className="worldly-policy-lead">Wordly stores learning information locally for guests and in a private cloud row for signed-in accounts.</p>
          <h3>Stored on your device</h3><p>Your display name, profile picture, learning preferences, daily goal, saved words, collections, learning progress, quiz history, XP totals and XP award history, appearance choices, widget configuration, and notification preferences are saved in this browser. Native widget snapshots and scheduled notifications are stored locally by Android on this device. Guest mode uses only this local storage. Signed-in accounts also sync their learning state to their own private account row.</p>
          <h3>Account and cloud sync</h3><p>When you sign in with a configured Wordly account, your learning state is stored in your private Firestore account document. Guest mode keeps data only in this browser. Cloud sync requires the Firebase connection described in the setup guide.</p>
          <h3>Online word discovery</h3><p>Searching words or requesting new topic words sends those queries to Datamuse. Wordly can request definitions from the Free Dictionary API and Hindi translations from MyMemory. These services need an internet connection and may have their own limits. Their policies apply to the search text sent to them.</p>
          <h3>Microphone and speech</h3><p>Speaking practice asks for microphone access only when you tap the recording control. Voice recognition is provided by the browser's speech service; its handling of audio or transcripts is governed by your browser and device provider. Wordly does not keep a separate voice recording library.</p>
          <h3>Sharing</h3><p>Wordly only opens your device's sharing options or creates a shareable card when you choose a share action.</p>
          <h3>Deleting your data</h3><p>You can clear saved words or reset learning progress from Settings. Clearing the browser's site data can also remove all locally stored Wordly information.</p>
        </div>}
        {settingsDocument === "privacy-policy" && <div className="worldly-settings-panel worldly-policy-content">
          <p className="worldly-policy-lead">Wordly is designed as a local-first vocabulary learning app.</p>
          <h3>Information Wordly stores</h3><p>Wordly stores your display name, optional profile image, chosen learning interests, daily goal, saved and learned words, collections, review history, XP totals and XP award history, customisation preferences, widget configuration and notification preferences. Guest information stays in browser storage; signed-in information is also synchronised to the private account row in your connected Firebase project.</p>
          <h3>How information is used</h3><p>That information is used to personalise your word feed, calculate progress, manage revisions and remember your app settings on this device.</p>
          <h3>Word search and vocabulary providers</h3><p>When you search or request fresh vocabulary, Wordly sends the search term or selected topic to Datamuse to find candidate English words. Matching words may then be looked up through the Free Dictionary API for definitions and examples. English definitions may be sent to MyMemory to request Hindi translations. Hindi search terms may also be sent to MyMemory for English translation before searching. These services receive the relevant word, topic or text query, not your Firebase password. Their availability, data handling and usage limits are governed by their own policies. Online discovery requires an internet connection; the words already saved in Wordly remain available offline.</p>
          <h3>Word source credits</h3><p>Word discovery is powered by the <a href="https://www.datamuse.com/api/" target="_blank" rel="noreferrer">Datamuse API</a>. Definitions are requested from the <a href="https://dictionaryapi.dev/" target="_blank" rel="noreferrer">Free Dictionary API</a>. Hindi and English query translations are requested from <a href="https://mymemory.translated.net/" target="_blank" rel="noreferrer">MyMemory</a>.</p>
          <h3>Network services and permissions</h3><p>Signed-in accounts use Firebase Authentication and a private Firestore document for learning data. Android home-screen widgets and daily local notifications are handled on-device; notification permission is requested only when daily notifications are enabled. Speaking practice may use your browser's speech-recognition provider when you choose to use the microphone. Audio pronunciation uses your browser's text-to-speech feature.</p>
          <h3>Sharing and external links</h3><p>Sharing happens only after you tap a share control. Contacting support opens Gmail or your chosen mail handler; information you send by email is handled by your email provider.</p>
          <h3>Retention and deletion</h3><p>Guest learning information remains in this browser until you reset it or clear the browser's site data. Signed-in learning data is stored in your private Firebase account until you delete the account or remove the data. Export or backup is not automatic.</p>
          <h3>Contact</h3><p>Questions about privacy can be sent to <a href="mailto:contactus.sunyy@gmail.com">contactus.sunyy@gmail.com</a>.</p>
          <p className="worldly-policy-updated">Last updated: 8 December 2026</p>
        </div>}
        {settingsDocument === "terms" && <div className="worldly-settings-panel worldly-policy-content">
          <p className="worldly-policy-lead">By using Wordly, you agree to use the app responsibly for personal learning.</p>
          <h3>Learning content</h3><p>Definitions, translations, pronunciations and examples are provided for educational use. Language can vary by context and region, so check important meanings against trusted learning references.</p>
          <h3>Personal use</h3><p>Use the app and its learning content lawfully. Do not attempt to disrupt the app, interfere with other users or misuse any connected browser feature.</p>
          <h3>Your device data</h3><p>Guest progress is stored locally in this browser. Signed-in progress is also stored in your private account row. You are responsible for keeping your device and account secure; clearing site data may permanently remove guest progress, while signed-in cloud progress remains in your account.</p>
          <h3>Availability</h3><p>Features that rely on browser speech, microphone permissions, offline storage or sharing may vary by device and browser. Wordly may not be available without interruption.</p>
          <h3>Contact</h3><p>Questions about these terms can be sent to <a href="mailto:contactus.sunyy@gmail.com">contactus.sunyy@gmail.com</a>.</p>
          <p className="worldly-policy-updated">Last updated: 8 December 2026</p>
        </div>}
      </div>;
    }

    return <div className="worldly-section worldly-settings-page">
      <div className="worldly-settings-heading"><button className="worldly-settings-back" aria-label={settingsCategory ? "Back to settings categories" : "Back to profile"} onClick={pageBack}><ArrowLeft size={20} /></button><div><h1 className="worldly-page-heading">{pageTitle}</h1>{settingsCategory && <p className="worldly-kicker">SETTINGS CATEGORY</p>}</div></div>
      <label className="worldly-settings-search"><Search size={19} strokeWidth={1.9} aria-hidden="true" /><input aria-label="Search settings" placeholder="Search settings" value={settingsQuery} onChange={(event) => setSettingsQuery(event.target.value)} /></label>

      {!settingsCategory && <>
        <div className="worldly-settings-category-list">
          {categoryCards.map((item, index) => {
            const Icon = item.icon;
            return <button type="button" className={`worldly-settings-category-card worldly-settings-category-${index % 6}`} key={item.id} onClick={() => setSettingsCategory(item.id)}>
              <span className="worldly-settings-category-icon"><Icon size={21} strokeWidth={1.8} /></span>
              <span className="worldly-settings-category-copy"><strong>{item.title}</strong><small>{item.note}</small></span>
              <ChevronRight size={19} className="worldly-settings-category-arrow" />
            </button>;
          })}
        </div>
        {query && categoryCards.length === 0 && <div className="worldly-empty">No settings match “{settingsQuery}”. Try a setting name such as colour, font, goal, widget or notification.</div>}
        <p className="worldly-settings-version">WORDLY · VERSION {SETTINGS_VERSION}</p>
      </>}

      {settingsCategory === "account" && <section className="worldly-settings-group">
        <div className="worldly-settings-panel">
          {settingMatches("profile photo", "avatar", "display name", "profile") && <div className="worldly-settings-account-row"><label className="worldly-avatar worldly-settings-avatar" style={{ cursor: "pointer" }} aria-label="Change profile picture">{avatarPreview || app.avatar ? <img src={avatarPreview || app.avatar} alt="Profile preview" /> : (app.name || "W").slice(0, 1).toUpperCase()}<input type="file" accept="image/*" style={{ display: "none" }} onChange={(event) => { const file = event.target.files?.[0]; if (!file) return; const reader = new FileReader(); reader.onload = () => { const preview = typeof reader.result === "string" ? reader.result : ""; setAvatarPreview(preview); updateApp({ avatar: preview }); }; reader.readAsDataURL(file); }} /></label><div className="worldly-settings-account-copy"><strong>{app.name || "Word lover"}</strong><span>{authUser ? authUser.email : "Guest profile · This device"}</span></div></div>}
          {settingMatches("display name", "name") && <label className="worldly-settings-field worldly-account-input">Display name<input aria-label="Edit your name" maxLength={30} value={app.name} onChange={(event) => updateApp({ name: event.target.value })} /></label>}
          {settingMatches("learning level", "beginner", "intermediate", "advanced") && <div className="worldly-settings-row"><div><strong>Learning level</strong><span>Used to shape your word recommendations.</span></div><select aria-label="Learning level" value={app.level} onChange={(event) => updateApp({ level: event.target.value as Difficulty })}>{DIFFICULTIES.map((level) => <option key={level}>{level}</option>)}</select></div>}
          <div className="worldly-settings-subtitle worldly-settings-subtitle-spaced">Account access</div>
          {authUser ? <>
            <div className="worldly-account-status-row"><span className="worldly-account-status-dot" /><span><strong>Signed in</strong><small>{authUser.emailVerified ? "Email verified" : "Email confirmation may be pending"}</small></span></div>
            {settingMatches("email", "change email", "address") && <label className="worldly-settings-field worldly-account-input">Email address<input aria-label="Account email address" type="email" autoComplete="email" value={accountEmailDraft} onChange={(event) => setAccountEmailDraft(event.target.value)} /></label>}
            {settingMatches("email", "change email", "address") && <button type="button" className="worldly-settings-text-action worldly-settings-action-row" disabled={accountActionBusy || accountEmailDraft.trim().toLowerCase() === (authUser.email ?? "").toLowerCase()} onClick={() => void updateAccountEmail()}><span>Update email</span><ChevronRight size={18} /></button>}
            {settingMatches("password", "change password", "security") && <><label className="worldly-settings-field worldly-account-input">New password<input aria-label="New account password" type="password" autoComplete="new-password" minLength={8} placeholder="At least 8 characters" value={accountPasswordDraft} onChange={(event) => setAccountPasswordDraft(event.target.value)} /></label><button type="button" className="worldly-settings-text-action worldly-settings-action-row" disabled={accountActionBusy || accountPasswordDraft.length < 8} onClick={() => void updateAccountPassword()}><span>Change password</span><ChevronRight size={18} /></button></>}
            <div className="worldly-account-sync-card"><span><strong>Learning data sync</strong><small>{cloudSyncStatus === "saving" ? "Saving your latest progress…" : cloudSyncStatus === "synced" ? "Your latest progress is saved to your account" : cloudSyncStatus === "loading" ? "Loading your account data…" : cloudSyncStatus === "error" ? "Cloud connection needs attention" : "Cloud sync is not configured"}</small></span><span className={`worldly-account-sync-pill is-${cloudSyncStatus}`}>{cloudSyncStatus === "synced" ? "Synced" : cloudSyncStatus === "saving" ? "Saving" : cloudSyncStatus === "error" ? "Issue" : cloudSyncStatus === "loading" ? "Loading" : "Local"}</span></div>
            <button type="button" className="worldly-settings-text-action worldly-settings-action-row" disabled={accountActionBusy} onClick={() => void signOutAccount()}><span>Sign out of this account</span><ArrowRight size={18} /></button>
            <button type="button" className="worldly-settings-text-action worldly-settings-action-row worldly-account-danger" disabled={accountActionBusy} onClick={() => { setAccountMessage(""); setDeleteAccountDialogOpen(true); }}><span>Delete account and cloud data</span><X size={18} /></button>
          </> : <>
            <div className="worldly-account-sync-card"><span><strong>Guest mode</strong><small>Your current progress is saved only in this browser on this device.</small></span><span className="worldly-account-sync-pill is-disabled">Guest</span></div>
            <p className="worldly-settings-help-note">Connect Firebase to enable private accounts, cloud backups and cross-device learning sync. Your existing introduction questions remain part of the first account setup.</p>
            <button type="button" className="worldly-settings-text-action" onClick={() => { setGuestMode(false); try { window.localStorage.removeItem(GUEST_MODE_KEY); } catch { /* optional */ } }}>Open sign in / sign up <ArrowRight size={16} /></button>
          </>}
          {accountMessage && <p className="worldly-auth-message is-notice" role="status">{accountMessage}</p>}
        </div>
      </section>}

      {settingsCategory === "learning" && <section className="worldly-settings-group">
        <div className="worldly-settings-panel">
          {settingMatches("daily goal", "daily words", "remembered", "goal", "known") && <><div className="worldly-settings-subtitle">Daily goal</div><div className="worldly-settings-row"><div><strong>Words to discover each day</strong><span>Choose how many different Home words you want to discover each day.</span></div><input aria-label="Daily word goal" type="number" inputMode="numeric" min={1} max={40} step={1} value={Math.min(40, app.dailyGoal)} onChange={(event) => { const value = Number(event.target.value); if (Number.isFinite(value)) { updateApp({ dailyGoal: Math.max(1, Math.min(40, Math.trunc(value))) }); goalCompletionShownFor.current = null; setDailyGoalCompleteOpen(false); } }} /></div><p className="worldly-settings-help-note"><strong>How the counter works:</strong> Each different Home word counts once when it becomes the active word on your screen. Scrolling forward or back to a word you already viewed does not add another point. The Known button is separate from this goal.</p></>}
          {settingMatches("word display", "hindi", "pronunciation", "examples", "synonyms", "antonyms", "haptics", "vibration") && <><div className="worldly-settings-subtitle worldly-settings-subtitle-spaced">Word display & feedback</div>{preferenceLabels.filter(([key, label, note]) => settingMatches(label, note, key)).map(([key, label, note]) => <SettingRow key={key} title={label} note={note} toggle={app.preferences[key]} onToggle={() => { giveHaptic("selection"); updateApp({ preferences: { ...app.preferences, [key]: !app.preferences[key] } }); }} />)}</>}
          {settingMatches("interests", "learning purpose", "focus", "topics") && <><div className="worldly-settings-subtitle worldly-settings-subtitle-spaced">Interests & learning purpose</div><div className="worldly-tag-row worldly-settings-tags">{app.interests.map((interest) => <span className="worldly-tag" key={interest}>{interest}</span>)}{(app.learningFocus ?? []).map((focus) => <span className="worldly-tag worldly-tag-muted" key={focus}>{focus}</span>)}</div><button className="worldly-settings-text-action" onClick={() => { setSelectedCategories(app.interests); setSelectedFocus(app.learningFocus ?? []); setModal("interests"); }}>Edit interests and learning purpose <ChevronRight size={16} /></button></>}
        </div>
      </section>}

      {settingsCategory === "widget" && <section className="worldly-settings-group">
        <div className="worldly-settings-panel worldly-widget-settings">
          <div className="worldly-settings-subtitle">Add to your home screen</div>
          <p className="worldly-setting-note">Keep one calm vocabulary discovery outside the app. Android refreshes the widget from the word data stored on this device.</p>
          <button type="button" className="worldly-widget-add-button" onClick={() => { giveHaptic("light"); void addWidgetToHomeScreen(); }} disabled={widgetPinBusy}>
            <span className="worldly-widget-add-icon"><Smartphone size={19} /></span>
            <span><strong>{widgetPinBusy ? "Opening Android…" : widgetAlreadyAdded ? "Add another Wordly widget" : "Add Wordly to home screen"}</strong><small>{widgetAlreadyAdded ? "A Wordly widget is already installed." : "Android will ask you to confirm placement."}</small></span>
            <ChevronRight size={18} />
          </button>
          {widgetStatus && <p className="worldly-settings-help-note" role="status">{widgetStatus}</p>}
          <div className={`worldly-widget-preview is-${app.widgetBackground} is-${app.widgetTheme}`}>
            <div className="worldly-widget-preview-top"><span>WORDLY · WORD OF THE DAY</span>{app.widgetShowDate && <small>{new Date().toLocaleDateString(undefined, { month: "short", day: "numeric" })}</small>}</div>
            <strong className={`size-${app.widgetTextSize}`}>{wordOfTheDay.word}</strong>
            {app.widgetContent !== "word" && <p>{wordOfTheDay.english}</p>}
            {app.widgetContent === "example" && <small className="worldly-widget-preview-example">“{wordOfTheDay.example || "A new word, ready for your day."}”</small>}
            <div className="worldly-widget-preview-footer"><span>one word at a time</span><span>↗</span></div>
          </div>
          <div className="worldly-settings-subtitle worldly-settings-subtitle-spaced">Widget appearance</div>
          <div className="worldly-settings-row"><div><strong>Card background</strong><span>Choose a quiet colour for the launcher card.</span></div><select aria-label="Widget card background" value={app.widgetBackground} onChange={(event) => { giveHaptic("selection"); updateApp({ widgetBackground: event.target.value as AppState["widgetBackground"] }); }}><option value="paper">Warm paper</option><option value="midnight">Midnight</option><option value="lavender">Lavender</option><option value="sage">Soft sage</option><option value="blush">Blush</option></select></div>
          <div className="worldly-settings-row"><div><strong>Content to show</strong><span>Keep it minimal or include an example.</span></div><select aria-label="Widget content" value={app.widgetContent} onChange={(event) => { giveHaptic("selection"); updateApp({ widgetContent: event.target.value as AppState["widgetContent"] }); }}><option value="word">Word only</option><option value="meaning">Word + meaning</option><option value="example">Word + meaning + example</option></select></div>
          <div className="worldly-settings-row"><div><strong>Text size</strong><span>Adjust the word size on your widget.</span></div><select aria-label="Widget text size" value={app.widgetTextSize} onChange={(event) => { giveHaptic("selection"); updateApp({ widgetTextSize: event.target.value as AppState["widgetTextSize"] }); }}><option value="small">Small</option><option value="medium">Medium</option><option value="large">Large</option></select></div>
          <div className="worldly-settings-row"><div><strong>Widget theme</strong><span>Follow your phone or force light or dark.</span></div><select aria-label="Widget theme" value={app.widgetTheme} onChange={(event) => { giveHaptic("selection"); updateApp({ widgetTheme: event.target.value as AppState["widgetTheme"] }); }}><option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option></select></div>
          <SettingRow title="Show date label" note="Show today's date in the top corner of the widget." toggle={app.widgetShowDate} onToggle={() => { giveHaptic("selection"); updateApp({ widgetShowDate: !app.widgetShowDate }); }} />
          <p className="worldly-settings-help-note">Changes are saved to this profile and pushed to every Wordly widget on this device.</p>
        </div>
      </section>}

      {settingsCategory === "notification" && <section className="worldly-settings-group">
        <div className="worldly-settings-panel worldly-notification-settings">
          <div className="worldly-settings-subtitle">Daily word notification</div>
          <SettingRow title="Daily word notifications" note="Receive one minimal curiosity prompt on this device each scheduled day." toggle={app.notificationEnabled} onToggle={() => { giveHaptic("selection"); updateApp({ notificationEnabled: !app.notificationEnabled }); notificationScheduleKey.current = ""; }} />
          <div className="worldly-settings-row"><div><strong>Notification time</strong><span>Choose when Wordly should send the prompt.</span></div><input aria-label="Daily notification time" type="time" value={app.notificationTime} onChange={(event) => { updateApp({ notificationTime: event.target.value || "08:00" }); notificationScheduleKey.current = ""; }} /></div>
          <div className="worldly-settings-row"><div><strong>Question style</strong><span>Choose the curiosity prompt shown above the word.</span></div><select aria-label="Notification question style" value={app.notificationType} onChange={(event) => { giveHaptic("selection"); updateApp({ notificationType: event.target.value as NotificationType }); notificationScheduleKey.current = ""; }}><option value="mixed">A mix of question types</option><option value="meaning">Word meaning</option><option value="usage">Real-life usage</option><option value="comparison">Word comparison</option></select></div>
          <div className="worldly-settings-row"><div><strong>Frequency</strong><span>Pick the days when Wordly can notify you.</span></div><select aria-label="Notification frequency" value={app.notificationFrequency} onChange={(event) => { giveHaptic("selection"); updateApp({ notificationFrequency: event.target.value as NotificationFrequency }); notificationScheduleKey.current = ""; }}><option value="daily">Every day</option><option value="weekdays">Weekdays</option><option value="weekends">Weekends</option></select></div>
          <SettingRow title="Include the meaning" note="Off by default so the notification stays clean and curious." toggle={app.notificationShowMeaning} onToggle={() => { giveHaptic("selection"); updateApp({ notificationShowMeaning: !app.notificationShowMeaning }); notificationScheduleKey.current = ""; }} />
          <button type="button" className="worldly-settings-text-action worldly-notification-apply" onClick={() => { notificationScheduleKey.current = ""; const candidates = [wordOfTheDay, ...wordCatalogue.filter((word) => !(app.discovered ?? []).includes(word.id))].filter((word, index, list) => list.findIndex((candidate) => candidate.id === word.id) === index).slice(0, 300).map((word) => ({ id: word.id, word: word.word, english: word.english, hindi: word.hindi, synonyms: word.synonyms })); void scheduleDailyCuriosityNotifications({ enabled: app.notificationEnabled, time: app.notificationTime, type: app.notificationType, frequency: app.notificationFrequency, showMeaning: app.notificationShowMeaning }, candidates, learnerProfileId || "guest").then((result) => { const message = result.ok ? (app.notificationEnabled ? `${result.count} daily notifications scheduled.` : "Notifications are off.") : result.reason ?? "Notification setup failed."; setNotificationStatus(message); setToast(message); }); }}>Apply notification settings <CalendarClock size={16} /></button>
          {notificationStatus && <p className="worldly-settings-help-note" role="status">{notificationStatus}</p>}
          <p className="worldly-settings-help-note">Android controls the notification shade's final card styling. Wordly keeps its own notification content to a short question and one word, without images or clutter. Notifications need device permission and scheduled delivery may be delayed by battery restrictions.</p>
        </div>
      </section>}

      {settingsCategory === "appearance" && <section className="worldly-settings-group">
        <div className="worldly-settings-panel worldly-customisation-panel">
          {settingMatches("theme mode", "system", "light mode", "dark mode") && <><div className="worldly-settings-subtitle">App mode</div><p className="worldly-setting-note">System follows your phone's light or dark setting.</p><div className="worldly-theme-options"><button className="worldly-theme-option" aria-pressed={app.theme === "system"} onClick={() => updateApp({ theme: "system" })}><Monitor size={22} /><span>System</span></button><button className="worldly-theme-option" aria-pressed={app.theme === "light"} onClick={() => updateApp({ theme: "light" })}><Sun size={22} /><span>Light</span></button><button className="worldly-theme-option" aria-pressed={app.theme === "dark"} onClick={() => updateApp({ theme: "dark" })}><Moon size={22} /><span>Dark</span></button></div></>}
          {settingMatches("reel background", "background", "reel", ...REEL_BACKGROUNDS.map((item) => item.terms)) && <><div className="worldly-settings-subtitle worldly-settings-subtitle-spaced">Reel background</div><p className="worldly-setting-note">Choose a calm reading surface for the Home word feed.</p><div className="worldly-swatch-grid worldly-background-swatches">{REEL_BACKGROUNDS.map((item) => <button type="button" className="worldly-swatch-option" aria-pressed={(app.reelBackground ?? "paper") === item.id} key={item.id} onClick={() => updateApp({ reelBackground: item.id })}><span className="worldly-background-swatch" style={{ background: item.swatch }} /><strong>{item.label}</strong>{app.reelBackground === item.id && <Check size={15} />}</button>)}</div></>}
          {settingMatches("accent colour", "accent color", "colour theme", "color theme", "theme colour", "theme color", ...ACCENT_THEMES.map((item) => item.terms)) && <><div className="worldly-settings-subtitle worldly-settings-subtitle-spaced">Accent colour</div><p className="worldly-setting-note">A single accent colour is used across buttons, highlights and navigation.</p><div className="worldly-swatch-grid worldly-accent-swatches">{ACCENT_THEMES.map((item) => <button type="button" className="worldly-accent-option" aria-pressed={(app.accentTheme ?? "violet") === item.id} key={item.id} onClick={() => updateApp({ accentTheme: item.id })}><span className="worldly-accent-dot" style={{ background: item.swatch }} />{item.label}{app.accentTheme === item.id && <Check size={14} />}</button>)}</div></>}
          {settingMatches("font", "fonts", "typography", ...FONT_STYLES.map((item) => item.label)) && <><div className="worldly-settings-subtitle worldly-settings-subtitle-spaced">Font style</div><div className="worldly-font-choice-list">{FONT_STYLES.map((item) => <button type="button" className="worldly-font-choice" aria-pressed={(app.fontStyle ?? "editorial") === item.id} key={item.id} onClick={() => updateApp({ fontStyle: item.id })}><span style={{ fontFamily: item.word }}>{item.sample}</span><strong>{item.label}</strong>{app.fontStyle === item.id && <Check size={16} />}</button>)}</div></>}
          {settingMatches("text size", "small", "medium", "large", "reading size") && <><div className="worldly-settings-subtitle worldly-settings-subtitle-spaced">Text size</div><div className="worldly-text-size-options">{TEXT_SIZE_OPTIONS.map((item) => <button type="button" className="worldly-text-size-option" aria-pressed={(app.textSize ?? "medium") === item.id} key={item.id} onClick={() => updateApp({ textSize: item.id })}><strong>{item.label}</strong><small>{item.note}</small></button>)}</div></>}
        </div>
      </section>}

      {settingsCategory === "offline" && <section className="worldly-settings-group"><div className="worldly-settings-panel">
        <p className="worldly-setting-note worldly-settings-intro">Save the app shell and vocabulary packs on this device. Offline availability depends on browser storage and service-worker support.</p>
        <div className="worldly-offline-pack-list">{VOCABULARY_CATEGORIES.map((category) => { const selected = offlineCategories.includes(category.name); const saved = (app.offlinePacks ?? []).includes(category.name); return <label className="worldly-offline-pack" key={category.name}><input type="checkbox" checked={selected} onChange={() => setOfflineCategories((current) => selected ? current.filter((name) => name !== category.name) : [...current, category.name])} /><span><strong>{category.name}</strong><small>{wordCatalogue.filter((word) => word.category === category.name).length} words {saved ? "· saved" : ""}</small></span></label>; })}</div>
        <Button className="w-full rounded-full" disabled={offlineSaving} onClick={() => void saveOfflineLearning()}>{offlineSaving ? "Saving offline packs…" : <><Download size={16} className="mr-2" />Save selected packs offline</>}</Button>
        <p className="worldly-kicker">{(app.offlinePacks ?? []).length} of {VOCABULARY_CATEGORIES.length} packs saved on this device</p>
        <div className="worldly-settings-subtitle worldly-settings-subtitle-spaced">Storage maintenance</div>
        <SettingRow title="Clear app cache" note="Remove cached app files only. Your account and learning progress stay safe." onClick={() => void clearAppCache()} trailing={<span className="worldly-setting-trailing">{cacheClearing ? "Clearing…" : <><span>Clear</span><ChevronRight size={17} /></>}</span>} />
      </div></section>}

      {settingsCategory === "privacy" && <section className="worldly-settings-group"><div className="worldly-settings-panel">
        {settingMatches("data safety", "microphone", "speech", "sharing", "local storage", "device") && <SettingRow title="Data safety" note="See what stays on your device and how browser features work." onClick={() => setSettingsDocument("data-safety")} trailing={<ChevronRight size={17} />} />}
        {settingMatches("privacy policy", "privacy", "stored data") && <SettingRow title="Privacy policy" note="What Wordly stores and how it is used." onClick={() => setSettingsDocument("privacy-policy")} trailing={<ChevronRight size={17} />} />}
        {settingMatches("terms", "conditions", "use") && <SettingRow title="Terms & conditions" note="The rules for using Wordly and its learning content." onClick={() => setSettingsDocument("terms")} trailing={<ChevronRight size={17} />} />}
        {settingMatches("clear saved words", "bookmarks", "saved") && <SettingRow title="Clear saved words" note="Remove your bookmarks from this device." onClick={() => setModal("clear-saved")} trailing={<ChevronRight size={17} />} />}
        {settingMatches("reset learning progress", "reset", "progress", "history") && <SettingRow title="Reset learning progress" note="Clear learned words and learning history." onClick={() => setModal("reset")} trailing={<ChevronRight size={17} />} />}
        {settingMatches("reset introduction", "onboarding", "tour") && <SettingRow title="Reset introduction answers" note="Choose your learning path again." onClick={() => setModal("reset-onboarding")} trailing={<ChevronRight size={17} />} />}
      </div></section>}

      {settingsCategory === "about" && <section className="worldly-settings-group"><div className="worldly-settings-panel worldly-about-panel">
        <div className="worldly-about-mark"><Sparkles size={24} /></div><strong className="worldly-about-name">worldly</strong><span className="worldly-about-version">Version {SETTINGS_VERSION}</span>
        {settingMatches("about", "version", "app information") && <SettingRow title="About Wordly" note="One word at a time · A personal vocabulary companion." onClick={() => setModal("about")} trailing={<ChevronRight size={17} />} />}
        {settingMatches("contact", "support", "gmail", "email") && <a className="worldly-settings-contact" href="https://mail.google.com/mail/?view=cm&fs=1&to=contactus.sunyy%40gmail.com&su=Wordly%20Support" target="_blank" rel="noreferrer"><span className="worldly-settings-contact-icon"><Mail size={18} /></span><span><strong>Contact us</strong><small>Write to contactus.sunyy@gmail.com</small></span><ChevronRight size={18} /></a>}
        {settingMatches("replay introduction", "tour", "how it works") && <SettingRow title="Replay the introduction" note="Review how the word feed works." onClick={startTutorial} trailing={<ChevronRight size={17} />} />}
      </div></section>}

      {settingsCategory && <p className="worldly-settings-version">WORDLY · VERSION {SETTINGS_VERSION}</p>}
      {settingsCategory && query && <div className="worldly-settings-search-clear"><button type="button" onClick={() => setSettingsQuery("")}>Clear search</button></div>}
    </div>;
  }

  function renderModals() {
    const usageDetails = modalWord ? getWordUsageDetails(modalWord.id) : null;
    const modalMastery = modalWord ? getMasteryLevel(app.recallStats?.[modalWord.id]) : "New";
    if (modalWord) return <Modal onClose={() => setModalWord(null)} title={modalWord.word}>
      <div className="worldly-tag-row"><span className="worldly-tag">{modalWord.difficulty}</span><span className="worldly-tag">{modalWord.category}</span><span className="worldly-tag">Mastery · {modalMastery}</span></div>{app.preferences.pronunciation && <p className="worldly-pronounce" style={{ marginTop: 15 }}>{modalWord.pronunciation}</p>}<p style={{ margin: "10px 0", color: "var(--foreground)", fontSize: 16, lineHeight: 1.6 }}>{modalWord.english}</p>{app.preferences.hindi && <p lang="hi">{modalWord.hindi || "हिंदी अर्थ अभी उपलब्ध नहीं है।"}</p>}{app.preferences.examples && (modalWord.example ? <blockquote className="worldly-example">“{modalWord.example}”</blockquote> : <p className="worldly-modal-body">No example is available yet.</p>)}{(app.preferences.synonyms || app.preferences.antonyms) && <div style={{ marginTop: 17 }}>{app.preferences.synonyms && <><p className="worldly-kicker" style={{ marginBottom: 8 }}>SIMILAR</p><div className="worldly-tag-row">{modalWord.synonyms.map((word) => <span key={word} className="worldly-tag">{word}</span>)}</div></>}{app.preferences.antonyms && <><p className="worldly-kicker" style={{ margin: "14px 0 8px" }}>OPPOSITE</p><div className="worldly-tag-row">{modalWord.antonyms.map((word) => <span key={word} className="worldly-tag">{word}</span>)}</div></>}</div>}
      {usageDetails && <section className="worldly-usage-details">
        <h3>Real-life usage</h3>
        <div><strong>Common combinations</strong><div className="worldly-tag-row">{usageDetails.collocations.map((item) => <span className="worldly-tag" key={item}>{item}</span>)}</div></div>
        <div><strong>Word forms</strong><p>{usageDetails.forms.join(" · ")}</p></div>
        <div><strong>Where it fits</strong><p>{usageDetails.register}</p></div>
        <div className="worldly-usage-mistake"><strong>Common mistake</strong><p>{usageDetails.commonMistake}</p></div>
      </section>}
      <div className="worldly-word-action-row"><Button className={`worldly-word-action-icon ${app.saved.includes(modalWord.id) ? "is-active" : ""}`} aria-label={app.saved.includes(modalWord.id) ? "Remove from saved words" : "Save word"} title={app.saved.includes(modalWord.id) ? "Remove from saved words" : "Save word"} onClick={() => toggleSaved(modalWord)}><Bookmark size={21} fill={app.saved.includes(modalWord.id) ? "currentColor" : "none"} /></Button><Button variant="outline" aria-label="Hear pronunciation" title="Hear pronunciation" className="worldly-word-action-icon" onClick={() => speakWord(modalWord)}><Volume2 size={21} /></Button><Button variant="outline" aria-label={app.learned.includes(modalWord.id) ? "Move to revision" : "Mark as learned"} title={app.learned.includes(modalWord.id) ? "Move to revision" : "Mark as learned"} className={`worldly-word-action-icon ${app.learned.includes(modalWord.id) ? "is-active" : ""}`} onClick={() => app.learned.includes(modalWord.id) ? unmarkLearned(modalWord) : recordLearned(modalWord)}><Check size={21} /></Button><Button variant="outline" aria-label="Share this word" title="Share this word" className="worldly-word-action-icon" onClick={() => { setShareWord(modalWord); setModalWord(null); setModal("share"); }}><Share2 size={21} /></Button></div><Button variant="outline" className="worldly-word-collection-button" onClick={() => { setCollectionWordId(modalWord.id); setCollectionName(""); setModalWord(null); setModal("collection"); }}><FolderHeart size={19} />Add to collection</Button>
    </Modal>;
    if (!modal) return null;
    if (modal === "share" && shareWord) return <Modal title="A word worth sharing" onClose={() => setModal(null)}><div className="worldly-daily-word"><p className="worldly-kicker">TODAY'S LITTLE DISCOVERY</p><p className="worldly-word-row-name" style={{ marginTop: 5 }}>{shareWord.word}</p><p className="worldly-word-row-meaning">{shareWord.english}</p><p className="worldly-kicker" style={{ marginTop: 8 }}>{shareWord.pronunciation}</p></div><p className="worldly-modal-body" style={{ marginTop: 13 }}>“{shareWord.example}”</p><Button className="mt-3 w-full rounded-full" onClick={() => { const text = `${shareWord.word} ${shareWord.pronunciation} — ${shareWord.english} | worldly`; if (navigator.share) void navigator.share({ title: `A worldly word: ${shareWord.word}`, text }).catch(() => undefined); else void navigator.clipboard?.writeText(text).then(() => setToast("Word copied to your clipboard"), () => setToast("Here's a word to share: " + shareWord.word)); setModal(null); }}><Share2 size={16} className="mr-2" />Share this word</Button><Button variant="outline" className="mt-2 w-full rounded-full" onClick={() => { void createShareCard(shareWord); setModal(null); }}><Sparkles size={16} className="mr-2" />Create shareable image card</Button></Modal>;
    if (modal === "rename-collection") return <Modal title="Rename collection" onClose={() => setModal(null)}><label style={{ display: "block", margin: "8px 0", fontSize: 14, fontWeight: 550 }}>Collection name</label><input aria-label="New collection name" value={collectionDraft} onChange={(event) => setCollectionDraft(event.target.value)} style={{ width: "100%", height: 48, padding: "0 14px", border: "1px solid var(--border)", borderRadius: 13, color: "var(--foreground)", background: "var(--card)", font: "inherit", fontSize: 15 }} /><Button className="mt-4 w-full rounded-full" onClick={() => renameCollection(collectionName, collectionDraft)}>Save name</Button></Modal>;
    if (modal === "delete-collection") return <Modal title="Delete this collection?" onClose={() => setModal(null)}><p className="worldly-modal-body">Only the collection and its grouping will be deleted. Your saved words and learning history will remain untouched.</p><div style={{ display: "flex", gap: 9, marginTop: 20 }}><Button className="flex-1 rounded-full" variant="outline" onClick={() => setModal(null)}>Keep collection</Button><Button className="flex-1 rounded-full" variant="destructive" onClick={() => deleteCollection(collectionName)}>Delete</Button></div></Modal>;
    if (modal === "interests") return <Modal title="Personalise your word feed" onClose={() => setModal(null)}><p className="worldly-modal-body">Choose the reasons and topics Wordly should prioritise.</p><p className="worldly-kicker" style={{ marginTop: 18 }}>YOUR PURPOSE</p><div className="worldly-onboard-choice-list worldly-modal-choice-list">{LEARNING_FOCI.map((focus) => <button key={focus} className="worldly-option-card" aria-pressed={selectedFocus.includes(focus)} onClick={() => setSelectedFocus((current) => current.includes(focus) ? current.filter((item) => item !== focus) : [...current, focus])}><span className="worldly-option-label">{focus}</span><span className="worldly-choice-dot" /></button>)}</div><p className="worldly-kicker" style={{ marginTop: 18 }}>TOPICS</p><div className="worldly-onboard-category-grid worldly-modal-category-grid">{VOCABULARY_CATEGORIES.map((category) => { const selected = selectedCategories.includes(category.name); const Icon = CATEGORY_ICONS[category.icon] ?? Sparkles; return <button key={category.name} className="worldly-option-card worldly-onboard-category" aria-pressed={selected} onClick={() => setSelectedCategories((current) => selected ? current.filter((name) => name !== category.name) : [...current, category.name])}><span className="worldly-category-mark"><Icon size={18} /></span><span className="worldly-onboard-category-copy"><strong>{category.name}</strong><small>{category.count}</small></span><span className="worldly-choice-dot" /></button>; })}</div><Button className="mt-5 w-full rounded-full" onClick={() => { updateApp({ interests: selectedCategories.length ? selectedCategories : app.interests, learningFocus: selectedFocus.length ? selectedFocus : app.learningFocus }); setModal(null); setToast("Your learning path is updated"); }}>Save changes</Button></Modal>;
    if (modal === "collection") return <Modal title={collectionWordId ? "Add to a collection" : "Create a collection"} onClose={() => { setModal(null); setCollectionWordId(null); }}><p className="worldly-modal-body">{collectionWordId ? `Choose where “${wordCatalogue.find((word) => word.id === collectionWordId)?.word ?? "this word"}” should live.` : "Make a small, personal shelf for words you want to keep together."}</p>{collectionWordId && <div style={{ display: "grid", gap: 7, marginTop: 15 }}>{Object.entries(app.collections).map(([name, ids]) => <button key={name} className="worldly-collection-chip" onClick={() => addWordToCollection(name, collectionWordId)}><span><span className="worldly-card-title" style={{ display: "block" }}>{name}</span><span className="worldly-kicker">{ids.length} {ids.length === 1 ? "word" : "words"}</span></span><Plus size={20} /></button>)}</div>}<label style={{ display: "block", margin: "18px 0 7px", fontSize: 14, fontWeight: 550 }}>New collection name</label><input aria-label="New collection name" value={collectionName} onChange={(event) => setCollectionName(event.target.value)} style={{ width: "100%", height: 48, padding: "0 14px", border: "1px solid var(--border)", borderRadius: 13, color: "var(--foreground)", background: "var(--card)", font: "inherit", fontSize: 15 }} /><Button className="mt-4 w-full rounded-full" onClick={() => createCollection(collectionName, collectionWordId)}>{collectionWordId ? "Create and add word" : "Create collection"}</Button></Modal>;
    if (modal === "about") return <Modal title="A little about worldly" onClose={() => setModal(null)}><div className="worldly-brand" style={{ fontSize: 24 }}><span className="worldly-brand-mark"><Sparkles size={17} /></span>worldly</div><p className="worldly-modal-body" style={{ marginTop: 13 }}>Scroll Less. Know More. Tiny, lovely discoveries to make English feel more like yours.</p><p className="worldly-modal-body" style={{ marginTop: 10 }}>Guest learning stays on this device; signed-in progress syncs to your private account. worldly · version {SETTINGS_VERSION}</p><Button className="mt-5 w-full rounded-full" onClick={() => setModal(null)}>Lovely</Button></Modal>;
    return <Modal title={modal === "clear-saved" ? "Clear all saved words?" : modal === "reset-onboarding" ? "Reset onboarding?" : "Reset your progress?"} onClose={() => setModal(null)}><p className="worldly-modal-body">{modal === "clear-saved" ? "This removes your bookmarks from this device. Your learning progress stays as it is." : modal === "reset-onboarding" ? "You'll go through the setup questions again. Your saved words and learning history will stay on this device." : "This will clear your saved words, learning progress, collections and preferences on this device, then take you back to the start."}</p><div style={{ display: "flex", gap: 9, marginTop: 20 }}><Button className="flex-1 rounded-full" variant="outline" onClick={() => setModal(null)}>Keep everything</Button><Button className="flex-1 rounded-full" variant="destructive" onClick={() => {
      if (modal === "clear-saved") { updateApp({ saved: [] }); setToast("Saved words cleared"); }
      else if (modal === "reset-onboarding") { setOnboarded(false); setOnboardStep(0); setNameInput(app.name); setSelectedCategories(app.interests); setSelectedFocus(app.learningFocus ?? DEFAULT_STATE.learningFocus); setSelectedStruggles(app.struggles ?? []); setSelectedLearningStyle(app.learningStyle ?? []); setSelectedWordNeeds(app.wordNeeds ?? []); setLevelAnswers({ reluctant: "", meticulous: "" }); setDailyGoal(app.dailyGoal); setOnboardPrefs(app.preferences); try { window.localStorage.removeItem(getOnboardingStorageKey(authUser?.uid ?? "guest")); } catch { /* no-op */ } setToast("Let's update your learning setup"); }
      else { updateApp({ ...DEFAULT_STATE, theme: app.theme }); setOnboarded(false); setOnboardStep(0); setNameInput(""); setSelectedCategories([]); setSelectedFocus([]); setSelectedStruggles([]); setSelectedLearningStyle([]); setSelectedWordNeeds([]); setLevelAnswers({ reluctant: "", meticulous: "" }); setDailyGoal(DEFAULT_STATE.dailyGoal); setOnboardPrefs(DEFAULT_STATE.preferences); try { window.localStorage.removeItem(getOnboardingStorageKey(authUser?.uid ?? "guest")); window.localStorage.removeItem(getTutorialStorageKey(authUser?.uid ?? "guest")); } catch { /* no-op */ } setToast("Back to a fresh start"); }
      setModal(null);
    }}>Yes, reset</Button></div></Modal>;
  }

  const isDarkAppearance = app.theme === "dark" || (app.theme === "system" && systemDark);
  const selectedAccent = ACCENT_THEMES.find((item) => item.id === app.accentTheme) ?? ACCENT_THEMES[0]!;
  const selectedReelBackground = REEL_BACKGROUNDS.find((item) => item.id === app.reelBackground) ?? REEL_BACKGROUNDS[0]!;
  const selectedFontStyle = FONT_STYLES.find((item) => item.id === app.fontStyle) ?? FONT_STYLES[0]!;
  const appStyle = {
    "--worldly-accent": isDarkAppearance ? selectedAccent.dark : selectedAccent.light,
    "--worldly-accent-soft": isDarkAppearance ? selectedAccent.softDark : selectedAccent.softLight,
    "--worldly-accent-foreground": isDarkAppearance ? "#261E2D" : "#FFFFFF",
    "--worldly-reel-bg": isDarkAppearance ? selectedReelBackground.dark : selectedReelBackground.light,
    "--worldly-word-font": selectedFontStyle.word,
    "--font-display": selectedFontStyle.display,
    "--font-sans": selectedFontStyle.body,
  } as unknown as React.CSSProperties;

  const applyAvailableAppUpdate = () => {
    if (isNativeWordly()) {
      if (!nativeUpdateInfo) {
        setAppUpdateAvailable(false);
        return;
      }
      setAppUpdateApplying(true);
      void downloadAndInstallNativeUpdate(nativeUpdateInfo.apkUrl).then((result) => {
        setAppUpdateApplying(false);
        if (result.permissionRequired) {
          setToast("Allow Wordly to install updates in Android settings, then tap Download update again.");
          return;
        }
        if (result.installerOpened) {
          setAppUpdateAvailable(false);
          setToast("Android's installer is ready. Confirm the update there to finish.");
        }
      }).catch((error: unknown) => {
        setAppUpdateApplying(false);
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

  const dismissAppUpdate = () => {
    if (isNativeWordly()) {
      nativeUpdateDismissedVersionRef.current = nativeUpdateInfo?.versionCode ?? null;
    } else {
      updatePromptDismissedRef.current = true;
    }
    setAppUpdateAvailable(false);
  };

  if (!splashDone || !ready || !authReady || (authUser && !accountDataLoaded)) return <SplashScreen />;

  if (!authUser && !guestMode) return <div className="worldly-app worldly-auth-app" style={appStyle} data-accent={app.accentTheme ?? "violet"}>
    <AuthScreen onGuest={() => { try { window.localStorage.setItem(GUEST_MODE_KEY, "yes"); } catch { /* in-memory guest mode still works */ } setGuestMode(true); setAccountDataLoaded(true); setLearnerProfileId(getOrCreateLearnerId()); }} />
    {accountMessage && <p className="worldly-auth-message is-notice" role="status">{accountMessage}</p>}
    {appUpdateAvailable && <AppUpdatePrompt updating={appUpdateApplying} nativeUpdate={isNativeWordly() ? nativeUpdateInfo : null} onUpdate={applyAvailableAppUpdate} onLater={dismissAppUpdate} />}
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
    {appUpdateAvailable && <AppUpdatePrompt updating={appUpdateApplying} nativeUpdate={isNativeWordly() ? nativeUpdateInfo : null} onUpdate={applyAvailableAppUpdate} onLater={dismissAppUpdate} />}
  </div>;

  return <div className="worldly-app" style={appStyle} data-worldly-tutorial={tutorial ? String(tutorialStep) : undefined} data-accent={app.accentTheme ?? "violet"} data-text-size={app.textSize ?? "medium"} data-reel-background={app.reelBackground ?? "paper"}>
    <div className="worldly-shell">
      <main
        ref={mainContentRef}
        className={`worldly-main ${tab === "Home" ? "worldly-main-feed" : ""} ${refreshingPage === tab && tab !== "Home" ? "worldly-main-refreshing" : ""}`}
        key={tab}
        onScroll={(event) => { nestedScrollPositions.current.set(nestedViewKey, event.currentTarget.scrollTop); }}
        onTouchStart={tab === "Home" ? undefined : handlePageTouchStart}
        onTouchEnd={tab === "Home" ? undefined : handlePageTouchEnd}
      >
        {refreshingPage === tab && tab !== "Home" && (
          <div className="worldly-page-refresh-indicator" role="status" aria-live="polite">
            <span className="worldly-refresh-spinner" aria-hidden="true" />
            <span>Refreshing</span>
          </div>
        )}
        {tab === "Home" ? renderHome() : tab === "Explore" ? renderExplore() : tab === "Practice" ? renderPracticeSafely() : renderProfile()}
      </main>
    </div>
    <nav className="worldly-nav" aria-label="Main navigation">
      <div className="worldly-nav-track" ref={navTrackRef}>
        <span className="worldly-nav-indicator" ref={navIndicatorRef} aria-hidden="true" />
        {(["Home", "Explore", "Practice", "Profile"] as MainTab[]).map((item) => {
          const Icon = item === "Home" ? House : item === "Explore" ? Compass : item === "Practice" ? BookOpenCheck : UserRound;
          return <button type="button" key={item} className="worldly-nav-item" aria-label={item} aria-current={tab === item ? "page" : undefined} onClick={() => selectTab(item)}>
            <span className="worldly-nav-icon"><Icon size={23} strokeWidth={tab === item ? 2.15 : 1.8} /></span>
          </button>;
        })}
      </div>
    </nav>
    {tab !== "Home" && showScrollTop && <button className="worldly-scroll-top" type="button" aria-label="Scroll to top" title="Back to top" onClick={scrollToPageTop}><ArrowUp size={21} strokeWidth={2.1} /></button>}
    {renderStreakSheet()}
    {widgetWelcomeOpen && <div className="worldly-widget-welcome-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setWidgetWelcomeOpen(false); }}>
      <section className="worldly-widget-welcome-card" role="dialog" aria-modal="true" aria-labelledby="worldly-widget-welcome-title">
        <div className="worldly-widget-welcome-mark"><Smartphone size={23} /></div>
        <p className="worldly-kicker">A LITTLE WORD, RIGHT ON YOUR HOME SCREEN</p>
        <h2 id="worldly-widget-welcome-title">Meet your Wordly widget.</h2>
        <p>See today's word at a glance. Choose its look and content in Settings → Widget, and every change will sync to the widget on this phone.</p>
        <div className="worldly-widget-welcome-preview"><span>WORDLY · WORD OF THE DAY</span><strong>{wordOfTheDay.word}</strong><small>{wordOfTheDay.english}</small></div>
        <button type="button" className="worldly-widget-welcome-primary" onClick={() => { setWidgetWelcomeOpen(false); void addWidgetToHomeScreen(); }}>Add to home screen <ArrowRight size={16} /></button>
        <button type="button" className="worldly-widget-welcome-secondary" onClick={() => setWidgetWelcomeOpen(false)}>Maybe later</button>
      </section>
    </div>}
    {networkNotice && <div className={`worldly-network-notice is-${networkNotice}`} role="status" aria-live="polite">
      {networkNotice === "disconnected" ? <><WifiOff size={16} strokeWidth={2.2} /><span>Disconnected</span></> : <><Wifi size={16} strokeWidth={2.2} /><span>Connected</span></>}
    </div>}
    {appUpdateAvailable && <AppUpdatePrompt updating={appUpdateApplying} nativeUpdate={isNativeWordly() ? nativeUpdateInfo : null} onUpdate={applyAvailableAppUpdate} onLater={dismissAppUpdate} />}
    {globalLoading && <div className="worldly-loading-backdrop" role="status" aria-label="Loading">
      <div className="worldly-three-dot-loader"><span /><span /><span /></div>
    </div>}
    {dailyGoalCompleteOpen && <div className="worldly-goal-complete-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setDailyGoalCompleteOpen(false); }}>
      <section className="worldly-goal-complete-dialog" role="dialog" aria-modal="true" aria-labelledby="worldly-goal-complete-title">
        <div className="worldly-goal-complete-icon"><Trophy size={25} /></div>
        <p className="worldly-kicker">A LITTLE WIN, EVERY DAY</p>
        <h2 id="worldly-goal-complete-title">Today's goal is complete!</h2>
        <p>You discovered <strong>{todayGoalCount} different words</strong> today. That completes your {app.dailyGoal}-word goal. Each word counts once when it appears on your Home feed.</p>
        <button type="button" className="worldly-goal-complete-primary" onClick={() => { setDailyGoalCompleteOpen(false); setExploreQuery(""); setExploreCategory(null); selectTab("Explore"); }}>Explore more words <ArrowRight size={17} /></button>
        <button type="button" className="worldly-goal-complete-secondary" onClick={() => { setDailyGoalCompleteOpen(false); selectTab("Practice"); }}>Practice learned words <BookOpenCheck size={17} /></button>
        <button type="button" className="worldly-goal-complete-dismiss" onClick={() => setDailyGoalCompleteOpen(false)}>Maybe later</button>
      </section>
    </div>}
    {tutorial && <div className="worldly-tutorial" role="dialog" aria-modal="true" aria-labelledby="tutorial-title"><div className="worldly-tutorial-card"><div className="worldly-tutorial-progress">{TUTORIAL_STEPS.map((_, index) => <span key={index} className={index <= tutorialStep ? "is-current" : ""} />)}</div><div className="worldly-category-mark worldly-tint-lavender" style={{ marginBottom: 14 }}><TutorialIcon step={tutorialStep} /></div><p className="worldly-kicker">A QUICK LITTLE TOUR · {tutorialStep + 1} OF {TUTORIAL_STEPS.length}</p><h2 id="tutorial-title" className="worldly-page-heading" style={{ fontSize: 21, marginTop: 5 }}>{tutorialContent.title}</h2><p className="worldly-modal-body" style={{ marginTop: 7 }}>{tutorialStep === 0 && "Welcome to your learning feed! "}{tutorialStep === 1 && "Swipe up to discover your next word. Swipe down to revisit the previous one. "}{tutorialContent.body}</p>{tutorialStep === 1 && <div style={{ display: "flex", justifyContent: "center", gap: 24, padding: 14, color: "var(--primary)" }}><ArrowUp size={19} className="animate-bounce" /><ArrowDown size={19} className="animate-bounce" /></div>}<div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, marginTop: 19 }}><button className="worldly-text-button" onClick={finishTutorial}>Skip</button><div style={{ display: "flex", gap: 8 }}>{tutorialStep > 0 && <Button variant="outline" className="rounded-full" aria-label="Previous tip" onClick={() => setTutorialStep((step) => step - 1)}><ChevronLeft size={16} /></Button>}<Button className="rounded-full" onClick={() => tutorialStep === TUTORIAL_STEPS.length - 1 ? finishTutorial() : setTutorialStep((step) => step + 1)}>{tutorialStep === TUTORIAL_STEPS.length - 1 ? "Finish" : "Next"}<ChevronRight size={15} className="ml-1" /></Button></div></div></div></div>}
    {deleteAccountDialogOpen && <div className="worldly-account-delete-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && !accountActionBusy) { setDeleteAccountDialogOpen(false); } }}>
      <section className="worldly-account-delete-dialog" role="dialog" aria-modal="true" aria-labelledby="delete-account-title" aria-describedby="delete-account-description">
        <div className="worldly-account-delete-icon"><X size={22} /></div>
        <p className="worldly-kicker">PERMANENT ACCOUNT ACTION</p>
        <h2 id="delete-account-title">Delete your Wordly account?</h2>
        <p id="delete-account-description">This permanently removes this Firebase account and its private cloud learning data. Continue only if you are sure. Wordly will not open an account-selection popup.</p>
        {accountMessage && <p className="worldly-auth-message is-error" role="alert">{accountMessage}</p>}
        <div className="worldly-account-delete-actions">
          <button type="button" className="worldly-account-delete-cancel" disabled={accountActionBusy} onClick={() => setDeleteAccountDialogOpen(false)}>Cancel</button>
          <button type="button" className="worldly-account-delete-confirm" disabled={accountActionBusy} onClick={() => void deleteAccount()}>{accountActionBusy ? "Deleting…" : "Continue"}</button>
        </div>
      </section>
    </div>}
    {renderModals()}
    {toast && <div className="worldly-toast" role="status">{toast}</div>}
  </div>;
}

function AppUpdatePrompt({ updating, nativeUpdate, onUpdate, onLater }: { updating: boolean; nativeUpdate: NativeUpdateInfo | null; onUpdate: () => void; onLater: () => void }) {
  const native = Boolean(nativeUpdate);
  return <div className="worldly-update-backdrop" role="presentation">
    <section className="worldly-update-dialog" role="dialog" aria-modal="true" aria-labelledby="worldly-update-title" aria-describedby="worldly-update-description">
      <div className="worldly-update-icon"><Download size={25} strokeWidth={2.1} /></div>
      <p className="worldly-kicker">A FRESH LITTLE IMPROVEMENT</p>
      <h2 id="worldly-update-title">A Wordly update is available</h2>
      <p id="worldly-update-description">{native
        ? `Version ${nativeUpdate?.versionName} is ready. Wordly will download the signed APK and open Android's installer. Your learning progress stays on this device. ${nativeUpdate?.releaseNotes ?? ""}`
        : "A newer version of Wordly is ready. Update now to install the latest improvements. Your saved learning progress is preserved."}</p>
      <button type="button" className="worldly-update-primary" onClick={onUpdate} disabled={updating}>
        {updating ? <><span className="worldly-update-spinner" aria-hidden="true" />Downloading…</> : <>{native ? "Download update" : "Update now"} <ArrowRight size={17} /> </>}
      </button>
      {!updating && <button type="button" className="worldly-update-later" onClick={onLater}>Maybe later</button>}
      {updating && <p className="worldly-update-progress" role="status">{native ? "Your phone will open the Android installer when the download finishes." : "Wordly will refresh when the update is ready."}</p>}
    </section>
  </div>;
}

function Button({ children, onClick, variant = "default", className = "", ...rest }: { children: React.ReactNode; onClick?: () => void; variant?: "default" | "outline" | "ghost" | "destructive"; className?: string; [key: string]: unknown }) {
  const style: React.CSSProperties = variant === "default" ? { background: "var(--primary)", color: "var(--primary-foreground)" } : variant === "destructive" ? { background: "var(--destructive)", color: "var(--destructive-foreground)" } : variant === "outline" ? { border: "1px solid var(--border)", color: "var(--foreground)", background: "var(--card)" } : { color: "var(--foreground)", background: "transparent" };
  return <button type="button" className={`inline-flex items-center justify-center border border-transparent px-4 py-2 font-medium transition-all active:scale-[.98] disabled:opacity-50 ${className}`} style={style} onClick={onClick} {...rest}>{children}</button>;
}

function FilterPill({ label, value, current, onChange }: { label: string; value: string; current: string; onChange: (value: string) => void }) {
  return <button className="worldly-filter-pill" aria-pressed={current === value} onClick={() => onChange(value)}>{label}{current === value && <span className="worldly-filter-dot" aria-hidden="true" />}</button>;
}

function SectionTitle({ title, aside }: { title: string; aside?: string }) {
  return <div className="worldly-section-head" style={{ margin: "0 0 12px" }}><h2 className="worldly-page-heading" style={{ fontSize: 18 }}>{title}</h2>{aside && <span className="worldly-kicker">{aside}</span>}</div>;
}

function MenuRow({ icon: Icon, title, note, onClick }: { icon: LucideIcon; title: string; note: string; onClick: () => void }) {
  return <button className="worldly-menu-row" onClick={onClick}><span className="worldly-menu-row-icon"><Icon size={17} /></span><span className="worldly-menu-row-copy"><span className="worldly-menu-row-title" style={{ display: "block" }}>{title}</span><span className="worldly-menu-row-note" style={{ display: "block" }}>{note}</span></span><ChevronRight size={15} className="text-muted-foreground" /></button>;
}

function SettingRow({ title, note, toggle, onToggle, onClick, trailing, children }: { title: string; note?: string; toggle?: boolean; onToggle?: () => void; onClick?: () => void; trailing?: React.ReactNode; children?: React.ReactNode }) {
  if (onClick && !onToggle && !children) {
    return <button type="button" className="worldly-setting-row worldly-setting-row-clickable" onClick={onClick}>
      <span className="worldly-setting-row-copy"><strong>{title}</strong>{note && <small>{note}</small>}</span>
      <span className="worldly-setting-trailing">{trailing ?? <ChevronRight size={17} />}</span>
    </button>;
  }
  return <div className="worldly-setting-row">
    <button type="button" onClick={onClick} disabled={!onClick} className="worldly-setting-row-label">
      <span className="worldly-setting-copy">{title}</span>{note && <span className="worldly-setting-note">{note}</span>}
    </button>
    {onToggle ? <button type="button" className="worldly-switch" role="switch" aria-checked={Boolean(toggle)} aria-label={title} onClick={onToggle}><span /></button> : children ?? trailing ?? null}
  </div>;
}

function Modal({ title, children, onClose }: { title: string; children: React.ReactNode; onClose: () => void }) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => { if (event.key === "Escape") onClose(); };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);
  return <div className="worldly-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><section className="worldly-modal" role="dialog" aria-modal="true" aria-label={title}><div className="worldly-modal-top"><h2 className="worldly-modal-title">{title}</h2><button className="worldly-icon-button" aria-label="Close" onClick={onClose}><X size={20} /></button></div>{children}</section></div>;
}

function TutorialIcon({ step }: { step: number }) {
  const Icon = getTutorialStep(step).icon;
  return <Icon size={18} />;
}

function SplashScreen() {
  return <div className="worldly-splash-screen" aria-label="Wordly loading">
    <h1 className="worldly-splash-word" aria-label="wordly">{"wordly".split("").map((letter, index) => <span className="worldly-splash-letter" key={`${letter}-${index}`}>{letter}</span>)}</h1>
  </div>;
}

function Onboarding({ step, setStep, selectedFocus, onToggleFocus, selectedWordLevel, onSelectWordLevel, selectedLearningStyle, onToggleLearningStyle, selectedWordNeeds, onToggleWordNeed, dailyGoal, setDailyGoal, haptics, name, setName, onFinish, onTap }: {
  step: number;
  setStep: (step: number) => void;
  selectedFocus: string[];
  onToggleFocus: (focus: string) => void;
  selectedWordLevel: Difficulty;
  onSelectWordLevel: (level: Difficulty) => void;
  selectedLearningStyle: string[];
  onToggleLearningStyle: (style: string) => void;
  selectedWordNeeds: string[];
  onToggleWordNeed: (need: string) => void;
  dailyGoal: number;
  setDailyGoal: (goal: number) => void;
  haptics: boolean;
  name: string;
  setName: (name: string) => void;
  onFinish: () => void;
  onTap: (element: HTMLElement) => void;
}) {
  const totalSteps = 6;
  const onboardScrollRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    // Every new onboarding step starts at its heading, even when the previous step was scrolled.
    if (onboardScrollRef.current) onboardScrollRef.current.scrollTop = 0;
  }, [step]);

  const stageCopy = [
    { kicker: "YOUR GOALS", title: "Where do you use English?", note: "Pick what matters to you." },
    { kicker: "YOUR WORD LEVEL", title: "How difficult should words be?", note: "You can change this later." },
    { kicker: "YOUR LEARNING STYLE", title: "What helps you learn?", note: "Pick what you like." },
    { kicker: "YOUR WORDS", title: "Which words do you want?", note: "Choose your interests." },
    { kicker: "DAILY GOAL", title: "How many words a day?", note: "Start small. Change it anytime." },
    { kicker: "YOUR PROFILE", title: "What should we call you?", note: "Your first name is fine." },
  ][step] ?? { kicker: "WORDLY", title: "Let's begin.", note: "Your learning space is ready." };

  const focusOptions = ["Daily talk", "College", "Jobs & interviews", "Reading", "Speaking", "Writing"];
  const styleOptions = ["Examples", "Hindi meaning", "Audio", "Similar words", "Quick quizzes"];
  const wordNeedOptions = ["Daily words", "Expressive words", "Work words", "Study words", "Feelings & people", "Modern phrases"];
  const select = (element: HTMLButtonElement, action: () => void) => {
    onTap(element);
    action();
  };
  const goNext = () => setStep(Math.min(totalSteps - 1, step + 1));
  const goBack = () => setStep(Math.max(0, step - 1));

  return <div className="worldly-onboarding">
    <header className="worldly-onboard-top">
      <div className="worldly-onboard-wordmark">wordly</div>
      <span className="worldly-onboard-step-count">{String(step + 1).padStart(2, "0")} / {String(totalSteps).padStart(2, "0")}</span>
    </header>
    <div className="worldly-onboard-progress" aria-label={`Step ${step + 1} of ${totalSteps}`}><span style={{ width: `${((step + 1) / totalSteps) * 100}%` }} /></div>
    <div className="worldly-onboard-scroll" ref={onboardScrollRef}>
      <section className="worldly-onboard-content" key={step}>
        <p className="worldly-kicker">{stageCopy.kicker}</p>
        <h1 className="worldly-onboard-title">{stageCopy.title}</h1>
        <p className="worldly-onboard-copy">{stageCopy.note}</p>

        {step === 0 && <div className="worldly-onboard-choice-grid">
          {focusOptions.map((label) => <button key={label} type="button" className="worldly-onboard-choice" aria-pressed={selectedFocus.includes(label)} onClick={(event) => select(event.currentTarget, () => onToggleFocus(label))}><span>{label}</span><span className="worldly-onboard-choice-dot" aria-hidden="true" /></button>)}
        </div>}

        {step === 1 && <div className="worldly-onboard-level-list">
          {([
            { value: "Beginner" as Difficulty, title: "Beginner", note: "Easy, common words" },
            { value: "Intermediate" as Difficulty, title: "Intermediate", note: "Useful, richer words" },
            { value: "Advanced" as Difficulty, title: "Advanced", note: "Rare, challenging words" },
          ]).map((option) => <button key={option.value} type="button" className="worldly-option-card" aria-pressed={selectedWordLevel === option.value} onClick={(event) => select(event.currentTarget, () => onSelectWordLevel(option.value))}>
            <span className="worldly-onboard-level-copy"><strong>{option.title}</strong><small>{option.note}</small></span>
            <span className="worldly-choice-dot" aria-hidden="true" />
          </button>)}
        </div>}

        {step === 2 && <div className="worldly-onboard-choice-grid">
          {styleOptions.map((label) => <button key={label} type="button" className="worldly-onboard-choice" aria-pressed={selectedLearningStyle.includes(label)} onClick={(event) => select(event.currentTarget, () => onToggleLearningStyle(label))}><span>{label}</span><span className="worldly-onboard-choice-dot" aria-hidden="true" /></button>)}
        </div>}

        {step === 3 && <div className="worldly-onboard-choice-grid">
          {wordNeedOptions.map((label) => <button key={label} type="button" className="worldly-onboard-choice" aria-pressed={selectedWordNeeds.includes(label)} onClick={(event) => select(event.currentTarget, () => onToggleWordNeed(label))}><span>{label}</span><span className="worldly-onboard-choice-dot" aria-hidden="true" /></button>)}
        </div>}
        {step === 4 && <GoalMeter title="Words each day" value={dailyGoal} min={1} max={40} step={1} unit="words / day" onChange={setDailyGoal} haptics={haptics} />}

        {step === 5 && <div className="worldly-onboard-name-wrap">
          <label htmlFor="worldly-name">YOUR NAME</label>
          <input id="worldly-name" autoComplete="given-name" placeholder="Your name" maxLength={30} value={name} onChange={(event) => setName(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && name.trim()) onFinish(); }} />
          <p>We'll use it to make your learning space feel like yours.</p>
        </div>}
      </section>
    </div>
    <footer className="worldly-onboard-footer">
      {step > 0 ? <button type="button" className="worldly-onboard-back" onClick={(event) => { onTap(event.currentTarget); goBack(); }}>← back</button> : <span className="worldly-onboard-back-spacer" />}
      <button type="button" className="worldly-onboard-next" onClick={(event) => { onTap(event.currentTarget); window.setTimeout(() => { if (step === totalSteps - 1) onFinish(); else goNext(); }, 180); }} disabled={step === totalSteps - 1 && !name.trim()}>Continue</button>
    </footer>
  </div>;
}

function GoalMeter({ title, value, min, max, step, unit, onChange, haptics }: {
  title: string; value: number; min: number; max: number; step: number; unit: string; onChange: (value: number) => void; haptics: boolean;
}) {
  const rulerRef = useRef<HTMLDivElement | null>(null);
  const previousValue = useRef(value);
  const dragRef = useRef(false);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(String(value));
  const values = useMemo(() => Array.from({ length: Math.floor((max - min) / step) + 1 }, (_, index) => min + index * step), [max, min, step]);
  const percent = ((value - min) / (max - min)) * 100;

  useEffect(() => { setDraft(String(value)); }, [value]);

  const setFromClientX = (clientX: number) => {
    const bounds = rulerRef.current?.getBoundingClientRect();
    if (!bounds || bounds.width <= 0) return;
    const ratio = Math.max(0, Math.min(1, (clientX - bounds.left) / bounds.width));
    const raw = min + ratio * (max - min);
    const snapped = Math.max(min, Math.min(max, min + Math.round((raw - min) / step) * step));
    if (snapped !== value) {
      onChange(snapped);
      if (haptics && snapped !== previousValue.current) void performHaptic(true, "selection");
      previousValue.current = snapped;
    }
  };
  const commitDraft = () => {
    const parsed = Number(draft);
    if (Number.isFinite(parsed)) onChange(Math.max(min, Math.min(max, min + Math.round((parsed - min) / step) * step)));
    setEditing(false);
  };

  return <div className="worldly-goal-meter">
    <div className="worldly-goal-meter-heading"><span>{title}</span><span className="worldly-goal-meter-range">{min}–{max}</span></div>
    {editing ? <div className="worldly-goal-value is-editing">
      <input autoFocus type="number" inputMode="numeric" min={min} max={max} value={draft} aria-label={`Enter ${unit}`} onChange={(event) => setDraft(event.target.value)} onBlur={commitDraft} onKeyDown={(event) => { if (event.key === "Enter") commitDraft(); if (event.key === "Escape") setEditing(false); }} />
      <small>{unit} · press enter to apply</small>
    </div> : <button className="worldly-goal-value" type="button" onClick={() => setEditing(true)} aria-label={`Edit ${unit}`}><strong>{value}</strong><small>{unit} · tap to edit</small></button>}
    <div className="worldly-meter-ruler" ref={rulerRef} role="slider" aria-label={title} aria-valuemin={min} aria-valuemax={max} aria-valuenow={value} aria-valuetext={`${value} ${unit}`} tabIndex={0}
      onPointerDown={(event) => { dragRef.current = true; event.currentTarget.setPointerCapture(event.pointerId); setFromClientX(event.clientX); }}
      onPointerMove={(event) => { if (dragRef.current) setFromClientX(event.clientX); }}
      onPointerUp={(event) => { dragRef.current = false; if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId); }}
      onPointerCancel={() => { dragRef.current = false; }}
      onKeyDown={(event) => { if (event.key === "ArrowRight" || event.key === "ArrowUp") { event.preventDefault(); onChange(Math.min(max, value + step)); } if (event.key === "ArrowLeft" || event.key === "ArrowDown") { event.preventDefault(); onChange(Math.max(min, value - step)); } }}>
      <div className="worldly-meter-ticks">{values.map((number, index) => {
        const major = index === 0 || index === values.length - 1 || (step === 1 ? number % 5 === 0 : number % 25 === 0);
        return <span className={major ? "is-major" : ""} key={number} style={{ left: `${((number - min) / (max - min)) * 100}%` }} title={String(number)}>{major && <small>{number}</small>}</span>;
      })}</div>
      <span className="worldly-meter-track" />
      <span className="worldly-meter-needle" style={{ left: `${percent}%` }} />
    </div>
    <p className="worldly-meter-instruction">Swipe left and right to choose your number</p>
  </div>;
}

function InterestIcon({ name }: { name: string }) {
  const icons: Record<string, LucideIcon> = { sparkles: Sparkles, gem: WandSparkles, messages: MessageCircle, heart: Heart, briefcase: BookOpen, book: BookOpen, globe: Globe2, target: Target, flame: Flame, feather: Sparkles };
  const Icon = icons[name] ?? Sparkles;
  return <Icon size={15} />;
}