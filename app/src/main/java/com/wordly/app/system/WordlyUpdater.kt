package com.wordly.app.system

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.os.Environment
import android.provider.Settings
import androidx.core.content.FileProvider
import com.wordly.app.BuildConfig
import com.wordly.app.data.DownloadProgress
import com.wordly.app.data.UpdateInfo
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.async
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.withContext
import org.json.JSONObject
import java.io.BufferedInputStream
import java.io.File
import java.io.FileInputStream
import java.io.FileOutputStream
import java.net.HttpURLConnection
import java.net.URL

object WordlyUpdater {
    private const val MAX_APK_BYTES = 250L * 1024L * 1024L
    private val rawGhRegex = Regex("^https://raw\\.githubusercontent\\.com/([^/]+)/([^/]+)/")
    private val semverRegex = Regex("v?(\\d+)\\.(\\d+)\\.(\\d+)")

    fun installedVersionCode(context: Context): Long = runCatching {
        val info = context.packageManager.getPackageInfo(context.packageName, 0)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) info.longVersionCode else @Suppress("DEPRECATION") info.versionCode.toLong()
    }.getOrDefault(BuildConfig.VERSION_CODE.toLong())

    suspend fun checkLatestUpdate(context: Context): UpdateInfo? = coroutineScope {
        val manifestUrl = BuildConfig.UPDATE_MANIFEST_URL
        if (!manifestUrl.startsWith("https://")) return@coroutineScope null
        val installed = installedVersionCode(context)

        val fromManifest = async(Dispatchers.IO) { fetchFromManifest(manifestUrl) }
        val fromRelease = async(Dispatchers.IO) { fetchFromGitHubLatest(manifestUrl) }
        val a = fromManifest.await()
        val b = fromRelease.await()

        val newest = when {
            a == null -> b
            b == null -> a
            b.versionCode > a.versionCode -> b
            a.versionCode > b.versionCode -> a
            else -> a.copy(apkUrl = b.apkUrl.ifEmpty { a.apkUrl }, changes = a.changes.ifEmpty { b.changes })
        }
        if (newest != null && newest.versionCode > installed) newest else null
    }

    suspend fun downloadAndInstall(
        context: Context,
        apkUrl: String,
        onProgress: (DownloadProgress) -> Unit,
    ): Result<String> = withContext(Dispatchers.IO) {
        if (!apkUrl.startsWith("https://")) {
            return@withContext Result.failure(IllegalArgumentException("Invalid download link."))
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && !context.packageManager.canRequestPackageInstalls()) {
            val settings = Intent(
                Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                Uri.parse("package:${context.packageName}"),
            ).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            context.startActivity(settings)
            return@withContext Result.success("permission_required")
        }

        var conn: HttpURLConnection? = null
        try {
            onProgress(DownloadProgress(0, 0, 0))
            conn = (URL(apkUrl).openConnection() as HttpURLConnection).apply {
                connectTimeout = 15_000
                readTimeout = 45_000
                instanceFollowRedirects = true
                setRequestProperty("Accept", "application/vnd.android.package-archive, application/octet-stream")
                connect()
            }
            if (!conn.url.protocol.equals("https", ignoreCase = true)) {
                return@withContext Result.failure(IllegalStateException("Insecure redirect blocked."))
            }
            if (conn.responseCode !in 200..299) {
                return@withContext Result.failure(IllegalStateException("Update download failed."))
            }
            val totalLen = conn.contentLengthLong
            if (totalLen > MAX_APK_BYTES) {
                return@withContext Result.failure(IllegalStateException("Update file is too large."))
            }

            val dir = context.getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS) ?: context.cacheDir
            if (!dir.exists()) dir.mkdirs()
            val apk = File(dir, "wordly-update.apk")
            if (apk.exists()) apk.delete()

            BufferedInputStream(conn.inputStream).use { input ->
                FileOutputStream(apk).use { output ->
                    val buffer = ByteArray(16 * 1024)
                    var total = 0L
                    var lastPct = -1
                    var lastEmit = 0L
                    while (true) {
                        val read = input.read(buffer)
                        if (read == -1) break
                        total += read
                        if (total > MAX_APK_BYTES) throw IllegalStateException("File size limit exceeded.")
                        output.write(buffer, 0, read)
                        val now = System.currentTimeMillis()
                        val pct = if (totalLen > 0) ((total * 100L) / totalLen).toInt().coerceIn(0, 99)
                        else (total / (250L * 1024L)).toInt().coerceIn(0, 95)
                        if (pct != lastPct && (now - lastEmit >= 80L || pct - lastPct >= 3)) {
                            lastPct = pct
                            lastEmit = now
                            onProgress(DownloadProgress(pct, total, totalLen.coerceAtLeast(0L)))
                        }
                    }
                    onProgress(DownloadProgress(100, total, if (totalLen > 0) totalLen else total))
                }
            }

            if (apk.length() < 4) return@withContext Result.failure(IllegalStateException("Incomplete download."))
            FileInputStream(apk).use { check ->
                if (check.read() != 'P'.code || check.read() != 'K'.code) {
                    return@withContext Result.failure(IllegalStateException("Invalid update file."))
                }
            }

            val apkUri = FileProvider.getUriForFile(context, "${context.packageName}.fileprovider", apk)
            val installer = Intent(Intent.ACTION_VIEW).apply {
                setDataAndType(apkUri, "application/vnd.android.package-archive")
                addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            context.startActivity(installer)
            Result.success("installer_opened")
        } catch (e: Exception) {
            Result.failure(e)
        } finally {
            conn?.disconnect()
        }
    }

    private fun fetchText(url: String, accept: String): String? {
        var conn: HttpURLConnection? = null
        return try {
            conn = (URL(url).openConnection() as HttpURLConnection).apply {
                connectTimeout = 10_000
                readTimeout = 10_000
                useCaches = false
                setRequestProperty("Accept", accept)
                setRequestProperty("Cache-Control", "no-cache")
            }
            if (conn.responseCode !in 200..299) null
            else conn.inputStream.bufferedReader().use { it.readText() }
        } catch (_: Exception) {
            null
        } finally {
            conn?.disconnect()
        }
    }

    private fun fetchFromManifest(manifestUrl: String): UpdateInfo? = runCatching {
        val sep = if (manifestUrl.contains("?")) "&" else "?"
        val raw = fetchText("$manifestUrl${sep}t=${System.currentTimeMillis()}", "application/json") ?: return null
        val json = JSONObject(raw)
        if (json.optString("appId") != "com.wordly.app") return null
        val code = json.optLong("versionCode", 0L)
        val name = json.optString("versionName").trim()
        val apk = json.optString("apkUrl").trim()
        if (code <= 0 || name.isEmpty() || !apk.startsWith("https://")) return null
        val notes = json.optString("releaseNotes").trim()
        val arr = json.optJSONArray("changes")
        val changes = buildList {
            if (arr != null) {
                for (i in 0 until arr.length()) {
                    val item = arr.optString(i).trim()
                    if (item.isNotEmpty()) add(item)
                }
            }
        }
        UpdateInfo(name, code, apk, notes, changes.take(8))
    }.getOrNull()

    private fun fetchFromGitHubLatest(manifestUrl: String): UpdateInfo? = runCatching {
        val m = rawGhRegex.find(manifestUrl) ?: return null
        val api = "https://api.github.com/repos/${m.groupValues[1]}/${m.groupValues[2]}/releases/latest"
        val raw = fetchText(api, "application/vnd.github+json") ?: return null
        val obj = JSONObject(raw)
        val vm = semverRegex.find(obj.optString("tag_name")) ?: return null
        val major = vm.groupValues[1].toLong()
        val minor = vm.groupValues[2].toLong()
        val patch = vm.groupValues[3].toLong()
        val code = major * 1_000_000L + minor * 1_000L + patch
        val name = "$major.$minor.$patch"
        val assets = obj.optJSONArray("assets") ?: return null
        var apkUrl = ""
        for (i in 0 until assets.length()) {
            val a = assets.optJSONObject(i) ?: continue
            val an = a.optString("name").lowercase()
            if (an == "wordly-release.apk" || (apkUrl.isEmpty() && an.endsWith(".apk"))) {
                apkUrl = a.optString("browser_download_url")
            }
        }
        if (!apkUrl.startsWith("https://")) return null
        UpdateInfo(name, code, apkUrl, "Version $name is ready.", listOf("Latest improvements and fixes in version $name."))
    }.getOrNull()
}
