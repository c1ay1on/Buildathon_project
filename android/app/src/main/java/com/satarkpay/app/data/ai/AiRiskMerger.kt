package com.satarkpay.app.data.ai

import com.satarkpay.app.data.model.AnalysisPresentation
import com.satarkpay.app.data.model.CheckInputType
import com.satarkpay.app.data.model.RedFlag
import com.satarkpay.app.data.model.RiskLevel

/**
 * Merges AI-proposed signals into a rule-based result.
 * - Points per signal are fixed here, never chosen by the model.
 * - AI can only ADD evidence-backed flags (capped), never lower a score.
 * - UNKNOWN results are never upgraded by AI.
 */
object AiRiskMerger {

    const val AI_EXPLANATION_KEY = "ai_detected"
    private const val MAX_AI_POINTS = 45

    private val POINTS = mapOf(
        "URGENT_THREAT" to 15,
        "KYC_PRETEXT" to 30,
        "OTP_PIN_REQUEST" to 35,
        "REFUND_COLLECT_TRICK" to 30,
        "IMPERSONATION" to 20,
        "REWARD_LURE" to 20,
        "REMOTE_ACCESS_APP" to 35,
        "PAYMENT_PRESSURE" to 15,
        "SUSPICIOUS_LINK" to 20,
        "ACCOUNT_THREAT" to 15
    )

    val ALLOWED_RULES: Set<String> = POINTS.keys

    // Rule IDs from the deterministic engine that already cover an AI signal type.
    private val OVERLAPS = mapOf(
        "SUSPICIOUS_LINK" to setOf("LINK_SHORTENER", "SUSPICIOUS_LINK", "LOOKALIKE_HANDLE"),
        "REFUND_COLLECT_TRICK" to setOf("DIRECTION_MISMATCH", "REFUND_COLLECT_TRICK"),
        "ACCOUNT_THREAT" to setOf("URGENT_THREAT", "ACCOUNT_THREAT")
    )

    fun merge(base: AnalysisPresentation, ai: AiAssessment?): AnalysisPresentation {
        if (ai == null) return base
        if (base.riskLevel == RiskLevel.UNKNOWN) return base
        val baseScore: Int = base.riskScore ?: return base

        val existingIds = base.redFlags.map { it.ruleId.uppercase() }.toSet()
        val existingEvidence = base.redFlags.map { it.evidence.lowercase() }.filter { it.isNotBlank() }

        var budget = MAX_AI_POINTS
        val added = mutableListOf<RedFlag>()
        for (finding in ai.findings) {
            val covered = OVERLAPS[finding.ruleId] ?: setOf(finding.ruleId)
            if (covered.any { it in existingIds }) continue
            val ev = finding.evidence.lowercase()
            if (existingEvidence.any { it.contains(ev) || ev.contains(it) }) continue
            val pts = (POINTS[finding.ruleId] ?: continue).coerceAtMost(budget)
            if (pts <= 0) break
            budget -= pts
            added += RedFlag(
                ruleId = finding.ruleId,
                evidence = finding.evidence,
                points = pts,
                explanationKey = AI_EXPLANATION_KEY
            )
        }

        val withSummary = base.copy(aiSummaryEn = ai.summaryEn, aiSummaryHi = ai.summaryHi)
        if (added.isEmpty()) return withSummary

        val aiTotal = added.sumOf { it.points }
        val newScore = if (base.redFlags.isEmpty()) {
            maxOf(baseScore, aiTotal)
        } else {
            baseScore + aiTotal
        }.coerceIn(0, 100)
        val newLevel = RiskLevel.fromApi(null, newScore)
        val levelChanged = newLevel != base.riskLevel

        return withSummary.copy(
            riskScore = newScore,
            riskLevel = newLevel,
            redFlags = base.redFlags + added,
            scamType = base.scamType ?: if (newScore >= 30) "AI_FLAGGED_SIGNALS" else null,
            actionEn = if (levelChanged) actionEn(base.inputType, newLevel) else base.actionEn,
            actionHi = if (levelChanged) actionHi(base.inputType, newLevel) else base.actionHi
        )
    }

    private fun actionEn(type: CheckInputType, level: RiskLevel): String = when (level) {
        RiskLevel.HIGH -> when (type) {
            CheckInputType.QR -> "Do not pay with this QR. Banks never ask this."
            CheckInputType.UPI -> "Do not pay this UPI ID. Verify independently through an official channel."
            else -> "Do not use the message link or reply. Verify independently."
        }
        RiskLevel.SUSPICIOUS -> "Some warning signs were found. Check independently using SafePay."
        else -> "Few warning signs found. Still verify the source independently before paying."
    }

    private fun actionHi(type: CheckInputType, level: RiskLevel): String = when (level) {
        RiskLevel.HIGH -> when (type) {
            CheckInputType.QR -> "इस QR से भुगतान न करें। बैंक कभी ऐसा नहीं कहते।"
            CheckInputType.UPI -> "इस UPI ID पर भुगतान न करें। आधिकारिक माध्यम से स्वतंत्र जाँच करें।"
            else -> "संदेश के लिंक का उपयोग न करें और जवाब न दें। स्वतंत्र रूप से जाँच करें।"
        }
        RiskLevel.SUSPICIOUS -> "कुछ चेतावनी संकेत मिले। SafePay से स्वतंत्र रूप से जाँचें।"
        else -> "कम चेतावनी संकेत मिले। भुगतान से पहले स्रोत की स्वतंत्र पुष्टि करें।"
    }
}
