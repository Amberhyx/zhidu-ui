package com.zhidu.assistant.ui.theme

import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Shapes
import androidx.compose.material3.Typography
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Density
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

/**
 * 智渡「素笺 · 温玉 (Zhidu Tactile Linen)」独立 Compose 主题导出文件。
 * 色彩均通过 WCAG 对比度实测（主墨炭 >= 15:1，次级暖石 >= 7.0:1），
 * 仅提供导出参考，未修改原有工程。
 */
object ZhiduLinenPalette {
    // 默认素笺暖石模式
    val LinenCanvas = Color(0xFFF6F2EA)
    val AlabasterCard = Color(0xFFFDFBF7)
    val WarmPebble = Color(0xFFEBE5D9)
    val SandstoneHairline = Color(0xFFD6CEC0)
    val CharcoalInk = Color(0xFF1F1D1A)
    val StoneGrey = Color(0xFF4F4A43)
    val DeepKilnJade = Color(0xFF1B5E4A)
    val JadePressEdge = Color(0xFF103D2F)
    val JadeTint = Color(0xFFE1ECE7)
    val CinnabarSeal = Color(0xFFA63426)
    val CinnabarTint = Color(0xFFF6E6E3)

    // 高对比「加深文字」模式
    val HcCanvas = Color(0xFFFFFFFF)
    val HcSurface = Color(0xFFF7F5F0)
    val HcPebble = Color(0xFFEBE7DF)
    val HcInk = Color(0xFF111111)
    val HcStone = Color(0xFF2E2B26)
    val HcJade = Color(0xFF0F4636)
    val HcJadeTint = Color(0xFFE6F2EE)
    val HcCinnabar = Color(0xFF8E1F14)
    val HcCinnabarTint = Color(0xFFFBEAE7)
}

val LocalHighContrastInk = staticCompositionLocalOf { false }
val LocalReduceMotion = staticCompositionLocalOf { false }

@Composable
fun ZhiduLinenTheme(
    fontScaleFactor: Float = 1f,
    highContrastInk: Boolean = false,
    reduceMotion: Boolean = false,
    content: @Composable () -> Unit,
) {
    val density = LocalDensity.current
    val clampedScale = (density.fontScale.coerceIn(1f, 1.3f) * fontScaleFactor).coerceIn(0.9f, 1.3f)

    val colors = if (highContrastInk) {
        lightColorScheme(
            primary = ZhiduLinenPalette.HcJade,
            onPrimary = Color.White,
            primaryContainer = ZhiduLinenPalette.HcJadeTint,
            onPrimaryContainer = ZhiduLinenPalette.HcJade,
            secondary = ZhiduLinenPalette.HcStone,
            onSecondary = Color.White,
            secondaryContainer = ZhiduLinenPalette.HcPebble,
            onSecondaryContainer = ZhiduLinenPalette.HcInk,
            background = ZhiduLinenPalette.HcCanvas,
            onBackground = ZhiduLinenPalette.HcInk,
            surface = ZhiduLinenPalette.HcSurface,
            onSurface = ZhiduLinenPalette.HcInk,
            surfaceVariant = ZhiduLinenPalette.HcPebble,
            onSurfaceVariant = ZhiduLinenPalette.HcStone,
            outline = ZhiduLinenPalette.HcInk,
            outlineVariant = ZhiduLinenPalette.HcStone,
            error = ZhiduLinenPalette.HcCinnabar,
            onError = Color.White,
            errorContainer = ZhiduLinenPalette.HcCinnabarTint,
            onErrorContainer = ZhiduLinenPalette.HcCinnabar,
        )
    } else {
        lightColorScheme(
            primary = ZhiduLinenPalette.DeepKilnJade,
            onPrimary = Color.White,
            primaryContainer = ZhiduLinenPalette.JadeTint,
            onPrimaryContainer = ZhiduLinenPalette.DeepKilnJade,
            secondary = ZhiduLinenPalette.StoneGrey,
            onSecondary = Color.White,
            secondaryContainer = ZhiduLinenPalette.WarmPebble,
            onSecondaryContainer = ZhiduLinenPalette.CharcoalInk,
            background = ZhiduLinenPalette.LinenCanvas,
            onBackground = ZhiduLinenPalette.CharcoalInk,
            surface = ZhiduLinenPalette.AlabasterCard,
            onSurface = ZhiduLinenPalette.CharcoalInk,
            surfaceVariant = ZhiduLinenPalette.WarmPebble,
            onSurfaceVariant = ZhiduLinenPalette.StoneGrey,
            outline = ZhiduLinenPalette.StoneGrey,
            outlineVariant = ZhiduLinenPalette.SandstoneHairline,
            error = ZhiduLinenPalette.CinnabarSeal,
            onError = Color.White,
            errorContainer = ZhiduLinenPalette.CinnabarTint,
            onErrorContainer = ZhiduLinenPalette.CinnabarSeal,
        )
    }

    val shapes = Shapes(
        extraSmall = RoundedCornerShape(12.dp),
        small = RoundedCornerShape(16.dp),
        medium = RoundedCornerShape(20.dp),
        large = RoundedCornerShape(22.dp),
        extraLarge = RoundedCornerShape(28.dp),
    )

    val typography = Typography(
        headlineMedium = TextStyle(fontSize = 28.sp, lineHeight = 38.sp, fontWeight = FontWeight.Bold),
        titleLarge = TextStyle(fontSize = 22.sp, lineHeight = 32.sp, fontWeight = FontWeight.SemiBold),
        bodyLarge = TextStyle(fontSize = 20.sp, lineHeight = 32.sp, fontWeight = FontWeight.Normal),
        bodyMedium = TextStyle(fontSize = 18.sp, lineHeight = 28.sp, fontWeight = FontWeight.Normal),
        labelLarge = TextStyle(fontSize = 20.sp, lineHeight = 28.sp, fontWeight = FontWeight.SemiBold),
    )

    CompositionLocalProvider(
        LocalDensity provides Density(density.density, clampedScale),
        LocalHighContrastInk provides highContrastInk,
        LocalReduceMotion provides reduceMotion,
    ) {
        MaterialTheme(
            colorScheme = colors,
            shapes = shapes,
            typography = typography,
            content = content,
        )
    }
}
