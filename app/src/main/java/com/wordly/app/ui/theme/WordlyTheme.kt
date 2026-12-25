package com.wordly.app.ui.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.Immutable
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp
import com.wordly.app.R
import com.wordly.app.data.AppThemeMode
import com.wordly.app.data.GlassAccent

val WordlyDisplaySerif = FontFamily(
    Font(R.font.wordly_serif_bold, FontWeight.Bold),
)

val WordlyMinimalSans = FontFamily.SansSerif

@Immutable
data class WordlyGlassPalette(
    val isDark: Boolean,
    val isOled: Boolean,
    val canvasTop: Color,
    val canvasBottom: Color,
    val meshOne: Color,
    val meshTwo: Color,
    val glassFill: Color,
    val glassFillStrong: Color,
    val glassSurfacePill: Color,
    val glassRimTop: Color,
    val glassRimBottom: Color,
    val hairline: Color,
    val textPrimary: Color,
    val textSecondary: Color,
    val accent: Color,
    val accentOn: Color,
    val successBg: Color,
    val successFg: Color,
    val warmBg: Color,
    val warmFg: Color,
)

val LocalWordlyGlass = staticCompositionLocalOf<WordlyGlassPalette> {
    error("WordlyGlassPalette not provided")
}

private val WordlyTypography = Typography(
    displayLarge = TextStyle(
        fontFamily = WordlyDisplaySerif,
        fontWeight = FontWeight.Bold,
        fontSize = 40.sp,
        lineHeight = 46.sp,
        letterSpacing = (-0.8).sp,
    ),
    headlineLarge = TextStyle(
        fontFamily = WordlyMinimalSans,
        fontWeight = FontWeight.Bold,
        fontSize = 26.sp,
        lineHeight = 32.sp,
        letterSpacing = (-0.5).sp,
    ),
    headlineSmall = TextStyle(
        fontFamily = WordlyMinimalSans,
        fontWeight = FontWeight.SemiBold,
        fontSize = 20.sp,
        lineHeight = 26.sp,
        letterSpacing = (-0.3).sp,
    ),
    titleMedium = TextStyle(
        fontFamily = WordlyMinimalSans,
        fontWeight = FontWeight.SemiBold,
        fontSize = 16.sp,
        lineHeight = 22.sp,
        letterSpacing = (-0.15).sp,
    ),
    bodyLarge = TextStyle(
        fontFamily = WordlyMinimalSans,
        fontWeight = FontWeight.Normal,
        fontSize = 15.5.sp,
        lineHeight = 23.sp,
    ),
    bodyMedium = TextStyle(
        fontFamily = WordlyMinimalSans,
        fontWeight = FontWeight.Normal,
        fontSize = 14.sp,
        lineHeight = 20.sp,
    ),
    labelLarge = TextStyle(
        fontFamily = WordlyMinimalSans,
        fontWeight = FontWeight.SemiBold,
        fontSize = 13.5.sp,
        lineHeight = 18.sp,
    ),
    labelSmall = TextStyle(
        fontFamily = WordlyMinimalSans,
        fontWeight = FontWeight.SemiBold,
        fontSize = 11.sp,
        lineHeight = 14.sp,
        letterSpacing = 0.6.sp,
    ),
)

@Composable
fun WordlyTheme(
    themeMode: AppThemeMode,
    accent: GlassAccent,
    content: @Composable () -> Unit,
) {
    val sysDark = isSystemInDarkTheme()
    val isOled = themeMode == AppThemeMode.Oled
    val isDark = isOled || themeMode == AppThemeMode.Dark || (themeMode == AppThemeMode.System && sysDark)

    val accentColor = Color(if (isDark) accent.darkHex else accent.lightHex)
    val accentOnColor = if (isDark && accent == GlassAccent.FrostMono) Color(0xFF101318) else Color.White

    val palette = if (isOled) {
        WordlyGlassPalette(
            isDark = true, isOled = true,
            canvasTop = Color(0xFF000000), canvasBottom = Color(0xFF050608),
            meshOne = accentColor.copy(alpha = 0.08f), meshTwo = Color(0xFF64748B).copy(alpha = 0.07f),
            glassFill = Color(0xCC111318), glassFillStrong = Color(0xE8161920), glassSurfacePill = Color(0xB31C2029),
            glassRimTop = Color.White.copy(alpha = 0.16f), glassRimBottom = Color.White.copy(alpha = 0.04f),
            hairline = Color.White.copy(alpha = 0.09f),
            textPrimary = Color(0xFFF5F7FA), textSecondary = Color(0xFF9BA3B4),
            accent = accentColor, accentOn = accentOnColor,
            successBg = Color(0xFF102A20), successFg = Color(0xFF6EE7B7),
            warmBg = Color(0xFF2B1C10), warmFg = Color(0xFFFDBA74),
        )
    } else if (isDark) {
        WordlyGlassPalette(
            isDark = true, isOled = false,
            canvasTop = Color(0xFF0B0E14), canvasBottom = Color(0xFF11151E),
            meshOne = accentColor.copy(alpha = 0.12f), meshTwo = Color(0xFF64748B).copy(alpha = 0.11f),
            glassFill = Color(0xB8181D27), glassFillStrong = Color(0xE01D2330), glassSurfacePill = Color(0xAD252C3B),
            glassRimTop = Color.White.copy(alpha = 0.18f), glassRimBottom = Color.White.copy(alpha = 0.04f),
            hairline = Color.White.copy(alpha = 0.10f),
            textPrimary = Color(0xFFF3F5F9), textSecondary = Color(0xFFA0A9BC),
            accent = accentColor, accentOn = accentOnColor,
            successBg = Color(0xFF123126), successFg = Color(0xFF6EE7B7),
            warmBg = Color(0xFF332112), warmFg = Color(0xFFFDBA74),
        )
    } else {
        WordlyGlassPalette(
            isDark = false, isOled = false,
            canvasTop = Color(0xFFEEF2F7), canvasBottom = Color(0xFFF6F7FA),
            meshOne = accentColor.copy(alpha = 0.11f), meshTwo = Color(0xFF94A3B8).copy(alpha = 0.14f),
            glassFill = Color(0xCCFFFFFF), glassFillStrong = Color(0xEBFFFFFF), glassSurfacePill = Color(0xB8E9EEF5),
            glassRimTop = Color.White.copy(alpha = 0.92f), glassRimBottom = Color(0xFF0F172A).copy(alpha = 0.08f),
            hairline = Color(0xFF0F172A).copy(alpha = 0.08f),
            textPrimary = Color(0xFF141821), textSecondary = Color(0xFF5B6475),
            accent = accentColor, accentOn = accentOnColor,
            successBg = Color(0xFFE6F6EE), successFg = Color(0xFF0F6E48),
            warmBg = Color(0xFFFFF1E6), warmFg = Color(0xFFC2540A),
        )
    }

    val colorScheme = if (isDark) {
        darkColorScheme(
            primary = palette.accent, onPrimary = palette.accentOn,
            background = palette.canvasTop, surface = palette.glassFillStrong,
            onBackground = palette.textPrimary, onSurface = palette.textPrimary,
            surfaceVariant = palette.glassSurfacePill, onSurfaceVariant = palette.textSecondary,
        )
    } else {
        lightColorScheme(
            primary = palette.accent, onPrimary = palette.accentOn,
            background = palette.canvasTop, surface = palette.glassFillStrong,
            onBackground = palette.textPrimary, onSurface = palette.textPrimary,
            surfaceVariant = palette.glassSurfacePill, onSurfaceVariant = palette.textSecondary,
        )
    }

    CompositionLocalProvider(LocalWordlyGlass provides palette) {
        MaterialTheme(colorScheme = colorScheme, typography = WordlyTypography, content = content)
    }
}
