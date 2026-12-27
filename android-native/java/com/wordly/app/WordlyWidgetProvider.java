package com.wordly.app;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.res.Configuration;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.Typeface;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.widget.RemoteViews;

import androidx.core.content.res.ResourcesCompat;

import org.json.JSONArray;
import org.json.JSONObject;

import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Date;
import java.util.Locale;

public class WordlyWidgetProvider extends AppWidgetProvider {
    private static final String PREFS = "wordly_widget";
    public static final String ACTION_MIDNIGHT_REFRESH = "com.wordly.app.ACTION_WIDGET_MIDNIGHT_REFRESH";
    private static final int MIDNIGHT_ALARM_REQUEST_CODE = 4099;

    public static String todayKey() {
        return new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date());
    }

    public static void updateAll(Context context) {
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        ComponentName provider = new ComponentName(context, WordlyWidgetProvider.class);
        int[] ids = manager.getAppWidgetIds(provider);
        for (int id : ids) updateOne(context, manager, id);
        if (ids != null && ids.length > 0) {
            scheduleMidnightRefresh(context);
        }
    }

    /**
     * Schedules an automatic refresh right after 12:00 AM (00:00:05 local time) so the widget
     * always switches to the next day's word automatically at midnight.
     */
    public static void scheduleMidnightRefresh(Context context) {
        try {
            AlarmManager alarmManager = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
            if (alarmManager == null) return;

            Calendar nextMidnight = Calendar.getInstance();
            nextMidnight.add(Calendar.DAY_OF_YEAR, 1);
            nextMidnight.set(Calendar.HOUR_OF_DAY, 0);
            nextMidnight.set(Calendar.MINUTE, 0);
            nextMidnight.set(Calendar.SECOND, 1);
            nextMidnight.set(Calendar.MILLISECOND, 0);

            Intent intent = new Intent(context, WordlyWidgetProvider.class);
            intent.setAction(ACTION_MIDNIGHT_REFRESH);
            int flags = PendingIntent.FLAG_UPDATE_CURRENT;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) flags |= PendingIntent.FLAG_IMMUTABLE;
            PendingIntent pending = PendingIntent.getBroadcast(context, MIDNIGHT_ALARM_REQUEST_CODE, intent, flags);

            long triggerAtMillis = nextMidnight.getTimeInMillis();
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                alarmManager.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAtMillis, pending);
            } else {
                alarmManager.set(AlarmManager.RTC_WAKEUP, triggerAtMillis, pending);
            }
        } catch (Exception ignored) {
        }
    }

    public static void cancelMidnightRefresh(Context context) {
        try {
            AlarmManager alarmManager = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
            if (alarmManager == null) return;
            Intent intent = new Intent(context, WordlyWidgetProvider.class);
            intent.setAction(ACTION_MIDNIGHT_REFRESH);
            int flags = PendingIntent.FLAG_UPDATE_CURRENT;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) flags |= PendingIntent.FLAG_IMMUTABLE;
            PendingIntent pending = PendingIntent.getBroadcast(context, MIDNIGHT_ALARM_REQUEST_CODE, intent, flags);
            alarmManager.cancel(pending);
        } catch (Exception ignored) {
        }
    }

    @Override
    public void onEnabled(Context context) {
        super.onEnabled(context);
        scheduleMidnightRefresh(context);
    }

    @Override
    public void onDisabled(Context context) {
        super.onDisabled(context);
        cancelMidnightRefresh(context);
    }

    @Override
    public void onReceive(Context context, Intent intent) {
        super.onReceive(context, intent);
        if (intent == null) return;
        String action = intent.getAction();
        if (ACTION_MIDNIGHT_REFRESH.equals(action)
                || Intent.ACTION_DATE_CHANGED.equals(action)
                || Intent.ACTION_TIME_CHANGED.equals(action)
                || Intent.ACTION_TIMEZONE_CHANGED.equals(action)
                || Intent.ACTION_BOOT_COMPLETED.equals(action)) {
            updateAll(context);
        }
    }

    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] appWidgetIds) {
        for (int id : appWidgetIds) updateOne(context, manager, id);
        scheduleMidnightRefresh(context);
    }

    @Override
    public void onAppWidgetOptionsChanged(Context context, AppWidgetManager manager, int appWidgetId, Bundle newOptions) {
        updateOne(context, manager, appWidgetId);
        super.onAppWidgetOptionsChanged(context, manager, appWidgetId, newOptions);
    }

    private static Typeface loadEditorialSerif(Context context) {
        try {
            Typeface embedded = ResourcesCompat.getFont(context, R.font.wordly_serif_bold);
            if (embedded != null) return embedded;
        } catch (Exception ignored) {
        }
        return Typeface.create(Typeface.SERIF, Typeface.BOLD);
    }

    private static Bitmap renderEditorialWordBitmap(Context context, String text, float spSize, int color, int maxWidthDp) {
        float density = context.getResources().getDisplayMetrics().density;
        float scaledDensity = context.getResources().getDisplayMetrics().scaledDensity;
        int maxWidthPx = Math.max(130, Math.round(maxWidthDp * density));

        Paint paint = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        paint.setColor(color);
        paint.setTypeface(loadEditorialSerif(context));
        paint.setTextAlign(Paint.Align.CENTER);
        paint.setLetterSpacing(-0.02f);

        float textPx = spSize * scaledDensity;
        paint.setTextSize(textPx);

        float measured = paint.measureText(text);
        float targetWidth = maxWidthPx * 0.92f;
        if (measured > targetWidth && measured > 0f) {
            textPx = Math.max(20f * scaledDensity, textPx * (targetWidth / measured));
            paint.setTextSize(textPx);
        }

        Paint.FontMetrics fm = paint.getFontMetrics();
        int width = Math.max(90, Math.min(maxWidthPx, (int) Math.ceil(paint.measureText(text)) + Math.round(14 * density)));
        int height = Math.max(34, (int) Math.ceil(fm.descent - fm.ascent) + Math.round(4 * density));

        Bitmap bitmap = Bitmap.createBitmap(width, height, Bitmap.Config.ARGB_8888);
        Canvas canvas = new Canvas(bitmap);
        float baseline = -fm.ascent + Math.round(1 * density);
        canvas.drawText(text, width / 2f, baseline, paint);
        return bitmap;
    }

    private static boolean isRichDarkCard(String background) {
        return "wordly".equals(background)
                || "aurora".equals(background)
                || "ocean".equals(background)
                || "forest".equals(background)
                || "sunset".equals(background)
                || "frosted".equals(background)
                || "obsidian".equals(background)
                || "midnight".equals(background);
    }

    private static void updateOne(Context context, AppWidgetManager manager, int appWidgetId) {
        SharedPreferences prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        refreshWordForNewDay(prefs);

        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.wordly_widget);
        boolean systemDark = (context.getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK)
                == Configuration.UI_MODE_NIGHT_YES;
        String theme = prefs.getString("theme", "system");
        String background = prefs.getString("background", "wordly");
        boolean dark = "dark".equals(theme) || ("system".equals(theme) && systemDark) || isRichDarkCard(background);
        boolean richCard = isRichDarkCard(background);
        boolean useLightSurfaceStyle = !richCard && !dark;

        int drawable = backgroundDrawable(background, dark);
        views.setInt(R.id.widget_card, "setBackgroundResource", drawable);
        views.setInt(R.id.widget_meta, "setBackgroundResource",
                useLightSurfaceStyle ? R.drawable.widget_meta_pill_light : R.drawable.widget_meta_pill_dark);
        views.setImageViewResource(R.id.widget_divider,
                useLightSurfaceStyle ? R.drawable.widget_accent_line_light : R.drawable.widget_accent_line_dark);

        int mainText;
        int secondaryText;
        int metaText;
        if (richCard) {
            mainText = Color.WHITE;
            secondaryText = Color.rgb(242, 238, 252);
            metaText = Color.rgb(236, 226, 255);
        } else if (dark) {
            mainText = Color.rgb(248, 245, 252);
            secondaryText = Color.rgb(214, 206, 226);
            metaText = Color.rgb(220, 210, 238);
        } else {
            mainText = Color.rgb(32, 27, 40);
            secondaryText = Color.rgb(86, 77, 99);
            metaText = Color.rgb(96, 66, 146);
        }

        views.setTextColor(R.id.widget_meta, metaText);
        views.setTextColor(R.id.widget_meaning, secondaryText);
        views.setTextColor(R.id.widget_example, secondaryText);

        String wordText = prefs.getString("word", "Wordly");
        String dateLabel = prefs.getString("dateLabel", "");
        boolean showDate = prefs.getBoolean("showDate", true);

        StringBuilder metaBuilder = new StringBuilder("WORD OF THE DAY");
        if (showDate && dateLabel != null && !dateLabel.trim().isEmpty()) {
            metaBuilder.append("  ·  ");
            metaBuilder.append(dateLabel.trim().toUpperCase(Locale.US));
        }
        String metaLine = metaBuilder.toString();
        views.setTextViewText(R.id.widget_meta, metaLine);
        views.setViewVisibility(R.id.widget_meta, metaLine.isEmpty() ? View.GONE : View.VISIBLE);

        Bundle options = manager.getAppWidgetOptions(appWidgetId);
        int minWidthDp = options != null ? options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 260) : 260;
        String content = prefs.getString("content", "meaning");
        boolean showMeaning = !"word".equals(content);
        String sizePref = prefs.getString("textSize", "medium");
        float spSize = "small".equals(sizePref) ? 31f : "large".equals(sizePref) ? 43f : 37f;
        if (!showMeaning) spSize += 3f;

        Bitmap wordBitmap = renderEditorialWordBitmap(context, wordText, spSize, mainText, Math.max(160, minWidthDp - 36));
        views.setImageViewBitmap(R.id.widget_word_image, wordBitmap);
        views.setContentDescription(R.id.widget_word_image, wordText);

        views.setTextViewText(R.id.widget_meaning, prefs.getString("english", "Open Wordly for today's word."));
        views.setTextViewText(R.id.widget_example, prefs.getString("example", ""));

        views.setViewVisibility(R.id.widget_divider, showMeaning ? View.VISIBLE : View.GONE);
        views.setViewVisibility(R.id.widget_meaning, showMeaning ? View.VISIBLE : View.GONE);
        views.setViewVisibility(R.id.widget_example, "example".equals(content) ? View.VISIBLE : View.GONE);

        int piFlags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) piFlags |= PendingIntent.FLAG_IMMUTABLE;

        Intent launch = context.getPackageManager().getLaunchIntentForPackage(context.getPackageName());
        if (launch != null) {
            PendingIntent pending = PendingIntent.getActivity(context, 0, launch, piFlags);
            views.setOnClickPendingIntent(R.id.widget_card, pending);
        }
        manager.updateAppWidget(appWidgetId, views);
    }

    private static void refreshWordForNewDay(SharedPreferences prefs) {
        String today = todayKey();
        if (today.equals(prefs.getString("wordDate", ""))) return;
        String freshDateLabel = new SimpleDateFormat("EEE, MMM d", Locale.getDefault()).format(new Date());
        try {
            // 1. Prefer the exact pre-computed universal Word of the Day schedule for today.
            String rawSchedule = prefs.getString("dailySchedule", "{}");
            if (rawSchedule != null && rawSchedule.startsWith("{")) {
                JSONObject schedule = new JSONObject(rawSchedule);
                JSONObject scheduledToday = schedule.optJSONObject(today);
                if (scheduledToday != null && !scheduledToday.optString("word", "").trim().isEmpty()) {
                    prefs.edit()
                        .putString("word", scheduledToday.optString("word", prefs.getString("word", "Wordly")))
                        .putString("category", scheduledToday.optString("category", ""))
                        .putString("english", scheduledToday.optString("english", ""))
                        .putString("hindi", scheduledToday.optString("hindi", ""))
                        .putString("example", scheduledToday.optString("example", ""))
                        .putString("wordDate", today)
                        .putString("dateLabel", freshDateLabel)
                        .apply();
                    return;
                }
            }

            // 2. Fallback if user has been offline > 30 days: pick deterministically by universal date.
            JSONArray candidates = new JSONArray(prefs.getString("candidates", "[]"));
            if (candidates.length() > 0) {
                String previousWord = prefs.getString("word", "");
                Calendar localDate = Calendar.getInstance();
                long dayNumber = (long) localDate.get(Calendar.YEAR) * 366L
                        + localDate.get(Calendar.DAY_OF_YEAR);
                int len = candidates.length();
                int index = (int) ((dayNumber % len + len) % len);
                JSONObject selected = candidates.getJSONObject(index);
                if (len > 1 && previousWord.equalsIgnoreCase(selected.optString("word", ""))) {
                    index = (index + 1) % len;
                    selected = candidates.getJSONObject(index);
                }
                prefs.edit()
                    .putString("word", selected.optString("word", prefs.getString("word", "Wordly")))
                    .putString("category", selected.optString("category", ""))
                    .putString("english", selected.optString("english", ""))
                    .putString("hindi", selected.optString("hindi", ""))
                    .putString("example", selected.optString("example", ""))
                    .putString("wordDate", today)
                    .putString("dateLabel", freshDateLabel)
                    .apply();
            } else {
                prefs.edit()
                    .putString("wordDate", today)
                    .putString("dateLabel", freshDateLabel)
                    .apply();
            }
        } catch (Exception ignored) {
            prefs.edit().putString("wordDate", today).putString("dateLabel", freshDateLabel).apply();
        }
    }

    private static int backgroundDrawable(String name, boolean dark) {
        switch (name) {
            case "wordly": return dark ? R.drawable.widget_bg_wordly_dark : R.drawable.widget_bg_wordly;
            case "aurora": return R.drawable.widget_bg_aurora;
            case "ocean": return R.drawable.widget_bg_ocean;
            case "forest": return R.drawable.widget_bg_forest;
            case "sunset": return R.drawable.widget_bg_sunset;
            case "frosted": return R.drawable.widget_bg_frosted;
            case "obsidian": return R.drawable.widget_bg_obsidian;
            case "midnight": return R.drawable.widget_bg_midnight;
            case "lavender": return dark ? R.drawable.widget_bg_lavender_dark : R.drawable.widget_bg_lavender;
            case "sage": return dark ? R.drawable.widget_bg_sage_dark : R.drawable.widget_bg_sage;
            case "blush": return dark ? R.drawable.widget_bg_blush_dark : R.drawable.widget_bg_blush;
            default: return dark ? R.drawable.widget_bg_paper_dark : R.drawable.widget_bg_paper;
        }
    }
}
