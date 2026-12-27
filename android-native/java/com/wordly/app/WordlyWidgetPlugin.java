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
        String existingDate = prefs.getString("wordDate", "");
        String existingWord = prefs.getString("word", "");
        String existingLearner = prefs.getString("learnerKey", "");
        boolean forceNewWord = call.getBoolean("forceNewWord", false);

        // Lock today's widget word per learner & calendar day so touching cards or changing styles
        // never swaps the displayed Word of the Day until midnight or an account switch.
        boolean keepExistingWord = !forceNewWord
                && today.equals(existingDate)
                && incomingLearner.equals(existingLearner)
                && existingWord != null
                && !existingWord.trim().isEmpty();

        SharedPreferences.Editor editor = prefs.edit();
        if (!keepExistingWord) {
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
        JSArray candidates = call.getArray("candidates");
        if (!keepExistingWord || prefs.getString("candidates", "[]").equals("[]")) {
            editor.putString("candidates", candidates == null ? "[]" : candidates.toString());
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
