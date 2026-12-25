package com.wordly.app.ui.components

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.gestures.detectHorizontalDragGestures
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.wordly.app.data.MeaningSimplifier
import com.wordly.app.data.WordItem
import com.wordly.app.ui.theme.LocalWordlyGlass
import com.wordly.app.ui.theme.WordlyDisplaySerif
import kotlinx.coroutines.launch
import kotlin.math.abs

private const val PACK_SIZE = 12

@Composable
fun TopicSwipeDeck(
    words: List<WordItem>,
    topicTitle: String,
    savedIds: Set<String>,
    onSpeak: (WordItem) -> Unit,
    onToggleSave: (WordItem) -> Unit,
    onMarkKnown: (WordItem) -> Unit,
    onOpenDetails: (WordItem) -> Unit,
    onSwitchToList: () -> Unit,
) {
    val g = LocalWordlyGlass.current
    val scope = rememberCoroutineScope()
    val density = LocalDensity.current.density

    var packOffset by remember(topicTitle, words.firstOrNull()?.id) { mutableIntStateOf(0) }
    var cardIndex by remember(topicTitle, words.firstOrNull()?.id) { mutableIntStateOf(0) }
    var flipped by remember(topicTitle, words.firstOrNull()?.id) { mutableStateOf(false) }

    val dragX = remember { Animatable(0f) }

    if (words.isEmpty()) {
        GlassCard(modifier = Modifier.fillMaxWidth()) {
            Text("No words in this level yet.", style = MaterialTheme.typography.bodyMedium, color = g.textSecondary)
        }
        return
    }

    val safeOffset = if (packOffset >= words.size) 0 else packOffset
    val packWords = remember(words, safeOffset) { words.drop(safeOffset).take(PACK_SIZE) }
    val totalPacks = ((words.size + PACK_SIZE - 1) / PACK_SIZE).coerceAtLeast(1)
    val packNumber = (safeOffset / PACK_SIZE) + 1
    val isDone = cardIndex >= packWords.size
    val currentWord = if (!isDone) packWords[cardIndex] else null

    val flipRotation by animateFloatAsState(
        targetValue = if (flipped) 180f else 0f,
        animationSpec = tween(durationMillis = 420),
        label = "cardFlip",
    )

    LaunchedEffect(currentWord?.id) {
        dragX.snapTo(0f)
    }

    if (isDone) {
        val hasMore = safeOffset + PACK_SIZE < words.size
        GlassCard(
            modifier = Modifier.fillMaxWidth(),
            cornerRadius = 28.dp,
            elevated = true,
            contentPadding = PaddingValues(24.dp),
        ) {
            Column(
                modifier = Modifier.fillMaxWidth(),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                Box(
                    modifier = Modifier.size(54.dp).clip(RoundedCornerShape(18.dp)).background(g.successBg),
                    contentAlignment = Alignment.Center,
                ) {
                    MinimalGlyph("check", g.successFg, size = 24.dp)
                }
                Text("Pack $packNumber complete", style = MaterialTheme.typography.headlineSmall, color = g.textPrimary)
                Text(
                    "You swiped through ${packWords.size} words in $topicTitle.",
                    style = MaterialTheme.typography.bodyMedium,
                    color = g.textSecondary,
                    textAlign = TextAlign.Center,
                )
                Spacer(Modifier.height(4.dp))
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(48.dp)
                        .clip(RoundedCornerShape(16.dp))
                        .background(g.accent)
                        .bounceClick {
                            packOffset = if (hasMore) safeOffset + PACK_SIZE else 0
                            cardIndex = 0
                            flipped = false
                        },
                    contentAlignment = Alignment.Center,
                ) {
                    Text(
                        if (hasMore) "Next ${minOf(PACK_SIZE, words.size - (safeOffset + PACK_SIZE))} words" else "Start over",
                        style = MaterialTheme.typography.labelLarge,
                        color = g.accentOn,
                    )
                }
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(44.dp)
                        .clip(RoundedCornerShape(16.dp))
                        .background(g.glassSurfacePill)
                        .bounceClick(onClick = onSwitchToList),
                    contentAlignment = Alignment.Center,
                ) {
                    Text("Browse full list", style = MaterialTheme.typography.labelLarge, color = g.textPrimary)
                }
            }
        }
        return
    }

    val word = currentWord ?: return
    val isSaved = word.id in savedIds
    val progress = ((cardIndex + 1).toFloat() / packWords.size.coerceAtLeast(1).toFloat()).coerceIn(0f, 1f)

    val dx = dragX.value
    val rightGlow = if (dx > 8f) ((dx - 8f) / 190f).coerceIn(0f, 1f) else 0f
    val leftGlow = if (dx < -8f) ((-dx - 8f) / 190f).coerceIn(0f, 1f) else 0f

    Column(
        modifier = Modifier.fillMaxWidth(),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        Row(
            modifier = Modifier.fillMaxWidth().padding(horizontal = 2.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Text("Pack $packNumber of $totalPacks", style = MaterialTheme.typography.labelSmall, color = g.textSecondary)
            Text("${cardIndex + 1} / ${packWords.size}", style = MaterialTheme.typography.labelLarge, color = g.textPrimary)
        }

        Box(modifier = Modifier.fillMaxWidth().height(5.dp).clip(CircleShape).background(g.glassSurfacePill)) {
            Box(modifier = Modifier.fillMaxWidth(progress).fillMaxHeight().clip(CircleShape).background(g.accent))
        }

        Box(
            modifier = Modifier.fillMaxWidth().height(378.dp),
            contentAlignment = Alignment.TopCenter,
        ) {
            if (cardIndex + 1 < packWords.size) {
                Box(
                    modifier = Modifier
                        .align(Alignment.BottomCenter)
                        .padding(horizontal = 18.dp)
                        .fillMaxWidth()
                        .height(56.dp)
                        .clip(RoundedCornerShape(26.dp))
                        .background(g.glassSurfacePill.copy(alpha = 0.62f))
                        .border(1.dp, g.hairline, RoundedCornerShape(26.dp)),
                )
            }

            val shape = RoundedCornerShape(28.dp)
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(364.dp)
                    .graphicsLayer {
                        translationX = dragX.value
                        translationY = abs(dragX.value) * 0.03f
                        rotationZ = (dragX.value / 32f).coerceIn(-10f, 10f)
                        rotationY = flipRotation
                        cameraDistance = 14f * density
                    }
                    .clip(shape)
                    .background(Brush.verticalGradient(listOf(g.glassFillStrong, g.glassFill)))
                    .border(1.dp, Brush.linearGradient(listOf(g.glassRimTop, g.glassRimBottom)), shape)
                    .pointerInput(word.id) {
                        detectTapGestures(onTap = { flipped = !flipped })
                    }
                    .pointerInput(word.id) {
                        var velocityAcc = 0f
                        detectHorizontalDragGestures(
                            onDragEnd = {
                                val current = dragX.value
                                val goRight = current > 135f || (current > 60f && velocityAcc > 18f)
                                val goLeft = current < -135f || (current < -60f && velocityAcc < -18f)
                                scope.launch {
                                    when {
                                        goRight -> {
                                            onMarkKnown(word)
                                            dragX.animateTo(920f, tween(190))
                                            cardIndex = (cardIndex + 1).coerceAtMost(packWords.size)
                                            flipped = false
                                            dragX.snapTo(0f)
                                        }
                                        goLeft -> {
                                            dragX.animateTo(-920f, tween(190))
                                            cardIndex = (cardIndex + 1).coerceAtMost(packWords.size)
                                            flipped = false
                                            dragX.snapTo(0f)
                                        }
                                        else -> {
                                            dragX.animateTo(0f, spring(stiffness = Spring.StiffnessMediumLow, dampingRatio = 0.72f))
                                        }
                                    }
                                }
                            },
                            onDragCancel = {
                                scope.launch { dragX.animateTo(0f, spring()) }
                            },
                            onHorizontalDrag = { _, dragAmount ->
                                velocityAcc = dragAmount
                                scope.launch { dragX.snapTo((dragX.value + dragAmount).coerceIn(-460f, 460f)) }
                            },
                        )
                    },
            ) {
                if (rightGlow > 0.01f) {
                    Box(
                        modifier = Modifier.fillMaxSize().background(
                            Brush.radialGradient(
                                listOf(Color(0xFF10B981).copy(alpha = 0.16f * rightGlow), Color(0xFF34D399).copy(alpha = 0.28f * rightGlow)),
                            ),
                        ),
                    )
                }
                if (leftGlow > 0.01f) {
                    Box(
                        modifier = Modifier.fillMaxSize().background(
                            Brush.radialGradient(
                                listOf(Color(0xFFF97316).copy(alpha = 0.16f * leftGlow), Color(0xFFFB923C).copy(alpha = 0.28f * leftGlow)),
                            ),
                        ),
                    )
                }

                if (flipRotation <= 90f) {
                    Column(
                        modifier = Modifier.fillMaxSize().padding(20.dp),
                        verticalArrangement = Arrangement.SpaceBetween,
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            Box(Modifier.clip(CircleShape).background(g.glassSurfacePill).padding(horizontal = 12.dp, vertical = 5.dp)) {
                                Text(word.difficulty, style = MaterialTheme.typography.labelSmall, color = g.textSecondary)
                            }
                            Box(
                                modifier = Modifier.size(38.dp).clip(CircleShape).background(g.glassSurfacePill).bounceClick { onSpeak(word) },
                                contentAlignment = Alignment.Center,
                            ) {
                                MinimalGlyph("audio", g.textPrimary, size = 18.dp)
                            }
                        }

                        Column(
                            modifier = Modifier.fillMaxWidth().padding(horizontal = 8.dp),
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.spacedBy(12.dp),
                        ) {
                            Text(
                                text = word.word,
                                fontFamily = WordlyDisplaySerif,
                                fontWeight = FontWeight.Bold,
                                fontSize = 38.sp,
                                lineHeight = 44.sp,
                                color = g.textPrimary,
                                textAlign = TextAlign.Center,
                                maxLines = 2,
                                overflow = TextOverflow.Ellipsis,
                            )
                            Text(
                                text = MeaningSimplifier.oneLine(word),
                                style = MaterialTheme.typography.bodyLarge,
                                color = g.textSecondary,
                                textAlign = TextAlign.Center,
                                maxLines = 2,
                                overflow = TextOverflow.Ellipsis,
                            )
                        }

                        Text(
                            text = "Tap card to reveal",
                            style = MaterialTheme.typography.labelSmall,
                            color = g.textSecondary.copy(alpha = 0.72f),
                            modifier = Modifier.align(Alignment.CenterHorizontally),
                        )
                    }
                } else {
                    Column(
                        modifier = Modifier.fillMaxSize().graphicsLayer { rotationY = 180f }.padding(20.dp),
                        verticalArrangement = Arrangement.SpaceBetween,
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            Text(word.word, fontFamily = WordlyDisplaySerif, fontWeight = FontWeight.Bold, fontSize = 21.sp, color = g.textPrimary)
                            Box(
                                modifier = Modifier.size(38.dp).clip(CircleShape).background(g.glassSurfacePill).bounceClick { onSpeak(word) },
                                contentAlignment = Alignment.Center,
                            ) {
                                MinimalGlyph("audio", g.textPrimary, size = 18.dp)
                            }
                        }

                        Column(modifier = Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                            Column(verticalArrangement = Arrangement.spacedBy(3.dp)) {
                                Text("SIMPLE MEANING", style = MaterialTheme.typography.labelSmall, color = g.textSecondary)
                                Text(MeaningSimplifier.clear(word), style = MaterialTheme.typography.bodyLarge, color = g.textPrimary)
                            }
                            if (word.hindi.isNotBlank()) {
                                Column(verticalArrangement = Arrangement.spacedBy(3.dp)) {
                                    Text("HINDI", style = MaterialTheme.typography.labelSmall, color = g.textSecondary)
                                    Text(word.hindi, style = MaterialTheme.typography.titleMedium, color = g.textPrimary)
                                }
                            }
                            if (word.pronunciation.isNotBlank()) {
                                Column(verticalArrangement = Arrangement.spacedBy(3.dp)) {
                                    Text("PRONUNCIATION", style = MaterialTheme.typography.labelSmall, color = g.textSecondary)
                                    Text(word.pronunciation, style = MaterialTheme.typography.titleMedium, color = g.accent)
                                }
                            }
                        }

                        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                            Box(
                                modifier = Modifier
                                    .weight(1f)
                                    .height(42.dp)
                                    .clip(RoundedCornerShape(14.dp))
                                    .background(if (isSaved) g.accent else g.glassSurfacePill)
                                    .bounceClick { onToggleSave(word) },
                                contentAlignment = Alignment.Center,
                            ) {
                                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                    MinimalGlyph("bookmark", if (isSaved) g.accentOn else g.textPrimary, size = 15.dp, filled = isSaved)
                                    Text(if (isSaved) "Saved" else "Save", style = MaterialTheme.typography.labelLarge, color = if (isSaved) g.accentOn else g.textPrimary)
                                }
                            }
                            Box(
                                modifier = Modifier
                                    .weight(1f)
                                    .height(42.dp)
                                    .clip(RoundedCornerShape(14.dp))
                                    .background(g.glassSurfacePill)
                                    .bounceClick { onOpenDetails(word) },
                                contentAlignment = Alignment.Center,
                            ) {
                                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                    MinimalGlyph("info", g.textPrimary, size = 15.dp)
                                    Text("Details", style = MaterialTheme.typography.labelLarge, color = g.textPrimary)
                                }
                            }
                        }
                    }
                }
            }
        }

        Text(
            text = "Swipe right if known · left to skip",
            style = MaterialTheme.typography.labelSmall,
            color = g.textSecondary.copy(alpha = 0.78f),
            textAlign = TextAlign.Center,
            modifier = Modifier.fillMaxWidth(),
        )
    }
}
