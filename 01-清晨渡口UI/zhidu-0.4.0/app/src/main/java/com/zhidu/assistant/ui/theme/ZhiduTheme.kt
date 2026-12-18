package com.zhidu.assistant.ui.theme

import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.*
import androidx.compose.material3.*
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.unit.*
import androidx.compose.ui.text.TextStyle

val Canvas = Color(0xFFF7F4ED)
val Mist = Color(0xFFE8E2D6)
val Brand = Color(0xFF41634E)
val Lavender = Color(0xFFE4EBE1)
val Clay = Color(0xFFB96546)
val Coral = Color(0xFF94482F)
val Ink = Color(0xFF292D29)
val Muted = Color(0xFF525D53)
val Quiet = Color(0xFF566154)
val Line = Color(0xFFDAD7C9)
val Safe = Color(0xFF14613C)
val SafeBackground = Color(0xFFE1F1E4)
val Warning = Color(0xFF9A2116)
val WarningBackground = Color(0xFFFFF0E5)
val Paper = Color(0xFFFFFCF5)
val PenBlue = Color(0xFF174DA1)
val KeyEdge = Color(0xFF2E4939)
val LocalDryGuard = staticCompositionLocalOf { true }

@Composable fun ZhiduTheme(largeFont: Boolean, dryGuard: Boolean, content: @Composable () -> Unit) {
    val density = LocalDensity.current
    val scale = (density.fontScale.coerceIn(1f, 1.25f) * if (largeFont) 1.14f else 1f).coerceAtMost(1.25f)
    CompositionLocalProvider(LocalDensity provides Density(density.density, scale), LocalDryGuard provides dryGuard) {
        MaterialTheme(
            colorScheme = lightColorScheme(
                primary = Brand, onPrimary = Color.White, primaryContainer = Lavender,
                onPrimaryContainer = Ink, background = Canvas, onBackground = Ink,
                surface = Paper, onSurface = Ink, surfaceVariant = Lavender,
                onSurfaceVariant = Muted, outline = Quiet, outlineVariant = Line,
                secondary = PenBlue, onSecondary = Color.White,
                secondaryContainer = Lavender, onSecondaryContainer = Ink,
                tertiary = Coral, onTertiary = Color.White, surfaceTint = Color.Transparent,
                error = Warning, onError = Color.White, errorContainer = WarningBackground,
                onErrorContainer = Warning
            ),
            shapes = Shapes(extraSmall = RoundedCornerShape(6.dp), small = RoundedCornerShape(10.dp), medium = RoundedCornerShape(14.dp), large = RoundedCornerShape(18.dp), extraLarge = RoundedCornerShape(22.dp)),
            typography = Typography(
                bodyLarge = TextStyle(fontSize = 20.sp, lineHeight = 30.sp),
                bodyMedium = TextStyle(fontSize = 18.sp, lineHeight = 27.sp),
                labelLarge = TextStyle(fontSize = 18.sp, lineHeight = 26.sp)
            ), content = content
        )
    }
}
