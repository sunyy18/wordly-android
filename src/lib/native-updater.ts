import { Capacitor, registerPlugin } from "@capacitor/core";

export interface NativeUpdateInfo {
  versionName: string;
  versionCode: number;
  apkUrl: string;
  releaseNotes: string;
  changes: string[];
}

export type NativeUpdateCheckResult =
  | { status: "available"; update: NativeUpdateInfo; installedVersion: string }
  | { status: "up-to-date"; installedVersion: string; latestVersion: string }
  | { status: "not-published"; installedVersion: string; detail: string }
  | { status: "not-configured"; detail: string }
  | { status: "web-only"; detail: string }
  | { status: "error"; detail: string };

interface WordlyUpdaterPlugin {
  getInstalledVersion(): Promise<{ versionName: string; versionCode: number }>;
  downloadAndInstall(options: { url: string }): Promise<{
    installerOpened?: boolean;
    permissionRequired?: boolean;
  }>;
}

const WordlyUpdater = registerPlugin<WordlyUpdaterPlugin>("WordlyUpdater");
const UPDATE_MANIFEST_URL = import.meta.env.VITE_WORDLY_UPDATE_MANIFEST_URL?.trim() ?? "";

function isValidHttpsUrl(value: unknown): value is string {
  if (typeof value !== "string") return false;
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

export function nativeUpdatesConfigured(): boolean {
  return Capacitor.isNativePlatform() && isValidHttpsUrl(UPDATE_MANIFEST_URL);
}

async function fetchWithTimeout(url: string, timeoutMs = 12_000): Promise<Response> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      cache: "no-store",
      headers: { Accept: "application/json" },
      signal: controller.signal,
    });
  } finally {
    window.clearTimeout(timer);
  }
}

export async function inspectNativeAppUpdate(fallbackVersion = ""): Promise<NativeUpdateCheckResult> {
  if (!Capacitor.isNativePlatform()) {
    return {
      status: "web-only",
      detail: "In-app APK updates work inside the installed Android app.",
    };
  }
  if (!isValidHttpsUrl(UPDATE_MANIFEST_URL)) {
    return {
      status: "not-configured",
      detail: "This APK build doesn't include an update feed URL yet.",
    };
  }

  let installedVersion = fallbackVersion || "1.0.0";
  let installedCode = 0;
  try {
    const installed = await WordlyUpdater.getInstalledVersion();
    installedVersion = installed.versionName || installedVersion;
    installedCode = Number(installed.versionCode) || 0;
  } catch {
    // Continue with fallback version display so the user still sees a clear answer.
  }

  try {
    const bustUrl = `${UPDATE_MANIFEST_URL}${UPDATE_MANIFEST_URL.includes("?") ? "&" : "?"}t=${Date.now()}`;
    const response = await fetchWithTimeout(bustUrl, 12_000);

    if (response.status === 404) {
      return {
        status: "not-published",
        installedVersion,
        detail: "No release update feed (android-update.json) is published on your public GitHub main branch yet.",
      };
    }
    if (!response.ok) {
      return {
        status: "error",
        detail: `Update server returned HTTP ${response.status}. Try again in a moment.`,
      };
    }

    const manifest: unknown = await response.json();
    if (!manifest || typeof manifest !== "object") {
      return { status: "error", detail: "The update manifest file is not valid JSON." };
    }

    const data = manifest as Record<string, unknown>;
    if (data.appId !== "com.wordly.app") {
      return { status: "error", detail: "Update manifest appId does not match com.wordly.app." };
    }

    const versionName = typeof data.versionName === "string" ? data.versionName.trim() : "";
    const versionCode = Number(data.versionCode);
    const apkUrl = data.apkUrl;
    const releaseNotes = typeof data.releaseNotes === "string" ? data.releaseNotes.trim() : "";
    const rawChanges = Array.isArray(data.changes)
      ? data.changes.filter((item): item is string => typeof item === "string" && item.trim().length > 0).map((item) => item.trim())
      : releaseNotes
        ? releaseNotes.split(/\n|•|;/).map((s) => s.replace(/^[-*]\s*/, "").trim()).filter((s) => s.length > 3)
        : [];

    if (!versionName || !Number.isSafeInteger(versionCode) || versionCode <= 0 || !isValidHttpsUrl(apkUrl)) {
      return { status: "error", detail: "The update manifest is missing a valid version or HTTPS APK link." };
    }

    if (installedCode > 0 && versionCode <= installedCode) {
      return {
        status: "up-to-date",
        installedVersion,
        latestVersion: versionName,
      };
    }

    return {
      status: "available",
      installedVersion,
      update: { versionName, versionCode, apkUrl, releaseNotes, changes: rawChanges.slice(0, 8) },
    };
  } catch (err) {
    const aborted = err instanceof Error && err.name === "AbortError";
    return {
      status: "error",
      detail: aborted
        ? "Update check timed out. Check your internet connection and try again."
        : "Couldn't reach the update server. Make sure you're online and try again.",
    };
  }
}

export async function checkNativeAppUpdate(): Promise<NativeUpdateInfo | null> {
  const result = await inspectNativeAppUpdate();
  return result.status === "available" ? result.update : null;
}

export async function downloadAndInstallNativeUpdate(apkUrl: string) {
  if (!Capacitor.isNativePlatform()) throw new Error("APK installation is only available in the Android app.");
  if (!isValidHttpsUrl(apkUrl)) throw new Error("The update download link must use HTTPS.");
  return WordlyUpdater.downloadAndInstall({ url: apkUrl });
}
