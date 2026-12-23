import { Capacitor, registerPlugin, type PluginListenerHandle } from "@capacitor/core";

export interface NativeUpdateInfo {
  versionName: string;
  versionCode: number;
  apkUrl: string;
  releaseNotes: string;
  changes: string[];
}

export interface UpdateDownloadProgress {
  percent: number;
  downloadedBytes: number;
  totalBytes: number;
}

export type NativeUpdateCheckResult =
  | { status: "available"; update: NativeUpdateInfo; installedVersion: string }
  | { status: "up-to-date"; installedVersion: string; latestVersion: string }
  | { status: "none"; installedVersion: string };

interface WordlyUpdaterPlugin {
  getInstalledVersion(): Promise<{ versionName: string; versionCode: number }>;
  configureUpdateChannel(options: { url: string }): Promise<{ configured: boolean }>;
  downloadAndInstall(options: { url: string }): Promise<{
    installerOpened?: boolean;
    permissionRequired?: boolean;
  }>;
  addListener(
    eventName: "updateDownloadProgress",
    listenerFunc: (data: UpdateDownloadProgress) => void,
  ): Promise<PluginListenerHandle>;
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

export async function configureNativeUpdateBackgroundCheck(): Promise<void> {
  if (!nativeUpdatesConfigured()) return;
  try {
    await WordlyUpdater.configureUpdateChannel({ url: UPDATE_MANIFEST_URL });
  } catch {
    // Background update scheduling is best-effort.
  }
}

export async function addUpdateDownloadProgressListener(
  onProgress: (progress: UpdateDownloadProgress) => void,
): Promise<() => void> {
  if (!Capacitor.isNativePlatform()) return () => undefined;
  try {
    const handle = await WordlyUpdater.addListener("updateDownloadProgress", (data) => {
      onProgress({
        percent: Math.max(0, Math.min(100, Number(data?.percent) || 0)),
        downloadedBytes: Math.max(0, Number(data?.downloadedBytes) || 0),
        totalBytes: Math.max(0, Number(data?.totalBytes) || 0),
      });
    });
    return () => {
      void handle.remove();
    };
  } catch {
    return () => undefined;
  }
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
  let installedVersion = fallbackVersion || "1.0.0";
  let installedCode = 0;

  if (!Capacitor.isNativePlatform() || !isValidHttpsUrl(UPDATE_MANIFEST_URL)) {
    return { status: "none", installedVersion };
  }

  try {
    const installed = await WordlyUpdater.getInstalledVersion();
    installedVersion = installed.versionName || installedVersion;
    installedCode = Number(installed.versionCode) || 0;
  } catch {
    // Keep fallback version
  }

  try {
    const bustUrl = `${UPDATE_MANIFEST_URL}${UPDATE_MANIFEST_URL.includes("?") ? "&" : "?"}t=${Date.now()}`;
    const response = await fetchWithTimeout(bustUrl, 12_000);
    if (!response.ok) {
      return { status: "none", installedVersion };
    }

    const manifest: unknown = await response.json();
    if (!manifest || typeof manifest !== "object") {
      return { status: "none", installedVersion };
    }

    const data = manifest as Record<string, unknown>;
    if (data.appId !== "com.wordly.app") {
      return { status: "none", installedVersion };
    }

    const versionName = typeof data.versionName === "string" ? data.versionName.trim() : "";
    const versionCode = Number(data.versionCode);
    const apkUrl = data.apkUrl;
    const releaseNotes = typeof data.releaseNotes === "string" ? data.releaseNotes.trim() : "";
    const rawChanges = Array.isArray(data.changes)
      ? data.changes
          .filter((item): item is string => typeof item === "string" && item.trim().length > 0)
          .map((item) => item.trim())
      : releaseNotes
        ? releaseNotes
            .split(/\n|•|;/)
            .map((s) => s.replace(/^[-*]\s*/, "").trim())
            .filter((s) => s.length > 3)
        : [];

    if (!versionName || !Number.isSafeInteger(versionCode) || versionCode <= 0 || !isValidHttpsUrl(apkUrl)) {
      return { status: "none", installedVersion };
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
  } catch {
    return { status: "none", installedVersion };
  }
}

export async function checkNativeAppUpdate(): Promise<NativeUpdateInfo | null> {
  const result = await inspectNativeAppUpdate();
  return result.status === "available" ? result.update : null;
}

export async function downloadAndInstallNativeUpdate(apkUrl: string) {
  if (!Capacitor.isNativePlatform()) throw new Error("Update could not be started.");
  if (!isValidHttpsUrl(apkUrl)) throw new Error("Update could not be started.");
  return WordlyUpdater.downloadAndInstall({ url: apkUrl });
}
