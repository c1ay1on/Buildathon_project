package com.satarkpay.app.ui.components

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import com.composables.icons.lucide.*
import com.satarkpay.app.data.model.AppLanguage
import com.satarkpay.app.data.model.RiskLevel
import com.satarkpay.app.ui.navigation.SatarkRoute
import com.satarkpay.app.ui.theme.SatarkColors

@Composable
fun SatarkCard(
    modifier: Modifier = Modifier,
    containerColor: Color = SatarkColors.CardSurface,
    contentColor: Color = SatarkColors.TextPrimary,
    border: BorderStroke? = BorderStroke(1.dp, SatarkColors.CardBorder),
    contentPadding: PaddingValues = PaddingValues(16.dp),
    content: @Composable ColumnScope.() -> Unit
) {
    Card(
        modifier = modifier,
        shape = RoundedCornerShape(16.dp),
        colors = CardDefaults.cardColors(containerColor = containerColor, contentColor = contentColor),
        border = border,
        elevation = CardDefaults.cardElevation(defaultElevation = 0.dp)
    ) {
        Column(
            modifier = Modifier.padding(contentPadding),
            content = content
        )
    }
}

@Composable
fun SatarkPrimaryButton(
    text: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    icon: ImageVector? = null,
    borderColor: Color? = null,
    contentColor: Color = Color.White
) {
    Button(
        onClick = onClick,
        modifier = modifier.fillMaxWidth().height(52.dp),
        enabled = enabled,
        shape = RoundedCornerShape(12.dp),
        colors = ButtonDefaults.buttonColors(containerColor = SatarkColors.Navy, contentColor = contentColor),
        border = borderColor?.let { BorderStroke(1.5.dp, it) }
    ) {
        if (icon != null) {
            Icon(icon, contentDescription = null, modifier = Modifier.size(20.dp), tint = contentColor)
            Spacer(modifier = Modifier.width(8.dp))
        }
        Text(text, style = MaterialTheme.typography.bodyLarge, fontWeight = FontWeight.SemiBold, color = contentColor)
    }
}

@Composable
fun SatarkOutlinedButton(
    text: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    icon: ImageVector? = null,
    borderColor: Color = SatarkColors.CardBorder,
    contentColor: Color = SatarkColors.Navy
) {
    OutlinedButton(
        onClick = onClick,
        modifier = modifier.fillMaxWidth().height(52.dp),
        enabled = enabled,
        shape = RoundedCornerShape(12.dp),
        border = BorderStroke(1.5.dp, borderColor),
        colors = ButtonDefaults.outlinedButtonColors(contentColor = contentColor)
    ) {
        if (icon != null) {
            Icon(icon, contentDescription = null, modifier = Modifier.size(20.dp), tint = contentColor)
            Spacer(modifier = Modifier.width(8.dp))
        }
        Text(text, style = MaterialTheme.typography.bodyLarge, color = contentColor, fontWeight = FontWeight.SemiBold)
    }
}

@Composable
fun ScoreRing(
    score: Int?,
    riskLevel: RiskLevel,
    modifier: Modifier = Modifier,
    size: Dp = 96.dp
) {
    val displayScore = score ?: 0
    val color = when (riskLevel) {
        RiskLevel.HIGH -> SatarkColors.HighRed
        RiskLevel.SUSPICIOUS -> SatarkColors.SuspiciousAmber
        RiskLevel.LOW_INDICATORS -> SatarkColors.LowTeal
        RiskLevel.UNKNOWN -> SatarkColors.UnknownGrey
    }
    Box(modifier = modifier.size(size), contentAlignment = Alignment.Center) {
        CircularProgressIndicator(
            progress = { displayScore / 100f },
            modifier = Modifier.fillMaxSize(),
            color = color,
            strokeWidth = 10.dp,
            trackColor = color.copy(alpha = 0.2f)
        )
        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            Text(
                text = if (score != null) "$score" else "--",
                style = MaterialTheme.typography.headlineMedium,
                fontWeight = FontWeight.Bold,
                color = SatarkColors.TextPrimary
            )
            Text(
                text = "out of 100",
                style = MaterialTheme.typography.labelSmall,
                color = SatarkColors.TextSecondary
            )
        }
    }
}

@Composable
fun RiskBandChip(
    riskLevel: RiskLevel,
    modifier: Modifier = Modifier
) {
    val (bg, fg, label) = when (riskLevel) {
        RiskLevel.HIGH -> Triple(SatarkColors.HighBg, SatarkColors.HighRed, "High Risk")
        RiskLevel.SUSPICIOUS -> Triple(SatarkColors.SuspiciousBg, SatarkColors.SuspiciousAmber, "Suspicious")
        RiskLevel.LOW_INDICATORS -> Triple(SatarkColors.LowBg, SatarkColors.LowTeal, "Low Risk")
        RiskLevel.UNKNOWN -> Triple(SatarkColors.UnknownBg, SatarkColors.UnknownText, "Unknown")
    }
    Surface(
        modifier = modifier,
        shape = RoundedCornerShape(20.dp),
        color = bg
    ) {
        Text(
            text = label,
            modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp),
            style = MaterialTheme.typography.labelMedium,
            color = fg,
            fontWeight = FontWeight.Bold
        )
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun SatarkTopBar(
    title: String = "",
    showBack: Boolean = false,
    onBackClick: () -> Unit = {},
    currentLanguage: AppLanguage = AppLanguage.EN,
    onLanguageChange: (AppLanguage) -> Unit = {},
    onSettingsClick: () -> Unit = {},
    onBack: (() -> Unit)? = null
) {
    TopAppBar(
        title = { Text(title.ifBlank { "SatarkPay" }, fontWeight = FontWeight.Bold) },
        navigationIcon = {
            if (showBack || onBack != null) {
                IconButton(onClick = onBack ?: onBackClick) {
                    Icon(Lucide.ArrowLeft, contentDescription = "Back")
                }
            }
        },
        actions = {
            TextButton(onClick = {
                onLanguageChange(if (currentLanguage == AppLanguage.EN) AppLanguage.HI else AppLanguage.EN)
            }) {
                Text(if (currentLanguage == AppLanguage.EN) "हिंदी" else "English", fontWeight = FontWeight.Bold)
            }
            IconButton(onClick = onSettingsClick) {
                Icon(Lucide.Settings2, contentDescription = "Settings")
            }
        },
        colors = TopAppBarDefaults.topAppBarColors(containerColor = SatarkColors.CardSurface)
    )
}

@Composable
fun SatarkBottomBar(
    currentRoute: String?,
    onNavigate: (String) -> Unit
) {
    NavigationBar(
        containerColor = SatarkColors.CardSurface
    ) {
        NavigationBarItem(
            selected = currentRoute == SatarkRoute.Home.route,
            onClick = { onNavigate(SatarkRoute.Home.route) },
            icon = { Icon(Lucide.Shield, contentDescription = null) },
            label = { Text("Home") }
        )
        NavigationBarItem(
            selected = currentRoute == SatarkRoute.SafePay.route,
            onClick = { onNavigate(SatarkRoute.SafePay.route) },
            icon = { Icon(Lucide.Check, contentDescription = null) },
            label = { Text("SafePay") }
        )
        NavigationBarItem(
            selected = currentRoute == SatarkRoute.Report.route,
            onClick = { onNavigate(SatarkRoute.Report.route) },
            icon = { Icon(Lucide.Flag, contentDescription = null) },
            label = { Text("Report") }
        )
        NavigationBarItem(
            selected = currentRoute == SatarkRoute.Family.route,
            onClick = { onNavigate(SatarkRoute.Family.route) },
            icon = { Icon(Lucide.Users, contentDescription = null) },
            label = { Text("Family") }
        )
        NavigationBarItem(
            selected = currentRoute == SatarkRoute.Settings.route,
            onClick = { onNavigate(SatarkRoute.Settings.route) },
            icon = { Icon(Lucide.Settings2, contentDescription = null) },
            label = { Text("Settings") }
        )
    }
}
