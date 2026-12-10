import { Capacitor, registerPlugin } from "@capacitor/core";

export interface NativeUpdateInfo {
  versionName: string;
  versionCode: number;
  apkUrl: string;
  releaseNotes: string;
}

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

export async function checkNativeAppUpdate(): Promise<NativeUpdateInfo | null> {
  if (!nativeUpdatesConfigured()) return null;

  const [installed, response] = await Promise.all([
    WordlyUpdater.getInstalledVersion(),
    fetch(UPDATE_MANIFEST_URL, {
      cache: "no-store",
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(12_000),
    }),
  ]);
  if (!response.ok) throw new Error(`Update check failed (${response.status}).`);

  const manifest: unknown = await response.json();
  if (!manifest || typeof manifest !== "object") throw new Error("The update manifest is invalid.");

  const data = manifest as Record<string, unknown>;
  if (data.appId !== "com.wordly.app") throw new Error("This update is not for the Wordly Android app.");
  const versionName = typeof data.versionName === "string" ? data.versionName.trim() : "";
  const versionCode = Number(data.versionCode);
  const apkUrl = data.apkUrl;
  const releaseNotes = typeof data.releaseNotes === "string" ? data.releaseNotes.trim() : "";
  const installedCode = Number(installed.versionCode);

  if (!versionName || !Number.isSafeInteger(versionCode) || versionCode <= 0 || !isValidHttpsUrl(apkUrl)) {
    throw new Error("The update manifest is missing a valid version or HTTPS APK link.");
  }
  if (!Number.isFinite(installedCode) || versionCode <= installedCode) return null;

  return { versionName, versionCode, apkUrl, releaseNotes };
}

export async function downloadAndInstallNativeUpdate(apkUrl: string) {
  if (!Capacitor.isNativePlatform()) throw new Error("APK installation is only available in the Android app.");
  if (!isValidHttpsUrl(apkUrl)) throw new Error("The update download link must use HTTPS.");
  return WordlyUpdater.downloadAndInstall({ url: apkUrl });
}
