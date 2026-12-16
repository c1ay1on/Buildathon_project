package com.satarkpay.app.ui.screens.result

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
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
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import coil.compose.AsyncImage
import com.composables.icons.lucide.ArrowUpRight
import com.composables.icons.lucide.ChevronDown
import com.composables.icons.lucide.ChevronUp
import com.composables.icons.lucide.CircleAlert
import com.composables.icons.lucide.CircleHelp
import com.composables.icons.lucide.Clock
import com.composables.icons.lucide.Flag
import com.composables.icons.lucide.Image
import com.composables.icons.lucide.Info
import com.composables.icons.lucide.Link
import com.composables.icons.lucide.Lock
import com.composables.icons.lucide.Lucide
import com.composables.icons.lucide.MessageSquare
import com.composables.icons.lucide.QrCode
import com.composables.icons.lucide.Share2
import com.composables.icons.lucide.TriangleAlert
import com.composables.icons.lucide.Volume2
import com.composables.icons.lucide.VolumeX
import com.satarkpay.app.R
import com.satarkpay.app.data.model.AnalysisPresentation
import com.satarkpay.app.data.model.AppLanguage
import com.satarkpay.app.data.model.CheckInputType
import com.satarkpay.app.data.model.RedFlag
import com.satarkpay.app.data.model.RiskLevel
import com.satarkpay.app.data.repository.RepoResult
import com.satarkpay.app.di.AppContainer
import com.satarkpay.app.service.SatarkFirebaseMessagingService
import com.satarkpay.app.ui.components.RiskBandChip
import com.satarkpay.app.ui.components.SatarkCard
import com.satarkpay.app.ui.components.SatarkOutlinedButton
import com.satarkpay.app.ui.components.SatarkPrimaryButton
import com.satarkpay.app.ui.components.ScoreRing
import com.satarkpay.app.ui.theme.SatarkColors
import com.satarkpay.app.util.TtsHelper
import kotlinx.coroutines.launch

@Composable
fun ResultScreen(
    container: AppContainer,
    currentLanguage: AppLanguage,
    onOpenSafePay: (String?) -> Unit,
    onOpenPaymentPreview: () -> Unit,
    onOpenReport: () -> Unit,
    onOpenAsk: () -> Unit,
    onScanAgainQr: () -> Unit,
    onSharedToFamily: () -> Unit,
    onCheckAnother: () -> Unit
) {
    val analysis by container.currentAnalysis.collectAsStateWithLifecycle()
    val lastScreenshotUri by container.lastScreenshotUri.collectAsStateWithLifecycle()
    val lastScreenshotBoxes by container.lastScreenshotBoxes.collectAsStateWithLifecycle()
    val autoShareFamily by container.settingsDataStore.autoShareFamilyFlow.collectAsStateWithLifecycle(initialValue = false)
    val familyCode by container.settingsDataStore.familyCodeFlow.collectAsStateWithLifecycle(initialValue = null)
    val demoData by container.settingsDataStore.demoDataFlow.collectAsStateWithLifecycle(initialValue = true)
    val context = LocalContext.current
    val scope = rememberCoroutineScope()

    val ttsHelper = remember(context) { TtsHelper(context) }
    val isSpeaking by ttsHelper.isSpeaking.collectAsStateWithLifecycle()

    DisposableEffect(Unit) {
        onDispose { ttsHelper.release() }
    }

    val item = analysis
    if (item == null) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            Text(text = stringResource(R.string.result_title_unknown), style = MaterialTheme.typography.headlineLarge)
            SatarkPrimaryButton(text = stringResource(R.string.result_check_another), onClick = onCheckAnother)
        }
        return
    }

    // Auto-share if enabled and score > 70 and not already a read-only shared item
    LaunchedEffect(item.analysisId, autoShareFamily) {
        val score = item.riskScore ?: 0
        if (autoShareFamily && score > 70 && !item.isReadOnlyShared && !item.openedFromHistory &&
            (familyCode != null || (com.satarkpay.app.BuildConfig.USE_MOCK && demoData))
        ) {
            val code = familyCode ?: "482910" // demo code, only used while demo data is on
            when (val res = container.familyRepository.sendFamilyAlert(code, "You", item)) {
                is RepoResult.Success -> {
                    container.addFamilyAlert(res.data)
                    SatarkFirebaseMessagingService.showFamilyShieldNotification(
                        context = context,
                        title = res.data.title,
                        body = res.data.summaryEn,
                        analysisId = item.analysisId
                    )
                }
                is RepoResult.NetworkError -> Unit
                else -> Unit
            }
        }
    }

    if (item.riskLevel == RiskLevel.UNKNOWN) {
        UnableToAssessContent(
            item = item,
            onScanAgain = onScanAgainQr,
            onOpenSafePay = { onOpenSafePay(item.suggestedSafePayCategory) },
            onCheckAnother = onCheckAnother
        )
        return
    }

    var scoreExpanded by remember { mutableStateOf(false) }
    var feedbackSubmitted by remember { mutableStateOf(false) }
    var familyShareToast by remember { mutableStateOf(false) }

    val verdictTitle = when (item.riskLevel) {
        RiskLevel.HIGH -> stringResource(R.string.result_title_high)
        RiskLevel.SUSPICIOUS -> stringResource(R.string.result_title_suspicious)
        RiskLevel.LOW_INDICATORS -> stringResource(R.string.result_title_low)
        RiskLevel.UNKNOWN -> stringResource(R.string.result_title_unknown)
    }

    val actionText = if (currentLanguage == AppLanguage.HI) item.actionHi else item.actionEn
    val inputChipLabel = if (currentLanguage == AppLanguage.HI) item.inputChipLabelHi else item.inputChipLabelEn

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(horizontal = 16.dp, vertical = 8.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        if (item.isReadOnlyShared) {
            SatarkCard(
                containerColor = SatarkColors.InfoCardBg,
                contentPadding = PaddingValues(12.dp)
            ) {
                Text(
                    text = stringResource(R.string.result_shared_banner),
                    style = MaterialTheme.typography.labelLarge.copy(color = SatarkColors.Navy)
                )
            }
        }

        // Verdict header (fits cleanly above the fold on 360x780dp)
        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            ScoreRing(
                score = item.riskScore,
                riskLevel = item.riskLevel,
                size = 96.dp
            )
            Column(
                modifier = Modifier.weight(1f),
                verticalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                RiskBandChip(riskLevel = item.riskLevel)
                Text(
                    text = verdictTitle,
                    style = MaterialTheme.typography.headlineMedium.copy(
                        color = SatarkColors.TextPrimary,
                        fontSize = 22.sp,
                        lineHeight = 28.sp
                    )
                )
                Surface(
                    shape = RoundedCornerShape(50),
                    color = SatarkColors.CardSurface,
                    border = BorderStroke(1.dp, SatarkColors.CardBorder)
                ) {
                    Text(
                        text = inputChipLabel,
                        style = MaterialTheme.typography.labelMedium.copy(color = SatarkColors.Navy),
                        modifier = Modifier.padding(horizontal = 12.dp, vertical = 4.dp)
                    )
                }
            }
        }

        // Big action banner (above the fold)
        ActionBanner(riskLevel = item.riskLevel, actionText = actionText)

        // QR decoded details shown ONLY on Result screen
        val qr = item.qrDetails
        if (qr != null && qr.decodeStatus == "decoded") {
            QrDecodedCard(qr = qr)
        }

        // Screenshot red highlight boxes appear ONLY on Result screen (never on ScreenshotScreen)
        if (item.inputType == CheckInputType.SCREENSHOT && !item.openedFromHistory && !lastScreenshotUri.isNullOrBlank() && item.redFlags.isNotEmpty()) {
            val matchedBoxes = lastScreenshotBoxes.filter { box ->
                // Also highlight every line of evidence that OCR split across lines (e.g. a broken link)
                val boxText = box.text.lowercase().replace(" ", "")
                item.redFlags.any { flag ->
                    val ev = flag.evidence.lowercase().replace(" ", "")
                    ev.isNotBlank() && boxText.length >= 3 &&
                        (boxText.contains(ev) || (boxText.length >= 4 && ev.contains(boxText)))
                }
            }
            SatarkCard(containerColor = SatarkColors.InfoCardBg) {
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(160.dp)
                        .clip(RoundedCornerShape(12.dp))
                ) {
                    AsyncImage(
                        model = android.net.Uri.parse(lastScreenshotUri),
                        contentDescription = null,
                        contentScale = ContentScale.FillBounds,
                        modifier = Modifier.fillMaxSize()
                    )
                    Canvas(modifier = Modifier.fillMaxSize()) {
                        matchedBoxes.forEach { box ->
                            drawRoundRect(
                                color = SatarkColors.HighRed,
                                topLeft = Offset(box.leftRatio * size.width, box.topRatio * size.height),
                                size = Size(
                                    (box.rightRatio - box.leftRatio).coerceAtLeast(0.05f) * size.width,
                                    (box.bottomRatio - box.topRatio).coerceAtLeast(0.05f) * size.height
                                ),
                                cornerRadius = CornerRadius(6.dp.toPx(), 6.dp.toPx()),
                                style = Stroke(width = 2.5.dp.toPx())
                            )
                        }
                    }
                }
            }
        }

        // Why flagged + Listen
        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Text(
                text = if (item.riskLevel == RiskLevel.LOW_INDICATORS) {
                    stringResource(R.string.result_what_checked)
                } else {
                    stringResource(R.string.result_why_flagged)
                },
                style = MaterialTheme.typography.titleLarge.copy(color = SatarkColors.TextPrimary),
                modifier = Modifier.weight(1f)
            )
            Surface(
                modifier = Modifier
                    .defaultMinSize(minHeight = 48.dp)
                    .clickable(role = Role.Button) {
                        if (isSpeaking) {
                            ttsHelper.stop()
                        } else {
                            val spoken = "$verdictTitle. $actionText"
                            ttsHelper.speak(spoken, currentLanguage)
                        }
                    },
                shape = RoundedCornerShape(12.dp),
                color = SatarkColors.CardSurface,
                border = BorderStroke(1.5.dp, SatarkColors.Navy)
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 14.dp, vertical = 10.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    Icon(
                        imageVector = if (isSpeaking) Lucide.VolumeX else Lucide.Volume2,
                        contentDescription = null,
                        tint = SatarkColors.Navy,
                        modifier = Modifier.size(18.dp)
                    )
                    Text(
                        text = stringResource(if (isSpeaking) R.string.result_stop_listen else R.string.result_listen),
                        color = SatarkColors.Navy,
                        fontWeight = FontWeight.SemiBold,
                        fontSize = 15.sp
                    )
                }
            }
        }

        // Flags / checked card
        SatarkCard(contentPadding = PaddingValues(16.dp)) {
            if (item.redFlags.isEmpty()) {
                Row(
                    verticalAlignment = Alignment.Top,
                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    Icon(
                        imageVector = Lucide.Info,
                        contentDescription = null,
                        tint = SatarkColors.LowTeal,
                        modifier = Modifier.size(22.dp)
                    )
                    Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        Text(
                            text = if (currentLanguage == AppLanguage.HI) "सामुदायिक रिपोर्ट" else "Community reports",
                            style = MaterialTheme.typography.titleMedium
                        )
                        Text(
                            text = stringResource(R.string.result_community_none),
                            style = MaterialTheme.typography.bodyMedium
                        )
                    }
                }
            } else {
                item.redFlags.forEachIndexed { index, flag ->
                    RedFlagRow(
                        flag = flag,
                        ruleName = container.formatRuleName(flag.ruleId, currentLanguage) +
                            if (flag.explanationKey == com.satarkpay.app.data.ai.AiRiskMerger.AI_EXPLANATION_KEY) " · AI" else "",
                        riskLevel = item.riskLevel,
                        currentLanguage = currentLanguage
                    )
                    if (index < item.redFlags.lastIndex) {
                        HorizontalDivider(
                            modifier = Modifier.padding(vertical = 12.dp),
                            color = SatarkColors.Divider
                        )
                    }
                }
            }
        }

        // AI explanation (only when a Groq key is configured and the model returned a usable summary)
        val aiSummary = if (currentLanguage == AppLanguage.HI) item.aiSummaryHi ?: item.aiSummaryEn else item.aiSummaryEn
        if (!aiSummary.isNullOrBlank()) {
            SatarkCard(containerColor = SatarkColors.InfoCardBg, contentPadding = PaddingValues(16.dp)) {
                Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Text(
                        text = if (currentLanguage == AppLanguage.HI) "AI व्याख्या" else "AI explanation",
                        style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold)
                    )
                    Text(text = aiSummary, style = MaterialTheme.typography.bodyLarge)
                    Text(
                        text = if (currentLanguage == AppLanguage.HI) {
                            "AI गलती कर सकता है। स्कोर जाँचे गए नियमों से बनता है।"
                        } else {
                            "AI can make mistakes. The score comes from checked rules."
                        },
                        style = MaterialTheme.typography.bodyMedium,
                        color = SatarkColors.TextPrimary
                    )
                }
            }
        }

        // Collapsible "How the score was calculated"
        if (item.redFlags.isNotEmpty()) {
            SatarkCard(
                contentPadding = PaddingValues(16.dp)
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .defaultMinSize(minHeight = 48.dp)
                        .clickable(role = Role.Button) { scoreExpanded = !scoreExpanded },
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Text(
                        text = stringResource(R.string.result_how_calculated),
                        style = MaterialTheme.typography.titleMedium.copy(color = SatarkColors.Navy),
                        modifier = Modifier.weight(1f)
                    )
                    Icon(
                        imageVector = if (scoreExpanded) Lucide.ChevronUp else Lucide.ChevronDown,
                        contentDescription = null,
                        tint = SatarkColors.Navy
                    )
                }
                AnimatedVisibility(visible = scoreExpanded) {
                    Column(
                        modifier = Modifier.padding(top = 8.dp),
                        verticalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        item.redFlags.forEach { flag ->
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween
                            ) {
                                Text(
                                    text = container.formatRuleName(flag.ruleId, currentLanguage),
                                    style = MaterialTheme.typography.bodyMedium,
                                    modifier = Modifier.weight(1f)
                                )
                                Text(
                                    text = stringResource(R.string.result_points_format, flag.points),
                                    style = MaterialTheme.typography.bodyMedium.copy(
                                        fontWeight = FontWeight.Bold,
                                        color = SatarkColors.Navy
                                    )
                                )
                            }
                        }
                    }
                }
            }
        }

        // Primary CTA: Verify independently (SafePay)
        SatarkPrimaryButton(
            text = stringResource(R.string.result_verify_safepay),
            onClick = { onOpenSafePay(item.suggestedSafePayCategory) }
        )

        // Secondary CTA ONLY for LOW_INDICATORS: Continue to UPI app -> opens payment preview
        if (item.riskLevel == RiskLevel.LOW_INDICATORS && item.upiPreviewDetails != null && !item.isReadOnlyShared) {
            SatarkOutlinedButton(
                text = stringResource(R.string.result_continue_upi),
                onClick = onOpenPaymentPreview
            )
        }

        // 3-action row: Share with family | Report | Ask SatarkPay
        if (!item.isReadOnlyShared) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                SecondaryActionTile(
                    icon = Lucide.Share2,
                    label = stringResource(R.string.result_share_family),
                    onClick = {
                        scope.launch {
                            if (familyCode == null && !com.satarkpay.app.BuildConfig.USE_MOCK) {
                                onSharedToFamily()
                                return@launch
                            }
                            val code = familyCode ?: "482910"
                            when (val res = container.familyRepository.sendFamilyAlert(code, "You", item)) {
                                is RepoResult.Success -> {
                                    container.addFamilyAlert(res.data)
                                    SatarkFirebaseMessagingService.showFamilyShieldNotification(
                                        context = context,
                                        title = res.data.title,
                                        body = res.data.summaryEn,
                                        analysisId = item.analysisId
                                    )
                                    familyShareToast = true
                                    onSharedToFamily()
                                }
                                is RepoResult.NetworkError -> Unit
                else -> Unit
                            }
                        }
                    },
                    modifier = Modifier.weight(1f)
                )
                SecondaryActionTile(
                    icon = Lucide.Flag,
                    label = stringResource(R.string.result_report),
                    onClick = {
                        container.prefillReport(
                            type = item.suggestedIndicatorType ?: "UPI ID",
                            value = item.suggestedIndicatorValue.orEmpty(),
                            category = item.suggestedCategory ?: "Refund QR"
                        )
                        onOpenReport()
                    },
                    modifier = Modifier.weight(1f)
                )
                SecondaryActionTile(
                    icon = Lucide.MessageSquare,
                    label = stringResource(R.string.result_ask),
                    onClick = onOpenAsk,
                    modifier = Modifier.weight(1f)
                )
            }
        }

        if (familyShareToast) {
            SatarkCard(containerColor = SatarkColors.InfoCardBg) {
                Text(
                    text = if (currentLanguage == AppLanguage.HI) {
                        "परिवार सुरक्षा नेटवर्क पर अलर्ट साझा किया गया।"
                    } else {
                        "Alert shared to Family Safety Network."
                    },
                    color = SatarkColors.Navy,
                    fontWeight = FontWeight.Medium
                )
            }
        }

        // Footer disclaimer + "I think this is wrong" (48dp touch target)
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(top = 4.dp, bottom = 16.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Text(
                text = stringResource(R.string.result_footer_disclaimer),
                style = MaterialTheme.typography.bodySmall,
                textAlign = TextAlign.Center
            )
            Spacer(modifier = Modifier.height(4.dp))
            Box(
                modifier = Modifier
                    .defaultMinSize(minWidth = 48.dp, minHeight = 48.dp)
                    .clickable(role = Role.Button) { feedbackSubmitted = true }
                    .padding(horizontal = 12.dp, vertical = 10.dp),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    text = if (feedbackSubmitted) {
                        stringResource(R.string.result_feedback_thanks)
                    } else {
                        stringResource(R.string.result_wrong_link)
                    },
                    style = MaterialTheme.typography.bodyLarge.copy(
                        color = SatarkColors.Navy,
                        fontWeight = FontWeight.SemiBold,
                        textDecoration = if (feedbackSubmitted) TextDecoration.None else TextDecoration.Underline
                    ),
                    textAlign = TextAlign.Center
                )
            }
        }
    }
}

@Composable
private fun ActionBanner(riskLevel: RiskLevel, actionText: String) {
    val (bg, fg, icon) = when (riskLevel) {
        RiskLevel.HIGH -> Triple(SatarkColors.HighRed, Color.White, Lucide.TriangleAlert)
        RiskLevel.SUSPICIOUS -> Triple(SatarkColors.SuspiciousBg, SatarkColors.SuspiciousAmber, Lucide.TriangleAlert)
        RiskLevel.LOW_INDICATORS -> Triple(SatarkColors.LowBg, SatarkColors.TextPrimary, Lucide.Info)
        RiskLevel.UNKNOWN -> Triple(SatarkColors.UnknownBg, SatarkColors.UnknownText, Lucide.CircleHelp)
    }

    Surface(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(16.dp),
        color = bg
    ) {
        Row(
            modifier = Modifier.padding(16.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            Icon(
                imageVector = icon,
                contentDescription = null,
                tint = if (riskLevel == RiskLevel.LOW_INDICATORS) SatarkColors.LowTeal else fg,
                modifier = Modifier.size(24.dp)
            )
            Text(
                text = actionText,
                style = MaterialTheme.typography.titleMedium.copy(
                    color = fg,
                    fontWeight = FontWeight.Bold,
                    lineHeight = 24.sp
                )
            )
        }
    }
}

@Composable
private fun QrDecodedCard(qr: com.satarkpay.app.data.model.QrDetails) {
    val isMismatch = qr.claimMismatch == true
    val isUnknownDirection = qr.direction.equals("UNKNOWN", ignoreCase = true)

    SatarkCard(contentPadding = PaddingValues(14.dp)) {
        if (!qr.payeeVpa.isNullOrBlank()) {
            DetailRow(label = stringResource(R.string.qr_decoded_upi), value = qr.payeeVpa)
        }
        if (!qr.payeeName.isNullOrBlank()) {
            DetailRow(label = stringResource(R.string.qr_decoded_name), value = qr.payeeName)
        }
        if (qr.amount != null) {
            val formatted = if (qr.amount % 1.0 == 0.0) "₹${qr.amount.toLong()}" else "₹${qr.amount}"
            DetailRow(label = stringResource(R.string.qr_decoded_amount), value = formatted)
        }
        Spacer(modifier = Modifier.height(8.dp))
        val rowBg = when {
            isMismatch -> SatarkColors.HighRed
            else -> SatarkColors.InfoCardBg
        }
        val rowFg = if (isMismatch) Color.White else SatarkColors.Navy
        val directionText = when {
            isUnknownDirection -> stringResource(R.string.qr_direction_unknown)
            isMismatch -> stringResource(R.string.qr_direction_sends_mismatch)
            else -> stringResource(R.string.qr_direction_sends)
        }
        Surface(
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(12.dp),
            color = rowBg
        ) {
            Row(
                modifier = Modifier.padding(12.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                Icon(
                    imageVector = if (isUnknownDirection) Lucide.CircleHelp else Lucide.ArrowUpRight,
                    contentDescription = null,
                    tint = rowFg,
                    modifier = Modifier.size(20.dp)
                )
                Text(
                    text = directionText,
                    color = rowFg,
                    fontWeight = FontWeight.Bold,
                    fontSize = 15.sp
                )
            }
        }
    }
}

@Composable
private fun DetailRow(label: String, value: String) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 3.dp),
        horizontalArrangement = Arrangement.SpaceBetween
    ) {
        Text(
            text = label,
            style = MaterialTheme.typography.bodyMedium,
            modifier = Modifier.padding(end = 12.dp)
        )
        Text(
            text = value,
            style = MaterialTheme.typography.bodyLarge.copy(fontWeight = FontWeight.Bold),
            textAlign = TextAlign.End
        )
    }
}

@Composable
private fun RedFlagRow(
    flag: RedFlag,
    ruleName: String,
    riskLevel: RiskLevel,
    currentLanguage: AppLanguage
) {
    val icon: ImageVector = when (flag.ruleId.uppercase()) {
        "URGENT_THREAT" -> Lucide.Clock
        "DIRECTION_MISMATCH" -> Lucide.ArrowUpRight
        "LOOKALIKE_HANDLE", "LINK_SHORTENER", "SUSPICIOUS_LINK" -> Lucide.Link
        else -> Lucide.CircleAlert
    }
    val tint = if (riskLevel == RiskLevel.HIGH) SatarkColors.HighRed else SatarkColors.SuspiciousAmber
    val badgeBg = if (riskLevel == RiskLevel.HIGH) SatarkColors.HighBg else SatarkColors.SuspiciousBg

    Row(
        modifier = Modifier.fillMaxWidth(),
        verticalAlignment = Alignment.Top,
        horizontalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        Icon(
            imageVector = icon,
            contentDescription = null,
            tint = tint,
            modifier = Modifier
                .padding(top = 2.dp)
                .size(20.dp)
        )
        Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
            Text(
                text = ruleName,
                style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold)
            )
            if (flag.evidence.isNotBlank()) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    if (flag.ruleId == "DIRECTION_MISMATCH") {
                        Text(
                            text = if (currentLanguage == AppLanguage.HI) "QR" else "QR",
                            style = MaterialTheme.typography.bodyMedium
                        )
                    }
                    Surface(
                        shape = RoundedCornerShape(6.dp),
                        color = badgeBg
                    ) {
                        Text(
                            text = flag.evidence,
                            color = tint,
                            fontWeight = FontWeight.Bold,
                            fontSize = 15.sp,
                            modifier = Modifier.padding(horizontal = 8.dp, vertical = 2.dp)
                        )
                    }
                }
                if (flag.ruleId == "DIRECTION_MISMATCH") {
                    Text(
                        text = if (currentLanguage == AppLanguage.HI) {
                            "लेकिन संदेश में पैसे मिलने की बात कही गई है"
                        } else {
                            "but the message claims you will receive money"
                        },
                        style = MaterialTheme.typography.bodyMedium
                    )
                }
            }
        }
    }
}

@Composable
private fun SecondaryActionTile(
    icon: ImageVector,
    label: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    Surface(
        modifier = modifier
            .defaultMinSize(minHeight = 72.dp)
            .clickable(role = Role.Button, onClick = onClick),
        shape = RoundedCornerShape(14.dp),
        color = SatarkColors.CardSurface,
        border = BorderStroke(1.dp, SatarkColors.CardBorder)
    ) {
        Column(
            modifier = Modifier.padding(horizontal = 8.dp, vertical = 10.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.Center
        ) {
            Icon(
                imageVector = icon,
                contentDescription = null,
                tint = SatarkColors.Navy,
                modifier = Modifier.size(20.dp)
            )
            Spacer(modifier = Modifier.height(4.dp))
            Text(
                text = label,
                style = MaterialTheme.typography.labelMedium.copy(
                    color = SatarkColors.Navy,
                    fontWeight = FontWeight.SemiBold,
                    fontSize = 13.sp,
                    lineHeight = 16.sp
                ),
                textAlign = TextAlign.Center,
                maxLines = 2
            )
        }
    }
}

@Composable
private fun UnableToAssessContent(
    item: AnalysisPresentation,
    onScanAgain: () -> Unit,
    onOpenSafePay: () -> Unit,
    onCheckAnother: () -> Unit
) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(horizontal = 16.dp, vertical = 8.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            ScoreRing(score = null, riskLevel = RiskLevel.UNKNOWN, size = 96.dp)
            Column(
                modifier = Modifier.weight(1f),
                verticalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                RiskBandChip(riskLevel = RiskLevel.UNKNOWN)
                Text(
                    text = stringResource(R.string.result_title_unknown),
                    style = MaterialTheme.typography.headlineMedium.copy(
                        color = SatarkColors.TextPrimary,
                        fontSize = 22.sp,
                        lineHeight = 28.sp
                    )
                )
            }
        }

        // Grey banner
        Surface(
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(16.dp),
            color = SatarkColors.UnknownBg
        ) {
            Row(
                modifier = Modifier.padding(16.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                Icon(
                    imageVector = Lucide.CircleHelp,
                    contentDescription = null,
                    tint = SatarkColors.UnknownText,
                    modifier = Modifier.size(24.dp)
                )
                Text(
                    text = stringResource(R.string.unknown_banner),
                    style = MaterialTheme.typography.titleMedium.copy(
                        color = SatarkColors.TextPrimary,
                        fontWeight = FontWeight.Bold
                    )
                )
            }
        }

        // What you can try card
        SatarkCard {
            Text(
                text = stringResource(R.string.unknown_try_title),
                style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold)
            )
            Spacer(modifier = Modifier.height(6.dp))
            Text(
                text = stringResource(R.string.unknown_try_body),
                style = MaterialTheme.typography.bodyLarge.copy(color = SatarkColors.TextSecondary)
            )
        }

        if (item.inputType == CheckInputType.QR) {
            SatarkPrimaryButton(
                text = stringResource(R.string.unknown_scan_again),
                onClick = onScanAgain,
                icon = Lucide.QrCode
            )
            SatarkOutlinedButton(
                text = stringResource(R.string.unknown_upload_qr),
                onClick = onScanAgain,
                icon = Lucide.Image
            )
        } else {
            SatarkPrimaryButton(
                text = stringResource(R.string.result_check_another),
                onClick = onCheckAnother
            )
        }

        SatarkOutlinedButton(
            text = stringResource(R.string.result_verify_safepay),
            onClick = onOpenSafePay,
            icon = Lucide.Lock
        )

        Text(
            text = stringResource(R.string.result_footer_disclaimer),
            style = MaterialTheme.typography.bodySmall,
            textAlign = TextAlign.Center,
            modifier = Modifier
                .fillMaxWidth()
                .padding(top = 6.dp, bottom = 16.dp)
        )
    }
}
