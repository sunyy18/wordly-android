package com.wordly.app.system

import android.content.ComponentName
import android.content.Context
import android.content.pm.PackageManager
import com.wordly.app.data.APP_ICON_PRESETS

object AppIconManager {
    fun applyIcon(context: Context, iconId: String): Boolean {
        val target = APP_ICON_PRESETS.firstOrNull { it.id == iconId } ?: APP_ICON_PRESETS.first()
        val pm = context.packageManager
        val pkg = context.packageName
        return runCatching {
            pm.setComponentEnabledSetting(
                ComponentName(pkg, target.aliasClass),
                PackageManager.COMPONENT_ENABLED_STATE_ENABLED,
                PackageManager.DONT_KILL_APP,
            )
            for (preset in APP_ICON_PRESETS) {
                if (preset.id == target.id) continue
                pm.setComponentEnabledSetting(
                    ComponentName(pkg, preset.aliasClass),
                    PackageManager.COMPONENT_ENABLED_STATE_DISABLED,
                    PackageManager.DONT_KILL_APP,
                )
            }
            true
        }.getOrDefault(false)
    }
}
