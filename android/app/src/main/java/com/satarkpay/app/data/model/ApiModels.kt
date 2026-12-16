package com.satarkpay.app.data.model

import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable

enum class AppLanguage(val code: String) {
    EN("en"),
    HI("hi")
}

enum class CheckInputType {
    MESSAGE,
    SCREENSHOT,
    QR,
    UPI
}

enum class RiskLevel {
    LOW_INDICATORS,
    SUSPICIOUS,
    HIGH,
    UNKNOWN;

    companion object {
        fun fromApi(rawLevel: String?, score: Int?): RiskLevel {
            if (score == null) return UNKNOWN
            return when (rawLevel?.uppercase()) {
                "LOW_INDICATORS" -> LOW_INDICATORS
                "SUSPICIOUS" -> SUSPICIOUS
                "HIGH" -> HIGH
                "UNKNOWN" -> UNKNOWN
                else -> when {
                    score in 0..29 -> LOW_INDICATORS
                    score in 30..69 -> SUSPICIOUS
                    score in 70..100 -> HIGH
                    else -> UNKNOWN
                }
            }
        }
    }
}

@Serializable
data class TextAnalyzeRequest(
    val text: String,
    val language: String = "en"
)

@Serializable
data class UpiAnalyzeRequest(
    @SerialName("upi_id") val upiId: String,
    val amount: Double? = null,
    val note: String? = null,
    @SerialName("claimed_organisation") val claimedOrganisation: String? = null
)

@Serializable
data class RedFlagDto(
    @SerialName("rule_id") val ruleId: String? = null,
    val evidence: String? = null,
    val points: Int? = null,
    @SerialName("explanation_key") val explanationKey: String? = null
)

@Serializable
data class ActionTextDto(
    val en: String? = null,
    val hi: String? = null
)

@Serializable
data class AnalysisResultDto(
    @SerialName("analysis_id") val analysisId: String? = null,
    val status: String? = null,
    @SerialName("risk_score") val riskScore: Int? = null,
    @SerialName("risk_level") val riskLevel: String? = null,
    @SerialName("scam_type") val scamType: String? = null,
    @SerialName("red_flags") val redFlags: List<RedFlagDto>? = null,
    val action: ActionTextDto? = null,
    val disclaimer: String? = null,
    @SerialName("processing_ms") val processingMs: Int? = null
)

@Serializable
data class QrAnalyzeResponseDto(
    @SerialName("decode_status") val decodeStatus: String? = null,
    @SerialName("payload_type") val payloadType: String? = null,
    @SerialName("payee_vpa") val payeeVpa: String? = null,
    val amount: Double? = null,
    val direction: String? = null,
    @SerialName("claim_mismatch") val claimMismatch: Boolean? = null,
    val analysis: AnalysisResultDto? = null
)

@Serializable
data class ImageAnalyzeResponseDto(
    @SerialName("extracted_text") val extractedText: String? = null,
    val confidence: Double? = null,
    val uncertain: Boolean? = null,
    val analysis: AnalysisResultDto? = null
)

@Serializable
data class SafePaySourceDto(
    val id: String? = null,
    val organisation: String? = null,
    val category: String? = null,
    @SerialName("display_name") val displayName: String? = null,
    @SerialName("official_domain") val officialDomain: String? = null,
    @SerialName("destination_url") val destinationUrl: String? = null,
    @SerialName("verification_source") val verificationSource: String? = null,
    @SerialName("last_reviewed_at") val lastReviewedAt: String? = null,
    val status: String? = null,
    val purpose: String? = null
)

@Serializable
data class ReportRequestDto(
    @SerialName("indicator_type") val indicatorType: String,
    @SerialName("indicator_value") val indicatorValue: String,
    val category: String,
    val description: String? = null,
    @SerialName("consent_to_share") val consentToShare: Boolean
)

@Serializable
data class ReportResponseDto(
    val id: String? = null,
    val status: String? = "unverified"
)

@Serializable
data class FamilyCreateRequestDto(
    @SerialName("member_name") val memberName: String
)

@Serializable
data class FamilyJoinRequestDto(
    @SerialName("family_code") val familyCode: String,
    @SerialName("member_name") val memberName: String
)

@Serializable
data class FamilyAlertRequestDto(
    @SerialName("family_code") val familyCode: String,
    @SerialName("sender_name") val senderName: String,
    val summary: String,
    @SerialName("risk_score") val riskScore: Int,
    @SerialName("analysis_id") val analysisId: String
)

@Serializable
data class FamilyResponseDto(
    @SerialName("family_code") val familyCode: String? = null,
    val members: List<FamilyMemberDto>? = null
)

@Serializable
data class FamilyMemberDto(
    val name: String,
    val role: String = "Safety contact"
)

// Domain models used by UI
@Serializable
data class RedFlag(
    val ruleId: String,
    val evidence: String,
    val points: Int,
    val explanationKey: String
)

@Serializable
data class QrDetails(
    val decodeStatus: String,
    val payloadType: String,
    val payeeVpa: String?,
    val payeeName: String?,
    val amount: Double?,
    val direction: String,
    val claimMismatch: Boolean?,
    val messageClaim: String?
)

@Serializable
data class UpiPreviewDetails(
    val upiId: String,
    val payeeName: String?,
    val amount: Double?,
    val note: String?
)

@Serializable
data class AnalysisPresentation(
    val analysisId: String,
    val inputType: CheckInputType,
    val inputChipLabelEn: String,
    val inputChipLabelHi: String,
    val status: String,
    val riskScore: Int?,
    val riskLevel: RiskLevel,
    val scamType: String?,
    val redFlags: List<RedFlag>,
    val actionEn: String,
    val actionHi: String,
    val disclaimer: String,
    val processingMs: Int,
    val qrDetails: QrDetails? = null,
    val upiPreviewDetails: UpiPreviewDetails? = null,
    val suggestedIndicatorType: String? = null,
    val suggestedIndicatorValue: String? = null,
    val suggestedCategory: String? = null,
    val suggestedSafePayCategory: String? = null,
    val isReadOnlyShared: Boolean = false,
    val aiSummaryEn: String? = null,
    val aiSummaryHi: String? = null,
    // True when reopened from Recent checks (skips auto-share and the stale screenshot preview)
    val openedFromHistory: Boolean = false
)

@Serializable
data class RecentCheckItem(
    val id: String,
    val inputType: String,
    val title: String,
    val riskLevel: String,
    val riskScore: Int?,
    val timestampLabel: String,
    val epochMillis: Long,
    // Full result so a recent check can be reopened. Null for old entries and demo seeds.
    val analysis: AnalysisPresentation? = null,
    val isDemo: Boolean = false
)

data class SafePaySource(
    val id: String,
    val organisation: String,
    val category: String,
    val displayName: String,
    val officialDomain: String,
    val destinationUrl: String,
    val purposeEn: String,
    val purposeHi: String,
    val lastReviewedAt: String,
    val status: String
)

data class FamilyAlert(
    val id: String,
    val title: String,
    val summaryEn: String,
    val summaryHi: String,
    val score: Int,
    val timestampLabel: String,
    val sharedAnalysis: AnalysisPresentation
)
