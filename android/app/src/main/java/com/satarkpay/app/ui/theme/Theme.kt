package com.satarkpay.app.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

object SatarkColors {
    val Background = Color(0xFFEEEADC)
    val CardSurface = Color(0xFFFFFFFF)
    val CardBorder = Color(0xFFD6D4C7)
    val Navy = Color(0xFF1E3A6E)
    val TextPrimary = Color(0xFF0F172A)
    val TextSecondary = Color(0xFF64748B)
    val ActionBlue = Color(0xFF2563EB)
    val EmergencyPink = Color(0xFFE11D48)
    val SuspiciousBg = Color(0xFFFEF3C7)
    val SuspiciousAmber = Color(0xFFD97706)
    val LowBg = Color(0xFFECFDF5)
    val LowTeal = Color(0xFF059669)
    val HighBg = Color(0xFFFEE2E2)
    val HighRed = Color(0xFFDC2626)
    val UnknownBg = Color(0xFFF1F5F9)
    val UnknownText = Color(0xFF475569)
    val UnknownGrey = Color(0xFF94A3B8)
    val Divider = Color(0xFFD6D4C7)
    val InfoCardBg = Color(0xFFE0E7FF)
}

@Composable
fun SatarkPayTheme(
    content: @Composable () -> Unit
) {
    val colorScheme = lightColorScheme(
        primary = SatarkColors.Navy,
        onPrimary = Color.White,
        background = SatarkColors.Background,
        surface = SatarkColors.CardSurface,
        onSurface = SatarkColors.TextPrimary
    )
    MaterialTheme(
        colorScheme = colorScheme,
        content = content
    )
}
