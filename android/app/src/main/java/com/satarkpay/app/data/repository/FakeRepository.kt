package com.satarkpay.app.data.repository

import com.satarkpay.app.data.model.AnalysisPresentation
import com.satarkpay.app.data.model.CheckInputType
import com.satarkpay.app.data.model.FamilyAlert
import com.satarkpay.app.data.model.QrDetails
import com.satarkpay.app.data.model.RedFlag
import com.satarkpay.app.data.model.ReportRequestDto
import com.satarkpay.app.data.model.ReportResponseDto
import com.satarkpay.app.data.model.RiskLevel
import com.satarkpay.app.data.model.SafePaySource
import com.satarkpay.app.data.model.UpiPreviewDetails
import com.satarkpay.app.util.LinkParser
import kotlinx.coroutines.delay
import java.util.UUID

class FakeRepository(
    // When false, the sample family member ("Mom") is not added to groups
    private val demoEnabled: () -> Boolean = { true }
) : AnalysisRepository, SafePayRepository, ReportRepository, FamilyRepository {

    private val submittedReports = mutableListOf<ReportRequestDto>()
    private var currentFamilyCode = "482910"
    private val familyMembers = mutableListOf<String>()

    override suspend fun analyzeText(text: String, language: String): RepoResult<AnalysisPresentation> {
        delay(350)
        return RepoResult.Success(buildTextAnalysis(text, CheckInputType.MESSAGE))
    }

    override suspend fun analyzeScreenshotText(
        confirmedText: String,
        language: String
    ): RepoResult<AnalysisPresentation> {
        delay(350)
        return RepoResult.Success(buildTextAnalysis(confirmedText, CheckInputType.SCREENSHOT))
    }

    override suspend fun analyzeUpi(
        upiId: String,
        amount: Double?,
        note: String?,
        claimedOrganisation: String?
    ): RepoResult<AnalysisPresentation> {
        delay(300)
        val cleanId = upiId.trim().lowercase()
        val isDemoMerchant = cleanId == "merchant@okaxis"
        if (isDemoMerchant) {
            return RepoResult.Success(
                AnalysisPresentation(
                    analysisId = "upi-demo-12",
                    inputType = CheckInputType.UPI,
                    inputChipLabelEn = "UPI ID",
                    inputChipLabelHi = "UPI ID",
                    status = "completed",
                    riskScore = 12,
                    riskLevel = RiskLevel.LOW_INDICATORS,
                    scamType = null,
                    redFlags = emptyList(),
                    actionEn = "Check the recipient name in your UPI app before entering your PIN.",
                    actionHi = "भुगतान से पहले अपने UPI ऐप में नाम ज़रूर जाँचें।",
                    disclaimer = "This is a heuristic check, not proof of fraud or safety.",
                    processingMs = 42,
                    upiPreviewDetails = UpiPreviewDetails(
                        upiId = cleanId,
                        payeeName = "Sharma General Store",
                        amount = amount ?: 250.0,
                        note = note?.ifBlank { null } ?: "Groceries"
                    ),
                    suggestedIndicatorType = "UPI ID",
                    suggestedIndicatorValue = cleanId,
                    suggestedCategory = "General check",
                    suggestedSafePayCategory = inferSafePayCategory("$note $claimedOrganisation")
                )
            )
        }

        val flags = mutableListOf<RedFlag>()
        var score = 10
        val lookAlikeTerms = listOf("kyc", "refund", "sbi-", "hdfc-", "icici-", "support", "helpdesk", "challan", "verify")
        if (lookAlikeTerms.any { cleanId.contains(it) }) {
            flags += RedFlag(
                ruleId = "LOOKALIKE_HANDLE",
                evidence = cleanId,
                points = 35,
                explanationKey = "lookalike_handle"
            )
            score += 35
        }
        val combinedText = "${note.orEmpty()} ${claimedOrganisation.orEmpty()}".lowercase()
        if (combinedText.contains("kyc") || combinedText.contains("refund") || combinedText.contains("urgent")) {
            flags += RedFlag(
                ruleId = "SUSPICIOUS_CONTEXT",
                evidence = note?.ifBlank { null } ?: claimedOrganisation.orEmpty(),
                points = 25,
                explanationKey = "suspicious_context"
            )
            score += 25
        }
        if (submittedReports.any { it.indicatorValue.equals(cleanId, ignoreCase = true) }) {
            flags += RedFlag(
                ruleId = "COMMUNITY_UNVERIFIED_REPORT",
                evidence = cleanId,
                points = 20,
                explanationKey = "community_report"
            )
            score += 20
        }

        val clamped = score.coerceIn(0, 100)
        val level = RiskLevel.fromApi(null, clamped)
        val actionEn = when (level) {
            RiskLevel.HIGH -> "Do not pay this UPI ID. Verify independently through an official channel."
            RiskLevel.SUSPICIOUS -> "Some warning signs were found. Verify the recipient before paying."
            else -> "Check the recipient name in your UPI app before entering your PIN."
        }
        val actionHi = when (level) {
            RiskLevel.HIGH -> "इस UPI ID पर भुगतान न करें। आधिकारिक माध्यम से स्वतंत्र जाँच करें।"
            RiskLevel.SUSPICIOUS -> "कुछ चेतावनी संकेत मिले। भुगतान से पहले प्राप्तकर्ता की पुष्टि करें।"
            else -> "भुगतान से पहले अपने UPI ऐप में नाम ज़रूर जाँचें।"
        }

        return RepoResult.Success(
            AnalysisPresentation(
                analysisId = "upi-${UUID.randomUUID()}",
                inputType = CheckInputType.UPI,
                inputChipLabelEn = "UPI ID",
                inputChipLabelHi = "UPI ID",
                status = "completed",
                riskScore = clamped,
                riskLevel = level,
                scamType = if (clamped >= 30) "SUSPICIOUS_COLLECT_OR_IMPERSONATION" else null,
                redFlags = flags,
                actionEn = actionEn,
                actionHi = actionHi,
                disclaimer = "This is a heuristic check, not proof of fraud or safety.",
                processingMs = 54,
                upiPreviewDetails = UpiPreviewDetails(
                    upiId = cleanId,
                    payeeName = claimedOrganisation?.ifBlank { null } ?: "Unverified UPI Recipient",
                    amount = amount,
                    note = note?.ifBlank { null }
                ),
                suggestedIndicatorType = "UPI ID",
                suggestedIndicatorValue = cleanId,
                suggestedCategory = "Suspicious UPI ID",
                suggestedSafePayCategory = inferSafePayCategory(combinedText)
            )
        )
    }

    override suspend fun analyzeQr(
        imageBytes: ByteArray?,
        decodedPayload: String?,
        messageClaim: String,
        pastedMessage: String?
    ): RepoResult<AnalysisPresentation> {
        delay(350)
        if (decodedPayload.isNullOrBlank()) {
            return RepoResult.Success(unknownQrResult(messageClaim))
        }

        val parsed = parseUpiUri(decodedPayload)
        if (parsed == null) {
            return RepoResult.Success(unknownQrResult(messageClaim))
        }

        val vpa = parsed.vpa
        val name = parsed.name
        val amount = parsed.amount
        val direction = "PAYMENT_REQUEST"
        val isRefundClaim = messageClaim == "receive_refund"
        val claimMismatch = isRefundClaim

        val flags = mutableListOf<RedFlag>()
        val hasUrgency = pastedMessage?.contains("disconnected tonight", ignoreCase = true) == true
        val isDemoRefundVpa = vpa.equals("sbi-kyc-update@ybl", ignoreCase = true)

        if (claimMismatch) {
            val amtText = amount?.let { "₹${formatAmount(it)}" } ?: "money"
            flags += RedFlag(
                ruleId = "DIRECTION_MISMATCH",
                evidence = "sends $amtText",
                points = 40,
                explanationKey = "direction_mismatch"
            )
        }

        if (isDemoRefundVpa || listOf("kyc", "refund", "sbi-", "support", "help").any { vpa.contains(it, ignoreCase = true) }) {
            flags += RedFlag(
                ruleId = "LOOKALIKE_HANDLE",
                evidence = vpa,
                points = 39,
                explanationKey = "lookalike_handle"
            )
        }

        if (hasUrgency) {
            flags += RedFlag(
                ruleId = "URGENT_THREAT",
                evidence = "disconnected tonight",
                points = 15,
                explanationKey = "urgent_deadline"
            )
        }

        val score = if (isDemoRefundVpa && claimMismatch) {
            if (hasUrgency) 94 else 79
        } else {
            (12 + flags.sumOf { it.points }).coerceIn(0, 100)
        }
        val level = RiskLevel.fromApi(null, score)

        val actionEn = if (level == RiskLevel.HIGH) {
            "Do not pay with this QR. Banks never ask this."
        } else if (level == RiskLevel.SUSPICIOUS) {
            "Some warning signs were found. Check the recipient independently."
        } else {
            "Check the recipient name in your UPI app before entering your PIN."
        }

        val actionHi = if (level == RiskLevel.HIGH) {
            "इस QR से भुगतान न करें। बैंक कभी ऐसा नहीं कहते।"
        } else if (level == RiskLevel.SUSPICIOUS) {
            "कुछ चेतावनी संकेत मिले। स्वतंत्र रूप से प्राप्तकर्ता की जाँच करें।"
        } else {
            "भुगतान से पहले अपने UPI ऐप में नाम ज़रूर जाँचें।"
        }

        val chipEn = if (isDemoRefundVpa || isRefundClaim) "Refund QR" else "QR code"
        val chipHi = if (isDemoRefundVpa || isRefundClaim) "रिफंड QR" else "QR कोड"

        return RepoResult.Success(
            AnalysisPresentation(
                analysisId = if (isDemoRefundVpa) "qr-refund-94" else "qr-${UUID.randomUUID()}",
                inputType = CheckInputType.QR,
                inputChipLabelEn = chipEn,
                inputChipLabelHi = chipHi,
                status = "completed",
                riskScore = score,
                riskLevel = level,
                scamType = if (claimMismatch) "QR_REFUND_DIRECTION_MISMATCH" else null,
                redFlags = flags,
                actionEn = actionEn,
                actionHi = actionHi,
                disclaimer = "This is a heuristic check, not proof of fraud or safety.",
                processingMs = 68,
                qrDetails = QrDetails(
                    decodeStatus = "decoded",
                    payloadType = "upi_payment",
                    payeeVpa = vpa,
                    payeeName = name,
                    amount = amount,
                    direction = direction,
                    claimMismatch = if (messageClaim == "not_sure") null else claimMismatch,
                    messageClaim = messageClaim
                ),
                upiPreviewDetails = UpiPreviewDetails(
                    upiId = vpa,
                    payeeName = name,
                    amount = amount,
                    note = parsed.note
                ),
                suggestedIndicatorType = "QR",
                suggestedIndicatorValue = vpa,
                suggestedCategory = if (claimMismatch) "Refund QR" else "QR payment",
                suggestedSafePayCategory = inferSafePayCategory("${pastedMessage.orEmpty()} $name")
            )
        )
    }

    override suspend fun extractScreenshotText(imageBytes: ByteArray): RepoResult<ImageOcrExtraction> {
        delay(250)
        return RepoResult.Success(
            ImageOcrExtraction(
                extractedText = "Dear customer, your electricity will be disconnected tonight. Update KYC now: bit.ly/sbi-kyc",
                confidence = 0.88,
                uncertain = true
            )
        )
    }

    override suspend fun getSources(category: String?): List<SafePaySource> {
        val all = curatedSafePaySources()
        return if (category.isNullOrBlank()) all else all.filter { it.category == category }
    }

    override suspend fun submitReport(request: ReportRequestDto): RepoResult<ReportResponseDto> {
        delay(250)
        submittedReports += request
        return RepoResult.Success(
            ReportResponseDto(
                id = "rep-${UUID.randomUUID().toString().take(8)}",
                status = "unverified"
            )
        )
    }

    override suspend fun createFamily(memberName: String): RepoResult<Pair<String, List<String>>> {
        delay(200)
        currentFamilyCode = (100000..999999).random().toString()
        if (memberName.isNotBlank() && !familyMembers.contains(memberName)) {
            familyMembers += memberName.trim()
        }
        return RepoResult.Success(currentFamilyCode to membersWithDemo())
    }

    override suspend fun joinFamily(code: String, memberName: String): RepoResult<Pair<String, List<String>>> {
        delay(200)
        currentFamilyCode = code
        if (memberName.isNotBlank() && !familyMembers.contains(memberName)) {
            familyMembers += memberName.trim()
        }
        return RepoResult.Success(currentFamilyCode to membersWithDemo())
    }

    override suspend fun sendFamilyAlert(
        familyCode: String,
        senderName: String,
        analysis: AnalysisPresentation
    ): RepoResult<FamilyAlert> {
        delay(200)
        val score = analysis.riskScore ?: 0
        val alert = FamilyAlert(
            id = "alert-${UUID.randomUUID().toString().take(8)}",
            title = "Family Shield – High risk",
            summaryEn = "A family member checked a ${analysis.inputChipLabelEn} (${analysis.suggestedIndicatorValue ?: "item"}). Score $score/100. Recommended: Do not pay.",
            summaryHi = "परिवार के सदस्य ने एक ${analysis.inputChipLabelHi} की जाँच की। स्कोर $score/100। सलाह: भुगतान न करें।",
            score = score,
            timestampLabel = "now",
            sharedAnalysis = analysis.copy(isReadOnlyShared = true)
        )
        return RepoResult.Success(alert)
    }

    private fun membersWithDemo(): List<String> =
        (if (demoEnabled()) listOf("Mom") else emptyList()) + familyMembers.filter { it != "Mom" }

    private fun buildTextAnalysis(rawText: String, inputType: CheckInputType): AnalysisPresentation {
        // Rejoin links broken across lines, then flatten line breaks so phrases split by OCR
        // ("Update\nKYC now") still match.
        val text = LinkParser.joinBrokenLinks(rawText).replace(Regex("\\s+"), " ").trim()
        val lower = text.lowercase()
        val flags = mutableListOf<RedFlag>()

        val urgentMatches = listOf("disconnected tonight", "blocked today", "expire today", "within 24 hours", "immediately", "urgent")
        val urgentHit = urgentMatches.firstOrNull { lower.contains(it) }
        if (urgentHit != null) {
            flags += RedFlag(
                ruleId = "URGENT_THREAT",
                evidence = extractOriginalCase(text, urgentHit),
                points = 15,
                explanationKey = "urgent_deadline"
            )
        }

        val links = LinkParser.parseLinks(text)
        // One flag per risky link (max 3): first one 25 pts, each extra 10 pts.
        val riskyLinks = links.filter { it.isShortener || it.isLookAlike }.take(3)
        riskyLinks.forEachIndexed { index, link ->
            flags += RedFlag(
                ruleId = if (link.isShortener) "LINK_SHORTENER" else "SUSPICIOUS_LINK",
                evidence = if (link.isShortener) link.rawUrl else link.domain,
                points = if (index == 0) 25 else 10,
                explanationKey = if (link.isShortener) "link_shortener" else "suspicious_link"
            )
        }

        val kycTerms = listOf("update kyc now", "update kyc", "kyc update", "verify pan", "enter pin", "share otp", "claim refund")
        val kycHit = kycTerms.firstOrNull { lower.contains(it) }
        if (kycHit != null) {
            flags += RedFlag(
                ruleId = "KYC_PRETEXT",
                evidence = extractOriginalCase(text, kycHit),
                points = 35,
                explanationKey = "kyc_pretext"
            )
        }

        val score = flags.sumOf { it.points }.let { raw ->
            if (raw == 0) 8 else raw.coerceIn(0, 100)
        }
        val level = RiskLevel.fromApi(null, score)

        val actionEn = when (level) {
            RiskLevel.HIGH -> "Do not use the message link. Verify independently."
            RiskLevel.SUSPICIOUS -> "Some warning signs were found. Check independently using SafePay."
            else -> "Few warning signs found. Still verify the source independently before paying."
        }
        val actionHi = when (level) {
            RiskLevel.HIGH -> "संदेश के लिंक का उपयोग न करें। स्वतंत्र रूप से जाँच करें।"
            RiskLevel.SUSPICIOUS -> "कुछ चेतावनी संकेत मिले। SafePay से स्वतंत्र रूप से जाँचें।"
            else -> "कम चेतावनी संकेत मिले। भुगतान से पहले स्रोत की स्वतंत्र पुष्टि करें।"
        }

        return AnalysisPresentation(
            analysisId = if (score == 75) "msg-electricity-75" else "msg-${UUID.randomUUID()}",
            inputType = inputType,
            inputChipLabelEn = if (inputType == CheckInputType.SCREENSHOT) "Screenshot" else "Message",
            inputChipLabelHi = if (inputType == CheckInputType.SCREENSHOT) "स्क्रीनशॉट" else "संदेश",
            status = "completed",
            riskScore = score,
            riskLevel = level,
            scamType = if (score >= 30) "IMPERSONATION_OR_PAYMENT_PRESSURE" else null,
            redFlags = flags,
            actionEn = actionEn,
            actionHi = actionHi,
            disclaimer = "This is a heuristic check, not proof of fraud or safety.",
            processingMs = 38,
            suggestedIndicatorType = if (links.isNotEmpty()) "Link" else "UPI ID",
            suggestedIndicatorValue = (riskyLinks.firstOrNull() ?: links.firstOrNull())?.rawUrl.orEmpty(),
            suggestedCategory = if (lower.contains("kyc")) "Fake KYC" else if (lower.contains("challan")) "Fake traffic challan" else "Suspicious message",
            suggestedSafePayCategory = inferSafePayCategory(lower)
        )
    }

    private fun unknownQrResult(claim: String): AnalysisPresentation {
        return AnalysisPresentation(
            analysisId = "qr-unknown-${UUID.randomUUID()}",
            inputType = CheckInputType.QR,
            inputChipLabelEn = "QR code",
            inputChipLabelHi = "QR कोड",
            status = "insufficient_data",
            riskScore = null,
            riskLevel = RiskLevel.UNKNOWN,
            scamType = null,
            redFlags = emptyList(),
            actionEn = "We couldn't read this QR. Don't pay yet.",
            actionHi = "हम यह QR नहीं पढ़ सके। अभी भुगतान न करें।",
            disclaimer = "This is a heuristic check, not proof of fraud or safety.",
            processingMs = 25,
            qrDetails = QrDetails(
                decodeStatus = "not_decoded",
                payloadType = "unknown",
                payeeVpa = null,
                payeeName = null,
                amount = null,
                direction = "UNKNOWN",
                claimMismatch = null,
                messageClaim = claim
            )
        )
    }

    private fun extractOriginalCase(source: String, lowerTarget: String): String {
        val idx = source.lowercase().indexOf(lowerTarget)
        return if (idx >= 0) source.substring(idx, idx + lowerTarget.length) else lowerTarget
    }

    private fun inferSafePayCategory(text: String): String {
        val lower = text.lowercase()
        return when {
            lower.contains("challan") || lower.contains("traffic") || lower.contains("rto") -> "traffic_challan"
            lower.contains("electricity") || lower.contains("bijli") || lower.contains("power") || lower.contains("meter") -> "electricity_bill"
            lower.contains("sim") || lower.contains("telecom") || lower.contains("trai") || lower.contains("5g") -> "telecom"
            lower.contains("lpg") || lower.contains("gas") || lower.contains("subsidy") -> "lpg"
            else -> "bank"
        }
    }

    private data class ParsedUpiUri(
        val vpa: String,
        val name: String?,
        val amount: Double?,
        val note: String?
    )

    private fun parseUpiUri(payload: String): ParsedUpiUri? {
        if (!payload.startsWith("upi://pay", ignoreCase = true)) return null
        val query = payload.substringAfter("?", "")
        if (query.isBlank()) return null
        val params = query.split("&").mapNotNull { part ->
            val eq = part.indexOf('=')
            if (eq <= 0) null else part.substring(0, eq).lowercase() to java.net.URLDecoder.decode(
                part.substring(eq + 1),
                "UTF-8"
            )
        }.toMap()
        val pa = params["pa"]?.takeIf { it.contains("@") } ?: return null
        return ParsedUpiUri(
            vpa = pa,
            name = params["pn"],
            amount = params["am"]?.toDoubleOrNull(),
            note = params["tn"]
        )
    }

    private fun formatAmount(amount: Double): String {
        return if (amount % 1.0 == 0.0) {
            java.text.NumberFormat.getIntegerInstance(java.util.Locale("en", "IN")).format(amount.toLong())
        } else {
            String.format(java.util.Locale("en", "IN"), "%.2f", amount)
        }
    }

    companion object {
        fun curatedSafePaySources(): List<SafePaySource> = listOf(
            SafePaySource(
                id = "traffic_challan_india",
                organisation = "Ministry of Road Transport and Highways",
                category = "traffic_challan",
                displayName = "Parivahan e-Challan",
                officialDomain = "echallan.parivahan.gov.in",
                destinationUrl = "https://echallan.parivahan.gov.in/",
                purposeEn = "Check and pay traffic challans",
                purposeHi = "ट्रैफ़िक चालान जाँचें और भुगतान करें",
                lastReviewedAt = "2026-12-10",
                status = "active"
            ),
            SafePaySource(
                id = "electricity_bbps",
                organisation = "NPCI Bharat BillPay / State Discom",
                category = "electricity_bill",
                displayName = "Bharat BillPay Official Portal",
                officialDomain = "bharatbillpay.com",
                destinationUrl = "https://www.bharatbillpay.com/",
                purposeEn = "Locate official state electricity discom billers",
                purposeHi = "आधिकारिक राज्य बिजली बिल पोर्टल खोजें",
                lastReviewedAt = "2026-12-10",
                status = "active"
            ),
            SafePaySource(
                id = "telecom_sanchar",
                organisation = "Department of Telecommunications",
                category = "telecom",
                displayName = "Sanchar Saathi",
                officialDomain = "sancharsaathi.gov.in",
                destinationUrl = "https://sancharsaathi.gov.in/",
                purposeEn = "Verify telecom notices and report suspected fraud calls",
                purposeHi = "टेलीकॉम नोटिस जाँचें और संदिग्ध कॉल रिपोर्ट करें",
                lastReviewedAt = "2026-12-10",
                status = "active"
            ),
            SafePaySource(
                id = "lpg_mylpg",
                organisation = "Ministry of Petroleum & Natural Gas",
                category = "lpg",
                displayName = "MyLPG Official Portal",
                officialDomain = "mylpg.in",
                destinationUrl = "https://www.mylpg.in/",
                purposeEn = "Check LPG subsidy status and gas booking officially",
                purposeHi = "एलपीजी सब्सिडी और गैस बुकिंग की आधिकारिक जाँच करें",
                lastReviewedAt = "2026-12-10",
                status = "active"
            ),
            SafePaySource(
                id = "bank_rbi_sachet",
                organisation = "Reserve Bank of India / NPCI",
                category = "bank",
                displayName = "RBI Kehta Hai / Sachet",
                officialDomain = "rbi.org.in",
                destinationUrl = "https://www.rbi.org.in/",
                purposeEn = "Verify official RBI advisories and bank KYC rules",
                purposeHi = "आधिकारिक RBI सलाह और बैंक KYC नियम जाँचें",
                lastReviewedAt = "2026-12-10",
                status = "active"
            )
        )
    }
}
