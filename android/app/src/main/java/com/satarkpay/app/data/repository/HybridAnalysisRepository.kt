package com.satarkpay.app.data.repository

import com.satarkpay.app.data.ai.AiRiskMerger
import com.satarkpay.app.data.ai.AiScamAnalyzer
import com.satarkpay.app.data.model.AnalysisPresentation

/**
 * Wraps the backend (or mock) repository:
 * 1. Runs the deterministic check (backend, or local rules if the backend is unreachable).
 * 2. If a Groq key is set, asks the AI for extra evidence-backed signals and merges them.
 * Any AI failure silently keeps the rule-based result.
 */
class HybridAnalysisRepository(
    private val primary: AnalysisRepository,
    private val localRules: AnalysisRepository,
    private val ai: AiScamAnalyzer
) : AnalysisRepository {

    override suspend fun analyzeText(text: String, language: String): RepoResult<AnalysisPresentation> {
        val base = withLocalFallback { it.analyzeText(text, language) }
        return enhance(base, text, "SMS / WhatsApp message")
    }

    override suspend fun analyzeScreenshotText(
        confirmedText: String,
        language: String
    ): RepoResult<AnalysisPresentation> {
        val base = withLocalFallback { it.analyzeScreenshotText(confirmedText, language) }
        return enhance(base, confirmedText, "Text read from a screenshot (may contain OCR errors)")
    }

    override suspend fun analyzeUpi(
        upiId: String,
        amount: Double?,
        note: String?,
        claimedOrganisation: String?
    ): RepoResult<AnalysisPresentation> {
        val base = withLocalFallback { it.analyzeUpi(upiId, amount, note, claimedOrganisation) }
        val context = listOfNotNull(
            upiId.trim().takeIf { it.isNotBlank() },
            claimedOrganisation?.trim()?.takeIf { it.isNotBlank() },
            note?.trim()?.takeIf { it.isNotBlank() }
        ).joinToString("\n")
        return enhance(base, context, "UPI ID, then who they claim to be, then the payment note")
    }

    override suspend fun analyzeQr(
        imageBytes: ByteArray?,
        decodedPayload: String?,
        messageClaim: String,
        pastedMessage: String?
    ): RepoResult<AnalysisPresentation> {
        val base = withLocalFallback { it.analyzeQr(imageBytes, decodedPayload, messageClaim, pastedMessage) }
        // QR direction stays rule-based. AI only reads the message the user pasted with it.
        val msg = pastedMessage?.trim().orEmpty()
        return if (msg.isBlank()) base else enhance(base, msg, "Message that came with a UPI QR code")
    }

    override suspend fun extractScreenshotText(imageBytes: ByteArray): RepoResult<ImageOcrExtraction> {
        // No fallback to the mock here: on failure the screen runs on-device ML Kit OCR instead.
        return primary.extractScreenshotText(imageBytes)
    }

    private suspend fun withLocalFallback(
        call: suspend (AnalysisRepository) -> RepoResult<AnalysisPresentation>
    ): RepoResult<AnalysisPresentation> {
        val first = call(primary)
        if (first is RepoResult.NetworkError && primary !== localRules) {
            // Backend unreachable (e.g. real phone + 10.0.2.2): use on-device rules instead of failing.
            return call(localRules)
        }
        return first
    }

    private suspend fun enhance(
        base: RepoResult<AnalysisPresentation>,
        text: String,
        kind: String
    ): RepoResult<AnalysisPresentation> {
        if (base !is RepoResult.Success || !ai.isEnabled) return base
        val assessment = runCatching { ai.assess(text, kind) }.getOrNull()
        return RepoResult.Success(AiRiskMerger.merge(base.data, assessment))
    }
}
