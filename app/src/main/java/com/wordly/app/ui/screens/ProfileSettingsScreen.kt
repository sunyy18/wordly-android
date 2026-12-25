package com.wordly.app.ui.screens

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.unit.dp
import com.wordly.app.BuildConfig
import com.wordly.app.WordlyUiState
import com.wordly.app.data.APP_ICON_PRESETS
import com.wordly.app.data.AppThemeMode
import com.wordly.app.data.GlassAccent
import com.wordly.app.data.WordItem
import com.wordly.app.data.rankForXp
import com.wordly.app.ui.components.GlassCard
import com.wordly.app.ui.components.MinimalGlyph
import com.wordly.app.ui.components.bounceClick
import com.wordly.app.ui.theme.LocalWordlyGlass

private enum class ProfileSubView { Main, Saved, Settings }

@Composable
fun ProfileSettingsScreen(
    state: WordlyUiState,
    onSelectTheme: (AppThemeMode) -> Unit,
    onSelectAccent: (GlassAccent) -> Unit,
    onSelectAppIcon: (String) -> Unit,
    onSelectDailyGoal: (Int) -> Unit,
    onPinWidget: () -> Unit,
    onCheckUpdates: () -> Unit,
    onOpenWord: (WordItem) -> Unit,
) {
    val g = LocalWordlyGlass.current
    var subView by remember { mutableStateOf(ProfileSubView.Main) }
    val rank = rankForXp(state.progress.xp)
    val span = (rank.nextXp - rank.minXp).coerceAtLeast(1)
    val xpFrac = ((state.progress.xp - rank.minXp).toFloat() / span.toFloat()).coerceIn(0f, 1f)

    if (subView == ProfileSubView.Saved) {
        val savedWords = remember(state.allWords, state.progress.customWords, state.progress.savedIds) {
            (state.progress.customWords + state.allWords).filter { it.id in state.progress.savedIds }
        }
        LazyColumn(
            modifier = Modifier.fillMaxSize().statusBarsPadding(),
            contentPadding = PaddingValues(start = 18.dp, end = 18.dp, top = 12.dp, bottom = 114.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            item(key = "sv-back") {
                Row(modifier = Modifier.bounceClick { subView = ProfileSubView.Main }, verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Box(Modifier.size(34.dp).clip(CircleShape).background(g.glassFillStrong).border(1.dp, g.hairline, CircleShape), contentAlignment = Alignment.Center) {
                        MinimalGlyph("back", g.textPrimary, size = 16.dp)
                    }
                    Text("Profile", style = MaterialTheme.typography.labelLarge, color = g.textSecondary)
                }
            }
            item(key = "sv-head") { Text("Saved words (${savedWords.size})", style = MaterialTheme.typography.headlineLarge, color = g.textPrimary) }
            if (savedWords.isEmpty()) {
                item(key = "sv-empty") {
                    GlassCard(modifier = Modifier.fillMaxWidth()) {
                        Text("Tap the bookmark icon on any word to save it here.", style = MaterialTheme.typography.bodyMedium, color = g.textSecondary)
                    }
                }
            } else {
                items(savedWords, key = { it.id }) { word -> GlassWordRow(word = word, onClick = { onOpenWord(word) }) }
            }
        }
        return
    }

    if (subView == ProfileSubView.Settings) {
        LazyColumn(
            modifier = Modifier.fillMaxSize().statusBarsPadding(),
            contentPadding = PaddingValues(start = 18.dp, end = 18.dp, top = 12.dp, bottom = 114.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp),
        ) {
            item(key = "st-back") {
                Row(modifier = Modifier.bounceClick { subView = ProfileSubView.Main }, verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Box(Modifier.size(34.dp).clip(CircleShape).background(g.glassFillStrong).border(1.dp, g.hairline, CircleShape), contentAlignment = Alignment.Center) {
                        MinimalGlyph("back", g.textPrimary, size = 16.dp)
                    }
                    Text("Profile", style = MaterialTheme.typography.labelLarge, color = g.textSecondary)
                }
            }
            item(key = "st-head") { Text("Settings", style = MaterialTheme.typography.headlineLarge, color = g.textPrimary) }

            item(key = "st-mode") {
                GlassCard(modifier = Modifier.fillMaxWidth(), cornerRadius = 22.dp) {
                    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        Text("APP MODE", style = MaterialTheme.typography.labelSmall, color = g.textSecondary)
                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            AppThemeMode.entries.forEach { mode ->
                                val active = state.progress.themeMode == mode
                                Box(
                                    modifier = Modifier.weight(1f).height(40.dp).clip(RoundedCornerShape(13.dp)).background(if (active) g.accent else g.glassSurfacePill).clickable { onSelectTheme(mode) },
                                    contentAlignment = Alignment.Center,
                                ) {
                                    Text(mode.label, style = MaterialTheme.typography.labelSmall, color = if (active) g.accentOn else g.textPrimary)
                                }
                            }
                        }
                    }
                }
            }

            item(key = "st-accent") {
                GlassCard(modifier = Modifier.fillMaxWidth(), cornerRadius = 22.dp) {
                    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        Text("GLASS ACCENT", style = MaterialTheme.typography.labelSmall, color = g.textSecondary)
                        LazyRow(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                            items(GlassAccent.entries, key = { it.id }) { acc ->
                                val active = state.progress.accent == acc
                                val swatch = Color(if (g.isDark) acc.darkHex else acc.lightHex)
                                Column(
                                    horizontalAlignment = Alignment.CenterHorizontally,
                                    verticalArrangement = Arrangement.spacedBy(5.dp),
                                    modifier = Modifier
                                        .clip(RoundedCornerShape(16.dp))
                                        .background(if (active) g.glassSurfacePill else Color.Transparent)
                                        .border(1.dp, if (active) swatch else g.hairline, RoundedCornerShape(16.dp))
                                        .clickable { onSelectAccent(acc) }
                                        .padding(horizontal = 12.dp, vertical = 10.dp),
                                ) {
                                    Box(Modifier.size(24.dp).clip(CircleShape).background(swatch))
                                    Text(acc.label, style = MaterialTheme.typography.labelSmall, color = g.textPrimary)
                                }
                            }
                        }
                    }
                }
            }

            item(key = "st-icons") {
                GlassCard(modifier = Modifier.fillMaxWidth(), cornerRadius = 22.dp) {
                    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        Text("APP ICON", style = MaterialTheme.typography.labelSmall, color = g.textSecondary)
                        LazyRow(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                            items(APP_ICON_PRESETS, key = { it.id }) { preset ->
                                val active = state.progress.appIconId == preset.id
                                Column(
                                    horizontalAlignment = Alignment.CenterHorizontally,
                                    verticalArrangement = Arrangement.spacedBy(6.dp),
                                    modifier = Modifier
                                        .width(78.dp)
                                        .clip(RoundedCornerShape(18.dp))
                                        .background(if (active) g.glassSurfacePill else Color.Transparent)
                                        .border(1.5.dp, if (active) g.accent else g.hairline, RoundedCornerShape(18.dp))
                                        .bounceClick { onSelectAppIcon(preset.id) }
                                        .padding(vertical = 10.dp, horizontal = 6.dp),
                                ) {
                                    Image(painter = painterResource(preset.drawableRes), contentDescription = preset.label, modifier = Modifier.size(44.dp).clip(RoundedCornerShape(12.dp)))
                                    Text(preset.label, style = MaterialTheme.typography.labelSmall, color = g.textPrimary, maxLines = 1)
                                }
                            }
                        }
                    }
                }
            }

            item(key = "st-goal") {
                GlassCard(modifier = Modifier.fillMaxWidth(), cornerRadius = 22.dp) {
                    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        Text("DAILY GOAL", style = MaterialTheme.typography.labelSmall, color = g.textSecondary)
                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            listOf(5, 10, 15, 20).forEach { goal ->
                                val active = state.progress.dailyGoal == goal
                                Box(
                                    modifier = Modifier.weight(1f).height(40.dp).clip(RoundedCornerShape(13.dp)).background(if (active) g.accent else g.glassSurfacePill).clickable { onSelectDailyGoal(goal) },
                                    contentAlignment = Alignment.Center,
                                ) {
                                    Text("$goal/day", style = MaterialTheme.typography.labelSmall, color = if (active) g.accentOn else g.textPrimary)
                                }
                            }
                        }
                    }
                }
            }

            item(key = "st-widget") {
                GlassCard(modifier = Modifier.fillMaxWidth(), cornerRadius = 20.dp, onClick = onPinWidget) {
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                        Column {
                            Text("Home-screen widget", style = MaterialTheme.typography.titleMedium, color = g.textPrimary)
                            Text("Pin today's Word of the Day", style = MaterialTheme.typography.bodyMedium, color = g.textSecondary)
                        }
                        MinimalGlyph("chevron", g.textSecondary, size = 16.dp)
                    }
                }
            }

            item(key = "st-update") {
                GlassCard(modifier = Modifier.fillMaxWidth(), cornerRadius = 20.dp, onClick = onCheckUpdates) {
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                        Column {
                            Text("Check for updates", style = MaterialTheme.typography.titleMedium, color = g.textPrimary)
                            Text("Wordly v${BuildConfig.VERSION_NAME}", style = MaterialTheme.typography.bodyMedium, color = g.textSecondary)
                        }
                        MinimalGlyph("download", g.textPrimary, size = 18.dp)
                    }
                }
            }
        }
        return
    }

    LazyColumn(
        modifier = Modifier.fillMaxSize().statusBarsPadding(),
        contentPadding = PaddingValues(start = 18.dp, end = 18.dp, top = 14.dp, bottom = 116.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp),
    ) {
        item(key = "pr-head") {
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                Text("Profile", style = MaterialTheme.typography.headlineLarge, color = g.textPrimary)
                Box(
                    modifier = Modifier.size(40.dp).clip(CircleShape).background(g.glassFillStrong).border(1.dp, g.hairline, CircleShape).bounceClick { subView = ProfileSubView.Settings },
                    contentAlignment = Alignment.Center,
                ) {
                    MinimalGlyph("settings", g.textPrimary, size = 19.dp)
                }
            }
        }

        item(key = "pr-level") {
            GlassCard(modifier = Modifier.fillMaxWidth(), cornerRadius = 26.dp, elevated = true) {
                Row(modifier = Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                    Box(modifier = Modifier.size(64.dp), contentAlignment = Alignment.Center) {
                        val trackColor = g.glassSurfacePill
                        val ringColor = g.accent
                        Canvas(modifier = Modifier.fillMaxSize()) {
                            drawArc(trackColor, 0f, 360f, false, style = Stroke(width = 7.dp.toPx(), cap = StrokeCap.Round))
                            drawArc(ringColor, -90f, 360f * xpFrac, false, style = Stroke(width = 7.dp.toPx(), cap = StrokeCap.Round))
                        }
                        Text("L${rank.level}", style = MaterialTheme.typography.titleMedium, color = g.textPrimary)
                    }
                    Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(3.dp)) {
                        Text(rank.title, style = MaterialTheme.typography.headlineSmall, color = g.textPrimary)
                        Text("${state.progress.xp} XP · ${(rank.nextXp - state.progress.xp).coerceAtLeast(0)} XP to next level", style = MaterialTheme.typography.bodyMedium, color = g.textSecondary)
                    }
                }
            }
        }

        item(key = "pr-stats") {
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                listOf("${state.streakDays}" to "Streak", "${state.progress.learnedIds.size}" to "Known", "${state.progress.savedIds.size}" to "Saved").forEach { (num, lbl) ->
                    GlassCard(modifier = Modifier.weight(1f), cornerRadius = 20.dp, contentPadding = PaddingValues(vertical = 14.dp, horizontal = 10.dp)) {
                        Column(modifier = Modifier.fillMaxWidth(), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(2.dp)) {
                            Text(num, style = MaterialTheme.typography.headlineSmall, color = g.textPrimary)
                            Text(lbl, style = MaterialTheme.typography.labelSmall, color = g.textSecondary)
                        }
                    }
                }
            }
        }

        item(key = "pr-saved-row") {
            GlassCard(modifier = Modifier.fillMaxWidth(), cornerRadius = 20.dp, onClick = { subView = ProfileSubView.Saved }) {
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                        MinimalGlyph("bookmark", g.textPrimary, size = 19.dp, filled = true)
                        Column {
                            Text("Saved words", style = MaterialTheme.typography.titleMedium, color = g.textPrimary)
                            Text("${state.progress.savedIds.size} bookmarked", style = MaterialTheme.typography.bodyMedium, color = g.textSecondary)
                        }
                    }
                    MinimalGlyph("chevron", g.textSecondary, size = 16.dp)
                }
            }
        }

        item(key = "pr-ms-head") { Text("Milestones", style = MaterialTheme.typography.headlineSmall, color = g.textPrimary) }
        items(state.milestones, key = { it.id }) { m ->
            GlassCard(modifier = Modifier.fillMaxWidth(), cornerRadius = 18.dp, contentPadding = PaddingValues(horizontal = 15.dp, vertical = 13.dp)) {
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                    Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                        Text(m.title, style = MaterialTheme.typography.titleMedium, color = g.textPrimary)
                        Text(m.summary, style = MaterialTheme.typography.bodyMedium, color = g.textSecondary)
                    }
                    Box(Modifier.clip(CircleShape).background(if (m.unlocked) g.successBg else g.glassSurfacePill).padding(horizontal = 11.dp, vertical = 5.dp)) {
                        Text(if (m.unlocked) "Unlocked" else "${m.current}/${m.target}", style = MaterialTheme.typography.labelSmall, color = if (m.unlocked) g.successFg else g.textSecondary)
                    }
                }
            }
        }
    }
}
