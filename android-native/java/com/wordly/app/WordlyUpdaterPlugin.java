package com.wordly.app;

import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.Settings;

import androidx.core.content.FileProvider;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.BufferedInputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;

@CapacitorPlugin(name = "WordlyUpdater")
public class WordlyUpdaterPlugin extends Plugin {
    private static final int MAX_APK_BYTES = 250 * 1024 * 1024;

    @PluginMethod
    public void getInstalledVersion(PluginCall call) {
        try {
            android.content.pm.PackageInfo info = getContext().getPackageManager()
                    .getPackageInfo(getContext().getPackageName(), 0);
            long versionCode = Build.VERSION.SDK_INT >= Build.VERSION_CODES.P
                    ? info.getLongVersionCode() : info.versionCode;
            JSObject result = new JSObject();
            result.put("versionName", info.versionName == null ? "1.0" : info.versionName);
            result.put("versionCode", versionCode);
            call.resolve(result);
        } catch (Exception error) {
            call.reject("Could not read the installed Wordly version.");
        }
    }

    @PluginMethod
    public void configureUpdateChannel(PluginCall call) {
        String url = call.getString("url", "");
        if (url != null && url.startsWith("https://")) {
            WordlyUpdateCheckReceiver.saveManifestUrl(getContext(), url);
            // Schedule an early background check ~2.5 minutes out so newly uploaded updates notify quickly.
            WordlyUpdateCheckReceiver.scheduleCheck(getContext(), 150_000L);
        }
        JSObject result = new JSObject();
        result.put("configured", true);
        call.resolve(result);
    }

    private void emitProgress(int percent, long downloadedBytes, long totalBytes) {
        JSObject payload = new JSObject();
        payload.put("percent", Math.max(0, Math.min(100, percent)));
        payload.put("downloadedBytes", downloadedBytes);
        payload.put("totalBytes", totalBytes);
        notifyListeners("updateDownloadProgress", payload);
    }

    @PluginMethod
    public void downloadAndInstall(PluginCall call) {
        String urlValue = call.getString("url");
        if (urlValue == null || !urlValue.startsWith("https://")) {
            call.reject("A secure download link is required.");
            return;
        }

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O
                && !getContext().getPackageManager().canRequestPackageInstalls()) {
            try {
                Intent settings = new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                        Uri.parse("package:" + getContext().getPackageName()));
                getActivity().startActivity(settings);
                JSObject result = new JSObject();
                result.put("permissionRequired", true);
                call.resolve(result);
            } catch (Exception error) {
                call.reject("Could not open install-permission settings.");
            }
            return;
        }

        new Thread(() -> {
            HttpURLConnection connection = null;
            try {
                emitProgress(0, 0, 0);
                URL url = new URL(urlValue);
                connection = (HttpURLConnection) url.openConnection();
                connection.setConnectTimeout(15_000);
                connection.setReadTimeout(45_000);
                connection.setInstanceFollowRedirects(true);
                connection.setRequestProperty("User-Agent", "Wordly-Android-Updater/7.2.26");
                connection.setRequestProperty("Accept", "application/vnd.android.package-archive, application/octet-stream");
                connection.connect();

                if (!"https".equalsIgnoreCase(connection.getURL().getProtocol())) {
                    throw new IllegalStateException("Download redirected to an insecure address.");
                }
                int status = connection.getResponseCode();
                if (status < 200 || status >= 300) {
                    throw new IllegalStateException("Update download failed.");
                }
                long contentLength = Build.VERSION.SDK_INT >= Build.VERSION_CODES.N
                        ? connection.getContentLengthLong()
                        : connection.getContentLength();
                if (contentLength > MAX_APK_BYTES) {
                    throw new IllegalStateException("Update file is too large.");
                }

                File directory = getContext().getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS);
                if (directory == null) directory = getContext().getCacheDir();
                if (!directory.exists() && !directory.mkdirs()) {
                    throw new IllegalStateException("Could not prepare download folder.");
                }
                File apk = new File(directory, "wordly-update.apk");
                if (apk.exists() && !apk.delete()) {
                    throw new IllegalStateException("Could not replace previous download.");
                }

                try (InputStream input = new BufferedInputStream(connection.getInputStream());
                     FileOutputStream output = new FileOutputStream(apk)) {
                    byte[] buffer = new byte[16 * 1024];
                    int read;
                    long total = 0;
                    int lastPercent = -1;
                    long lastEmitMs = 0L;
                    while ((read = input.read(buffer)) != -1) {
                        total += read;
                        if (total > MAX_APK_BYTES) throw new IllegalStateException("Download exceeded size limit.");
                        output.write(buffer, 0, read);

                        long now = System.currentTimeMillis();
                        int pct = contentLength > 0
                                ? (int) Math.min(99L, (total * 100L) / contentLength)
                                : (int) Math.min(95L, total / (250 * 1024));
                        if (pct != lastPercent && (now - lastEmitMs >= 90L || pct - lastPercent >= 3)) {
                            lastPercent = pct;
                            lastEmitMs = now;
                            emitProgress(pct, total, Math.max(0L, contentLength));
                        }
                    }
                    emitProgress(100, total, contentLength > 0 ? contentLength : total);
                }

                if (apk.length() < 4) throw new IllegalStateException("Downloaded update is incomplete.");
                try (InputStream check = new java.io.FileInputStream(apk)) {
                    if (check.read() != 'P' || check.read() != 'K') {
                        throw new IllegalStateException("Downloaded update file is invalid.");
                    }
                }

                Uri apkUri = FileProvider.getUriForFile(
                        getContext(), getContext().getPackageName() + ".fileprovider", apk);
                Intent installer = new Intent(Intent.ACTION_VIEW);
                installer.setDataAndType(apkUri, "application/vnd.android.package-archive");
                installer.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
                getContext().startActivity(installer);

                JSObject result = new JSObject();
                result.put("installerOpened", true);
                call.resolve(result);
            } catch (Exception error) {
                call.reject(error.getMessage() == null ? "Could not install the update." : error.getMessage());
            } finally {
                if (connection != null) connection.disconnect();
            }
        }, "WordlyApkUpdater").start();
    }
}
