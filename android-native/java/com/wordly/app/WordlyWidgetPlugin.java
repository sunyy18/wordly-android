package com.wordly.app;

import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.SharedPreferences;
import android.os.Build;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "WordlyWidget")
public class WordlyWidgetPlugin extends Plugin {
    private SharedPreferences preferences() {
        return getContext().getSharedPreferences("wordly_widget", 0);
    }

    @PluginMethod
    public void requestPin(PluginCall call) {
        boolean supported = Build.VERSION.SDK_INT >= Build.VERSION_CODES.O
                && AppWidgetManager.getInstance(getContext()).isRequestPinAppWidgetSupported();
        boolean accepted = false;
        if (supported) {
            ComponentName provider = new ComponentName(getContext(), WordlyWidgetProvider.class);
            accepted = AppWidgetManager.getInstance(getContext()).requestPinAppWidget(provider, null, null);
        }
        JSObject result = new JSObject();
        result.put("supported", supported);
        result.put("accepted", accepted);
        call.resolve(result);
    }

    @PluginMethod
    public void hasWidget(PluginCall call) {
        ComponentName provider = new ComponentName(getContext(), WordlyWidgetProvider.class);
        int[] ids = AppWidgetManager.getInstance(getContext()).getAppWidgetIds(provider);
        JSObject result = new JSObject();
        result.put("added", ids != null && ids.length > 0);
        call.resolve(result);
    }

    @PluginMethod
    public void updateWidget(PluginCall call) {
        SharedPreferences prefs = preferences();
        String today = WordlyWidgetProvider.todayKey();
        String incomingLearner = call.getString("learnerKey", "guest");
        if (incomingLearner == null) incomingLearner = "guest";

        // Always sync the exact universal Word of the Day from the app so the widget
        // never shows a stale or unrelated word.
        SharedPreferences.Editor editor = prefs.edit();
        String incomingWord = call.getString("word");
        if (incomingWord != null && !incomingWord.trim().isEmpty()) {
            putString(editor, call, "word", "");
            putString(editor, call, "pronunciation", "");
            putString(editor, call, "category", "");
            putString(editor, call, "english", "");
            putString(editor, call, "hindi", "");
            putString(editor, call, "example", "");
            editor.putString("wordDate", today);
        }
        putString(editor, call, "dateLabel", "");
        putString(editor, call, "background", "wordly");
        putString(editor, call, "content", "meaning");
        putString(editor, call, "textSize", "medium");
        putString(editor, call, "theme", "system");
        putString(editor, call, "accent", "#111111");
        editor.putString("learnerKey", incomingLearner);
        editor.putBoolean("showDate", call.getBoolean("showDate", true));

        JSObject dailySchedule = call.getObject("dailySchedule");
        if (dailySchedule != null) {
            editor.putString("dailySchedule", dailySchedule.toString());
        }
        JSArray candidates = call.getArray("candidates");
        if (candidates != null) {
            editor.putString("candidates", candidates.toString());
        }
        editor.apply();

        WordlyWidgetProvider.updateAll(getContext());
        JSObject result = new JSObject();
        result.put("updated", true);
        call.resolve(result);
    }

    private void putString(SharedPreferences.Editor editor, PluginCall call, String key, String fallback) {
        String value = call.getString(key);
        editor.putString(key, value == null ? fallback : value);
    }
}
