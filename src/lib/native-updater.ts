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
  | { status: "none"; installedVersion: string }
  | { status: "error"; installedVersion: string; reason: string };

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

function parseSemverToCode(versionStr: string): { versionName: string; versionCode: number } | null {
  const match = /v?(\d+)\.(\d+)\.(\d+)/.exec(versionStr.trim());
  if (!match) return null;
  const major = Number(match[1]);
  const minor = Number(match[2]);
  const patch = Number(match[3]);
  const versionCode = major * 1_000_000 + minor * 1_000 + patch;
  if (!Number.isSafeInteger(versionCode) || versionCode <= 0) return null;
  return { versionName: `${major}.${minor}.${patch}`, versionCode };
}

function deriveGitHubLatestReleaseApiUrl(manifestUrl: string): string | null {
  const m = /^https:\/\/raw\.githubusercontent\.com\/([^/]+)\/([^/]+)\//.exec(manifestUrl);
  if (!m?.[1] || !m?.[2]) return null;
  return `https://api.github.com/repos/${m[1]}/${m[2]}/releases/latest`;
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

async function fetchWithTimeout(url: string, accept: string, timeoutMs = 10_000): Promise<Response> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      cache: "no-store",
      headers: { Accept: accept },
      signal: controller.signal,
    });
  } finally {
    window.clearTimeout(timer);
  }
}

async function fetchCandidateFromManifest(): Promise<NativeUpdateInfo | null> {
  try {
    // GitHub's raw CDN ignores arbitrary query parameters and caches for ~5 min; API check runs in parallel without that lag.
    const response = await fetchWithTimeout(UPDATE_MANIFEST_URL, "application/json", 10_000);
    if (!response.ok) return null;
    const manifest: unknown = await response.json();
    if (!manifest || typeof manifest !== "object") return null;

    const data = manifest as Record<string, unknown>;
    if (data.appId !== "com.wordly.app") return null;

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
      return null;
    }

    return { versionName, versionCode, apkUrl, releaseNotes, changes: rawChanges.slice(0, 8) };
  } catch {
    return null;
  }
}

async function fetchCandidateFromGitHubRelease(): Promise<NativeUpdateInfo | null> {
  const apiUrl = deriveGitHubLatestReleaseApiUrl(UPDATE_MANIFEST_URL);
  if (!apiUrl) return null;
  try {
    const response = await fetchWithTimeout(apiUrl, "application/vnd.github+json", 10_000);
    if (!response.ok) return null;
    const data = (await response.json()) as Record<string, unknown>;
    if (!data || typeof data !== "object") return null;

    const tagName = typeof data.tag_name === "string" ? data.tag_name : "";
    const parsed = parseSemverToCode(tagName);
    if (!parsed) return null;

    const assets = Array.isArray(data.assets) ? (data.assets as Array<Record<string, unknown>>) : [];
    const apkAsset =
      assets.find((a) => typeof a?.name === "string" && a.name.toLowerCase() === "wordly-release.apk") ??
      assets.find((a) => typeof a?.name === "string" && a.name.toLowerCase().endsWith(".apk"));
    const apkUrl = apkAsset?.browser_download_url;
    if (!isValidHttpsUrl(apkUrl)) return null;

    // Also try reading the release's attached android-update.json for crisp changelog bullets if available.
    let changes: string[] = [];
    const manifestAsset = assets.find((a) => typeof a?.name === "string" && a.name === "android-update.json");
    if (manifestAsset && isValidHttpsUrl(manifestAsset.browser_download_url)) {
      try {
        const mRes = await fetchWithTimeout(manifestAsset.browser_download_url, "application/json", 5_000);
        if (mRes.ok) {
          const mData = (await mRes.json()) as Record<string, unknown>;
          if (Array.isArray(mData?.changes)) {
            changes = mData.changes
              .filter((c): c is string => typeof c === "string" && c.trim().length > 0)
              .map((c) => c.trim());
          }
        }
      } catch {
        // Fallback to release body below
      }
    }

    const bodyText = typeof data.body === "string" ? data.body.trim() : "";
    if (!changes.length && bodyText) {
      changes = bodyText
        .split(/\r?\n/)
        .map((line) => line.replace(/^[-*•]\s*/, "").trim())
        .filter((line) => line.length > 4 && !line.startsWith("#") && !line.toLowerCase().startsWith("full changelog"));
    }
    if (!changes.length) {
      changes = [`Latest improvements and fixes in version ${parsed.versionName}.`];
    }

    return {
      versionName: parsed.versionName,
      versionCode: parsed.versionCode,
      apkUrl,
      releaseNotes: `Version ${parsed.versionName} is ready.`,
      changes: changes.slice(0, 8),
    };
  } catch {
    return null;
  }
}

export async function inspectNativeAppUpdate(fallbackVersion = ""): Promise<NativeUpdateCheckResult> {
  let installedVersion = fallbackVersion || "1.0.0";
  let installedCode = parseSemverToCode(installedVersion)?.versionCode ?? 0;

  if (!Capacitor.isNativePlatform()) {
    return { status: "none", installedVersion };
  }
  if (!isValidHttpsUrl(UPDATE_MANIFEST_URL)) {
    return { status: "error", installedVersion, reason: "Updates aren't available on this version yet." };
  }

  try {
    const installed = await WordlyUpdater.getInstalledVersion();
    installedVersion = installed.versionName || installedVersion;
    installedCode = Number(installed.versionCode) || installedCode;
  } catch {
    // Keep fallback version
  }

  // Query BOTH the manifest and live GitHub Releases API in parallel, then pick the strictly NEWEST versionCode.
  // If a user missed earlier versions, they will ONLY be offered the latest release, never an old cached one.
  const [manifestCandidate, releaseCandidate] = await Promise.all([
    fetchCandidateFromManifest(),
    fetchCandidateFromGitHubRelease(),
  ]);

  let latest: NativeUpdateInfo | null = null;
  if (manifestCandidate && releaseCandidate) {
    if (releaseCandidate.versionCode > manifestCandidate.versionCode) {
      latest = releaseCandidate;
    } else if (manifestCandidate.versionCode > releaseCandidate.versionCode) {
      latest = manifestCandidate;
    } else {
      // Same versionCode: use direct release APK URL + rich manifest changes
      latest = {
        ...manifestCandidate,
        apkUrl: releaseCandidate.apkUrl || manifestCandidate.apkUrl,
        changes: manifestCandidate.changes.length ? manifestCandidate.changes : releaseCandidate.changes,
      };
    }
  } else {
    latest = releaseCandidate ?? manifestCandidate;
  }

  if (!latest) {
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      return { status: "error", installedVersion, reason: "You're offline. Connect to the internet and try again." };
    }
    return { status: "none", installedVersion };
  }

  if (installedCode > 0 && latest.versionCode <= installedCode) {
    return {
      status: "up-to-date",
      installedVersion,
      latestVersion: latest.versionName,
    };
  }

  return {
    status: "available",
    installedVersion,
    update: latest,
  };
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
