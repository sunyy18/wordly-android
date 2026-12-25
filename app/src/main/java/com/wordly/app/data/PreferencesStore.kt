package com.wordly.app.data

import android.content.Context
import org.json.JSONArray
import org.json.JSONObject
import java.time.LocalDate
import java.time.format.DateTimeFormatter

data class PersistedProgress(
    val userName: String = "Learner",
    val themeMode: AppThemeMode = AppThemeMode.System,
    val accent: GlassAccent = GlassAccent.FrostMono,
    val appIconId: String = "default",
    val dailyGoal: Int = 10,
    val xp: Int = 0,
    val savedIds: Set<String> = emptySet(),
    val learnedIds: Set<String> = emptySet(),
    val activeDates: Set<String> = emptySet(),
    val todayDiscoveredIds: Set<String> = emptySet(),
    val todayDateKey: String = LocalDate.now().format(DateTimeFormatter.ISO_LOCAL_DATE),
    val quizzesDone: Int = 0,
    val recentSearches: List<String> = emptyList(),
    val customWords: List<WordItem> = emptyList(),
)

class PreferencesStore(context: Context) {
    private val prefs = context.getSharedPreferences("wordly_native_v8", Context.MODE_PRIVATE)

    fun load(): PersistedProgress {
        val today = LocalDate.now().format(DateTimeFormatter.ISO_LOCAL_DATE)
        val storedDay = prefs.getString("today_key", today) ?: today
        val todayDisc = if (storedDay == today) {
            prefs.getStringSet("today_discovered", emptySet())?.toSet() ?: emptySet()
        } else {
            emptySet()
        }
        return PersistedProgress(
            userName = prefs.getString("user_name", "Learner") ?: "Learner",
            themeMode = runCatching { AppThemeMode.valueOf(prefs.getString("theme_mode", "System") ?: "System") }
                .getOrDefault(AppThemeMode.System),
            accent = GlassAccent.fromId(prefs.getString("accent_id", "mono")),
            appIconId = prefs.getString("app_icon_id", "default") ?: "default",
            dailyGoal = prefs.getInt("daily_goal", 10).coerceIn(5, 30),
            xp = prefs.getInt("xp", 0).coerceAtLeast(0),
            savedIds = prefs.getStringSet("saved_ids", emptySet())?.toSet() ?: emptySet(),
            learnedIds = prefs.getStringSet("learned_ids", emptySet())?.toSet() ?: emptySet(),
            activeDates = prefs.getStringSet("active_dates", emptySet())?.toSet() ?: emptySet(),
            todayDiscoveredIds = todayDisc,
            todayDateKey = today,
            quizzesDone = prefs.getInt("quizzes_done", 0).coerceAtLeast(0),
            recentSearches = decodeStringList(prefs.getString("recent_searches", "[]")),
            customWords = decodeCustomWords(prefs.getString("custom_words", "[]")),
        )
    }

    fun save(data: PersistedProgress) {
        prefs.edit()
            .putString("user_name", data.userName)
            .putString("theme_mode", data.themeMode.name)
            .putString("accent_id", data.accent.id)
            .putString("app_icon_id", data.appIconId)
            .putInt("daily_goal", data.dailyGoal)
            .putInt("xp", data.xp)
            .putStringSet("saved_ids", data.savedIds)
            .putStringSet("learned_ids", data.learnedIds)
            .putStringSet("active_dates", data.activeDates)
            .putStringSet("today_discovered", data.todayDiscoveredIds)
            .putString("today_key", data.todayDateKey)
            .putInt("quizzes_done", data.quizzesDone)
            .putString("recent_searches", encodeStringList(data.recentSearches))
            .putString("custom_words", encodeCustomWords(data.customWords))
            .apply()
    }

    fun computeStreak(activeDates: Set<String>, today: LocalDate = LocalDate.now()): Int {
        if (activeDates.isEmpty()) return 0
        var streak = 0
        var cursor = today
        val fmt = DateTimeFormatter.ISO_LOCAL_DATE
        if (cursor.format(fmt) !in activeDates) cursor = cursor.minusDays(1)
        while (cursor.format(fmt) in activeDates) {
            streak++
            cursor = cursor.minusDays(1)
        }
        return streak
    }

    private fun decodeStringList(raw: String?): List<String> = runCatching {
        val arr = JSONArray(raw ?: "[]")
        List(arr.length()) { arr.optString(it) }.filter { it.isNotBlank() }
    }.getOrDefault(emptyList())

    private fun encodeStringList(list: List<String>): String =
        JSONArray().apply { list.take(12).forEach { put(it) } }.toString()

    private fun decodeCustomWords(raw: String?): List<WordItem> = runCatching {
        val arr = JSONArray(raw ?: "[]")
        List(arr.length()) { i ->
            val o = arr.getJSONObject(i)
            WordItem(
                id = o.optString("id"),
                word = o.optString("word"),
                pronunciation = o.optString("pronunciation"),
                english = o.optString("english"),
                hindi = o.optString("hindi"),
                example = o.optString("example"),
                synonyms = emptyList(),
                antonyms = emptyList(),
                category = o.optString("category", "Everyday English"),
                difficulty = o.optString("difficulty", "Intermediate"),
                popularity = 90,
                isCustom = true,
            )
        }.filter { it.id.isNotEmpty() && it.word.isNotEmpty() }
    }.getOrDefault(emptyList())

    private fun encodeCustomWords(list: List<WordItem>): String =
        JSONArray().apply {
            list.forEach { w ->
                put(
                    JSONObject().apply {
                        put("id", w.id)
                        put("word", w.word)
                        put("pronunciation", w.pronunciation)
                        put("english", w.english)
                        put("hindi", w.hindi)
                        put("example", w.example)
                        put("category", w.category)
                        put("difficulty", w.difficulty)
                    }
                )
            }
        }.toString()
}
