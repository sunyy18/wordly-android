package com.wordly.app.ui.components

import android.os.Build
import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.gestures.waitForUpOrCancellation
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.runtime.withFrameNanos
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.composed
import androidx.compose.ui.draw.blur
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.graphics.drawscope.withTransform
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import com.wordly.app.data.MainTab
import com.wordly.app.ui.theme.LocalWordlyGlass
import kotlin.math.cos
import kotlin.math.pow
import kotlin.math.sin
import kotlin.random.Random

@Composable
fun FrostedAmbientBackdrop(modifier: Modifier = Modifier) {
    val g = LocalWordlyGlass.current
    Box(
        modifier = modifier
            .fillMaxSize()
            .background(Brush.verticalGradient(listOf(g.canvasTop, g.canvasBottom))),
    ) {
        val blurModifier = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            Modifier.fillMaxSize().blur(68.dp)
        } else {
            Modifier.fillMaxSize()
        }
        Canvas(modifier = blurModifier) {
            val w = size.width
            val h = size.height
            drawCircle(
                brush = Brush.radialGradient(listOf(g.meshOne, Color.Transparent), Offset(w * 0.18f, h * 0.14f), w * 0.78f),
                radius = w * 0.78f,
                center = Offset(w * 0.18f, h * 0.14f),
            )
            drawCircle(
                brush = Brush.radialGradient(listOf(g.meshTwo, Color.Transparent), Offset(w * 0.86f, h * 0.72f), w * 0.85f),
                radius = w * 0.85f,
                center = Offset(w * 0.86f, h * 0.72f),
            )
        }
    }
}

fun Modifier.bounceClick(
    enabled: Boolean = true,
    scaleDown: Float = 0.965f,
    onClick: () -> Unit,
): Modifier = composed {
    var pressed by remember { mutableStateOf(false) }
    val scale by animateFloatAsState(
        targetValue = if (pressed) scaleDown else 1f,
        animationSpec = spring(stiffness = Spring.StiffnessMediumLow, dampingRatio = 0.72f),
        label = "bounce",
    )
    this
        .graphicsLayer {
            scaleX = scale
            scaleY = scale
        }
        .pointerInput(enabled) {
            if (!enabled) return@pointerInput
            while (true) {
                awaitPointerEventScope {
                    awaitFirstDown(requireUnconsumed = false)
                    pressed = true
                    waitForUpOrCancellation()
                    pressed = false
                }
            }
        }
        .clickable(
            enabled = enabled,
            interactionSource = remember { MutableInteractionSource() },
            indication = null,
            onClick = onClick,
        )
}

@Composable
fun GlassCard(
    modifier: Modifier = Modifier,
    cornerRadius: Dp = 24.dp,
    elevated: Boolean = false,
    contentPadding: PaddingValues = PaddingValues(18.dp),
    onClick: (() -> Unit)? = null,
    content: @Composable BoxScope.() -> Unit,
) {
    val g = LocalWordlyGlass.current
    val shape: Shape = RoundedCornerShape(cornerRadius)
    val fill = if (elevated) g.glassFillStrong else g.glassFill
    val rimBrush = Brush.linearGradient(listOf(g.glassRimTop, g.glassRimBottom))
    val baseModifier = modifier
        .shadow(
            elevation = if (g.isDark) 10.dp else 6.dp,
            shape = shape,
            ambientColor = Color.Black.copy(alpha = if (g.isDark) 0.42f else 0.08f),
            spotColor = Color.Black.copy(alpha = if (g.isDark) 0.48f else 0.10f),
        )
        .clip(shape)
        .background(
            Brush.verticalGradient(listOf(fill, fill.copy(alpha = (fill.alpha * 0.92f).coerceIn(0f, 1f)))),
        )
        .border(width = 1.dp, brush = rimBrush, shape = shape)
        .let { if (onClick != null) it.bounceClick(onClick = onClick) else it }

    Box(modifier = baseModifier.padding(contentPadding), content = content)
}

@Composable
fun GlassBottomNavBar(
    activeTab: MainTab,
    onSelect: (MainTab) -> Unit,
    modifier: Modifier = Modifier,
) {
    val g = LocalWordlyGlass.current
    val tabs = MainTab.entries
    val activeIdx = tabs.indexOf(activeTab).coerceAtLeast(0)

    Box(
        modifier = modifier
            .fillMaxWidth()
            .navigationBarsPadding()
            .padding(horizontal = 24.dp, vertical = 12.dp),
        contentAlignment = Alignment.Center,
    ) {
        BoxWithConstraints(
            modifier = Modifier
                .fillMaxWidth()
                .height(62.dp)
                .shadow(
                    elevation = if (g.isDark) 18.dp else 10.dp,
                    shape = CircleShape,
                    ambientColor = Color.Black.copy(alpha = if (g.isDark) 0.55f else 0.12f),
                    spotColor = Color.Black.copy(alpha = if (g.isDark) 0.60f else 0.14f),
                )
                .clip(CircleShape)
                .background(g.glassFillStrong)
                .border(1.dp, Brush.linearGradient(listOf(g.glassRimTop, g.glassRimBottom)), CircleShape)
                .padding(5.dp),
        ) {
            val slotWidth = maxWidth / tabs.size
            val indicatorOffset by animateDpAsState(
                targetValue = slotWidth * activeIdx,
                animationSpec = spring(stiffness = Spring.StiffnessMedium, dampingRatio = 0.80f),
                label = "navPill",
            )

            Box(
                modifier = Modifier
                    .offset(x = indicatorOffset)
                    .width(slotWidth)
                    .fillMaxHeight()
                    .clip(CircleShape)
                    .background(g.glassSurfacePill)
                    .border(0.75.dp, g.glassRimTop.copy(alpha = 0.55f), CircleShape),
            )

            Row(
                modifier = Modifier.fillMaxSize(),
                horizontalArrangement = Arrangement.SpaceEvenly,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                tabs.forEach { tab ->
                    val isActive = tab == activeTab
                    val glyphName = when (tab) {
                        MainTab.Home -> "home"
                        MainTab.Explore -> "explore"
                        MainTab.Practice -> "practice"
                        MainTab.Profile -> "profile"
                    }
                    val iconScale by animateFloatAsState(
                        targetValue = if (isActive) 1.08f else 0.96f,
                        animationSpec = spring(stiffness = Spring.StiffnessMediumLow),
                        label = "navIcon",
                    )
                    Box(
                        modifier = Modifier
                            .weight(1f)
                            .fillMaxHeight()
                            .clickable(
                                interactionSource = remember { MutableInteractionSource() },
                                indication = null,
                                onClick = { onSelect(tab) },
                            ),
                        contentAlignment = Alignment.Center,
                    ) {
                        MinimalGlyph(
                            kind = glyphName,
                            tint = if (isActive) g.textPrimary else g.textSecondary,
                            size = 23.dp,
                            filled = isActive,
                            modifier = Modifier.graphicsLayer {
                                scaleX = iconScale
                                scaleY = iconScale
                            },
                        )
                    }
                }
            }
        }
    }
}

private class ConfettiParticle(
    val startX: Float,
    val startY: Float,
    var vx: Float,
    var vy: Float,
    val w: Float,
    val h: Float,
    val color: Color,
    var rot: Float,
    val vRot: Float,
    var life: Float,
    val maxLife: Float,
)

@Composable
fun CelebrationConfettiOverlay(
    burstKey: Int,
    onDone: () -> Unit,
) {
    if (burstKey <= 0) return
    val colors = remember {
        listOf(Color(0xFFFACC15), Color(0xFF34D399), Color(0xFF38BDF8), Color(0xFFF472B6), Color(0xFFA78BFA), Color(0xFFFB923C))
    }
    var frameTick by remember(burstKey) { mutableLongStateOf(0L) }
    val particles = remember(burstKey) {
        val rnd = Random(burstKey * 997 + 17)
        List(64) { i ->
            val left = i % 2 == 0
            val angle = if (left) (-Math.PI * 0.45 + rnd.nextDouble() * 0.85) else (-Math.PI * 0.55 - rnd.nextDouble() * 0.85)
            val speed = 6f + rnd.nextFloat() * 11f
            ConfettiParticle(
                startX = if (left) 0.16f else 0.84f,
                startY = 0.34f,
                vx = (cos(angle) * speed).toFloat(),
                vy = (sin(angle) * speed - 4f).toFloat(),
                w = 8f + rnd.nextFloat() * 7f,
                h = 5f + rnd.nextFloat() * 8f,
                color = colors[i % colors.size],
                rot = rnd.nextFloat() * 360f,
                vRot = (rnd.nextFloat() - 0.5f) * 14f,
                life = 0f,
                maxLife = 105f + rnd.nextFloat() * 40f,
            )
        }
    }

    LaunchedEffect(burstKey) {
        while (true) {
            withFrameNanos { ts -> frameTick = ts }
            var alive = 0
            for (p in particles) {
                p.life += 1f
                if (p.life < p.maxLife) {
                    alive++
                    p.vy += 0.30f
                    p.vx *= 0.986f
                    p.rot += p.vRot
                }
            }
            if (alive == 0) {
                onDone()
                break
            }
        }
    }

    Canvas(modifier = Modifier.fillMaxSize()) {
        if (frameTick == -1L) return@Canvas
        for (p in particles) {
            if (p.life >= p.maxLife) continue
            val t = p.life
            val px = p.startX * size.width + p.vx * t * 1.4f
            val py = p.startY * size.height + p.vy * t * 0.95f + 0.16f * t * t
            val alpha = (1f - (p.life / p.maxLife).pow(2.2f)).coerceIn(0f, 1f)
            withTransform({
                translate(px, py)
                rotate(p.rot, pivot = Offset.Zero)
            }) {
                drawRect(
                    color = p.color.copy(alpha = alpha),
                    topLeft = Offset(-p.w / 2f, -p.h / 2f),
                    size = Size(p.w, p.h),
                )
            }
        }
    }
}
