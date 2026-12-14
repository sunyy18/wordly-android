package com.wordly.app;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.res.Configuration;
import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.util.TypedValue;
import android.widget.RemoteViews;

import org.json.JSONArray;
import org.json.JSONObject;

import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;

public class WordlyWidgetProvider extends AppWidgetProvider {
    private static final String PREFS = "wordly_widget";

    public static String todayKey() {
        return new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date());
    }

    public static void updateAll(Context context) {
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        ComponentName provider = new ComponentName(context, WordlyWidgetProvider.class);
        int[] ids = manager.getAppWidgetIds(provider);
        for (int id : ids) updateOne(context, manager, id);
    }

    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] appWidgetIds) {
        for (int id : appWidgetIds) updateOne(context, manager, id);
    }

    @Override
    public void onAppWidgetOptionsChanged(Context context, AppWidgetManager manager, int appWidgetId, Bundle newOptions) {
        updateOne(context, manager, appWidgetId);
        super.onAppWidgetOptionsChanged(context, manager, appWidgetId, newOptions);
    }

    private static void updateOne(Context context, AppWidgetManager manager, int appWidgetId) {
        SharedPreferences prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        refreshWordForNewDay(prefs);

        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.wordly_widget);
        boolean systemDark = (context.getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK)
                == Configuration.UI_MODE_NIGHT_YES;
        String theme = prefs.getString("theme", "system");
        String background = prefs.getString("background", "paper");
        boolean dark = "dark".equals(theme) || ("system".equals(theme) && systemDark) || "midnight".equals(background);
        int drawable = backgroundDrawable(background, dark);
        views.setInt(R.id.widget_card, "setBackgroundResource", drawable);

        int mainText = dark ? Color.rgb(248, 245, 252) : Color.rgb(36, 31, 42);
        int secondaryText = dark ? Color.rgb(198, 190, 210) : Color.rgb(98, 89, 107);
        views.setTextColor(R.id.widget_date, secondaryText);
        views.setTextColor(R.id.widget_word, mainText);
        views.setTextColor(R.id.widget_meaning, secondaryText);
        views.setTextColor(R.id.widget_example, secondaryText);

        String wordText = prefs.getString("word", "Wordly");
        views.setTextViewText(R.id.widget_word, wordText);
        views.setTextViewText(R.id.widget_meaning, prefs.getString("english", "Open Wordly for today's word."));
        views.setTextViewText(R.id.widget_example, prefs.getString("example", ""));
        views.setTextViewText(R.id.widget_date, prefs.getString("dateLabel", todayKey()));
        views.setViewVisibility(R.id.widget_date, prefs.getBoolean("showDate", false) ? android.view.View.VISIBLE : android.view.View.GONE);

        String content = prefs.getString("content", "meaning");
        views.setViewVisibility(R.id.widget_meaning, "word".equals(content) ? android.view.View.GONE : android.view.View.VISIBLE);
        views.setViewVisibility(R.id.widget_example, "example".equals(content) ? android.view.View.VISIBLE : android.view.View.GONE);

        // Scale word size generously based on box dimensions, word length, and user size choice.
        Bundle options = manager.getAppWidgetOptions(appWidgetId);
        int minWidth = options != null ? options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 250) : 250;
        int minHeight = options != null ? options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, 130) : 130;
        String sizePref = prefs.getString("textSize", "medium");
        float baseSize = "small".equals(sizePref) ? 28f : "large".equals(sizePref) ? 44f : 36f;
        if (minWidth >= 300 && minHeight >= 150) baseSize += 4f;
        else if (minWidth < 200 || minHeight < 100) baseSize -= 6f;
        if (wordText.length() >= 12) baseSize = Math.min(baseSize, 28f);
        else if (wordText.length() >= 9) baseSize = Math.min(baseSize, 34f);
        views.setTextViewTextSize(R.id.widget_word, TypedValue.COMPLEX_UNIT_SP, Math.max(22f, baseSize));

        Intent launch = context.getPackageManager().getLaunchIntentForPackage(context.getPackageName());
        if (launch != null) {
            int flags = PendingIntent.FLAG_UPDATE_CURRENT;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) flags |= PendingIntent.FLAG_IMMUTABLE;
            PendingIntent pending = PendingIntent.getActivity(context, 0, launch, flags);
            views.setOnClickPendingIntent(R.id.widget_card, pending);
        }
        manager.updateAppWidget(appWidgetId, views);
    }

    private static void refreshWordForNewDay(SharedPreferences prefs) {
        String today = todayKey();
        if (today.equals(prefs.getString("wordDate", ""))) return;
        try {
            JSONArray candidates = new JSONArray(prefs.getString("candidates", "[]"));
            if (candidates.length() > 0) {
                String learner = prefs.getString("learnerKey", "guest");
                java.util.Calendar localDate = java.util.Calendar.getInstance();
                long dayNumber = (long) localDate.get(java.util.Calendar.YEAR) * 366L
                        + localDate.get(java.util.Calendar.DAY_OF_YEAR);
                int len = candidates.length(); int index = (int) ((((long) learner.hashCode() + dayNumber) % len + len) % len);
                JSONObject selected = candidates.getJSONObject(index);
                prefs.edit()
                    .putString("word", selected.optString("word", prefs.getString("word", "Wordly")))
                    .putString("english", selected.optString("english", ""))
                    .putString("hindi", selected.optString("hindi", ""))
                    .putString("example", selected.optString("example", ""))
                    .putString("wordDate", today)
                    .putString("dateLabel", new SimpleDateFormat("EEE, MMM d", Locale.getDefault()).format(new Date()))
                    .apply();
            } else {
                prefs.edit().putString("wordDate", today).apply();
            }
        } catch (Exception ignored) {
            prefs.edit().putString("wordDate", today).apply();
        }
    }

    private static int backgroundDrawable(String name, boolean dark) {
        if ("midnight".equals(name)) return R.drawable.widget_bg_midnight;
        if (dark) {
            switch (name) {
                case "lavender": return R.drawable.widget_bg_lavender_dark;
                case "sage": return R.drawable.widget_bg_sage_dark;
                case "blush": return R.drawable.widget_bg_blush_dark;
                default: return R.drawable.widget_bg_paper_dark;
            }
        }
        switch (name) {
            case "lavender": return R.drawable.widget_bg_lavender;
            case "sage": return R.drawable.widget_bg_sage;
            case "blush": return R.drawable.widget_bg_blush;
            default: return R.drawable.widget_bg_paper;
        }
    }
}
