import { Capacitor, registerPlugin, SystemBars, SystemBarsStyle } from "@capacitor/core";
import { Haptics, ImpactStyle, NotificationType as HapticNotificationType } from "@capacitor/haptics";
import { LocalNotifications } from "@capacitor/local-notifications";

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
  candidates: Array<{ word: string; pronunciation?: string; category?: string; english: string; hindi: string; example: string }>;
  learnerKey: string;
}

interface WordlyWidgetPlugin {
  requestPin(): Promise<{ accepted: boolean; supported: boolean }>;
  hasWidget(): Promise<{ added: boolean }>;
  updateWidget(options: NativeWidgetUpdate): Promise<{ updated: boolean }>;
}

export const WordlyWidget = registerPlugin<WordlyWidgetPlugin>("WordlyWidget");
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
        // On Android (e.g. ColorOS/Realme UI), selectionChanged() is often silent unless
        // selectionStart() was paired; ImpactStyle.Light delivers crisp tactile feedback reliably.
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

export type NotificationType = "mixed" | "meaning" | "usage" | "comparison";
export type NotificationFrequency = "daily" | "weekdays" | "weekends";

export interface DailyNotificationSettings {
  enabled: boolean;
  time: string;
  type: NotificationType;
  frequency: NotificationFrequency;
  showMeaning: boolean;
}

export interface NotificationWord {
  id: string;
  word: string;
  english: string;
  hindi: string;
  synonyms?: string[];
}

const NOTIFICATION_IDS = Array.from({ length: 30 }, (_, index) => 73100 + index);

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

function makePrompt(type: NotificationType, word: NotificationWord, dayIndex: number): string {
  const types: Exclude<NotificationType, "mixed">[] = ["meaning", "usage", "comparison"];
  const selected = type === "mixed" ? types[dayIndex % types.length] : type;
  const prompts = {
    meaning: ["Do you know what this word means?", "Have you heard this word before?", "Can you guess this word's meaning?"],
    usage: ["Where would you use this word?", "Could you use this in a real conversation?", "Which situation fits this word best?"],
    comparison: word.synonyms?.[0]
      ? [`Can you tell it apart from “${word.synonyms[0]}”?`, `How is it different from “${word.synonyms[0]}”?`, `Would you use this instead of “${word.synonyms[0]}”?`]
      : ["What makes this word different?", "Can you think of a similar word?", "When would this be the better word to use?"],
  };
  const choices = prompts[selected];
  return choices[Math.floor(dayIndex / types.length) % choices.length]!;
}

export async function scheduleDailyCuriosityNotifications(
  settings: DailyNotificationSettings,
  words: NotificationWord[],
  learnerKey: string,
): Promise<{ ok: boolean; count: number; reason?: string }> {
  if (!Capacitor.isNativePlatform()) return { ok: false, count: 0, reason: "Notifications require the installed Android app." };

  try {
    await LocalNotifications.cancel({ notifications: NOTIFICATION_IDS.map((id) => ({ id })) });
    if (!settings.enabled) return { ok: true, count: 0 };
    if (!words.length) return { ok: false, count: 0, reason: "No words are available to schedule yet." };

    let permissions = await LocalNotifications.checkPermissions();
    if (permissions.display !== "granted") permissions = await LocalNotifications.requestPermissions();
    if (permissions.display !== "granted") return { ok: false, count: 0, reason: "Notification permission was not granted on this device." };

    await LocalNotifications.createChannel({
      id: "wordly-daily-word",
      name: "Daily word",
      description: "A quiet daily vocabulary prompt from Wordly.",
      importance: 2 as never,
      vibration: false,
      lights: false,
    });

    const [hourValue, minuteValue] = settings.time.split(":").map(Number);
    const hour = Math.max(0, Math.min(23, Number.isFinite(hourValue) ? hourValue : 8));
    const minute = Math.max(0, Math.min(59, Number.isFinite(minuteValue) ? minuteValue : 0));
    const now = new Date();
    const notifications: Array<{
      id: number;
      title: string;
      body: string;
      channelId: string;
      smallIcon: string;
      color: string;
      autoCancel: boolean;
      schedule: { at: Date; allowWhileIdle: boolean };
      extra: { wordId: string; dateKey: string };
      isExactNotification: boolean;
    }> = [];

    let cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hour, minute, 0, 0);
    if (cursor.getTime() <= now.getTime()) cursor.setDate(cursor.getDate() + 1);
    let dayIndex = 0;
    let attempts = 0;
    while (notifications.length < NOTIFICATION_IDS.length && attempts < 90) {
      const scheduledAt = new Date(cursor);
      if (shouldNotifyOn(scheduledAt, settings.frequency)) {
        const dateKey = localDateKey(scheduledAt);
        const [year, month, day] = dateKey.split("-").map(Number);
        const dayNumber = Math.floor(Date.UTC(year!, month! - 1, day!) / 86_400_000);
        const wordIndex = (stableHash(learnerKey) + dayNumber) % words.length;
        const word = words[wordIndex]!;
        const title = makePrompt(settings.type, word, dayIndex);
        const body = settings.showMeaning ? `${word.word} · ${word.english}` : word.word;
        notifications.push({
          id: NOTIFICATION_IDS[notifications.length]!,
          title,
          body,
          channelId: "wordly-daily-word",
          smallIcon: "ic_stat_wordly",
          color: "#7650B8",
          autoCancel: true,
          schedule: { at: scheduledAt, allowWhileIdle: false },
          extra: { wordId: word.id, dateKey },
          isExactNotification: false,
        });
        dayIndex += 1;
      }
      cursor.setDate(cursor.getDate() + 1);
      attempts += 1;
    }

    if (!notifications.length) return { ok: false, count: 0, reason: "No notification dates matched this schedule." };
    await LocalNotifications.schedule({ notifications });
    return { ok: true, count: notifications.length };
  } catch (error) {
    const reason = error instanceof Error ? error.message : "Could not schedule daily notifications.";
    return { ok: false, count: 0, reason };
  }
}
