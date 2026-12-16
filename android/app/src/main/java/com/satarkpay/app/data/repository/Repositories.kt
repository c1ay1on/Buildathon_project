package com.satarkpay.app.data.repository

import com.satarkpay.app.data.model.*
import retrofit2.Retrofit
import retrofit2.converter.kotlinx.serialization.asConverterFactory
import okhttp3.MediaType.Companion.toMediaType
import retrofit2.http.*
import retrofit2.HttpException
import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable
import com.satarkpay.app.BuildConfig
import java.util.concurrent.TimeUnit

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

    // Community reports + Family Shield are stored in the Render database (Postgres via DATABASE_URL)
    @POST("api/report")
    suspend fun submitReport(@Body request: BackendReportIn): BackendReportOut

    @POST("api/family/create")
    suspend fun familyCreate(@Body request: BackendFamilyCreateIn): BackendFamilyOut

    @POST("api/family/join")
    suspend fun familyJoin(@Body request: BackendFamilyJoinIn): BackendFamilyOut

    @POST("api/family/alert")
    suspend fun familyAlert(@Body request: BackendFamilyAlertIn): BackendFamilyAlertOut
}

@Serializable
data class BackendReportIn(
    val identifier: String,
    @SerialName("scam_type") val scamType: String = "generic",
    val note: String = "",
    val reporter: String? = null
)

@Serializable
data class BackendReportOut(
    @SerialName("report_id") val reportId: Long? = null,
    val count: Int? = null
)

@Serializable
data class BackendFamilyCreateIn(
    @SerialName("member_name") val memberName: String,
    @SerialName("device_id") val deviceId: String
)

@Serializable
data class BackendFamilyJoinIn(
    @SerialName("family_code") val familyCode: String,
    @SerialName("member_name") val memberName: String,
    @SerialName("device_id") val deviceId: String
)

@Serializable
data class BackendFamilyMember(val id: Long? = null, val name: String? = null)

@Serializable
data class BackendFamilyOut(
    @SerialName("family_code") val familyCode: String,
    @SerialName("member_id") val memberId: Long,
    val members: List<BackendFamilyMember> = emptyList()
)

@Serializable
data class BackendFamilyAlertIn(
    @SerialName("family_code") val familyCode: String,
    @SerialName("member_id") val memberId: Long,
    @SerialName("device_id") val deviceId: String,
    @SerialName("sender_name") val senderName: String,
    @SerialName("summary_en") val summaryEn: String,
    @SerialName("summary_hi") val summaryHi: String = "",
    @SerialName("risk_score") val riskScore: Int,
    @SerialName("analysis_id") val analysisId: String = ""
)

@Serializable
data class BackendFamilyAlertOut(
    @SerialName("alert_id") val alertId: Long? = null,
    val id: Long? = null
)

object RetrofitProvider {
    const val DEFAULT_BACKEND = "https://upi-scam-shield-api.onrender.com/"

    fun baseUrl(): String {
        val u = BuildConfig.BACKEND_URL.trim().ifBlank { DEFAULT_BACKEND }
        return if (u.endsWith("/")) u else "$u/"
    }

    fun createApiService(): ApiService {
        val json = kotlinx.serialization.json.Json { ignoreUnknownKeys = true }
        val retrofit = Retrofit.Builder()
            .baseUrl(baseUrl())
            .client(
                okhttp3.OkHttpClient.Builder()
                    .connectTimeout(60, TimeUnit.SECONDS)   // Render free tier can take ~50 s to wake up
                    .readTimeout(60, TimeUnit.SECONDS)
                    .build()
            )
            .addConverterFactory(json.asConverterFactory("application/json".toMediaType()))
            .build()
        return retrofit.create(ApiService::class.java)
    }
}

class RealRepository(
    private val apiService: ApiService,
    private val deviceId: String = "android-device"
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

    private fun <T> fail(e: Exception): RepoResult<T> =
        if (e is HttpException) RepoResult.ApiError(e.code(), e.response()?.errorBody()?.string())
        else RepoResult.NetworkError(e.message)

    override suspend fun submitReport(request: ReportRequestDto): RepoResult<ReportResponseDto> {
        return try {
            val res = apiService.submitReport(
                BackendReportIn(
                    identifier = request.indicatorValue.trim(),
                    scamType = request.category.ifBlank { "generic" },
                    note = request.description.orEmpty(),
                    reporter = deviceId
                )
            )
            RepoResult.Success(ReportResponseDto(id = res.reportId?.toString(), status = "reported"))
        } catch (e: Exception) {
            fail(e)
        }
    }

    // family code -> this phone's member id (the backend returns the same id when the same phone joins again)
    private val memberIds = java.util.concurrent.ConcurrentHashMap<String, Long>()

    override suspend fun createFamily(memberName: String): RepoResult<Pair<String, List<String>>> {
        return try {
            val res = apiService.familyCreate(BackendFamilyCreateIn(memberName.ifBlank { "You" }, deviceId))
            memberIds[res.familyCode] = res.memberId
            RepoResult.Success(res.familyCode to res.members.mapNotNull { it.name })
        } catch (e: Exception) {
            fail(e)
        }
    }

    override suspend fun joinFamily(code: String, memberName: String): RepoResult<Pair<String, List<String>>> {
        return try {
            val res = apiService.familyJoin(BackendFamilyJoinIn(code.trim(), memberName.ifBlank { "Family member" }, deviceId))
            memberIds[res.familyCode] = res.memberId
            RepoResult.Success(res.familyCode to res.members.mapNotNull { it.name })
        } catch (e: Exception) {
            fail(e)
        }
    }

    override suspend fun sendFamilyAlert(familyCode: String, senderName: String, analysis: AnalysisPresentation): RepoResult<FamilyAlert> {
        return try {
            val memberId = memberIds[familyCode]
                ?: apiService.familyJoin(BackendFamilyJoinIn(familyCode, senderName.ifBlank { "Family member" }, deviceId))
                    .also { memberIds[familyCode] = it.memberId }.memberId
            val score = analysis.riskScore ?: 0
            val type = analysis.scamType ?: "suspicious payment"
            val summaryEn = "$senderName checked a $type: risk $score/100"
            val summaryHi = "$senderName ने एक संदिग्ध भुगतान जाँचा: जोखिम $score/100"
            val res = apiService.familyAlert(
                BackendFamilyAlertIn(
                    familyCode = familyCode,
                    memberId = memberId,
                    deviceId = deviceId,
                    senderName = senderName.ifBlank { "Family member" },
                    summaryEn = summaryEn.take(500),
                    summaryHi = summaryHi.take(500),
                    riskScore = score.coerceIn(0, 100),
                    analysisId = analysis.analysisId.take(80)
                )
            )
            RepoResult.Success(
                FamilyAlert(
                    id = (res.alertId ?: res.id ?: System.currentTimeMillis()).toString(),
                    title = "Family Alert",
                    summaryEn = summaryEn,
                    summaryHi = summaryHi,
                    score = score,
                    timestampLabel = "Just now",
                    sharedAnalysis = analysis
                )
            )
        } catch (e: Exception) {
            fail(e)
        }
    }
}
