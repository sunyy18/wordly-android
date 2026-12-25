package com.wordly.app.data

import androidx.compose.runtime.Immutable
import com.wordly.app.R

enum class MainTab { Home, Explore, Practice, Profile }

enum class AppThemeMode(val label: String) {
    System("System"),
    Light("Light"),
    Dark("Dark"),
    Oled("OLED"),
}

enum class GlassAccent(
    val id: String,
    val label: String,
    val lightHex: Long,
    val darkHex: Long,
) {
    FrostMono("mono", "Frost Mono", 0xFF1A1D24, 0xFFF2F4F8),
    GlacierBlue("glacier", "Glacier", 0xFF2563EB, 0xFF60A5FA),
    SageMist("sage", "Sage", 0xFF059669, 0xFF34D399),
    SlateIndigo("indigo", "Indigo", 0xFF4F46E5, 0xFF818CF8),
    WarmSand("amber", "Ember", 0xFFD97706, 0xFFFBBF24),
    SoftRose("rose", "Rose", 0xFFE11D48, 0xFFFB7185);

    companion object {
        fun fromId(id: String?): GlassAccent = entries.firstOrNull { it.id == id } ?: FrostMono
    }
}

enum class TopicIconKind { Daily, Slang, Work, Feelings, Study, LevelUp, MyWords }

@Immutable
data class TopicPack(
    val id: String,
    val title: String,
    val subtitle: String,
    val iconKind: TopicIconKind,
    val categories: Set<String>,
)

val EXPLORE_TOPICS: List<TopicPack> = listOf(
    TopicPack("daily-talk", "Daily Talk", "Smooth daily convos", TopicIconKind.Daily, setOf("Everyday English", "Communication & Speaking")),
    TopicPack("slang-vibes", "Slang & Vibes", "What people actually say", TopicIconKind.Slang, setOf("Modern Slang & Expressions")),
    TopicPack("work-interviews", "Work & Interviews", "Sound sharp at work", TopicIconKind.Work, setOf("Professional English")),
    TopicPack("feelings", "Feelings", "Real moods & vibes", TopicIconKind.Feelings, setOf("Personality & Emotions")),
    TopicPack("exams-study", "Exams & Study", "IELTS, college & tests", TopicIconKind.Study, setOf("IELTS Vocabulary", "Academic Vocabulary", "Competitive Exams")),
    TopicPack("level-up", "Level Up", "Upgrade boring words", TopicIconKind.LevelUp, setOf("Advanced English", "Creative & Literary Words")),
)

@Immutable
data class AppIconPreset(
    val id: String,
    val label: String,
    val aliasClass: String,
    val drawableRes: Int,
)

val APP_ICON_PRESETS: List<AppIconPreset> = listOf(
    AppIconPreset("default", "Obsidian", "com.wordly.app.MainActivity", R.drawable.wordly_launcher),
    AppIconPreset("snow", "Snow", "com.wordly.app.IconSnow", R.drawable.wordly_launcher_snow),
    AppIconPreset("cobalt", "Cobalt", "com.wordly.app.IconCobalt", R.drawable.wordly_launcher_cobalt),
    AppIconPreset("emerald", "Emerald", "com.wordly.app.IconEmerald", R.drawable.wordly_launcher_emerald),
    AppIconPreset("violet", "Violet", "com.wordly.app.IconViolet", R.drawable.wordly_launcher_violet),
    AppIconPreset("gold", "Gold Noir", "com.wordly.app.IconGold", R.drawable.wordly_launcher_gold),
    AppIconPreset("sunset", "Sunset", "com.wordly.app.IconSunset", R.drawable.wordly_launcher_sunset),
    AppIconPreset("ocean", "Ocean", "com.wordly.app.IconOcean", R.drawable.wordly_launcher_ocean),
    AppIconPreset("crimson", "Crimson", "com.wordly.app.IconCrimson", R.drawable.wordly_launcher_crimson),
    AppIconPreset("rose", "Rose", "com.wordly.app.IconRose", R.drawable.wordly_launcher_rose),
)

@Immutable
data class WordItem(
    val id: String,
    val word: String,
    val pronunciation: String,
    val english: String,
    val hindi: String,
    val example: String,
    val synonyms: List<String>,
    val antonyms: List<String>,
    val category: String,
    val difficulty: String,
    val popularity: Int,
    val isCustom: Boolean = false,
)

@Immutable
data class ComparisonPair(
    val id: String,
    val left: String,
    val right: String,
    val leftPhonetic: String,
    val rightPhonetic: String,
    val leftMeaning: String,
    val rightMeaning: String,
    val leftHindi: String,
    val rightHindi: String,
    val leftExample: String,
    val rightExample: String,
    val keyDifference: String,
    val easyCommonExample: String,
)

@Immutable
data class XpRank(
    val level: Int,
    val title: String,
    val minXp: Int,
    val nextXp: Int,
)

val XP_RANKS: List<XpRank> = listOf(
    XpRank(1, "Word Starter", 0, 100),
    XpRank(2, "Word Explorer", 100, 250),
    XpRank(3, "Word Builder", 250, 500),
    XpRank(4, "Word Enthusiast", 500, 850),
    XpRank(5, "Word Expert", 850, 1300),
    XpRank(6, "Word Master", 1300, 2000),
)

fun rankForXp(xp: Int): XpRank {
    val clean = xp.coerceAtLeast(0)
    return XP_RANKS.lastOrNull { clean >= it.minXp } ?: XP_RANKS.first()
}

@Immutable
data class MilestoneItem(
    val id: String,
    val title: String,
    val summary: String,
    val current: Int,
    val target: Int,
) {
    val unlocked: Boolean get() = current >= target
}

@Immutable
data class ReplyFeedback(
    val rating: String,
    val note: String,
    val suggestion: String? = null,
)

@Immutable
data class ChatMessage(
    val id: String,
    val isUser: Boolean,
    val text: String,
    val feedback: ReplyFeedback? = null,
)

@Immutable
data class BotConfig(
    val relation: String = "Best Friend",
    val nature: String = "Warm & Kind",
    val situation: String = "Daily catch-up",
)

@Immutable
data class UpdateInfo(
    val versionName: String,
    val versionCode: Long,
    val apkUrl: String,
    val releaseNotes: String,
    val changes: List<String>,
)

@Immutable
data class DownloadProgress(
    val percent: Int = 0,
    val downloadedBytes: Long = 0L,
    val totalBytes: Long = 0L,
)

sealed interface UpdateCheckUi {
    data object Hidden : UpdateCheckUi
    data object Checking : UpdateCheckUi
    data object UpToDate : UpdateCheckUi
}
