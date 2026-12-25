package com.wordly.app

import android.Manifest
import android.annotation.SuppressLint
import android.app.AlarmManager
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.ContextCompat
import com.wordly.app.system.WordlyUpdater
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch

class WordlyUpdateCheckReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context?, intent: Intent?) {
        val appCtx = context?.applicationContext ?: return
        val pending = goAsync()
        CoroutineScope(Dispatchers.IO).launch {
            try {
                val latest = WordlyUpdater.checkLatestUpdate(appCtx)
                if (latest != null) {
                    val prefs = appCtx.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
                    val lastNotified = prefs.getLong(KEY_LAST_NOTIFIED, 0L)
                    if (latest.versionCode > lastNotified) {
                        postNotification(appCtx, latest.versionName, latest.changes.firstOrNull() ?: latest.releaseNotes)
                        prefs.edit().putLong(KEY_LAST_NOTIFIED, latest.versionCode).apply()
                    }
                }
            } catch (_: Exception) {
            } finally {
                scheduleCheck(appCtx, 15 * 60 * 1000L)
                runCatching { pending.finish() }
            }
        }
    }

    @SuppressLint("MissingPermission")
    private fun postNotification(context: Context, versionName: String, body: String) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU &&
            ContextCompat.checkSelfPermission(context, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED
        ) return

        val channel = NotificationChannel(CHANNEL_ID, "App updates", NotificationManager.IMPORTANCE_HIGH).apply {
            description = "Notifies when a new version of Wordly is ready."
        }
        context.getSystemService(NotificationManager::class.java)?.createNotificationChannel(channel)

        val launch = Intent(context, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP or Intent.FLAG_ACTIVITY_CLEAR_TOP
            putExtra(EXTRA_OPEN_UPDATE, true)
        }
        val pi = PendingIntent.getActivity(
            context,
            NOTIFICATION_ID,
            launch,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
        )
        val noteText = body.ifBlank { "Tap to download and install the latest version." }
        val notification = NotificationCompat.Builder(context, CHANNEL_ID)
            .setSmallIcon(R.drawable.ic_stat_wordly)
            .setContentTitle("Wordly $versionName is available")
            .setContentText(noteText)
            .setStyle(NotificationCompat.BigTextStyle().bigText(noteText))
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setAutoCancel(true)
            .setContentIntent(pi)
            .build()
        NotificationManagerCompat.from(context).notify(NOTIFICATION_ID, notification)
    }

    companion object {
        const val ACTION_CHECK = "com.wordly.app.ACTION_CHECK_APP_UPDATE"
        const val EXTRA_OPEN_UPDATE = "wordly_open_update"
        private const val PREFS = "wordly_updater_prefs"
        private const val KEY_LAST_NOTIFIED = "last_notified_code"
        private const val CHANNEL_ID = "wordly-app-updates"
        private const val NOTIFICATION_ID = 73999
        private const val ALARM_REQ = 4199

        fun scheduleCheck(context: Context, delayMs: Long) {
            runCatching {
                val am = context.getSystemService(Context.ALARM_SERVICE) as? AlarmManager ?: return
                val intent = Intent(context, WordlyUpdateCheckReceiver::class.java).setAction(ACTION_CHECK)
                val pi = PendingIntent.getBroadcast(
                    context,
                    ALARM_REQ,
                    intent,
                    PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
                )
                am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, System.currentTimeMillis() + maxOf(60_000L, delayMs), pi)
            }
        }
    }
}
