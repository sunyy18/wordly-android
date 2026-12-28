package com.wordly.app;

import android.Manifest;
import android.app.AlarmManager;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.net.ConnectivityManager;
import android.net.Network;
import android.net.NetworkCapabilities;
import android.os.Build;

import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;
import androidx.core.content.ContextCompat;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public class WordlyUpdateCheckReceiver extends BroadcastReceiver {
    public static final String ACTION_CHECK_UPDATE = "com.wordly.app.ACTION_CHECK_APP_UPDATE";
    public static final String EXTRA_OPEN_UPDATE = "wordly_open_update";
    public static final String PREFS_NAME = "wordly_updater_prefs";
    public static final String KEY_MANIFEST_URL = "manifest_url";
    public static final String KEY_LAST_NOTIFIED_CODE = "last_notified_version_code";

    private static final String CHANNEL_ID = "wordly-app-updates";
    private static final int NOTIFICATION_ID = 73999;
    private static final int ALARM_REQUEST_CODE = 4199;
    private static final Pattern RAW_GH_PATTERN =
            Pattern.compile("^https://raw\\.githubusercontent\\.com/([^/]+)/([^/]+)/");
    private static final Pattern SEMVER_PATTERN =
            Pattern.compile("v?(\\d+)\\.(\\d+)\\.(\\d+)");

    private static final class UpdateCandidate {
        final long versionCode;
        final String versionName;
        final String body;

        UpdateCandidate(long versionCode, String versionName, String body) {
            this.versionCode = versionCode;
            this.versionName = versionName;
            this.body = body;
        }
    }

    public static void saveManifestUrl(Context context, String url) {
        if (context == null || url == null || !url.startsWith("https://")) return;
        SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        prefs.edit().putString(KEY_MANIFEST_URL, url.trim()).apply();
    }

    public static void scheduleCheck(Context context, long delayMillis) {
        if (context == null) return;
        try {
            AlarmManager alarmManager = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
            if (alarmManager == null) return;
            Intent intent = new Intent(context, WordlyUpdateCheckReceiver.class);
            intent.setAction(ACTION_CHECK_UPDATE);
            int flags = PendingIntent.FLAG_UPDATE_CURRENT
                    | (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M ? PendingIntent.FLAG_IMMUTABLE : 0);
            PendingIntent pending = PendingIntent.getBroadcast(context, ALARM_REQUEST_CODE, intent, flags);
            long triggerAt = System.currentTimeMillis() + Math.max(60_000L, delayMillis);
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                alarmManager.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAt, pending);
            } else {
                alarmManager.set(AlarmManager.RTC_WAKEUP, triggerAt, pending);
            }
        } catch (Exception ignored) {
        }
    }

    @Override
    public void onReceive(Context context, Intent intent) {
        if (context == null) return;
        final PendingResult pendingResult = goAsync();
        final Context appContext = context.getApplicationContext();

        new Thread(() -> {
            try {
                SharedPreferences prefs = appContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
                String manifestUrl = prefs.getString(KEY_MANIFEST_URL, "");
                if (manifestUrl == null || !manifestUrl.startsWith("https://")) {
                    return;
                }
                if (!isNetworkConnected(appContext)) {
                    scheduleCheck(appContext, 15 * 60 * 1000L);
                    return;
                }

                long installedCode = getInstalledVersionCode(appContext);
                if (installedCode <= 0) return;

                // Check both android-update.json and GitHub releases/latest and ALWAYS pick the highest versionCode
                // so users who missed previous updates only get notified about the newest release.
                // Check GitHub Releases API first to avoid ~5-minute raw.githubusercontent.com CDN caching.
                UpdateCandidate fromRelease = fetchFromLatestGitHubRelease(manifestUrl);
                UpdateCandidate fromManifest = fetchFromManifest(manifestUrl);
                UpdateCandidate best = pickNewest(fromManifest, fromRelease);
                if (best == null || best.versionCode <= installedCode) return;

                long lastNotified = prefs.getLong(KEY_LAST_NOTIFIED_CODE, 0L);
                if (best.versionCode <= lastNotified) return;

                postUpdateNotification(appContext, best.versionName, best.body);
                prefs.edit().putLong(KEY_LAST_NOTIFIED_CODE, best.versionCode).apply();
            } catch (Exception ignored) {
            } finally {
                scheduleCheck(appContext, 15 * 60 * 1000L);
                try {
                    pendingResult.finish();
                } catch (Exception ignored) {
                }
            }
        }, "WordlyBgUpdateCheck").start();
    }

    private UpdateCandidate pickNewest(UpdateCandidate a, UpdateCandidate b) {
        if (a == null) return b;
        if (b == null) return a;
        return b.versionCode > a.versionCode ? b : a;
    }

    private String fetchUrlText(String targetUrl, String acceptHeader) {
        HttpURLConnection conn = null;
        try {
            URL url = new URL(targetUrl);
            conn = (HttpURLConnection) url.openConnection();
            conn.setConnectTimeout(10_000);
            conn.setReadTimeout(10_000);
            conn.setUseCaches(false);
            conn.setInstanceFollowRedirects(true);
            conn.setRequestProperty("User-Agent", "Wordly-Android-Updater/7.2.14");
            conn.setRequestProperty("Accept", acceptHeader);
            conn.setRequestProperty("Cache-Control", "no-cache");
            int status = conn.getResponseCode();
            if (status < 200 || status >= 300) return null;
            StringBuilder sb = new StringBuilder();
            try (BufferedReader reader = new BufferedReader(
                    new InputStreamReader(conn.getInputStream(), StandardCharsets.UTF_8))) {
                String line;
                while ((line = reader.readLine()) != null) sb.append(line);
            }
            return sb.toString();
        } catch (Exception ignored) {
            return null;
        } finally {
            if (conn != null) conn.disconnect();
        }
    }

    private UpdateCandidate fetchFromManifest(String manifestUrl) {
        try {
            String raw = fetchUrlText(manifestUrl, "application/json");
            if (raw == null) return null;
            JSONObject json = new JSONObject(raw);
            if (!"com.wordly.app".equals(json.optString("appId", ""))) return null;
            long remoteCode = json.optLong("versionCode", 0L);
            String versionName = json.optString("versionName", "").trim();
            String apkUrl = json.optString("apkUrl", "").trim();
            if (remoteCode <= 0 || versionName.isEmpty() || !apkUrl.startsWith("https://")) return null;
            return new UpdateCandidate(remoteCode, versionName, buildNotificationBody(json));
        } catch (Exception ignored) {
            return null;
        }
    }

    private UpdateCandidate fetchFromLatestGitHubRelease(String manifestUrl) {
        try {
            Matcher m = RAW_GH_PATTERN.matcher(manifestUrl);
            if (!m.find()) return null;
            String apiUrl = "https://api.github.com/repos/" + m.group(1) + "/" + m.group(2) + "/releases/latest";
            String raw = fetchUrlText(apiUrl, "application/vnd.github+json");
            if (raw == null) return null;
            JSONObject release = new JSONObject(raw);
            String tag = release.optString("tag_name", "").trim();
            Matcher vm = SEMVER_PATTERN.matcher(tag);
            if (!vm.find()) return null;
            long major = Long.parseLong(vm.group(1));
            long minor = Long.parseLong(vm.group(2));
            long patch = Long.parseLong(vm.group(3));
            long versionCode = major * 1_000_000L + minor * 1_000L + patch;
            String versionName = major + "." + minor + "." + patch;

            JSONArray assets = release.optJSONArray("assets");
            boolean hasApk = false;
            if (assets != null) {
                for (int i = 0; i < assets.length(); i++) {
                    JSONObject asset = assets.optJSONObject(i);
                    if (asset != null && asset.optString("name", "").endsWith(".apk")) {
                        hasApk = true;
                        break;
                    }
                }
            }
            if (!hasApk) return null;
            String body = "Version " + versionName + " is ready — tap to download and update.";
            return new UpdateCandidate(versionCode, versionName, body);
        } catch (Exception ignored) {
            return null;
        }
    }

    private String buildNotificationBody(JSONObject json) {
        JSONArray changes = json.optJSONArray("changes");
        if (changes != null && changes.length() > 0) {
            String first = changes.optString(0, "").trim();
            if (!first.isEmpty()) {
                return "New: " + first + " — Tap to update.";
            }
        }
        String notes = json.optString("releaseNotes", "").trim();
        return notes.isEmpty() ? "Tap to download and install the latest version." : notes;
    }

    private void postUpdateNotification(Context context, String versionName, String body) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU
                && ContextCompat.checkSelfPermission(context, Manifest.permission.POST_NOTIFICATIONS)
                != PackageManager.PERMISSION_GRANTED) {
            return;
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel channel = new NotificationChannel(
                    CHANNEL_ID,
                    "App updates",
                    NotificationManager.IMPORTANCE_HIGH
            );
            channel.setDescription("Notifies when a new version of Wordly is ready.");
            NotificationManager manager = context.getSystemService(NotificationManager.class);
            if (manager != null) manager.createNotificationChannel(channel);
        }

        Intent launchIntent = new Intent(context, MainActivity.class);
        launchIntent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        launchIntent.putExtra(EXTRA_OPEN_UPDATE, true);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT
                | (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M ? PendingIntent.FLAG_IMMUTABLE : 0);
        PendingIntent contentIntent = PendingIntent.getActivity(context, NOTIFICATION_ID, launchIntent, flags);

        NotificationCompat.Builder builder = new NotificationCompat.Builder(context, CHANNEL_ID)
                .setSmallIcon(R.drawable.ic_stat_wordly)
                .setContentTitle("Wordly " + versionName + " is available")
                .setContentText(body)
                .setStyle(new NotificationCompat.BigTextStyle().bigText(body))
                .setPriority(NotificationCompat.PRIORITY_HIGH)
                .setAutoCancel(true)
                .setContentIntent(contentIntent);

        NotificationManagerCompat.from(context).notify(NOTIFICATION_ID, builder.build());
    }

    private long getInstalledVersionCode(Context context) {
        try {
            PackageInfo info = context.getPackageManager().getPackageInfo(context.getPackageName(), 0);
            return Build.VERSION.SDK_INT >= Build.VERSION_CODES.P ? info.getLongVersionCode() : info.versionCode;
        } catch (Exception ignored) {
            return 0L;
        }
    }

    private boolean isNetworkConnected(Context context) {
        try {
            ConnectivityManager cm = (ConnectivityManager) context.getSystemService(Context.CONNECTIVITY_SERVICE);
            if (cm == null) return true;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                Network active = cm.getActiveNetwork();
                if (active == null) return false;
                NetworkCapabilities caps = cm.getNetworkCapabilities(active);
                return caps != null && caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET);
            }
            return true;
        } catch (Exception ignored) {
            return true;
        }
    }
}
