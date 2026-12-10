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
    public void onAppWidgetOptionsChanged(Context context, AppWidgetManager manager, int appWidgetId, android.os.Bundle newOptions) {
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

        int mainText = dark ? Color.rgb(246, 242, 250) : Color.rgb(43, 38, 47);
        int secondaryText = dark ? Color.rgb(199, 190, 209) : Color.rgb(100, 91, 107);
        views.setTextColor(R.id.widget_brand, secondaryText);
        views.setTextColor(R.id.widget_date, secondaryText);
        views.setTextColor(R.id.widget_word, mainText);
        views.setTextColor(R.id.widget_meaning, mainText);
        views.setTextColor(R.id.widget_example, secondaryText);
        views.setTextColor(R.id.widget_footer, secondaryText);
        views.setTextViewText(R.id.widget_word, prefs.getString("word", "Wordly"));
        views.setTextViewText(R.id.widget_meaning, prefs.getString("english", "Open Wordly for today's word."));
        views.setTextViewText(R.id.widget_example, prefs.getString("example", ""));
        views.setTextViewText(R.id.widget_date, prefs.getString("dateLabel", todayKey()));
        views.setViewVisibility(R.id.widget_date, prefs.getBoolean("showDate", true) ? android.view.View.VISIBLE : android.view.View.GONE);

        String content = prefs.getString("content", "meaning");
        views.setViewVisibility(R.id.widget_meaning, "word".equals(content) ? android.view.View.GONE : android.view.View.VISIBLE);
        views.setViewVisibility(R.id.widget_example, "example".equals(content) ? android.view.View.VISIBLE : android.view.View.GONE);
        float size = "small".equals(prefs.getString("textSize", "medium")) ? 23f
                : "large".equals(prefs.getString("textSize", "medium")) ? 34f : 29f;
        views.setTextViewTextSize(R.id.widget_word, 1, size);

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
                int index = (int) Math.floorMod((long) learner.hashCode() + dayNumber, candidates.length());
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
