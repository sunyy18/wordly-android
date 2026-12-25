package com.wordly.app.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.pager.VerticalPager
import androidx.compose.foundation.pager.rememberPagerState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.wordly.app.WordlyUiState
import com.wordly.app.data.WordItem
import com.wordly.app.ui.components.ColoredFlameIcon
import com.wordly.app.ui.components.GlassCard
import com.wordly.app.ui.components.MinimalGlyph
import com.wordly.app.ui.components.bounceClick
import com.wordly.app.ui.theme.LocalWordlyGlass
import com.wordly.app.ui.theme.WordlyDisplaySerif
import kotlin.math.absoluteValue

@Composable
fun HomeReelScreen(
    state: WordlyUiState,
    onWordSeen: (WordItem) -> Unit,
    onSpeak: (WordItem, Boolean) -> Unit,
    onToggleSave: (WordItem) -> Unit,
    onMarkKnown: (WordItem) -> Unit,
    onShare: (WordItem) -> Unit,
    onOpenDetails: (WordItem) -> Unit,
    onOpenStreak: () -> Unit,
) {
    val g = LocalWordlyGlass.current
    val words = state.reelWords
    val pagerState = rememberPagerState(pageCount = { words.size.coerceAtLeast(1) })

    LaunchedEffect(pagerState.currentPage, words) {
        words.getOrNull(pagerState.currentPage)?.let(onWordSeen)
    }

    Box(modifier = Modifier.fillMaxSize()) {
        if (words.isNotEmpty()) {
            VerticalPager(
                state = pagerState,
                key = { idx -> words[idx].id },
                beyondViewportPageCount = 1,
                modifier = Modifier.fillMaxSize(),
            ) { page ->
                val word = words[page]
                val isSaved = word.id in state.progress.savedIds
                val isLearned = word.id in state.progress.learnedIds

                Box(
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(horizontal = 18.dp)
                        .padding(top = 86.dp, bottom = 104.dp)
                        .graphicsLayer {
                            val offset = ((pagerState.currentPage - page) + pagerState.currentPageOffsetFraction).absoluteValue
                            val scale = 1f - (offset * 0.055f).coerceAtMost(0.08f)
                            scaleX = scale
                            scaleY = scale
                            alpha = (1f - offset * 0.35f).coerceIn(0.65f, 1f)
                        },
                    contentAlignment = Alignment.Center,
                ) {
                    GlassCard(
                        modifier = Modifier
                            .fillMaxWidth()
                            .pointerInput(word.id) { detectTapGestures(onDoubleTap = { onToggleSave(word) }) },
                        cornerRadius = 30.dp,
                        elevated = true,
                        contentPadding = PaddingValues(horizontal = 22.dp, vertical = 24.dp),
                    ) {
                        Column(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.spacedBy(14.dp),
                        ) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically,
                            ) {
                                Box(Modifier.clip(CircleShape).background(g.glassSurfacePill).padding(horizontal = 12.dp, vertical = 5.dp)) {
                                    Text(
                                        text = word.category.replace(" & Speaking", "").replace(" & Expressions", "").replace(" Vocabulary", ""),
                                        style = MaterialTheme.typography.labelSmall,
                                        color = g.textSecondary,
                                    )
                                }
                                Text(word.difficulty, style = MaterialTheme.typography.labelSmall, color = g.textSecondary)
                            }

                            Spacer(Modifier.height(4.dp))

                            Text(
                                text = word.word,
                                fontFamily = WordlyDisplaySerif,
                                fontWeight = FontWeight.Bold,
                                fontSize = 42.sp,
                                lineHeight = 48.sp,
                                color = g.textPrimary,
                                textAlign = TextAlign.Center,
                                maxLines = 2,
                                overflow = TextOverflow.Ellipsis,
                            )

                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(8.dp),
                            ) {
                                if (word.pronunciation.isNotBlank()) {
                                    Text(word.pronunciation, style = MaterialTheme.typography.bodyMedium, color = g.textSecondary)
                                }
                                Box(
                                    modifier = Modifier.size(36.dp).clip(CircleShape).background(g.glassSurfacePill).bounceClick { onSpeak(word, false) },
                                    contentAlignment = Alignment.Center,
                                ) {
                                    MinimalGlyph("audio", g.textPrimary, size = 17.dp)
                                }
                                Box(
                                    modifier = Modifier.clip(CircleShape).background(g.glassSurfacePill).bounceClick { onSpeak(word, true) }.padding(horizontal = 10.dp, vertical = 7.dp),
                                ) {
                                    Text("0.7x", style = MaterialTheme.typography.labelSmall, color = g.textSecondary)
                                }
                            }

                            Text(word.english, style = MaterialTheme.typography.bodyLarge, color = g.textPrimary, textAlign = TextAlign.Center)

                            if (word.hindi.isNotBlank()) {
                                Text(word.hindi, style = MaterialTheme.typography.bodyMedium, color = g.textSecondary, textAlign = TextAlign.Center)
                            }

                            if (word.example.isNotBlank()) {
                                Box(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .clip(RoundedCornerShape(18.dp))
                                        .background(g.glassSurfacePill.copy(alpha = 0.65f))
                                        .border(0.75.dp, g.hairline, RoundedCornerShape(18.dp))
                                        .padding(horizontal = 14.dp, vertical = 12.dp),
                                ) {
                                    Text(
                                        text = "\"${word.example}\"",
                                        style = MaterialTheme.typography.bodyMedium,
                                        color = g.textSecondary,
                                        textAlign = TextAlign.Center,
                                        modifier = Modifier.fillMaxWidth(),
                                    )
                                }
                            }

                            Spacer(Modifier.height(2.dp))

                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.spacedBy(8.dp),
                                verticalAlignment = Alignment.CenterVertically,
                            ) {
                                Box(
                                    modifier = Modifier
                                        .weight(1f)
                                        .height(46.dp)
                                        .clip(RoundedCornerShape(16.dp))
                                        .background(if (isLearned) g.successBg else g.accent)
                                        .bounceClick { onMarkKnown(word) },
                                    contentAlignment = Alignment.Center,
                                ) {
                                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                        MinimalGlyph("check", if (isLearned) g.successFg else g.accentOn, size = 16.dp)
                                        Text(if (isLearned) "Known" else "Know it", style = MaterialTheme.typography.labelLarge, color = if (isLearned) g.successFg else g.accentOn)
                                    }
                                }
                                Box(
                                    modifier = Modifier
                                        .size(46.dp)
                                        .clip(RoundedCornerShape(16.dp))
                                        .background(if (isSaved) g.accent else g.glassSurfacePill)
                                        .bounceClick { onToggleSave(word) },
                                    contentAlignment = Alignment.Center,
                                ) {
                                    MinimalGlyph("bookmark", if (isSaved) g.accentOn else g.textPrimary, size = 18.dp, filled = isSaved)
                                }
                                Box(
                                    modifier = Modifier
                                        .size(46.dp)
                                        .clip(RoundedCornerShape(16.dp))
                                        .background(g.glassSurfacePill)
                                        .bounceClick { onShare(word) },
                                    contentAlignment = Alignment.Center,
                                ) {
                                    MinimalGlyph("share", g.textPrimary, size = 18.dp)
                                }
                                Box(
                                    modifier = Modifier
                                        .size(46.dp)
                                        .clip(RoundedCornerShape(16.dp))
                                        .background(g.glassSurfacePill)
                                        .bounceClick { onOpenDetails(word) },
                                    contentAlignment = Alignment.Center,
                                ) {
                                    MinimalGlyph("info", g.textPrimary, size = 18.dp)
                                }
                            }
                        }
                    }
                }
            }
        }

        // Top Floating Glass HUD: Daily Goal (left) + Clean Streak Pill with Coloured Flame & ZERO Outer Glow (right)
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .statusBarsPadding()
                .padding(horizontal = 18.dp, vertical = 12.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Box(
                modifier = Modifier
                    .height(38.dp)
                    .clip(CircleShape)
                    .background(g.glassFillStrong)
                    .border(1.dp, Brush.linearGradient(listOf(g.glassRimTop, g.glassRimBottom)), CircleShape)
                    .padding(horizontal = 14.dp),
                contentAlignment = Alignment.Center,
            ) {
                Text("${state.progress.todayDiscoveredIds.size}/${state.progress.dailyGoal} today", style = MaterialTheme.typography.labelLarge, color = g.textPrimary)
            }

            Box(
                modifier = Modifier
                    .height(38.dp)
                    .clip(CircleShape)
                    .background(g.glassFillStrong)
                    .border(1.dp, Brush.linearGradient(listOf(g.glassRimTop, g.glassRimBottom)), CircleShape)
                    .bounceClick(onClick = onOpenStreak)
                    .padding(horizontal = 13.dp),
                contentAlignment = Alignment.Center,
            ) {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(5.dp)) {
                    ColoredFlameIcon(size = 19.dp, animated = false)
                    Text("${state.streakDays}", style = MaterialTheme.typography.labelLarge, color = g.textPrimary)
                }
            }
        }
    }
}
