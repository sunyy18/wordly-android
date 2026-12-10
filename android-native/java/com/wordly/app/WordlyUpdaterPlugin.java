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
    public void downloadAndInstall(PluginCall call) {
        String urlValue = call.getString("url");
        if (urlValue == null || !urlValue.startsWith("https://")) {
            call.reject("A secure HTTPS APK download URL is required.");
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
                call.reject("Could not open the Android install-permission settings.");
            }
            return;
        }

        new Thread(() -> {
            HttpURLConnection connection = null;
            try {
                URL url = new URL(urlValue);
                connection = (HttpURLConnection) url.openConnection();
                connection.setConnectTimeout(15_000);
                connection.setReadTimeout(45_000);
                connection.setInstanceFollowRedirects(true);
                connection.setRequestProperty("Accept", "application/vnd.android.package-archive, application/octet-stream");
                connection.connect();

                if (!"https".equalsIgnoreCase(connection.getURL().getProtocol())) {
                    throw new IllegalStateException("The APK download redirected to an insecure URL.");
                }
                int status = connection.getResponseCode();
                if (status < 200 || status >= 300) {
                    throw new IllegalStateException("APK download failed with HTTP " + status + ".");
                }
                int contentLength = connection.getContentLength();
                if (contentLength > MAX_APK_BYTES) {
                    throw new IllegalStateException("The APK is larger than the supported download limit.");
                }

                File directory = getContext().getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS);
                if (directory == null) directory = getContext().getCacheDir();
                if (!directory.exists() && !directory.mkdirs()) {
                    throw new IllegalStateException("Could not create the update download folder.");
                }
                File apk = new File(directory, "wordly-update.apk");
                if (apk.exists() && !apk.delete()) {
                    throw new IllegalStateException("Could not replace an older update download.");
                }

                try (InputStream input = new BufferedInputStream(connection.getInputStream());
                     FileOutputStream output = new FileOutputStream(apk)) {
                    byte[] buffer = new byte[16 * 1024];
                    int read;
                    long total = 0;
                    while ((read = input.read(buffer)) != -1) {
                        total += read;
                        if (total > MAX_APK_BYTES) throw new IllegalStateException("The APK exceeds the download limit.");
                        output.write(buffer, 0, read);
                    }
                }

                if (apk.length() < 4) throw new IllegalStateException("The downloaded APK is incomplete.");
                try (InputStream check = new java.io.FileInputStream(apk)) {
                    if (check.read() != 'P' || check.read() != 'K') {
                        throw new IllegalStateException("The downloaded file is not a valid APK archive.");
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
                call.reject(error.getMessage() == null ? "Could not install the Wordly update." : error.getMessage());
            } finally {
                if (connection != null) connection.disconnect();
            }
        }, "WordlyApkUpdater").start();
    }
}
