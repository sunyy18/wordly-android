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

public class WordlyUpdateCheckReceiver extends BroadcastReceiver {
    public static final String ACTION_CHECK_UPDATE = "com.wordly.app.ACTION_CHECK_APP_UPDATE";
    public static final String EXTRA_OPEN_UPDATE = "wordly_open_update";
    public static final String PREFS_NAME = "wordly_updater_prefs";
    public static final String KEY_MANIFEST_URL = "manifest_url";
    public static final String KEY_LAST_NOTIFIED_CODE = "last_notified_version_code";

    private static final String CHANNEL_ID = "wordly-app-updates";
    private static final int NOTIFICATION_ID = 73999;
    private static final int ALARM_REQUEST_CODE = 4199;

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
            // Scheduling is best-effort across OEMs.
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

                String sep = manifestUrl.contains("?") ? "&" : "?";
                URL url = new URL(manifestUrl + sep + "t=" + System.currentTimeMillis());
                HttpURLConnection conn = (HttpURLConnection) url.openConnection();
                conn.setConnectTimeout(10_000);
                conn.setReadTimeout(10_000);
                conn.setUseCaches(false);
                conn.setRequestProperty("Accept", "application/json");
                try {
                    int status = conn.getResponseCode();
                    if (status < 200 || status >= 300) return;

                    StringBuilder sb = new StringBuilder();
                    try (BufferedReader reader = new BufferedReader(
                            new InputStreamReader(conn.getInputStream(), StandardCharsets.UTF_8))) {
                        String line;
                        while ((line = reader.readLine()) != null) {
                            sb.append(line);
                        }
                    }

                    JSONObject json = new JSONObject(sb.toString());
                    if (!"com.wordly.app".equals(json.optString("appId", ""))) return;
                    long remoteCode = json.optLong("versionCode", 0L);
                    String versionName = json.optString("versionName", "").trim();
                    String apkUrl = json.optString("apkUrl", "").trim();
                    if (remoteCode <= installedCode || versionName.isEmpty() || !apkUrl.startsWith("https://")) {
                        return;
                    }

                    long lastNotified = prefs.getLong(KEY_LAST_NOTIFIED_CODE, 0L);
                    if (lastNotified == remoteCode) return;

                    String body = buildNotificationBody(json);
                    postUpdateNotification(appContext, versionName, body);
                    prefs.edit().putLong(KEY_LAST_NOTIFIED_CODE, remoteCode).apply();
                } finally {
                    conn.disconnect();
                }
            } catch (Exception ignored) {
                // Keep background check silent on transient network issues.
            } finally {
                // Re-arm periodic check every 15 minutes so future updates notify automatically.
                scheduleCheck(appContext, 15 * 60 * 1000L);
                try {
                    pendingResult.finish();
                } catch (Exception ignored) {
                }
            }
        }, "WordlyBgUpdateCheck").start();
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
