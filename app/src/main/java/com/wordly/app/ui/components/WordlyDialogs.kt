package com.wordly.app.ui.components

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.wordly.app.BuildConfig
import com.wordly.app.data.APP_ICON_PRESETS
import com.wordly.app.data.DownloadProgress
import com.wordly.app.data.UpdateCheckUi
import com.wordly.app.data.UpdateInfo
import com.wordly.app.data.WordItem
import com.wordly.app.ui.theme.LocalWordlyGlass
import com.wordly.app.ui.theme.WordlyDisplaySerif
import kotlinx.coroutines.delay
import java.time.LocalDate
import java.time.format.DateTimeFormatter
import java.util.Locale

@Composable
fun GlassDialogBackdrop(
    dismissible: Boolean = true,
    onDismiss: () -> Unit,
    content: @Composable () -> Unit,
) {
    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(Color.Black.copy(alpha = 0.54f))
            .clickable(enabled = dismissible, interactionSource = remember { MutableInteractionSource() }, indication = null, onClick = onDismiss)
            .padding(horizontal = 20.dp),
        contentAlignment = Alignment.Center,
    ) {
        Box(modifier = Modifier.clickable(interactionSource = remember { MutableInteractionSource() }, indication = null) { }) {
            content()
        }
    }
}

@Composable
fun StreakGlassDialog(
    streakDays: Int,
    activeDates: Set<String>,
    todayCount: Int,
    dailyGoal: Int,
    onDismiss: () -> Unit,
) {
    val g = LocalWordlyGlass.current
    var burning by remember { mutableStateOf(true) }
    LaunchedEffect(Unit) {
        delay(2600)
        burning = false
    }

    val today = remember { LocalDate.now() }
    val fmt = remember { DateTimeFormatter.ISO_LOCAL_DATE }
    val last7 = remember(today, activeDates) {
        (6 downTo 0).map { offset ->
            val d = today.minusDays(offset.toLong())
            val key = d.format(fmt)
            val label = if (offset == 0) "Today" else d.dayOfWeek.name.take(3).lowercase(Locale.US).replaceFirstChar { it.uppercaseChar() }
            Triple(label, key in activeDates, offset == 0)
        }
    }

    GlassDialogBackdrop(onDismiss = onDismiss) {
        GlassCard(modifier = Modifier.fillMaxWidth(), cornerRadius = 30.dp, elevated = true, contentPadding = PaddingValues(22.dp)) {
            Column(
                modifier = Modifier.fillMaxWidth(),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(14.dp),
            ) {
                Box(
                    modifier = Modifier
                        .size(86.dp)
                        .clip(RoundedCornerShape(26.dp))
                        .background(
                            Brush.radialGradient(
                                listOf(Color(0xFFF97316).copy(alpha = if (burning) 0.28f else 0.18f), Color(0xFFFACC15).copy(alpha = 0.10f), g.glassSurfacePill),
                            ),
                        )
                        .border(1.dp, Brush.linearGradient(listOf(Color(0xFFFB923C).copy(alpha = 0.36f), Color(0xFFEA580C).copy(alpha = 0.16f))), RoundedCornerShape(26.dp)),
                    contentAlignment = Alignment.Center,
                ) {
                    ColoredFlameIcon(size = 50.dp, animated = true, intense = burning)
                }

                Column(horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(3.dp)) {
                    Text("$streakDays ${if (streakDays == 1) "day streak" else "days streak"}", style = MaterialTheme.typography.headlineLarge, color = g.textPrimary)
                    Text(
                        if (streakDays > 0) "Your daily flame is burning strong" else "Explore today's words to light your flame",
                        style = MaterialTheme.typography.bodyMedium,
                        color = g.textSecondary,
                        textAlign = TextAlign.Center,
                    )
                }

                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(20.dp))
                        .background(g.glassSurfacePill.copy(alpha = 0.65f))
                        .border(0.75.dp, g.hairline, RoundedCornerShape(20.dp))
                        .padding(horizontal = 12.dp, vertical = 14.dp),
                ) {
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        last7.forEach { (label, active, isToday) ->
                            Column(horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(6.dp)) {
                                Box(
                                    modifier = Modifier
                                        .size(34.dp)
                                        .clip(RoundedCornerShape(11.dp))
                                        .background(if (active) Brush.verticalGradient(listOf(Color(0xFFFB923C), Color(0xFFEA580C))) else Brush.verticalGradient(listOf(g.glassFill, g.glassFill)))
                                        .border(1.dp, if (isToday && !active) Color(0xFFF97316) else g.hairline, RoundedCornerShape(11.dp)),
                                    contentAlignment = Alignment.Center,
                                ) {
                                    if (active) ColoredFlameIcon(size = 18.dp, animated = false)
                                    else Box(Modifier.size(4.dp).clip(CircleShape).background(g.textSecondary.copy(alpha = 0.4f)))
                                }
                                Text(label, style = MaterialTheme.typography.labelSmall.copy(fontSize = 10.sp), color = if (isToday) g.textPrimary else g.textSecondary)
                            }
                        }
                    }
                }

                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    Box(Modifier.weight(1f).clip(RoundedCornerShape(16.dp)).background(g.glassSurfacePill.copy(alpha = 0.65f)).padding(12.dp)) {
                        Column {
                            Text("$todayCount/$dailyGoal", style = MaterialTheme.typography.titleMedium, color = g.textPrimary)
                            Text("Today's goal", style = MaterialTheme.typography.labelSmall, color = g.textSecondary)
                        }
                    }
                    Box(Modifier.weight(1f).clip(RoundedCornerShape(16.dp)).background(g.glassSurfacePill.copy(alpha = 0.65f)).padding(12.dp)) {
                        Column {
                            Text("${last7.count { it.second }}/7", style = MaterialTheme.typography.titleMedium, color = g.textPrimary)
                            Text("Active week", style = MaterialTheme.typography.labelSmall, color = g.textSecondary)
                        }
                    }
                }

                Box(Modifier.fillMaxWidth().height(48.dp).clip(RoundedCornerShape(16.dp)).background(g.accent).bounceClick(onClick = onDismiss), contentAlignment = Alignment.Center) {
                    Text("Keep going", style = MaterialTheme.typography.labelLarge, color = g.accentOn)
                }
            }
        }
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun WordDetailGlassDialog(
    word: WordItem,
    isSaved: Boolean,
    isLearned: Boolean,
    onSpeak: (Boolean) -> Unit,
    onToggleSave: () -> Unit,
    onMarkKnown: () -> Unit,
    onShare: () -> Unit,
    onDismiss: () -> Unit,
) {
    val g = LocalWordlyGlass.current
    GlassDialogBackdrop(onDismiss = onDismiss) {
        GlassCard(modifier = Modifier.fillMaxWidth(), cornerRadius = 28.dp, elevated = true, contentPadding = PaddingValues(22.dp)) {
            Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                    Text(word.word, fontFamily = WordlyDisplaySerif, fontWeight = FontWeight.Bold, fontSize = 30.sp, color = g.textPrimary)
                    Box(Modifier.size(34.dp).clip(CircleShape).background(g.glassSurfacePill).bounceClick(onClick = onDismiss), contentAlignment = Alignment.Center) {
                        MinimalGlyph("close", g.textPrimary, size = 16.dp)
                    }
                }
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    if (word.pronunciation.isNotBlank()) Text(word.pronunciation, style = MaterialTheme.typography.bodyMedium, color = g.accent)
                    Box(Modifier.size(32.dp).clip(CircleShape).background(g.glassSurfacePill).bounceClick { onSpeak(false) }, contentAlignment = Alignment.Center) {
                        MinimalGlyph("audio", g.textPrimary, size = 15.dp)
                    }
                    Box(Modifier.clip(CircleShape).background(g.glassSurfacePill).bounceClick { onSpeak(true) }.padding(horizontal = 9.dp, vertical = 5.dp)) {
                        Text("Slow", style = MaterialTheme.typography.labelSmall, color = g.textSecondary)
                    }
                }
                Text(word.english, style = MaterialTheme.typography.bodyLarge, color = g.textPrimary)
                if (word.hindi.isNotBlank()) Text(word.hindi, style = MaterialTheme.typography.titleMedium, color = g.textSecondary)
                if (word.example.isNotBlank()) {
                    Box(Modifier.fillMaxWidth().clip(RoundedCornerShape(16.dp)).background(g.glassSurfacePill.copy(alpha = 0.65f)).padding(13.dp)) {
                        Text("\"${word.example}\"", style = MaterialTheme.typography.bodyMedium, color = g.textSecondary)
                    }
                }
                if (word.synonyms.isNotEmpty()) {
                    FlowRow(horizontalArrangement = Arrangement.spacedBy(7.dp), verticalArrangement = Arrangement.spacedBy(7.dp)) {
                        word.synonyms.take(6).forEach { syn ->
                            Box(Modifier.clip(CircleShape).background(g.glassSurfacePill).padding(horizontal = 10.dp, vertical = 5.dp)) {
                                Text(syn, style = MaterialTheme.typography.labelSmall, color = g.textPrimary)
                            }
                        }
                    }
                }
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Box(Modifier.weight(1f).height(44.dp).clip(RoundedCornerShape(14.dp)).background(if (isLearned) g.successBg else g.accent).bounceClick(onClick = onMarkKnown), contentAlignment = Alignment.Center) {
                        Text(if (isLearned) "Known" else "Know it", style = MaterialTheme.typography.labelLarge, color = if (isLearned) g.successFg else g.accentOn)
                    }
                    Box(Modifier.size(44.dp).clip(RoundedCornerShape(14.dp)).background(if (isSaved) g.accent else g.glassSurfacePill).bounceClick(onClick = onToggleSave), contentAlignment = Alignment.Center) {
                        MinimalGlyph("bookmark", if (isSaved) g.accentOn else g.textPrimary, size = 17.dp, filled = isSaved)
                    }
                    Box(Modifier.size(44.dp).clip(RoundedCornerShape(14.dp)).background(g.glassSurfacePill).bounceClick(onClick = onShare), contentAlignment = Alignment.Center) {
                        MinimalGlyph("share", g.textPrimary, size = 17.dp)
                    }
                }
            }
        }
    }
}

@Composable
fun AddCustomWordDialog(
    initialWord: String,
    onSave: (String, String, String, String) -> Unit,
    onDismiss: () -> Unit,
) {
    val g = LocalWordlyGlass.current
    var wordText by remember(initialWord) { mutableStateOf(initialWord) }
    var meaning by remember { mutableStateOf("") }
    var hindi by remember { mutableStateOf("") }
    var example by remember { mutableStateOf("") }

    GlassDialogBackdrop(onDismiss = onDismiss) {
        GlassCard(modifier = Modifier.fillMaxWidth(), cornerRadius = 26.dp, elevated = true, contentPadding = PaddingValues(20.dp)) {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                    Text("Add custom word", style = MaterialTheme.typography.headlineSmall, color = g.textPrimary)
                    Box(Modifier.size(32.dp).clip(CircleShape).background(g.glassSurfacePill).bounceClick(onClick = onDismiss), contentAlignment = Alignment.Center) {
                        MinimalGlyph("close", g.textPrimary, size = 15.dp)
                    }
                }
                GlassInputField("Word", wordText, "e.g. Lucid") { wordText = it }
                GlassInputField("Simple meaning", meaning, "Clear and easy to understand") { meaning = it }
                GlassInputField("Hindi (optional)", hindi, "स्पष्ट") { hindi = it }
                GlassInputField("Example (optional)", example, "Her explanation was lucid.") { example = it }
                Spacer(Modifier.height(2.dp))
                val canSave = wordText.trim().isNotEmpty() && meaning.trim().isNotEmpty()
                Box(
                    modifier = Modifier.fillMaxWidth().height(48.dp).clip(RoundedCornerShape(16.dp)).background(if (canSave) g.accent else g.glassSurfacePill).bounceClick(enabled = canSave) { onSave(wordText, meaning, hindi, example) },
                    contentAlignment = Alignment.Center,
                ) {
                    Text("Save word", style = MaterialTheme.typography.labelLarge, color = if (canSave) g.accentOn else g.textSecondary)
                }
            }
        }
    }
}

@Composable
private fun GlassInputField(label: String, value: String, placeholder: String, onChange: (String) -> Unit) {
    val g = LocalWordlyGlass.current
    Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
        Text(label.uppercase(), style = MaterialTheme.typography.labelSmall, color = g.textSecondary)
        Box(
            modifier = Modifier.fillMaxWidth().clip(RoundedCornerShape(14.dp)).background(g.glassSurfacePill.copy(alpha = 0.72f)).border(0.75.dp, g.hairline, RoundedCornerShape(14.dp)).padding(horizontal = 13.dp, vertical = 12.dp),
        ) {
            if (value.isEmpty()) Text(placeholder, style = MaterialTheme.typography.bodyMedium, color = g.textSecondary.copy(alpha = 0.65f))
            BasicTextField(value = value, onValueChange = onChange, singleLine = true, textStyle = MaterialTheme.typography.bodyMedium.copy(color = g.textPrimary), cursorBrush = SolidColor(g.accent), modifier = Modifier.fillMaxWidth())
        }
    }
}

@Composable
fun ModernUpdateGlassDialog(
    update: UpdateInfo,
    appIconId: String,
    downloading: Boolean,
    progress: DownloadProgress?,
    onUpdateNow: () -> Unit,
    onLater: () -> Unit,
) {
    val g = LocalWordlyGlass.current
    val iconRes = remember(appIconId) { (APP_ICON_PRESETS.firstOrNull { it.id == appIconId } ?: APP_ICON_PRESETS.first()).drawableRes }
    val pct = (progress?.percent ?: 0).coerceIn(0, 100)
    val sizeText = when {
        progress != null && progress.totalBytes > 0 -> String.format(Locale.US, "%.1f / %.1f MB", progress.downloadedBytes / 1_048_576f, progress.totalBytes / 1_048_576f)
        progress != null && progress.downloadedBytes > 0 -> String.format(Locale.US, "%.1f MB", progress.downloadedBytes / 1_048_576f)
        else -> ""
    }

    GlassDialogBackdrop(dismissible = !downloading, onDismiss = onLater) {
        GlassCard(modifier = Modifier.fillMaxWidth(), cornerRadius = 30.dp, elevated = true, contentPadding = PaddingValues(20.dp)) {
            Column(verticalArrangement = Arrangement.spacedBy(14.dp)) {
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(11.dp)) {
                        Image(painter = painterResource(iconRes), contentDescription = "Wordly", modifier = Modifier.size(44.dp).clip(RoundedCornerShape(13.dp)))
                        Column {
                            Text("wordly", fontFamily = WordlyDisplaySerif, fontWeight = FontWeight.Bold, fontSize = 20.sp, color = g.textPrimary)
                            Text(if (downloading) "Updating app" else "New release", style = MaterialTheme.typography.labelSmall, color = g.textSecondary)
                        }
                    }
                    if (!downloading) {
                        Box(Modifier.clip(CircleShape).background(g.successBg).padding(horizontal = 10.dp, vertical = 5.dp)) {
                            Text("NEW", style = MaterialTheme.typography.labelSmall, color = g.successFg)
                        }
                    }
                }

                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text(if (downloading) (if (pct >= 100) "Ready to install" else "Downloading update") else "Update available", style = MaterialTheme.typography.headlineSmall, color = g.textPrimary)
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Box(Modifier.clip(CircleShape).background(g.glassSurfacePill).padding(horizontal = 10.dp, vertical = 4.dp)) {
                            Text("v${BuildConfig.VERSION_NAME}", style = MaterialTheme.typography.labelSmall, color = g.textSecondary)
                        }
                        Text("→", style = MaterialTheme.typography.labelLarge, color = g.textSecondary)
                        Box(Modifier.clip(CircleShape).background(g.accent).padding(horizontal = 10.dp, vertical = 4.dp)) {
                            Text("v${update.versionName}", style = MaterialTheme.typography.labelSmall, color = g.accentOn)
                        }
                    }
                }

                if (!downloading && update.changes.isNotEmpty()) {
                    Box(Modifier.fillMaxWidth().clip(RoundedCornerShape(18.dp)).background(g.glassSurfacePill.copy(alpha = 0.65f)).border(0.75.dp, g.hairline, RoundedCornerShape(18.dp)).padding(14.dp)) {
                        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                            Text("WHAT'S NEW", style = MaterialTheme.typography.labelSmall, color = g.textSecondary)
                            update.changes.take(5).forEach { note ->
                                Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.Top) {
                                    Box(Modifier.padding(top = 2.dp).size(16.dp).clip(CircleShape).background(g.successBg), contentAlignment = Alignment.Center) {
                                        MinimalGlyph("check", g.successFg, size = 10.dp)
                                    }
                                    Text(note, style = MaterialTheme.typography.bodyMedium, color = g.textPrimary)
                                }
                            }
                        }
                    }
                }

                if (downloading) {
                    Box(Modifier.fillMaxWidth().clip(RoundedCornerShape(18.dp)).background(g.glassSurfacePill.copy(alpha = 0.7f)).padding(14.dp)) {
                        Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                                Column {
                                    Text(if (pct >= 100) "Opening installer…" else "Downloading Wordly", style = MaterialTheme.typography.labelLarge, color = g.textPrimary)
                                    if (sizeText.isNotEmpty()) Text(sizeText, style = MaterialTheme.typography.labelSmall, color = g.textSecondary)
                                }
                                Text("$pct%", style = MaterialTheme.typography.titleMedium, color = g.textPrimary)
                            }
                            Box(Modifier.fillMaxWidth().height(9.dp).clip(CircleShape).background(g.glassFill)) {
                                Box(Modifier.fillMaxWidth((pct / 100f).coerceIn(0.05f, 1f)).height(9.dp).clip(CircleShape).background(Color(0xFF10B981)))
                            }
                        }
                    }
                } else {
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        Box(Modifier.weight(0.85f).height(48.dp).clip(RoundedCornerShape(16.dp)).background(g.glassSurfacePill).bounceClick(onClick = onLater), contentAlignment = Alignment.Center) {
                            Text("Later", style = MaterialTheme.typography.labelLarge, color = g.textPrimary)
                        }
                        Box(Modifier.weight(1.45f).height(48.dp).clip(RoundedCornerShape(16.dp)).background(g.accent).bounceClick(onClick = onUpdateNow), contentAlignment = Alignment.Center) {
                            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                MinimalGlyph("download", g.accentOn, size = 16.dp)
                                Text("Update now", style = MaterialTheme.typography.labelLarge, color = g.accentOn)
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun UpdateCheckGlassDialog(
    ui: UpdateCheckUi,
    appIconId: String,
    onDismiss: () -> Unit,
) {
    if (ui == UpdateCheckUi.Hidden) return
    val g = LocalWordlyGlass.current
    val iconRes = remember(appIconId) { (APP_ICON_PRESETS.firstOrNull { it.id == appIconId } ?: APP_ICON_PRESETS.first()).drawableRes }
    GlassDialogBackdrop(dismissible = ui == UpdateCheckUi.UpToDate, onDismiss = onDismiss) {
        GlassCard(modifier = Modifier.fillMaxWidth(), cornerRadius = 28.dp, elevated = true, contentPadding = PaddingValues(22.dp)) {
            Column(modifier = Modifier.fillMaxWidth(), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(14.dp)) {
                Row(modifier = Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    Image(painter = painterResource(iconRes), contentDescription = "Wordly", modifier = Modifier.size(38.dp).clip(RoundedCornerShape(11.dp)))
                    Column {
                        Text("wordly", fontFamily = WordlyDisplaySerif, fontWeight = FontWeight.Bold, fontSize = 18.sp, color = g.textPrimary)
                        Text("v${BuildConfig.VERSION_NAME}", style = MaterialTheme.typography.labelSmall, color = g.textSecondary)
                    }
                }
                Box(Modifier.size(54.dp).clip(RoundedCornerShape(18.dp)).background(if (ui == UpdateCheckUi.UpToDate) g.successBg else g.glassSurfacePill), contentAlignment = Alignment.Center) {
                    MinimalGlyph(if (ui == UpdateCheckUi.UpToDate) "check" else "download", if (ui == UpdateCheckUi.UpToDate) g.successFg else g.textPrimary, size = 24.dp)
                }
                Text(if (ui == UpdateCheckUi.Checking) "Checking for updates" else "No update available", style = MaterialTheme.typography.headlineSmall, color = g.textPrimary)
                if (ui == UpdateCheckUi.UpToDate) {
                    Box(Modifier.fillMaxWidth().height(46.dp).clip(RoundedCornerShape(16.dp)).background(g.accent).bounceClick(onClick = onDismiss), contentAlignment = Alignment.Center) {
                        Text("OK", style = MaterialTheme.typography.labelLarge, color = g.accentOn)
                    }
                }
            }
        }
    }
}

@Composable
fun CelebrationGlassDialog(title: String, body: String, onDismiss: () -> Unit) {
    val g = LocalWordlyGlass.current
    GlassDialogBackdrop(onDismiss = onDismiss) {
        GlassCard(modifier = Modifier.fillMaxWidth(), cornerRadius = 28.dp, elevated = true, contentPadding = PaddingValues(24.dp)) {
            Column(modifier = Modifier.fillMaxWidth(), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Box(Modifier.size(58.dp).clip(RoundedCornerShape(20.dp)).background(g.successBg), contentAlignment = Alignment.Center) {
                    MinimalGlyph("trophy", g.successFg, size = 28.dp)
                }
                Text("UNLOCKED", style = MaterialTheme.typography.labelSmall, color = g.accent)
                Text(title, style = MaterialTheme.typography.headlineSmall, color = g.textPrimary, textAlign = TextAlign.Center)
                Text(body, style = MaterialTheme.typography.bodyMedium, color = g.textSecondary, textAlign = TextAlign.Center)
                Spacer(Modifier.height(4.dp))
                Box(Modifier.fillMaxWidth().height(48.dp).clip(RoundedCornerShape(16.dp)).background(g.accent).bounceClick(onClick = onDismiss), contentAlignment = Alignment.Center) {
                    Text("Awesome!", style = MaterialTheme.typography.labelLarge, color = g.accentOn)
                }
            }
        }
    }
}
