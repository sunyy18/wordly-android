package com.wordly.app;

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

    private static Bitmap renderEditorialWordBitmap(Context context, String text, float spSize, int color, int maxWidthDp) {
        float density = context.getResources().getDisplayMetrics().density;
        float scaledDensity = context.getResources().getDisplayMetrics().scaledDensity;
        int maxWidthPx = Math.max(120, Math.round(maxWidthDp * density));

        Paint paint = new Paint(Paint.ANTI_ALIAS_FLAG | Paint.SUBPIXEL_TEXT_FLAG);
        paint.setColor(color);
        paint.setTypeface(Typeface.create(Typeface.SERIF, Typeface.BOLD));
        paint.setTextAlign(Paint.Align.CENTER);

        float textPx = spSize * scaledDensity;
        paint.setTextSize(textPx);

        float measured = paint.measureText(text);
        float targetWidth = maxWidthPx * 0.90f;
        if (measured > targetWidth && measured > 0f) {
            textPx = Math.max(17f * scaledDensity, textPx * (targetWidth / measured));
            paint.setTextSize(textPx);
        }

        Paint.FontMetrics fm = paint.getFontMetrics();
        int width = Math.max(80, Math.min(maxWidthPx, (int) Math.ceil(paint.measureText(text)) + Math.round(12 * density)));
        int height = Math.max(28, (int) Math.ceil(fm.descent - fm.ascent) + Math.round(4 * density));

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

        int drawable = backgroundDrawable(background, dark);
        views.setInt(R.id.widget_card, "setBackgroundResource", drawable);

        int mainText;
        int secondaryText;
        int metaText;
        if (richCard) {
            mainText = Color.WHITE;
            secondaryText = Color.rgb(240, 236, 250);
            metaText = Color.rgb(214, 204, 236);
        } else if (dark) {
            mainText = Color.rgb(248, 245, 252);
            secondaryText = Color.rgb(212, 204, 224);
            metaText = Color.rgb(184, 174, 200);
        } else {
            mainText = Color.rgb(34, 29, 42);
            secondaryText = Color.rgb(88, 79, 100);
            metaText = Color.rgb(112, 92, 146);
        }

        views.setTextColor(R.id.widget_meta, metaText);
        views.setTextColor(R.id.widget_meaning, secondaryText);
        views.setTextColor(R.id.widget_example, secondaryText);

        String wordText = prefs.getString("word", "Wordly");
        String category = prefs.getString("category", "");
        String dateLabel = prefs.getString("dateLabel", "");
        boolean showDate = prefs.getBoolean("showDate", true);

        StringBuilder metaBuilder = new StringBuilder();
        if (category != null && !category.trim().isEmpty()) {
            metaBuilder.append(category.trim().toUpperCase(Locale.US));
        }
        if (showDate && dateLabel != null && !dateLabel.trim().isEmpty()) {
            if (metaBuilder.length() > 0) metaBuilder.append("  ·  ");
            metaBuilder.append(dateLabel.trim().toUpperCase(Locale.US));
        }
        String metaLine = metaBuilder.toString();
        views.setTextViewText(R.id.widget_meta, metaLine);
        views.setViewVisibility(R.id.widget_meta, metaLine.isEmpty() ? View.GONE : View.VISIBLE);

        // Fixed, clean, balanced editorial size so the word is prominent while meaning sits comfortably below.
        Bundle options = manager.getAppWidgetOptions(appWidgetId);
        int minWidthDp = options != null ? options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 250) : 250;
        String sizePref = prefs.getString("textSize", "medium");
        float spSize = "small".equals(sizePref) ? 22f : "large".equals(sizePref) ? 30f : 26f;

        Bitmap wordBitmap = renderEditorialWordBitmap(context, wordText, spSize, mainText, Math.max(150, minWidthDp - 36));
        views.setImageViewBitmap(R.id.widget_word_image, wordBitmap);
        views.setContentDescription(R.id.widget_word_image, wordText);

        views.setTextViewText(R.id.widget_meaning, prefs.getString("english", "Open Wordly for today's word."));
        views.setTextViewText(R.id.widget_example, prefs.getString("example", ""));

        String content = prefs.getString("content", "meaning");
        views.setViewVisibility(R.id.widget_meaning, "word".equals(content) ? View.GONE : View.VISIBLE);
        views.setViewVisibility(R.id.widget_example, "example".equals(content) ? View.VISIBLE : View.GONE);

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
                int len = candidates.length();
                int index = (int) ((((long) learner.hashCode() + dayNumber) % len + len) % len);
                JSONObject selected = candidates.getJSONObject(index);
                prefs.edit()
                    .putString("word", selected.optString("word", prefs.getString("word", "Wordly")))
                    .putString("category", selected.optString("category", ""))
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
        switch (name) {
            case "wordly": return dark ? R.drawable.widget_bg_wordly_dark : R.drawable.widget_bg_wordly;
            case "aurora": return R.drawable.widget_bg_aurora;
            case "ocean": return R.drawable.widget_bg_ocean;
            case "forest": return R.drawable.widget_bg_forest;
            case "sunset": return R.drawable.widget_bg_sunset;
            case "obsidian": return R.drawable.widget_bg_obsidian;
            case "midnight": return R.drawable.widget_bg_midnight;
            case "lavender": return dark ? R.drawable.widget_bg_lavender_dark : R.drawable.widget_bg_lavender;
            case "sage": return dark ? R.drawable.widget_bg_sage_dark : R.drawable.widget_bg_sage;
            case "blush": return dark ? R.drawable.widget_bg_blush_dark : R.drawable.widget_bg_blush;
            default: return dark ? R.drawable.widget_bg_paper_dark : R.drawable.widget_bg_paper;
        }
    }
}
