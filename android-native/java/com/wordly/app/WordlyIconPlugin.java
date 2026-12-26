package com.wordly.app;

import android.content.ComponentName;
import android.content.Context;
import android.content.pm.PackageManager;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.util.LinkedHashMap;
import java.util.Map;

@CapacitorPlugin(name = "WordlyIcon")
public class WordlyIconPlugin extends Plugin {
    private static final Map<String, String> ALIASES = new LinkedHashMap<>();
    static {
        ALIASES.put("default", "com.wordly.app.LauncherDefault");
        ALIASES.put("cobalt", "com.wordly.app.LauncherCobalt");
        ALIASES.put("crimson", "com.wordly.app.LauncherCrimson");
        ALIASES.put("emerald", "com.wordly.app.LauncherEmerald");
        ALIASES.put("violet", "com.wordly.app.LauncherViolet");
        ALIASES.put("gold", "com.wordly.app.LauncherGold");
        ALIASES.put("snow", "com.wordly.app.LauncherSnow");
        ALIASES.put("sunset", "com.wordly.app.LauncherSunset");
        ALIASES.put("ocean", "com.wordly.app.LauncherOcean");
        ALIASES.put("rose", "com.wordly.app.LauncherRose");
    }

    @PluginMethod
    public void getActiveIcon(PluginCall call) {
        Context ctx = getContext();
        PackageManager pm = ctx.getPackageManager();
        String pkg = ctx.getPackageName();
        String active = "default";
        for (Map.Entry<String, String> entry : ALIASES.entrySet()) {
            int state = pm.getComponentEnabledSetting(new ComponentName(pkg, entry.getValue()));
            if (state == PackageManager.COMPONENT_ENABLED_STATE_ENABLED) {
                active = entry.getKey();
                break;
            }
        }
        JSObject result = new JSObject();
        result.put("iconId", active);
        call.resolve(result);
    }

    @PluginMethod
    public void setIcon(PluginCall call) {
        String rawId = call.getString("iconId", "default");
        String targetId = (rawId != null && ALIASES.containsKey(rawId)) ? rawId : "default";
        Context ctx = getContext();
        PackageManager pm = ctx.getPackageManager();
        String pkg = ctx.getPackageName();

        try {
            // Enable the target alias FIRST so Android always has an active launcher component.
            String targetAlias = ALIASES.get(targetId);
            if (targetAlias != null) {
                pm.setComponentEnabledSetting(
                    new ComponentName(pkg, targetAlias),
                    PackageManager.COMPONENT_ENABLED_STATE_ENABLED,
                    PackageManager.DONT_KILL_APP
                );
            }
            for (Map.Entry<String, String> entry : ALIASES.entrySet()) {
                if (entry.getKey().equals(targetId)) continue;
                pm.setComponentEnabledSetting(
                    new ComponentName(pkg, entry.getValue()),
                    PackageManager.COMPONENT_ENABLED_STATE_DISABLED,
                    PackageManager.DONT_KILL_APP
                );
            }
            JSObject result = new JSObject();
            result.put("applied", true);
            result.put("iconId", targetId);
            call.resolve(result);
        } catch (Exception error) {
            call.reject("Could not switch launcher icon on this device.");
        }
    }
}
