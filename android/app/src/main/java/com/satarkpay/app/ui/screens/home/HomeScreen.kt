package com.satarkpay.app.ui.screens.home

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.defaultMinSize
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.composables.icons.lucide.ArrowRight
import com.composables.icons.lucide.AtSign
import com.composables.icons.lucide.Image
import com.composables.icons.lucide.LifeBuoy
import com.composables.icons.lucide.Lucide
import com.composables.icons.lucide.MessageSquare
import com.composables.icons.lucide.Mic
import com.composables.icons.lucide.QrCode
import com.composables.icons.lucide.Share2
import com.satarkpay.app.R
import kotlinx.coroutines.launch
import com.satarkpay.app.data.model.CheckInputType
import com.satarkpay.app.data.model.RecentCheckItem
import com.satarkpay.app.data.model.RiskLevel
import com.satarkpay.app.di.AppContainer
import com.satarkpay.app.ui.components.RiskBandChip
import com.satarkpay.app.ui.components.SatarkCard
import com.satarkpay.app.ui.components.SatarkOutlinedButton
import com.satarkpay.app.ui.theme.SatarkColors

@Composable
fun HomeScreen(
    container: AppContainer,
    onOpenMessage: () -> Unit,
    onOpenScreenshot: () -> Unit,
    onOpenQr: () -> Unit,
    onOpenUpi: () -> Unit,
    onOpenSpeakMessage: () -> Unit,
    onOpenAlreadyPaid: () -> Unit,
    onOpenSafePay: () -> Unit,
    onOpenRecentCheck: (com.satarkpay.app.data.model.AnalysisPresentation) -> Unit = {}
) {
    val recentChecks by container.historyDataStore.historyFlow.collectAsStateWithLifecycle(initialValue = emptyList())
    val context = androidx.compose.ui.platform.LocalContext.current
    val scope = androidx.compose.runtime.rememberCoroutineScope()
    val isHindi = context.resources.configuration.locales[0].language == "hi"

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(horizontal = 16.dp, vertical = 8.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        Text(
            text = stringResource(R.string.home_title),
            style = MaterialTheme.typography.headlineLarge.copy(
                fontSize = 30.sp,
                lineHeight = 36.sp
            )
        )
        Text(
            text = stringResource(R.string.home_subtitle),
            style = MaterialTheme.typography.bodyLarge.copy(
                color = SatarkColors.TextSecondary
            )
        )

        // 2x2 Input Grid
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            CheckOptionTile(
                label = stringResource(R.string.home_card_message),
                icon = Lucide.MessageSquare,
                onClick = onOpenMessage,
                modifier = Modifier.weight(1f)
            )
            CheckOptionTile(
                label = stringResource(R.string.home_card_screenshot),
                icon = Lucide.Image,
                onClick = onOpenScreenshot,
                modifier = Modifier.weight(1f)
            )
        }

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            CheckOptionTile(
                label = stringResource(R.string.home_card_qr),
                icon = Lucide.QrCode,
                onClick = onOpenQr,
                modifier = Modifier.weight(1f)
            )
            CheckOptionTile(
                label = stringResource(R.string.home_card_upi),
                icon = Lucide.AtSign,
                onClick = onOpenUpi,
                modifier = Modifier.weight(1f)
            )
        }

        // Speak the message
        SatarkOutlinedButton(
            text = stringResource(R.string.home_speak_message),
            onClick = onOpenSpeakMessage,
            icon = Lucide.Mic
        )

        // Blue info card
        SatarkCard(
            containerColor = SatarkColors.InfoCardBg,
            contentPadding = PaddingValues(14.dp)
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                Icon(
                    imageVector = Lucide.Share2,
                    contentDescription = null,
                    tint = SatarkColors.Navy,
                    modifier = Modifier.size(22.dp)
                )
                Text(
                    text = stringResource(R.string.home_whatsapp_hint),
                    style = MaterialTheme.typography.bodyMedium.copy(
                        color = SatarkColors.TextPrimary,
                        fontWeight = FontWeight.Medium
                    )
                )
            }
        }

        // Pink outlined "Already paid a scammer? Get help"
        SatarkOutlinedButton(
            text = stringResource(R.string.home_already_paid),
            onClick = onOpenAlreadyPaid,
            borderColor = SatarkColors.EmergencyPink,
            contentColor = SatarkColors.EmergencyPink,
            icon = Lucide.LifeBuoy
        )

        // Link: Verify a bill or official message
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .defaultMinSize(minHeight = 48.dp)
                .clickable(role = Role.Button) { onOpenSafePay() }
                .padding(vertical = 8.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(
                text = stringResource(R.string.home_verify_link),
                style = MaterialTheme.typography.titleMedium.copy(
                    color = SatarkColors.Navy,
                    fontWeight = FontWeight.SemiBold
                )
            )
            Spacer(modifier = Modifier.width(8.dp))
            Icon(
                imageVector = Lucide.ArrowRight,
                contentDescription = null,
                tint = SatarkColors.Navy,
                modifier = Modifier.size(20.dp)
            )
        }

        // Recent checks
        Text(
            text = stringResource(R.string.home_recent_checks),
            style = MaterialTheme.typography.titleLarge.copy(
                color = SatarkColors.Navy
            )
        )

        if (recentChecks.isEmpty()) {
            SatarkCard {
                Text(
                    text = stringResource(R.string.home_no_recent),
                    style = MaterialTheme.typography.bodyMedium
                )
            }
        } else {
            recentChecks.take(5).forEach { item ->
                RecentCheckRow(
                    item = item,
                    isHindi = isHindi,
                    onClick = {
                        val saved = item.analysis
                        if (saved != null) {
                            onOpenRecentCheck(saved.copy(openedFromHistory = true))
                        } else {
                            android.widget.Toast.makeText(
                                context,
                                if (isHindi) "यह डेमो एंट्री है। पूरा परिणाम देखने के लिए नई जाँच करें।"
                                else "This is a demo entry. Run a new check to see a full result.",
                                android.widget.Toast.LENGTH_SHORT
                            ).show()
                        }
                    }
                )
            }
            if (recentChecks.any { it.isDemo || it.id.startsWith("seed-") }) {
                androidx.compose.material3.TextButton(
                    onClick = { scope.launch { container.setDemoData(false) } },
                    modifier = Modifier.defaultMinSize(minHeight = 48.dp)
                ) {
                    Text(
                        text = if (isHindi) "डेमो एंट्री हटाएँ" else "Remove demo entries",
                        color = SatarkColors.ActionBlue,
                        fontWeight = FontWeight.SemiBold
                    )
                }
            }
        }

        Text(
            text = stringResource(R.string.home_trust_note),
            style = MaterialTheme.typography.bodySmall,
            modifier = Modifier.padding(top = 4.dp, bottom = 12.dp)
        )
    }
}

@Composable
private fun CheckOptionTile(
    label: String,
    icon: ImageVector,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    Surface(
        modifier = modifier
            .defaultMinSize(minHeight = 104.dp)
            .clickable(role = Role.Button, onClick = onClick),
        shape = RoundedCornerShape(16.dp),
        color = SatarkColors.CardSurface,
        border = BorderStroke(1.dp, SatarkColors.CardBorder)
    ) {
        Column(
            modifier = Modifier.padding(horizontal = 16.dp, vertical = 18.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
            horizontalAlignment = Alignment.Start
        ) {
            Icon(
                imageVector = icon,
                contentDescription = null,
                tint = SatarkColors.Navy,
                modifier = Modifier.size(28.dp)
            )
            Text(
                text = label,
                style = MaterialTheme.typography.titleMedium.copy(
                    color = SatarkColors.Navy,
                    fontWeight = FontWeight.Bold
                )
            )
        }
    }
}

@Composable
private fun RecentCheckRow(item: RecentCheckItem, isHindi: Boolean, onClick: () -> Unit) {
    val inputType = runCatching { CheckInputType.valueOf(item.inputType) }.getOrDefault(CheckInputType.MESSAGE)
    val icon = when (inputType) {
        CheckInputType.MESSAGE -> Lucide.MessageSquare
        CheckInputType.SCREENSHOT -> Lucide.Image
        CheckInputType.QR -> Lucide.QrCode
        CheckInputType.UPI -> Lucide.AtSign
    }
    val typeLabel = when (inputType) {
        CheckInputType.MESSAGE -> stringResource(R.string.type_message)
        CheckInputType.SCREENSHOT -> stringResource(R.string.type_screenshot)
        CheckInputType.QR -> stringResource(R.string.type_qr)
        CheckInputType.UPI -> stringResource(R.string.type_upi)
    }
    val riskLevel = runCatching { RiskLevel.valueOf(item.riskLevel) }.getOrDefault(RiskLevel.UNKNOWN)

    val isDemo = item.isDemo || item.id.startsWith("seed-")
    SatarkCard(
        modifier = Modifier.clickable(role = Role.Button, onClick = onClick),
        contentPadding = PaddingValues(14.dp)
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            Icon(
                imageVector = icon,
                contentDescription = null,
                tint = SatarkColors.Navy,
                modifier = Modifier.size(24.dp)
            )
            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = item.title,
                    style = MaterialTheme.typography.bodyLarge.copy(
                        fontWeight = FontWeight.SemiBold,
                        color = SatarkColors.TextPrimary
                    ),
                    maxLines = 2,
                    overflow = TextOverflow.Ellipsis
                )
                Spacer(modifier = Modifier.height(2.dp))
                Text(
                    text = (if (isDemo) (if (isHindi) "डेमो · " else "Demo · ") else "") +
                        "$typeLabel · ${relativeTimeLabel(item.epochMillis, item.timestampLabel)}",
                    style = MaterialTheme.typography.bodySmall
                )
            }
            RiskBandChip(riskLevel = riskLevel)
        }
    }
}


@Composable
private fun relativeTimeLabel(epochMillis: Long, fallback: String): String {
    val diffMin = ((System.currentTimeMillis() - epochMillis) / 60_000L).toInt()
    return when {
        epochMillis <= 0L -> fallback
        diffMin < 1 -> stringResource(R.string.time_just_now)
        diffMin < 60 -> stringResource(R.string.time_min_ago, diffMin)
        diffMin < 24 * 60 -> stringResource(R.string.time_hours_ago, diffMin / 60)
        diffMin < 48 * 60 -> stringResource(R.string.time_yesterday)
        else -> java.text.SimpleDateFormat("d MMM", java.util.Locale.getDefault()).format(java.util.Date(epochMillis))
    }
}
