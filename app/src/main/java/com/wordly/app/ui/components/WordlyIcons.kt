package com.wordly.app.ui.components

import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.size
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.withTransform
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import com.wordly.app.data.TopicIconKind

@Composable
fun TopicColoredIcon(
    kind: TopicIconKind,
    size: Dp = 26.dp,
    modifier: Modifier = Modifier,
) {
    Canvas(modifier = modifier.size(size)) {
        val w = this.size.width
        val h = this.size.height
        val glowColor = when (kind) {
            TopicIconKind.Daily -> Color(0xFF0EA5E9)
            TopicIconKind.Slang -> Color(0xFFF97316)
            TopicIconKind.Work -> Color(0xFF6366F1)
            TopicIconKind.Feelings -> Color(0xFFF43F5E)
            TopicIconKind.Study -> Color(0xFF10B981)
            TopicIconKind.LevelUp -> Color(0xFF8B5CF6)
            TopicIconKind.MyWords -> Color(0xFF14B8A6)
        }
        drawCircle(
            brush = Brush.radialGradient(
                colors = listOf(glowColor.copy(alpha = 0.18f), Color.Transparent),
                center = Offset(w * 0.5f, h * 0.56f),
                radius = w * 0.62f,
            ),
            radius = w * 0.62f,
            center = Offset(w * 0.5f, h * 0.56f),
        )

        when (kind) {
            TopicIconKind.Daily -> {
                val p = Path().apply {
                    moveTo(w * 0.14f, h * 0.28f)
                    cubicTo(w * 0.14f, h * 0.15f, w * 0.24f, h * 0.12f, w * 0.34f, h * 0.12f)
                    lineTo(w * 0.68f, h * 0.12f)
                    cubicTo(w * 0.80f, h * 0.12f, w * 0.86f, h * 0.18f, w * 0.86f, h * 0.30f)
                    lineTo(w * 0.86f, h * 0.56f)
                    cubicTo(w * 0.86f, h * 0.68f, w * 0.78f, h * 0.74f, w * 0.66f, h * 0.74f)
                    lineTo(w * 0.42f, h * 0.74f)
                    lineTo(w * 0.22f, h * 0.88f)
                    lineTo(w * 0.24f, h * 0.73f)
                    cubicTo(w * 0.17f, h * 0.70f, w * 0.14f, h * 0.63f, w * 0.14f, h * 0.54f)
                    close()
                }
                drawPath(p, Brush.linearGradient(listOf(Color(0xFF38BDF8), Color(0xFF0284C7))))
                drawCircle(Color.White, w * 0.055f, Offset(w * 0.36f, h * 0.44f))
                drawCircle(Color.White, w * 0.055f, Offset(w * 0.50f, h * 0.44f))
                drawCircle(Color.White, w * 0.055f, Offset(w * 0.64f, h * 0.44f))
            }
            TopicIconKind.Slang -> drawFlameLayers(w, h)
            TopicIconKind.Work -> {
                drawRoundRect(
                    color = Color(0xFF6366F1),
                    topLeft = Offset(w * 0.34f, h * 0.14f),
                    size = Size(w * 0.32f, h * 0.18f),
                    cornerRadius = CornerRadius(w * 0.08f, w * 0.08f),
                    style = Stroke(width = w * 0.08f),
                )
                drawRoundRect(
                    brush = Brush.linearGradient(listOf(Color(0xFF818CF8), Color(0xFF4F46E5))),
                    topLeft = Offset(w * 0.12f, h * 0.28f),
                    size = Size(w * 0.76f, h * 0.58f),
                    cornerRadius = CornerRadius(w * 0.16f, w * 0.16f),
                )
                drawLine(Color.White.copy(alpha = 0.28f), Offset(w * 0.14f, h * 0.50f), Offset(w * 0.86f, h * 0.50f), w * 0.045f)
                drawRoundRect(Color.White, Offset(w * 0.41f, h * 0.44f), Size(w * 0.18f, h * 0.11f), CornerRadius(w * 0.04f, w * 0.04f))
            }
            TopicIconKind.Feelings -> {
                val heart = Path().apply {
                    moveTo(w * 0.50f, h * 0.86f)
                    cubicTo(w * 0.16f, h * 0.64f, w * 0.10f, h * 0.40f, w * 0.16f, h * 0.26f)
                    cubicTo(w * 0.22f, h * 0.14f, w * 0.38f, h * 0.12f, w * 0.50f, h * 0.26f)
                    cubicTo(w * 0.62f, h * 0.12f, w * 0.78f, h * 0.14f, w * 0.84f, h * 0.26f)
                    cubicTo(w * 0.90f, h * 0.40f, w * 0.84f, h * 0.64f, w * 0.50f, h * 0.86f)
                    close()
                }
                drawPath(heart, Brush.linearGradient(listOf(Color(0xFFFB7185), Color(0xFFE11D48))))
            }
            TopicIconKind.Study -> {
                val cap = Path().apply {
                    moveTo(w * 0.50f, h * 0.16f)
                    lineTo(w * 0.90f, h * 0.36f)
                    lineTo(w * 0.50f, h * 0.56f)
                    lineTo(w * 0.10f, h * 0.36f)
                    close()
                }
                val base = Path().apply {
                    moveTo(w * 0.25f, h * 0.48f)
                    lineTo(w * 0.25f, h * 0.70f)
                    cubicTo(w * 0.35f, h * 0.82f, w * 0.65f, h * 0.82f, w * 0.75f, h * 0.70f)
                    lineTo(w * 0.75f, h * 0.48f)
                    lineTo(w * 0.50f, h * 0.60f)
                    close()
                }
                drawPath(base, Color(0xFF059669))
                drawPath(cap, Brush.linearGradient(listOf(Color(0xFF34D399), Color(0xFF059669))))
                drawLine(Color(0xFF10B981), Offset(w * 0.85f, h * 0.40f), Offset(w * 0.85f, h * 0.68f), w * 0.07f, StrokeCap.Round)
            }
            TopicIconKind.LevelUp -> {
                drawCircle(Brush.linearGradient(listOf(Color(0xFFC084FC), Color(0xFF7C3AED))), w * 0.31f, Offset(w * 0.50f, h * 0.41f))
                drawRoundRect(Color(0xFF7C3AED), Offset(w * 0.35f, h * 0.62f), Size(w * 0.30f, h * 0.16f), CornerRadius(w * 0.06f, w * 0.06f))
                drawRoundRect(Color(0xFFA78BFA), Offset(w * 0.39f, h * 0.81f), Size(w * 0.22f, h * 0.08f), CornerRadius(w * 0.04f, w * 0.04f))
                drawLine(Color.White, Offset(w * 0.50f, h * 0.31f), Offset(w * 0.50f, h * 0.50f), w * 0.07f, StrokeCap.Round)
                drawLine(Color.White, Offset(w * 0.40f, h * 0.405f), Offset(w * 0.60f, h * 0.405f), w * 0.07f, StrokeCap.Round)
            }
            TopicIconKind.MyWords -> {
                val bm = Path().apply {
                    moveTo(w * 0.24f, h * 0.14f)
                    lineTo(w * 0.76f, h * 0.14f)
                    cubicTo(w * 0.82f, h * 0.14f, w * 0.84f, h * 0.18f, w * 0.84f, h * 0.24f)
                    lineTo(w * 0.84f, h * 0.84f)
                    lineTo(w * 0.50f, h * 0.68f)
                    lineTo(w * 0.16f, h * 0.84f)
                    lineTo(w * 0.16f, h * 0.24f)
                    cubicTo(w * 0.16f, h * 0.18f, w * 0.18f, h * 0.14f, w * 0.24f, h * 0.14f)
                    close()
                }
                drawPath(bm, Brush.linearGradient(listOf(Color(0xFF2DD4BF), Color(0xFF0D9488))))
                drawLine(Color.White, Offset(w * 0.36f, h * 0.36f), Offset(w * 0.64f, h * 0.36f), w * 0.07f, StrokeCap.Round)
                drawLine(Color.White, Offset(w * 0.36f, h * 0.49f), Offset(w * 0.54f, h * 0.49f), w * 0.07f, StrokeCap.Round)
            }
        }
    }
}

private fun DrawScope.drawFlameLayers(
    w: Float,
    h: Float,
    outerScaleY: Float = 1f,
    midScaleY: Float = 1f,
    coreScale: Float = 1f,
) {
    val outer = Path().apply {
        moveTo(w * 0.52f, h * 0.10f)
        cubicTo(w * 0.56f, h * 0.26f, w * 0.70f, h * 0.35f, w * 0.74f, h * 0.48f)
        cubicTo(w * 0.79f, h * 0.42f, w * 0.82f, h * 0.35f, w * 0.82f, h * 0.29f)
        cubicTo(w * 0.90f, h * 0.40f, w * 0.92f, h * 0.54f, w * 0.88f, h * 0.66f)
        cubicTo(w * 0.84f, h * 0.82f, w * 0.68f, h * 0.92f, w * 0.50f, h * 0.92f)
        cubicTo(w * 0.30f, h * 0.92f, w * 0.14f, h * 0.78f, w * 0.14f, h * 0.60f)
        cubicTo(w * 0.14f, h * 0.45f, w * 0.24f, h * 0.34f, w * 0.34f, h * 0.25f)
        cubicTo(w * 0.33f, h * 0.33f, w * 0.36f, h * 0.40f, w * 0.41f, h * 0.44f)
        cubicTo(w * 0.39f, h * 0.29f, w * 0.45f, h * 0.17f, w * 0.52f, h * 0.10f)
        close()
    }
    val mid = Path().apply {
        moveTo(w * 0.50f, h * 0.32f)
        cubicTo(w * 0.56f, h * 0.44f, w * 0.68f, h * 0.50f, w * 0.70f, h * 0.63f)
        cubicTo(w * 0.72f, h * 0.77f, w * 0.62f, h * 0.87f, w * 0.50f, h * 0.87f)
        cubicTo(w * 0.36f, h * 0.87f, w * 0.28f, h * 0.76f, w * 0.30f, h * 0.62f)
        cubicTo(w * 0.32f, h * 0.50f, w * 0.42f, h * 0.43f, w * 0.50f, h * 0.32f)
        close()
    }
    val core = Path().apply {
        moveTo(w * 0.50f, h * 0.54f)
        cubicTo(w * 0.55f, h * 0.62f, w * 0.60f, h * 0.67f, w * 0.60f, h * 0.74f)
        cubicTo(w * 0.60f, h * 0.81f, w * 0.55f, h * 0.85f, w * 0.50f, h * 0.85f)
        cubicTo(w * 0.44f, h * 0.85f, w * 0.40f, h * 0.80f, w * 0.40f, h * 0.73f)
        cubicTo(w * 0.41f, h * 0.66f, w * 0.46f, h * 0.61f, w * 0.50f, h * 0.54f)
        close()
    }
    withTransform({ scale(1f, outerScaleY, Offset(w * 0.5f, h * 0.90f)) }) {
        drawPath(outer, Brush.verticalGradient(listOf(Color(0xFFFACC15), Color(0xFFF97316), Color(0xFFDC2626))))
    }
    withTransform({ scale(1f, midScaleY, Offset(w * 0.5f, h * 0.87f)) }) {
        drawPath(mid, Brush.verticalGradient(listOf(Color(0xFFFEF08A), Color(0xFFFB923C), Color(0xFFEA580C))))
    }
    withTransform({ scale(coreScale, coreScale, Offset(w * 0.5f, h * 0.84f)) }) {
        drawPath(core, Brush.verticalGradient(listOf(Color.White, Color(0xFFFDE047))))
    }
}

@Composable
fun ColoredFlameIcon(
    size: Dp = 20.dp,
    animated: Boolean = false,
    intense: Boolean = false,
    modifier: Modifier = Modifier,
) {
    if (!animated) {
        Canvas(modifier = modifier.size(size)) {
            drawFlameLayers(this.size.width, this.size.height)
        }
        return
    }
    val inf = rememberInfiniteTransition(label = "flame")
    val outerY by inf.animateFloat(
        initialValue = if (intense) 0.93f else 0.98f,
        targetValue = if (intense) 1.11f else 1.04f,
        animationSpec = infiniteRepeatable(tween(if (intense) 460 else 1400, easing = FastOutSlowInEasing), RepeatMode.Reverse),
        label = "outerY",
    )
    val midY by inf.animateFloat(
        initialValue = if (intense) 0.91f else 0.97f,
        targetValue = if (intense) 1.13f else 1.05f,
        animationSpec = infiniteRepeatable(tween(if (intense) 360 else 1150, easing = FastOutSlowInEasing), RepeatMode.Reverse),
        label = "midY",
    )
    val core by inf.animateFloat(
        initialValue = if (intense) 0.90f else 0.96f,
        targetValue = if (intense) 1.14f else 1.06f,
        animationSpec = infiniteRepeatable(tween(if (intense) 300 else 950, easing = FastOutSlowInEasing), RepeatMode.Reverse),
        label = "core",
    )
    Canvas(modifier = modifier.size(size)) {
        drawFlameLayers(this.size.width, this.size.height, outerY, midY, core)
    }
}

@Composable
fun MinimalGlyph(
    kind: String,
    tint: Color,
    size: Dp = 20.dp,
    filled: Boolean = false,
    modifier: Modifier = Modifier,
) {
    Canvas(modifier = modifier.size(size)) {
        val w = this.size.width
        val h = this.size.height
        val sw = (w * 0.095f).coerceAtLeast(1.8f)
        val stroke = Stroke(width = sw, cap = StrokeCap.Round, join = StrokeJoin.Round)
        when (kind) {
            "home" -> {
                val p = Path().apply {
                    moveTo(w * 0.16f, h * 0.45f)
                    lineTo(w * 0.50f, h * 0.16f)
                    lineTo(w * 0.84f, h * 0.45f)
                    lineTo(w * 0.84f, h * 0.82f)
                    lineTo(w * 0.16f, h * 0.82f)
                    close()
                }
                if (filled) drawPath(p, tint) else drawPath(p, tint, style = stroke)
            }
            "explore", "search" -> {
                drawCircle(tint, w * 0.28f, Offset(w * 0.44f, h * 0.44f), style = if (filled) Stroke(sw * 1.35f) else stroke)
                drawLine(tint, Offset(w * 0.65f, h * 0.65f), Offset(w * 0.85f, h * 0.85f), if (filled) sw * 1.35f else sw, StrokeCap.Round)
            }
            "practice" -> {
                val bolt = Path().apply {
                    moveTo(w * 0.56f, h * 0.12f)
                    lineTo(w * 0.22f, h * 0.54f)
                    lineTo(w * 0.48f, h * 0.54f)
                    lineTo(w * 0.42f, h * 0.88f)
                    lineTo(w * 0.78f, h * 0.44f)
                    lineTo(w * 0.52f, h * 0.44f)
                    close()
                }
                if (filled) drawPath(bolt, tint) else drawPath(bolt, tint, style = stroke)
            }
            "profile" -> {
                if (filled) {
                    drawCircle(tint, w * 0.18f, Offset(w * 0.50f, h * 0.30f))
                    val body = Path().apply {
                        moveTo(w * 0.18f, h * 0.84f)
                        cubicTo(w * 0.18f, h * 0.60f, w * 0.82f, h * 0.60f, w * 0.82f, h * 0.84f)
                        close()
                    }
                    drawPath(body, tint)
                } else {
                    drawCircle(tint, w * 0.17f, Offset(w * 0.50f, h * 0.30f), style = stroke)
                    val arc = Path().apply {
                        moveTo(w * 0.20f, h * 0.84f)
                        cubicTo(w * 0.22f, h * 0.58f, w * 0.78f, h * 0.58f, w * 0.80f, h * 0.84f)
                    }
                    drawPath(arc, tint, style = stroke)
                }
            }
            "audio" -> {
                val spk = Path().apply {
                    moveTo(w * 0.16f, h * 0.40f)
                    lineTo(w * 0.34f, h * 0.40f)
                    lineTo(w * 0.54f, h * 0.22f)
                    lineTo(w * 0.54f, h * 0.78f)
                    lineTo(w * 0.34f, h * 0.60f)
                    lineTo(w * 0.16f, h * 0.60f)
                    close()
                }
                drawPath(spk, tint, style = stroke)
                drawArc(tint, -42f, 84f, false, Offset(w * 0.54f, h * 0.30f), Size(w * 0.22f, h * 0.40f), style = stroke)
                drawArc(tint, -45f, 90f, false, Offset(w * 0.60f, h * 0.20f), Size(w * 0.28f, h * 0.60f), style = stroke)
            }
            "bookmark" -> {
                val bm = Path().apply {
                    moveTo(w * 0.24f, h * 0.16f)
                    lineTo(w * 0.76f, h * 0.16f)
                    lineTo(w * 0.76f, h * 0.84f)
                    lineTo(w * 0.50f, h * 0.66f)
                    lineTo(w * 0.24f, h * 0.84f)
                    close()
                }
                if (filled) drawPath(bm, tint) else drawPath(bm, tint, style = stroke)
            }
            "check" -> {
                val p = Path().apply {
                    moveTo(w * 0.20f, h * 0.52f)
                    lineTo(w * 0.42f, h * 0.74f)
                    lineTo(w * 0.82f, h * 0.28f)
                }
                drawPath(p, tint, style = stroke)
            }
            "close" -> {
                drawLine(tint, Offset(w * 0.24f, h * 0.24f), Offset(w * 0.76f, h * 0.76f), sw, StrokeCap.Round)
                drawLine(tint, Offset(w * 0.76f, h * 0.24f), Offset(w * 0.24f, h * 0.76f), sw, StrokeCap.Round)
            }
            "back" -> {
                val p = Path().apply {
                    moveTo(w * 0.62f, h * 0.20f)
                    lineTo(w * 0.34f, h * 0.50f)
                    lineTo(w * 0.62f, h * 0.80f)
                }
                drawPath(p, tint, style = stroke)
            }
            "chevron" -> {
                val p = Path().apply {
                    moveTo(w * 0.38f, h * 0.22f)
                    lineTo(w * 0.66f, h * 0.50f)
                    lineTo(w * 0.38f, h * 0.78f)
                }
                drawPath(p, tint, style = stroke)
            }
            "plus" -> {
                drawLine(tint, Offset(w * 0.50f, h * 0.20f), Offset(w * 0.50f, h * 0.80f), sw, StrokeCap.Round)
                drawLine(tint, Offset(w * 0.20f, h * 0.50f), Offset(w * 0.80f, h * 0.50f), sw, StrokeCap.Round)
            }
            "download" -> {
                drawLine(tint, Offset(w * 0.50f, h * 0.16f), Offset(w * 0.50f, h * 0.64f), sw, StrokeCap.Round)
                val arrow = Path().apply {
                    moveTo(w * 0.30f, h * 0.48f)
                    lineTo(w * 0.50f, h * 0.68f)
                    lineTo(w * 0.70f, h * 0.48f)
                }
                drawPath(arrow, tint, style = stroke)
                drawLine(tint, Offset(w * 0.22f, h * 0.82f), Offset(w * 0.78f, h * 0.82f), sw, StrokeCap.Round)
            }
            "share" -> {
                drawCircle(tint, w * 0.10f, Offset(w * 0.72f, h * 0.24f), style = stroke)
                drawCircle(tint, w * 0.10f, Offset(w * 0.26f, h * 0.50f), style = stroke)
                drawCircle(tint, w * 0.10f, Offset(w * 0.72f, h * 0.76f), style = stroke)
                drawLine(tint, Offset(w * 0.35f, h * 0.45f), Offset(w * 0.63f, h * 0.29f), sw, StrokeCap.Round)
                drawLine(tint, Offset(w * 0.35f, h * 0.55f), Offset(w * 0.63f, h * 0.71f), sw, StrokeCap.Round)
            }
            "settings" -> {
                drawCircle(tint, w * 0.16f, Offset(w * 0.50f, h * 0.50f), style = stroke)
                drawCircle(tint, w * 0.34f, Offset(w * 0.50f, h * 0.50f), style = stroke)
            }
            "send" -> {
                val p = Path().apply {
                    moveTo(w * 0.16f, h * 0.20f)
                    lineTo(w * 0.86f, h * 0.50f)
                    lineTo(w * 0.16f, h * 0.80f)
                    lineTo(w * 0.30f, h * 0.50f)
                    close()
                }
                drawPath(p, tint)
            }
            "info" -> {
                drawCircle(tint, w * 0.36f, Offset(w * 0.50f, h * 0.50f), style = stroke)
                drawLine(tint, Offset(w * 0.50f, h * 0.46f), Offset(w * 0.50f, h * 0.68f), sw, StrokeCap.Round)
                drawCircle(tint, sw * 0.65f, Offset(w * 0.50f, h * 0.33f))
            }
            "trophy" -> {
                val cup = Path().apply {
                    moveTo(w * 0.26f, h * 0.18f)
                    lineTo(w * 0.74f, h * 0.18f)
                    lineTo(w * 0.68f, h * 0.52f)
                    cubicTo(w * 0.65f, h * 0.64f, w * 0.35f, h * 0.64f, w * 0.32f, h * 0.52f)
                    close()
                }
                drawPath(cup, tint, style = stroke)
                drawLine(tint, Offset(w * 0.50f, h * 0.62f), Offset(w * 0.50f, h * 0.82f), sw, StrokeCap.Round)
                drawLine(tint, Offset(w * 0.32f, h * 0.82f), Offset(w * 0.68f, h * 0.82f), sw, StrokeCap.Round)
            }
            "aa" -> {
                val a1 = Path().apply {
                    moveTo(w * 0.16f, h * 0.76f)
                    lineTo(w * 0.38f, h * 0.22f)
                    lineTo(w * 0.60f, h * 0.76f)
                }
                drawPath(a1, tint, style = stroke)
                drawLine(tint, Offset(w * 0.25f, h * 0.58f), Offset(w * 0.51f, h * 0.58f), sw, StrokeCap.Round)
                drawCircle(tint, w * 0.12f, Offset(w * 0.74f, h * 0.64f), style = stroke)
                drawLine(tint, Offset(w * 0.86f, h * 0.52f), Offset(w * 0.86f, h * 0.76f), sw, StrokeCap.Round)
            }
        }
    }
}
