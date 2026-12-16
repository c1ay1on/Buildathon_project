package com.satarkpay.app

import com.satarkpay.app.data.ai.AiAssessment
import com.satarkpay.app.data.ai.AiFinding
import com.satarkpay.app.data.ai.AiRiskMerger
import com.satarkpay.app.data.ai.AiTextGuard
import com.satarkpay.app.data.model.RiskLevel
import com.satarkpay.app.data.repository.FakeRepository
import com.satarkpay.app.data.repository.RepoResult
import kotlinx.coroutines.test.runTest
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class AiRiskMergerTest {

    @Test
    fun aiAddsEvidenceBackedFlagAndRaisesScore() = runTest {
        val base = (FakeRepository().analyzeText("Share the OTP you got to receive cashback", "en") as RepoResult.Success).data
        val merged = AiRiskMerger.merge(
            base,
            AiAssessment(listOf(AiFinding("OTP_PIN_REQUEST", "Share the OTP")), "Never share an OTP.", null)
        )
        assertTrue(merged.riskScore!! >= base.riskScore!!)
        assertTrue(merged.redFlags.any { it.explanationKey == AiRiskMerger.AI_EXPLANATION_KEY })
        assertEquals("Never share an OTP.", merged.aiSummaryEn)
    }

    @Test
    fun aiNeverUpgradesUnknown() = runTest {
        val unknown = (FakeRepository().analyzeQr(null, null, "receive_refund", null) as RepoResult.Success).data
        val merged = AiRiskMerger.merge(unknown, AiAssessment(listOf(AiFinding("URGENT_THREAT", "tonight")), null, null))
        assertEquals(RiskLevel.UNKNOWN, merged.riskLevel)
        assertEquals(null, merged.riskScore)
    }

    @Test
    fun aiDoesNotDuplicateRuleFlags() = runTest {
        val text = "Dear customer, your electricity will be disconnected tonight. Update KYC now: bit.ly/sbi-kyc"
        val base = (FakeRepository().analyzeText(text, "en") as RepoResult.Success).data
        val merged = AiRiskMerger.merge(
            base,
            AiAssessment(listOf(AiFinding("URGENT_THREAT", "disconnected tonight"), AiFinding("SUSPICIOUS_LINK", "bit.ly/sbi-kyc")), null, null)
        )
        assertEquals(base.riskScore, merged.riskScore)
        assertEquals(base.redFlags.size, merged.redFlags.size)
    }

    @Test
    fun guardStripsUnapprovedLinksAndCatchesClaims() {
        val out = AiTextGuard.stripUnapprovedLinks(
            "Open bit.ly/x or echallan.parivahan.gov.in",
            setOf("echallan.parivahan.gov.in"),
            "(open SafePay)"
        )
        assertFalse(out.contains("bit.ly"))
        assertTrue(out.contains("echallan.parivahan.gov.in"))
        assertTrue(AiTextGuard.hasForbiddenClaim("This UPI ID is safe to pay."))
        assertFalse(AiTextGuard.hasForbiddenClaim("Never share your PIN."))
    }
}
