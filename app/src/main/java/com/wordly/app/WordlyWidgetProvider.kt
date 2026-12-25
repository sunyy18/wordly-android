package com.wordly.app

import android.app.AlarmManager
import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.res.Configuration
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.Typeface
import android.os.Build
import android.os.Bundle
import android.view.View
import android.widget.RemoteViews
import androidx.core.content.res.ResourcesCompat
import com.wordly.app.data.WordItem
import org.json.JSONObject
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Date
import java.util.Locale

class WordlyWidgetProvider : AppWidgetProvider() {

    override fun onEnabled(context: Context) {
        super.onEnabled(context)
        scheduleMidnightRefresh(context)
    }

    override fun onReceive(context: Context, intent: Intent) {
        super.onReceive(context, intent)
        val action = intent.action ?: return
        if (action == ACTION_MIDNIGHT || action == Intent.ACTION_DATE_CHANGED ||
            action == Intent.ACTION_TIME_CHANGED || action == Intent.ACTION_TIMEZONE_CHANGED ||
            action == Intent.ACTION_BOOT_COMPLETED
        ) {
            updateAll(context)
        }
    }

    override fun onUpdate(context: Context, manager: AppWidgetManager, appWidgetIds: IntArray) {
        appWidgetIds.forEach { updateOne(context, manager, it) }
        scheduleMidnightRefresh(context)
    }

    override fun onAppWidgetOptionsChanged(context: Context, manager: AppWidgetManager, appWidgetId: Int, newOptions: Bundle) {
        updateOne(context, manager, appWidgetId)
        super.onAppWidgetOptionsChanged(context, manager, appWidgetId, newOptions)
    }

    companion object {
        private const val PREFS = "wordly_widget"
        const val ACTION_MIDNIGHT = "com.wordly.app.ACTION_WIDGET_MIDNIGHT_REFRESH"
        private const val MIDNIGHT_REQ = 4099

        fun todayKey(): String = SimpleDateFormat("yyyy-MM-dd", Locale.US).format(Date())

        fun syncSchedule(context: Context, todayWord: WordItem, schedule: Map<String, WordItem>) {
            val prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
            val obj = JSONObject()
            schedule.forEach { (dateKey, w) ->
                obj.put(
                    dateKey,
                    JSONObject().apply {
                        put("word", w.word)
                        put("english", w.english)
                    }
                )
            }
            prefs.edit()
                .putString("word", todayWord.word)
                .putString("english", todayWord.english)
                .putString("wordDate", todayKey())
                .putString("dateLabel", SimpleDateFormat("EEE, MMM d", Locale.getDefault()).format(Date()))
                .putString("dailySchedule", obj.toString())
                .apply()
            updateAll(context)
        }

        fun requestPin(context: Context): Boolean {
            if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return false
            val mgr = AppWidgetManager.getInstance(context)
            if (!mgr.isRequestPinAppWidgetSupported) return false
            return mgr.requestPinAppWidget(ComponentName(context, WordlyWidgetProvider::class.java), null, null)
        }

        fun updateAll(context: Context) {
            val mgr = AppWidgetManager.getInstance(context)
            val ids = mgr.getAppWidgetIds(ComponentName(context, WordlyWidgetProvider::class.java))
            ids.forEach { updateOne(context, mgr, it) }
            if (ids.isNotEmpty()) scheduleMidnightRefresh(context)
        }

        fun scheduleMidnightRefresh(context: Context) {
            runCatching {
                val am = context.getSystemService(Context.ALARM_SERVICE) as? AlarmManager ?: return
                val next = Calendar.getInstance().apply {
                    add(Calendar.DAY_OF_YEAR, 1)
                    set(Calendar.HOUR_OF_DAY, 0)
                    set(Calendar.MINUTE, 0)
                    set(Calendar.SECOND, 2)
                    set(Calendar.MILLISECOND, 0)
                }
                val pi = PendingIntent.getBroadcast(
                    context,
                    MIDNIGHT_REQ,
                    Intent(context, WordlyWidgetProvider::class.java).setAction(ACTION_MIDNIGHT),
                    PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
                )
                am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, next.timeInMillis, pi)
            }
        }

        private fun updateOne(context: Context, manager: AppWidgetManager, widgetId: Int) {
            val prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
            val today = todayKey()
            if (prefs.getString("wordDate", "") != today) {
                runCatching {
                    val sched = JSONObject(prefs.getString("dailySchedule", "{}") ?: "{}")
                    val entry = sched.optJSONObject(today)
                    if (entry != null && entry.optString("word").isNotBlank()) {
                        prefs.edit()
                            .putString("word", entry.optString("word"))
                            .putString("english", entry.optString("english"))
                            .putString("wordDate", today)
                            .putString("dateLabel", SimpleDateFormat("EEE, MMM d", Locale.getDefault()).format(Date()))
                            .apply()
                    }
                }
            }

            val views = RemoteViews(context.packageName, R.layout.wordly_widget)
            val dark = (context.resources.configuration.uiMode and Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES
            views.setInt(R.id.widget_card, "setBackgroundResource", if (dark) R.drawable.widget_bg_frosted else R.drawable.widget_bg_paper)
            views.setInt(R.id.widget_meta, "setBackgroundResource", if (dark) R.drawable.widget_meta_pill_dark else R.drawable.widget_meta_pill_light)
            views.setImageViewResource(R.id.widget_divider, if (dark) R.drawable.widget_accent_line_dark else R.drawable.widget_accent_line_light)

            val mainColor = if (dark) Color.rgb(248, 249, 252) else Color.rgb(24, 27, 36)
            val subColor = if (dark) Color.rgb(206, 212, 224) else Color.rgb(84, 90, 106)
            views.setTextColor(R.id.widget_meta, subColor)
            views.setTextColor(R.id.widget_meaning, subColor)

            val wordText = prefs.getString("word", "Wordly") ?: "Wordly"
            val dateLabel = prefs.getString("dateLabel", "") ?: ""
            views.setTextViewText(
                R.id.widget_meta,
                if (dateLabel.isNotBlank()) "WORD OF THE DAY  ·  ${dateLabel.uppercase(Locale.US)}" else "WORD OF THE DAY",
            )
            val options = manager.getAppWidgetOptions(widgetId)
            val minWidthDp = options?.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 250) ?: 250
            views.setImageViewBitmap(R.id.widget_word_image, renderWordBitmap(context, wordText, mainColor, maxOf(160, minWidthDp - 36)))
            views.setTextViewText(R.id.widget_meaning, prefs.getString("english", "Open Wordly for today's word.") ?: "")
            views.setViewVisibility(R.id.widget_example, View.GONE)

            val launch = context.packageManager.getLaunchIntentForPackage(context.packageName)
            if (launch != null) {
                val pi = PendingIntent.getActivity(context, 0, launch, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
                views.setOnClickPendingIntent(R.id.widget_card, pi)
            }
            manager.updateAppWidget(widgetId, views)
        }

        private fun renderWordBitmap(context: Context, text: String, color: Int, maxWidthDp: Int): Bitmap {
            val dm = context.resources.displayMetrics
            val maxPx = maxOf(140, (maxWidthDp * dm.density).toInt())
            val typeface = runCatching { ResourcesCompat.getFont(context, R.font.wordly_serif_bold) }.getOrNull()
                ?: Typeface.create(Typeface.SERIF, Typeface.BOLD)
            val paint = Paint(Paint.ANTI_ALIAS_FLAG or Paint.SUBPIXEL_TEXT_FLAG).apply {
                this.color = color
                this.typeface = typeface
                textAlign = Paint.Align.CENTER
                letterSpacing = -0.02f
                textSize = 36f * dm.density
            }
            val measured = paint.measureText(text)
            if (measured > maxPx * 0.92f && measured > 0f) {
                paint.textSize = maxOf(20f * dm.density, paint.textSize * ((maxPx * 0.92f) / measured))
            }
            val fm = paint.fontMetrics
            val w = maxOf(90, minOf(maxPx, paint.measureText(text).toInt() + (14 * dm.density).toInt()))
            val h = maxOf(34, (fm.descent - fm.ascent).toInt() + (4 * dm.density).toInt())
            val bmp = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888)
            Canvas(bmp).drawText(text, w / 2f, -fm.ascent + dm.density, paint)
            return bmp
        }
    }
}
