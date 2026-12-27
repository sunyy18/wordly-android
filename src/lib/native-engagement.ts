import { Capacitor, registerPlugin, SystemBars, SystemBarsStyle } from "@capacitor/core";
import { Haptics, ImpactStyle, NotificationType as HapticNotificationType } from "@capacitor/haptics";
import { LocalNotifications, type ActionPerformed } from "@capacitor/local-notifications";
import { PRELOADED_COMPARISONS } from "@/lib/word-comparisons";

export type HapticStyle = "light" | "medium" | "success" | "selection";

export interface NativeWidgetUpdate {
  word: string;
  pronunciation?: string;
  category?: string;
  english: string;
  hindi: string;
  example: string;
  dateLabel: string;
  background: string;
  content: "word" | "meaning" | "example";
  textSize: "small" | "medium" | "large";
  theme: "system" | "light" | "dark";
  showDate: boolean;
  accent: string;
  dailySchedule?: Record<string, { word: string; category: string; english: string; hindi: string; example: string }>;
  candidates: Array<{ word: string; pronunciation?: string; category?: string; english: string; hindi: string; example: string }>;
  learnerKey: string;
}

interface WordlyWidgetPlugin {
  requestPin(): Promise<{ accepted: boolean; supported: boolean }>;
  hasWidget(): Promise<{ added: boolean }>;
  updateWidget(options: NativeWidgetUpdate): Promise<{ updated: boolean }>;
}

export type VoiceModelId = "emma-us" | "oliver-uk" | "aarav-in" | "maya-calm" | "liam-deep";

export interface VoiceModelOption {
  id: VoiceModelId;
  name: string;
  accent: string;
  note: string;
  lang: string;
  rate: number;
  pitch: number;
  sampleLine: string;
}

export const VOICE_MODELS: readonly VoiceModelOption[] = [
  { id: "emma-us", name: "Emma", accent: "US English", note: "Bright & clear", lang: "en-US", rate: 0.97, pitch: 1.14, sampleLine: "Simple words make daily English effortless." },
  { id: "oliver-uk", name: "Oliver", accent: "UK English", note: "Calm British", lang: "en-GB", rate: 0.90, pitch: 0.78, sampleLine: "Listen closely to hear each crisp syllable." },
  { id: "aarav-in", name: "Aarav", accent: "Indian English", note: "Crisp & steady", lang: "en-IN", rate: 0.96, pitch: 0.93, sampleLine: "One useful word a day builds real fluency." },
  { id: "maya-calm", name: "Maya", accent: "Soft Studio", note: "Warm & gentle", lang: "en-US", rate: 0.83, pitch: 1.26, sampleLine: "Take a breath, listen slowly, and speak clearly." },
  { id: "liam-deep", name: "Liam", accent: "Deep Studio", note: "Low & rich", lang: "en-AU", rate: 0.87, pitch: 0.66, sampleLine: "Great speaking starts with clear pronunciation." },
];

export type AppIconId = "default" | "snow" | "cobalt" | "crimson" | "emerald" | "violet" | "gold" | "sunset" | "ocean" | "rose";

export interface AppIconOption {
  id: AppIconId;
  label: string;
  bg: string;
  fg: string;
  preview: string;
}

export const APP_ICON_PRESETS: readonly AppIconOption[] = [
  { id: "default", label: "Obsidian", bg: "#000000", fg: "#FFFFFF", preview: "/icons/icon-default.png" },
  { id: "snow", label: "Snow White", bg: "#FFFFFF", fg: "#111111", preview: "/icons/icon-snow.png" },
  { id: "cobalt", label: "Cobalt", bg: "#1D4ED8", fg: "#FFFFFF", preview: "/icons/icon-cobalt.png" },
  { id: "crimson", label: "Crimson", bg: "#BE123C", fg: "#FFFFFF", preview: "/icons/icon-crimson.png" },
  { id: "emerald", label: "Emerald", bg: "#047857", fg: "#FFFFFF", preview: "/icons/icon-emerald.png" },
  { id: "violet", label: "Violet", bg: "#6D28D9", fg: "#FFFFFF", preview: "/icons/icon-violet.png" },
  { id: "gold", label: "Gold Noir", bg: "#12100A", fg: "#FACC15", preview: "/icons/icon-gold.png" },
  { id: "sunset", label: "Sunset", bg: "#EA580C", fg: "#FFFFFF", preview: "/icons/icon-sunset.png" },
  { id: "ocean", label: "Ocean", bg: "#0891B2", fg: "#FFFFFF", preview: "/icons/icon-ocean.png" },
  { id: "rose", label: "Rose Pink", bg: "#DB2777", fg: "#FFFFFF", preview: "/icons/icon-rose.png" },
];

export interface WordlySpeechPlugin {
  speak(options: { text: string; rate?: number; pitch?: number; lang?: string; voiceModel?: string }): Promise<{ spoken: boolean; interrupted?: boolean }>;
  stopSpeaking(): Promise<{ stopped: boolean }>;
  startListening(options?: { lang?: string }): Promise<{ transcript: string; matches?: string[]; cancelled?: boolean }>;
  stopListening(): Promise<{ stopped: boolean }>;
}

export interface WordlyIconPlugin {
  getActiveIcon(): Promise<{ iconId: AppIconId }>;
  setIcon(options: { iconId: AppIconId }): Promise<{ applied: boolean; iconId: AppIconId }>;
}

export interface WordlyGoogleAuthResult {
  idToken?: string;
  email?: string;
  displayName?: string;
  photoUrl?: string;
  cancelled?: boolean;
}

export interface WordlyGoogleAuthPlugin {
  signIn(options: { serverClientId: string }): Promise<WordlyGoogleAuthResult>;
  signOut(): Promise<{ cleared: boolean }>;
}

export const WordlyWidget = registerPlugin<WordlyWidgetPlugin>("WordlyWidget");
export const WordlySpeech = registerPlugin<WordlySpeechPlugin>("WordlySpeech");
export const WordlyIcon = registerPlugin<WordlyIconPlugin>("WordlyIcon");
export const WordlyGoogleAuth = registerPlugin<WordlyGoogleAuthPlugin>("WordlyGoogleAuth");
export const GOOGLE_WEB_CLIENT_ID = import.meta.env.VITE_GOOGLE_WEB_CLIENT_ID?.trim() ?? "";
export const isNativeGoogleAuthConfigured = () => Capacitor.isNativePlatform() && Boolean(GOOGLE_WEB_CLIENT_ID);
export const isNativeWordly = () => Capacitor.isNativePlatform();

export async function syncNativeSystemBars(isDark: boolean): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  try {
    await SystemBars.show();
    await SystemBars.setStyle({ style: isDark ? SystemBarsStyle.Dark : SystemBarsStyle.Light });
  } catch {
    // System bar styling is best-effort; the app remains usable on older WebViews.
  }
}

export async function performHaptic(enabled: boolean, style: HapticStyle = "light"): Promise<void> {
  if (!enabled || typeof window === "undefined") return;
  try {
    if (Capacitor.isNativePlatform()) {
      if (style === "success") {
        try {
          await Haptics.notification({ type: HapticNotificationType.Success });
        } catch {
          await Haptics.vibrate({ duration: 24 });
        }
      } else if (style === "medium") {
        try {
          await Haptics.impact({ style: ImpactStyle.Medium });
        } catch {
          await Haptics.vibrate({ duration: 18 });
        }
      } else {
        try {
          await Haptics.impact({ style: ImpactStyle.Light });
        } catch {
          await Haptics.vibrate({ duration: 10 });
        }
      }
      return;
    }
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      navigator.vibrate(style === "success" ? [12, 24, 12] : style === "medium" ? 18 : 10);
    }
  } catch {
    // Haptics are optional; unsupported devices must keep working normally.
  }
}

export type NotificationType = "mixed" | "meaning" | "usage" | "comparison" | "quiz" | "word_drop";
export type NotificationFrequency = "daily" | "weekdays" | "weekends";

export interface DailyNotificationSettings {
  enabled: boolean;
  time: string;
  type: NotificationType;
  frequency: NotificationFrequency;
  showMeaning: boolean;
  /** How many daily-goal words to send as quick Word + Meaning notifications per day (0-5). */
  wordsPerDay?: number;
  /** Send an engaging evening streak protection nudge. */
  streakReminder?: boolean;
  /** Send an afternoon vocabulary quiz / challenge prompt. */
  quizReminder?: boolean;
  /** Optional current streak count to personalise streak reminders. */
  currentStreak?: number;
}

export interface NotificationWord {
  id: string;
  word: string;
  english: string;
  hindi: string;
  synonyms?: string[];
}

// Reserve 140 notification IDs so multi-per-day schedules cancel and refresh cleanly.
const NOTIFICATION_IDS = Array.from({ length: 140 }, (_, index) => 73100 + index);
const MAX_SCHEDULED_NOTIFICATIONS = 110;

function stableHash(value: string): number {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function localDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function shouldNotifyOn(date: Date, frequency: NotificationFrequency): boolean {
  const day = date.getDay();
  if (frequency === "weekdays") return day >= 1 && day <= 5;
  if (frequency === "weekends") return day === 0 || day === 6;
  return true;
}

function makeEngagingHook(
  type: NotificationType,
  word: NotificationWord,
  seedIndex: number,
  showMeaning: boolean,
): { title: string; body: string } {
  const syn = word.synonyms?.[0];
  const hooks: Record<string, Array<{ title: string; body: string }>> = {
    curiosity: [
      { title: `Quick guess: "${word.word}"`, body: showMeaning ? word.english : "Tap to check if your guess matches the real meaning." },
      { title: `Upgrade your vocabulary`, body: showMeaning ? `${word.word} — ${word.english}` : `One sharp word for today: ${word.word}. Tap to see how it's used.` },
      { title: `Heard "${word.word}" lately?`, body: showMeaning ? word.english : "Learn its meaning and real-life example in 10 seconds." },
      { title: `Sound sharper today`, body: showMeaning ? `${word.word}: ${word.english}` : `Try fitting "${word.word}" into one conversation today.` },
      { title: `Word spotlight: ${word.word}`, body: showMeaning ? word.english : "Tap to hear the pronunciation and save it." },
    ],
    usage: [
      { title: `Use "${word.word}" in a sentence`, body: showMeaning ? word.english : "Think of a real moment where this word fits naturally." },
      { title: `Real-life English: ${word.word}`, body: showMeaning ? word.english : "See a crisp example sentence and pronunciation." },
      { title: `Say it better with "${word.word}"`, body: showMeaning ? word.english : "Tap to open today's example and 0.7× audio." },
    ],
    comparison: [
      {
        title: syn ? `"${word.word}" vs "${syn}"` : `What sets "${word.word}" apart?`,
        body: showMeaning ? word.english : "Spot the subtle difference in 10 seconds.",
      },
      {
        title: syn ? `Swap "${syn}" for "${word.word}"` : `Precision word: ${word.word}`,
        body: showMeaning ? word.english : "Tap to compare shades of meaning.",
      },
    ],
    quiz: [
      { title: `30-sec vocab check`, body: `Can you nail "${word.word}" in a quick 5-question round?` },
      { title: `Test your recall`, body: `Flip through today's flashcards — takes less than a minute.` },
      { title: `Beat your last quiz score`, body: `Today's words are ready for a quick meaning & Hindi check.` },
      { title: `Memory check: "${word.word}"`, body: `Still remember what it means? Tap to test yourself.` },
      { title: `Rapid flashcard sprint`, body: `Swipe right on words you know, left on ones to review.` },
    ],
  };

  if (type === "word_drop") {
    return { title: word.word, body: word.english };
  }

  let bucket: Array<{ title: string; body: string }>;
  if (type === "meaning") bucket = hooks.curiosity!;
  else if (type === "usage") bucket = hooks.usage!;
  else if (type === "comparison") bucket = hooks.comparison!;
  else if (type === "quiz") bucket = hooks.quiz!;
  else {
    // "mixed": rotate across curiosity, usage, comparison, and quiz hooks so no two days feel identical
    const all = [...hooks.curiosity!, ...hooks.usage!, ...hooks.comparison!, ...hooks.quiz!];
    return all[seedIndex % all.length]!;
  }
  return bucket[seedIndex % bucket.length]!;
}

function makeStreakNudge(streak: number, seedIndex: number): { title: string; body: string } {
  const templates = streak > 0
    ? [
        { title: `Protect your ${streak}-day streak`, body: "Swipe through a few words now to keep your rhythm alive." },
        { title: `${streak} days strong`, body: "Two minutes tonight locks in today's vocabulary goal." },
        { title: `Don't let your streak cool down`, body: `Keep your ${streak}-day run going before midnight.` },
        { title: `Quick evening check-in`, body: `One short word session extends your ${streak}-day streak.` },
        { title: `Your streak is waiting`, body: `Spend 60 seconds on Wordly to hit day ${streak + 1}.` },
      ]
    : [
        { title: "Start a fresh streak today", body: "Scroll 5 new words in under two minutes." },
        { title: "Turn scrolling into progress", body: "Today's vocabulary reel is ready whenever you are." },
        { title: "Evening 2-minute habit", body: "Read a couple of words before bed — it sticks better." },
        { title: "Your daily words are waiting", body: "Open Wordly for a quick calm read." },
      ];
  return templates[seedIndex % templates.length]!;
}

function makeQuizNudge(word: NotificationWord, seedIndex: number): { title: string; body: string } {
  const templates = [
    { title: "Quick vocabulary test", body: `Ready to test "${word.word}" and today's reel words?` },
    { title: "60-second flashcard drill", body: "Flip & swipe your words to lock them into memory." },
    { title: `Can you recall "${word.word}"?`, body: "Take a fast quiz and earn bonus XP." },
    { title: "Afternoon recall boost", body: "Active recall beats rereading — try a 5-word quiz." },
    { title: "Sharpen your recall", body: `Check your accuracy on "${word.word}" and 4 more words.` },
    { title: "Daily test unlocked", body: "Test today's vocabulary and level up your rank." },
  ];
  return templates[seedIndex % templates.length]!;
}

/**
 * Compute evenly spaced hours across the waking day (capped between 07:00 and 21:30)
 * starting from the user's chosen base time.
 */
function buildWordDropTimes(baseHour: number, baseMinute: number, count: number): Array<{ hour: number; minute: number }> {
  if (count <= 0) return [];
  if (count === 1) return [{ hour: baseHour, minute: baseMinute }];
  const startMins = Math.max(7 * 60, Math.min(18 * 60, baseHour * 60 + baseMinute));
  const endMins = Math.min(21 * 60 + 30, Math.max(startMins + (count - 1) * 90, 20 * 60 + 30));
  const step = Math.floor((endMins - startMins) / (count - 1));
  return Array.from({ length: count }, (_, idx) => {
    const total = Math.min(22 * 60, startMins + idx * step);
    return { hour: Math.floor(total / 60), minute: total % 60 };
  });
}

export async function scheduleDailyCuriosityNotifications(
  settings: DailyNotificationSettings,
  words: NotificationWord[],
  learnerKey: string,
): Promise<{ ok: boolean; count: number; reason?: string }> {
  if (!Capacitor.isNativePlatform()) {
    return { ok: false, count: 0, reason: "Notifications require the installed Android app." };
  }

  try {
    await LocalNotifications.cancel({ notifications: NOTIFICATION_IDS.map((id) => ({ id })) });
    if (!settings.enabled) return { ok: true, count: 0 };
    if (!words.length) return { ok: false, count: 0, reason: "No words are available to schedule yet." };

    let permissions = await LocalNotifications.checkPermissions();
    if (permissions.display !== "granted") permissions = await LocalNotifications.requestPermissions();
    if (permissions.display !== "granted") {
      return { ok: false, count: 0, reason: "Notification permission was not granted on this device." };
    }

    await LocalNotifications.createChannel({
      id: "wordly-word-drops",
      name: "Daily word drops",
      description: "Quick word and meaning cards from your daily goal.",
      importance: 3 as never,
      vibration: false,
      lights: false,
    });

    await LocalNotifications.createChannel({
      id: "wordly-daily-word",
      name: "Wordly reminders",
      description: "Streak nudges, vocabulary quizzes, comparisons, and discovery prompts.",
      importance: 3 as never,
      vibration: false,
      lights: false,
    });

    try {
      await LocalNotifications.registerActionTypes({
        types: [
          {
            id: "WORDLY_WORD_ACTIONS",
            actions: [
              { id: "save", title: "Save" },
              { id: "known", title: "Mark Known" },
            ],
          },
        ],
      });
    } catch {
      // Action buttons are best-effort across Android OEMs.
    }

    const [hourValue, minuteValue] = settings.time.split(":").map(Number);
    const baseHour = Math.max(0, Math.min(23, Number.isFinite(hourValue) ? hourValue : 8));
    const baseMinute = Math.max(0, Math.min(59, Number.isFinite(minuteValue) ? minuteValue : 30));
    const wordsPerDay = Math.max(0, Math.min(5, Math.trunc(settings.wordsPerDay ?? 3)));
    const streakReminder = settings.streakReminder !== false;
    const quizReminder = settings.quizReminder !== false;
    const currentStreak = Math.max(0, Math.trunc(settings.currentStreak ?? 0));

    const now = new Date();
    const notifications: Array<{
      id: number;
      title: string;
      body: string;
      channelId: string;
      smallIcon: string;
      color: string;
      autoCancel: boolean;
      actionTypeId?: string;
      schedule: { at: Date; allowWhileIdle: boolean };
      extra: { wordId: string; dateKey: string; kind: string; compareLeft?: string; compareRight?: string };
      isExactNotification: boolean;
    }> = [];

    const pushNotif = (
      at: Date,
      title: string,
      body: string,
      channelId: string,
      wordId: string,
      dateKey: string,
      kind: string,
      extraMeta?: { actionTypeId?: string; compareLeft?: string; compareRight?: string },
    ) => {
      if (at.getTime() <= now.getTime() + 15_000) return;
      if (notifications.length >= MAX_SCHEDULED_NOTIFICATIONS) return;
      const id = NOTIFICATION_IDS[notifications.length];
      if (id === undefined) return;
      notifications.push({
        id,
        title,
        body,
        channelId,
        smallIcon: "ic_stat_wordly",
        color: "#19181D",
        autoCancel: true,
        ...(extraMeta?.actionTypeId ? { actionTypeId: extraMeta.actionTypeId } : {}),
        schedule: { at, allowWhileIdle: false },
        extra: {
          wordId,
          dateKey,
          kind,
          ...(extraMeta?.compareLeft ? { compareLeft: extraMeta.compareLeft } : {}),
          ...(extraMeta?.compareRight ? { compareRight: extraMeta.compareRight } : {}),
        },
        isExactNotification: false,
      });
    };

    const wordDropSlots = buildWordDropTimes(baseHour, baseMinute, wordsPerDay);
    const learnerSeed = stableHash(learnerKey);
    const daysHorizon = 14;

    for (let dayOffset = 0; dayOffset < daysHorizon && notifications.length < MAX_SCHEDULED_NOTIFICATIONS; dayOffset += 1) {
      const dayCursor = new Date(now.getFullYear(), now.getMonth(), now.getDate() + dayOffset, 12, 0, 0, 0);
      if (!shouldNotifyOn(dayCursor, settings.frequency)) continue;

      const dateKey = localDateKey(dayCursor);
      const [year, month, day] = dateKey.split("-").map(Number);
      const dayNumber = Math.floor(Date.UTC(year!, month! - 1, day!) / 86_400_000);

      // 1) Varied non-repeating daily mix: rotate styles across every slot & day so no two consecutive notifications share the same format.
      if (wordDropSlots.length > 0) {
        const rotationKinds: NotificationType[] = ["word_drop", "meaning", "comparison", "usage", "quiz"];
        let lastSentKind = "";
        wordDropSlots.forEach((slot, slotIdx) => {
          const wordIdx = dayOffset === 0
            ? slotIdx % words.length
            : (learnerSeed + dayNumber * 7 + slotIdx) % words.length;
          const word = words[wordIdx]!;
          const scheduledAt = new Date(dayCursor.getFullYear(), dayCursor.getMonth(), dayCursor.getDate(), slot.hour, slot.minute, 0, 0);

          let slotKind: NotificationType = settings.type;
          if (settings.type === "mixed") {
            let pickIdx = (dayNumber + slotIdx * 2 + learnerSeed) % rotationKinds.length;
            slotKind = rotationKinds[pickIdx]!;
            if (slotKind === lastSentKind) {
              pickIdx = (pickIdx + 1) % rotationKinds.length;
              slotKind = rotationKinds[pickIdx]!;
            }
          }
          lastSentKind = slotKind;

          if (slotKind === "word_drop") {
            pushNotif(scheduledAt, word.word, word.english, "wordly-word-drops", word.id, dateKey, "word_drop", {
              actionTypeId: "WORDLY_WORD_ACTIONS",
            });
          } else if (slotKind === "comparison" && PRELOADED_COMPARISONS.length > 0) {
            const pair = PRELOADED_COMPARISONS[(dayNumber + slotIdx + learnerSeed) % PRELOADED_COMPARISONS.length]!;
            pushNotif(
              scheduledAt,
              `${pair.left} vs ${pair.right}`,
              pair.keyDifference,
              "wordly-daily-word",
              word.id,
              dateKey,
              "comparison",
              { compareLeft: pair.left, compareRight: pair.right },
            );
          } else {
            const hook = makeEngagingHook(slotKind, word, dayNumber * 3 + slotIdx + learnerSeed, settings.showMeaning);
            pushNotif(scheduledAt, hook.title, hook.body, "wordly-daily-word", word.id, dateKey, slotKind, {
              actionTypeId: "WORDLY_WORD_ACTIONS",
            });
          }
        });
      }

      // 2) Afternoon slot (17:15): Alternate between engaging "Difference between X & Y" comparisons and Quiz nudges!
      if (quizReminder || settings.type === "comparison" || settings.type === "mixed") {
        const isComparisonDay =
          settings.type === "comparison" ||
          (PRELOADED_COMPARISONS.length > 0 && (dayNumber + dayOffset) % 2 === 0);
        const afternoonAt = new Date(dayCursor.getFullYear(), dayCursor.getMonth(), dayCursor.getDate(), 17, 15, 0, 0);
        if (isComparisonDay && PRELOADED_COMPARISONS.length > 0) {
          const pair = PRELOADED_COMPARISONS[(learnerSeed + dayNumber + dayOffset) % PRELOADED_COMPARISONS.length]!;
          const compareTitles = [
            `Difference between ${pair.left} & ${pair.right}?`,
            `${pair.left} vs ${pair.right} — know the difference?`,
            `Don't mix up ${pair.left} and ${pair.right}`,
          ];
          const title = compareTitles[(dayNumber + dayOffset) % compareTitles.length]!;
          pushNotif(
            afternoonAt,
            title,
            pair.keyDifference,
            "wordly-daily-word",
            pair.id,
            dateKey,
            "compare",
            { compareLeft: pair.left, compareRight: pair.right },
          );
        } else if (quizReminder) {
          const quizWord = words[(dayOffset === 0 ? 0 : (learnerSeed + dayNumber + 3)) % words.length]!;
          const quizCopy = makeQuizNudge(quizWord, dayNumber + dayOffset);
          pushNotif(afternoonAt, quizCopy.title, quizCopy.body, "wordly-daily-word", quizWord.id, dateKey, "quiz");
        }
      }

      // 3) Evening Streak Protection nudge (20:45)
      if (streakReminder) {
        const streakAt = new Date(dayCursor.getFullYear(), dayCursor.getMonth(), dayCursor.getDate(), 20, 45, 0, 0);
        const streakCopy = makeStreakNudge(currentStreak, dayNumber + dayOffset);
        pushNotif(streakAt, streakCopy.title, streakCopy.body, "wordly-daily-word", words[0]!.id, dateKey, "streak");
      }
    }

    if (!notifications.length) {
      return { ok: false, count: 0, reason: "No upcoming notification slots matched this schedule." };
    }
    await LocalNotifications.schedule({ notifications });
    return { ok: true, count: notifications.length };
  } catch (error) {
    const reason = error instanceof Error ? error.message : "Could not schedule daily notifications.";
    return { ok: false, count: 0, reason };
  }
}

export interface NotificationActionHandlers {
  onOpenWord: (wordId: string) => void;
  onSaveWord: (wordId: string) => void;
  onMarkKnown: (wordId: string) => void;
  onOpenCompare: (left: string, right: string) => void;
  onOpenQuiz: () => void;
  onOpenStreak: () => void;
  onOpenUpdate?: () => void;
}

export async function registerNotificationListeners(
  handlers: NotificationActionHandlers,
): Promise<() => void> {
  if (!Capacitor.isNativePlatform()) return () => undefined;
  try {
    const handle = await LocalNotifications.addListener(
      "localNotificationActionPerformed",
      (event: ActionPerformed) => {
        const extra = (event.notification?.extra ?? {}) as {
          wordId?: string;
          kind?: string;
          compareLeft?: string;
          compareRight?: string;
        };
        const actionId = event.actionId;
        if (actionId === "save" && extra.wordId) {
          handlers.onSaveWord(extra.wordId);
          return;
        }
        if (actionId === "known" && extra.wordId) {
          handlers.onMarkKnown(extra.wordId);
          return;
        }
        if (extra.kind === "compare" && extra.compareLeft && extra.compareRight) {
          handlers.onOpenCompare(extra.compareLeft, extra.compareRight);
          return;
        }
        if (extra.kind === "quiz") {
          handlers.onOpenQuiz();
          return;
        }
        if (extra.kind === "app_update") {
          handlers.onOpenUpdate?.();
          return;
        }
        if (extra.kind === "streak") {
          handlers.onOpenStreak();
          return;
        }
        if (extra.wordId) {
          handlers.onOpenWord(extra.wordId);
        }
      },
    );
    return () => {
      void handle.remove();
    };
  } catch {
    return () => undefined;
  }
}

const APP_UPDATE_NOTIFICATION_ID = 73999;

export async function notifyAppUpdateAvailable(versionName: string, releaseNotes?: string, changes?: string[]): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  try {
    const perms = await LocalNotifications.checkPermissions();
    if (perms.display !== "granted") return;
    await LocalNotifications.createChannel({
      id: "wordly-app-updates",
      name: "App updates",
      description: "Alerts when a new Wordly update is ready to install.",
      importance: 4 as never,
      vibration: true,
      lights: true,
    });
    await LocalNotifications.schedule({
      notifications: [
        {
          id: APP_UPDATE_NOTIFICATION_ID,
          title: `Wordly ${versionName} is ready`,
          body: (changes && changes.length ? `What's new: ${changes.slice(0, 2).join(" · ")}` : releaseNotes?.trim()) || "Tap to see changes and update Wordly.",
          channelId: "wordly-app-updates",
          smallIcon: "ic_stat_wordly",
          color: "#111111",
          autoCancel: true,
          schedule: { at: new Date(Date.now() + 1500) },
          extra: { kind: "app_update", versionName },
        },
      ],
    });
  } catch {
    // Update alert notification is best-effort; in-app update dialog still shows.
  }
}
