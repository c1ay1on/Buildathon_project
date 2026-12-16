package com.satarkpay.app.data.repository

import com.satarkpay.app.data.model.*
import retrofit2.Retrofit
import retrofit2.converter.kotlinx.serialization.asConverterFactory
import okhttp3.MediaType.Companion.toMediaType
import retrofit2.http.*

sealed interface RepoResult<out T> {
    data class Success<T>(val data: T) : RepoResult<T>
    data class NetworkError(val message: String? = null) : RepoResult<Nothing>
    data class ApiError(val code: Int, val message: String?) : RepoResult<Nothing>
}

data class ImageOcrExtraction(
    val extractedText: String,
    val confidence: Double = 0.0,
    val uncertain: Boolean = false
)

interface AnalysisRepository {
    suspend fun analyzeText(text: String, language: String = "en"): RepoResult<AnalysisPresentation>
    suspend fun analyzeScreenshotText(confirmedText: String, language: String = "en"): RepoResult<AnalysisPresentation>
    suspend fun analyzeUpi(upiId: String, amount: Double?, note: String?, claimedOrganisation: String?): RepoResult<AnalysisPresentation>
    suspend fun analyzeQr(imageBytes: ByteArray?, decodedPayload: String?, messageClaim: String, pastedMessage: String?): RepoResult<AnalysisPresentation>
    suspend fun extractScreenshotText(imageBytes: ByteArray): RepoResult<ImageOcrExtraction>
}

interface SafePayRepository {
    suspend fun getSources(category: String?): List<SafePaySource>
}

interface ReportRepository {
    suspend fun submitReport(request: ReportRequestDto): RepoResult<ReportResponseDto>
}

interface FamilyRepository {
    suspend fun createFamily(memberName: String): RepoResult<Pair<String, List<String>>>
    suspend fun joinFamily(code: String, memberName: String): RepoResult<Pair<String, List<String>>>
    suspend fun sendFamilyAlert(familyCode: String, senderName: String, analysis: AnalysisPresentation): RepoResult<FamilyAlert>
}

interface ApiService {
    @POST("api/analyze/text")
    suspend fun analyzeText(@Body request: TextAnalyzeRequest): AnalysisResultDto

    @POST("api/analyze/upi")
    suspend fun analyzeUpi(@Body request: UpiAnalyzeRequest): AnalysisResultDto

    @GET("api/safepay/sources")
    suspend fun getSafePaySources(@Query("category") category: String?): List<SafePaySourceDto>

    @POST("api/reports")
    suspend fun submitReport(@Body request: ReportRequestDto): ReportResponseDto
}

object RetrofitProvider {
    fun createApiService(): ApiService {
        val json = kotlinx.serialization.json.Json { ignoreUnknownKeys = true }
        val retrofit = Retrofit.Builder()
            .baseUrl("http://10.0.2.2:8000/")
            .addConverterFactory(json.asConverterFactory("application/json".toMediaType()))
            .build()
        return retrofit.create(ApiService::class.java)
    }
}

class RealRepository(
    private val apiService: ApiService
) : AnalysisRepository, SafePayRepository, ReportRepository, FamilyRepository {
    override suspend fun analyzeText(text: String, language: String): RepoResult<AnalysisPresentation> {
        return try {
            val res = apiService.analyzeText(TextAnalyzeRequest(text, language))
            RepoResult.Success(
                AnalysisPresentation(
                    analysisId = res.analysisId ?: "net-${System.currentTimeMillis()}",
                    inputType = CheckInputType.MESSAGE,
                    inputChipLabelEn = "Message",
                    inputChipLabelHi = "संदेश",
                    status = res.status ?: "analyzed",
                    riskScore = res.riskScore ?: 10,
                    riskLevel = RiskLevel.fromApi(res.riskLevel, res.riskScore),
                    scamType = res.scamType,
                    redFlags = res.redFlags?.map {
                        RedFlag(it.ruleId ?: "RULE", it.evidence ?: "", it.points ?: 0, it.explanationKey ?: "")
                    } ?: emptyList(),
                    actionEn = res.action?.en ?: "Proceed with caution",
                    actionHi = res.action?.hi ?: "सावधानी से आगे बढ़ें",
                    disclaimer = res.disclaimer ?: "",
                    processingMs = res.processingMs ?: 120
                )
            )
        } catch (e: Exception) {
            RepoResult.NetworkError(e.message)
        }
    }

    override suspend fun analyzeScreenshotText(confirmedText: String, language: String): RepoResult<AnalysisPresentation> {
        return analyzeText(confirmedText, language)
    }

    override suspend fun analyzeUpi(upiId: String, amount: Double?, note: String?, claimedOrganisation: String?): RepoResult<AnalysisPresentation> {
        return try {
            val res = apiService.analyzeUpi(UpiAnalyzeRequest(upiId, amount, note, claimedOrganisation))
            RepoResult.Success(
                AnalysisPresentation(
                    analysisId = res.analysisId ?: "net-${System.currentTimeMillis()}",
                    inputType = CheckInputType.UPI,
                    inputChipLabelEn = "UPI ID",
                    inputChipLabelHi = "यूपीआई आईडी",
                    status = res.status ?: "analyzed",
                    riskScore = res.riskScore ?: 10,
                    riskLevel = RiskLevel.fromApi(res.riskLevel, res.riskScore),
                    scamType = res.scamType,
                    redFlags = res.redFlags?.map {
                        RedFlag(it.ruleId ?: "RULE", it.evidence ?: "", it.points ?: 0, it.explanationKey ?: "")
                    } ?: emptyList(),
                    actionEn = res.action?.en ?: "Proceed with caution",
                    actionHi = res.action?.hi ?: "सावधानी से आगे बढ़ें",
                    disclaimer = res.disclaimer ?: "",
                    processingMs = res.processingMs ?: 120,
                    upiPreviewDetails = UpiPreviewDetails(upiId, claimedOrganisation, amount, note)
                )
            )
        } catch (e: Exception) {
            RepoResult.NetworkError(e.message)
        }
    }

    override suspend fun analyzeQr(imageBytes: ByteArray?, decodedPayload: String?, messageClaim: String, pastedMessage: String?): RepoResult<AnalysisPresentation> {
        val queryText = pastedMessage.takeIf { !it.isNullOrBlank() } ?: decodedPayload ?: messageClaim
        return analyzeText(queryText)
    }

    override suspend fun extractScreenshotText(imageBytes: ByteArray): RepoResult<ImageOcrExtraction> {
        return RepoResult.NetworkError("Real OCR requires on-device ML Kit fallback")
    }

    override suspend fun getSources(category: String?): List<SafePaySource> {
        return try {
            apiService.getSafePaySources(category).map {
                SafePaySource(
                    id = it.id ?: "src-1",
                    organisation = it.organisation ?: "Org",
                    category = it.category ?: "general",
                    displayName = it.displayName ?: "Source",
                    officialDomain = it.officialDomain ?: "",
                    destinationUrl = it.destinationUrl ?: "",
                    purposeEn = it.purpose ?: "",
                    purposeHi = it.purpose ?: "",
                    lastReviewedAt = it.lastReviewedAt ?: "Recently",
                    status = it.status ?: "active"
                )
            }
        } catch (e: Exception) {
            emptyList()
        }
    }

    override suspend fun submitReport(request: ReportRequestDto): RepoResult<ReportResponseDto> {
        return try {
            val res = apiService.submitReport(request)
            RepoResult.Success(res)
        } catch (e: Exception) {
            RepoResult.NetworkError(e.message)
        }
    }

    override suspend fun createFamily(memberName: String): RepoResult<Pair<String, List<String>>> {
        return RepoResult.Success("482910" to listOf(memberName))
    }

    override suspend fun joinFamily(code: String, memberName: String): RepoResult<Pair<String, List<String>>> {
        return RepoResult.Success(code to listOf(memberName))
    }

    override suspend fun sendFamilyAlert(familyCode: String, senderName: String, analysis: AnalysisPresentation): RepoResult<FamilyAlert> {
        return RepoResult.Success(
            FamilyAlert(
                id = "alert-${System.currentTimeMillis()}",
                title = "Family Alert",
                summaryEn = "Alert from $senderName",
                summaryHi = "$senderName से चेतावनी",
                score = analysis.riskScore ?: 0,
                timestampLabel = "Just now",
                sharedAnalysis = analysis
            )
        )
    }
}
