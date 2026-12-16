package com.satarkpay.app.di

import android.content.Context
import com.satarkpay.app.BuildConfig
import com.satarkpay.app.data.ai.AiScamAnalyzer
import com.satarkpay.app.data.ai.AskAssistant
import com.satarkpay.app.data.ai.GroqClient
import com.satarkpay.app.data.local.HistoryDataStore
import com.satarkpay.app.data.local.SettingsDataStore
import com.satarkpay.app.data.model.AnalysisPresentation
import com.satarkpay.app.data.model.AppLanguage
import com.satarkpay.app.data.model.CheckInputType
import com.satarkpay.app.data.model.FamilyAlert
import com.satarkpay.app.data.model.RecentCheckItem
import com.satarkpay.app.data.repository.RetrofitProvider
import com.satarkpay.app.data.repository.AnalysisRepository
import com.satarkpay.app.data.repository.FakeRepository
import com.satarkpay.app.data.repository.FamilyRepository
import com.satarkpay.app.data.repository.HybridAnalysisRepository
import com.satarkpay.app.data.repository.RealRepository
import com.satarkpay.app.data.repository.ReportRepository
import com.satarkpay.app.data.repository.SafePayRepository
import com.satarkpay.app.ui.screens.screenshot.OcrTextBlockBox
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

class AppContainer(context: Context) {
    val appContext: Context = context.applicationContext
    val settingsDataStore = SettingsDataStore(appContext)
    val historyDataStore = HistoryDataStore(appContext, settingsDataStore.demoDataFlow)

    private val appScope = CoroutineScope(SupervisorJob() + Dispatchers.IO)

    @Volatile private var demoDataEnabled: Boolean = true
    @Volatile private var runtimeGroqKey: String = ""

    init {
        appScope.launch { settingsDataStore.demoDataFlow.collect { demoDataEnabled = it } }
        appScope.launch { settingsDataStore.groqKeyFlow.collect { runtimeGroqKey = it } }
    }

    fun onAppStart() {}
    fun startFamilyPolling() {}
    fun stopFamilyPolling() {}

    private val fakeRepository by lazy { FakeRepository(demoEnabled = { demoDataEnabled }) }
    // Stable per-phone id (hashed on the server) so the same phone keeps one family membership
    private val deviceId: String by lazy {
        (android.provider.Settings.Secure.getString(appContext.contentResolver, android.provider.Settings.Secure.ANDROID_ID)
            ?: "").let { if (it.length >= 8) "android-$it" else "android-${java.util.UUID.randomUUID()}" }.take(64)
    }
    private val realRepository by lazy { RealRepository(RetrofitProvider.createApiService(), deviceId) }

    // Groq AI layer (key from local.properties -> BuildConfig.GROQ_API_KEY)
    // Key priority: one typed in Settings on this phone, else the build-time key
    // (local.properties locally, or the GROQ_API_KEY GitHub secret in CI builds).
    val groqClient by lazy {
        GroqClient(
            apiKeyProvider = { runtimeGroqKey.ifBlank { BuildConfig.GROQ_API_KEY } },
            model = BuildConfig.GROQ_MODEL
        )
    }
    val aiScamAnalyzer by lazy { AiScamAnalyzer(groqClient) }
    val askAssistant by lazy { AskAssistant(groqClient) }
    val isAiEnabled: Boolean get() = groqClient.isConfigured

    val analysisRepository: AnalysisRepository by lazy {
        HybridAnalysisRepository(
            primary = if (BuildConfig.USE_MOCK) fakeRepository else realRepository,
            localRules = fakeRepository,
            ai = aiScamAnalyzer
        )
    }

    val safePayRepository: SafePayRepository
        get() = if (BuildConfig.USE_MOCK) fakeRepository else realRepository

    // Community reports and Family Shield always go to the Render backend so they are shared
    // across phones (stored in Render Postgres). Scam checks stay on-device when USE_MOCK=true.
    val reportRepository: ReportRepository
        get() = realRepository

    val familyRepository: FamilyRepository
        get() = realRepository

    private val _currentAnalysis = MutableStateFlow<AnalysisPresentation?>(null)
    val currentAnalysis: StateFlow<AnalysisPresentation?> = _currentAnalysis.asStateFlow()

    private val _familyAlerts = MutableStateFlow<List<FamilyAlert>>(emptyList())
    val familyAlerts: StateFlow<List<FamilyAlert>> = _familyAlerts.asStateFlow()

    private val _pendingSharedText = MutableStateFlow<String?>(null)
    val pendingSharedText: StateFlow<String?> = _pendingSharedText.asStateFlow()

    private val _pendingSharedImageUri = MutableStateFlow<String?>(null)
    val pendingSharedImageUri: StateFlow<String?> = _pendingSharedImageUri.asStateFlow()

    private val _pendingFamilyAnalysisId = MutableStateFlow<String?>(null)
    val pendingFamilyAnalysisId: StateFlow<String?> = _pendingFamilyAnalysisId.asStateFlow()

    private val _selectedSafePayCategory = MutableStateFlow("traffic_challan")
    val selectedSafePayCategory: StateFlow<String> = _selectedSafePayCategory.asStateFlow()

    private val _prefillReportType = MutableStateFlow("UPI ID")
    val prefillReportType: StateFlow<String> = _prefillReportType.asStateFlow()

    private val _prefillReportValue = MutableStateFlow("")
    val prefillReportValue: StateFlow<String> = _prefillReportValue.asStateFlow()

    private val _prefillReportCategory = MutableStateFlow("Refund QR")
    val prefillReportCategory: StateFlow<String> = _prefillReportCategory.asStateFlow()

    private val _lastScreenshotUri = MutableStateFlow<String?>(null)
    val lastScreenshotUri: StateFlow<String?> = _lastScreenshotUri.asStateFlow()

    private val _lastScreenshotBoxes = MutableStateFlow<List<OcrTextBlockBox>>(emptyList())
    val lastScreenshotBoxes: StateFlow<List<OcrTextBlockBox>> = _lastScreenshotBoxes.asStateFlow()

    fun setLastScreenshot(uri: String?, boxes: List<OcrTextBlockBox>) {
        _lastScreenshotUri.value = uri
        _lastScreenshotBoxes.value = boxes
    }

    fun setCurrentAnalysis(analysis: AnalysisPresentation?) {
        _currentAnalysis.value = analysis
    }

    /** Turns all sample data on or off: demo member, seeded recent checks, simulated alerts. */
    suspend fun setDemoData(enabled: Boolean) {
        settingsDataStore.setDemoData(enabled)
        demoDataEnabled = enabled
        if (enabled) {
            historyDataStore.restoreDemoEntries()
        } else {
            historyDataStore.removeDemoEntries()
            _familyAlerts.value = _familyAlerts.value.filterNot { it.id.startsWith("demo-") }
        }
    }

    fun addFamilyAlert(alert: FamilyAlert) {
        _familyAlerts.value = listOf(alert) + _familyAlerts.value.filterNot { it.id == alert.id }
    }

    fun setPendingSharedText(text: String?) {
        _pendingSharedText.value = text
    }

    fun setPendingSharedImageUri(uri: String?) {
        _pendingSharedImageUri.value = uri
    }

    fun setPendingFamilyAnalysisId(analysisId: String?) {
        _pendingFamilyAnalysisId.value = analysisId
    }

    fun setSafePayCategory(category: String) {
        _selectedSafePayCategory.value = category
    }

    fun prefillReport(type: String, value: String, category: String) {
        _prefillReportType.value = type
        _prefillReportValue.value = value
        _prefillReportCategory.value = category
    }

    suspend fun recordHistory(analysis: AnalysisPresentation, titleOverride: String? = null) {
        val rawTitle = titleOverride?.trim()?.takeIf { it.isNotBlank() }
            ?: analysis.suggestedIndicatorValue?.takeIf { it.isNotBlank() }
            ?: analysis.upiPreviewDetails?.upiId
            ?: analysis.inputChipLabelEn
        val shortTitle = if (rawTitle.length > 34) rawTitle.take(33) + "…" else rawTitle
        historyDataStore.addCheck(
            RecentCheckItem(
                id = analysis.analysisId,
                inputType = analysis.inputType.name,
                title = shortTitle,
                riskLevel = analysis.riskLevel.name,
                riskScore = analysis.riskScore,
                timestampLabel = "Just now",
                epochMillis = System.currentTimeMillis(),
                analysis = analysis.copy(openedFromHistory = false),
                isDemo = false
            )
        )
    }

    fun formatRuleName(ruleId: String, language: AppLanguage): String {
        return when (ruleId.uppercase()) {
            "URGENT_THREAT" -> if (language == AppLanguage.HI) "जल्दबाज़ी / धमकी" else "Urgency"
            "DIRECTION_MISMATCH" -> if (language == AppLanguage.HI) "दिशा में अंतर" else "Direction mismatch"
            "LOOKALIKE_HANDLE" -> if (language == AppLanguage.HI) "मिलता-जुलता हैंडल" else "Look-alike handle"
            "LINK_SHORTENER" -> if (language == AppLanguage.HI) "छोटा किया गया लिंक" else "Shortened link"
            "SUSPICIOUS_LINK" -> if (language == AppLanguage.HI) "संदिग्ध लिंक" else "Suspicious link"
            "KYC_PRETEXT" -> if (language == AppLanguage.HI) "KYC का बहाना" else "KYC pretext"
            "SUSPICIOUS_CONTEXT" -> if (language == AppLanguage.HI) "संदिग्ध संदर्भ" else "Suspicious context"
            "COMMUNITY_UNVERIFIED_REPORT" -> if (language == AppLanguage.HI) "सामुदायिक रिपोर्ट (अपुष्ट)" else "Community reports (unverified)"
            "OTP_PIN_REQUEST" -> if (language == AppLanguage.HI) "OTP / PIN माँगना" else "Asks for OTP or PIN"
            "REFUND_COLLECT_TRICK" -> if (language == AppLanguage.HI) "नकली रिफंड / कलेक्ट रिक्वेस्ट" else "Fake refund or collect request"
            "IMPERSONATION" -> if (language == AppLanguage.HI) "किसी संस्था का नाम लेकर धोखा" else "Impersonation"
            "REWARD_LURE" -> if (language == AppLanguage.HI) "इनाम / ऑफ़र का लालच" else "Reward or offer lure"
            "REMOTE_ACCESS_APP" -> if (language == AppLanguage.HI) "स्क्रीन-शेयर ऐप माँगना" else "Asks to install a screen-sharing app"
            "PAYMENT_PRESSURE" -> if (language == AppLanguage.HI) "तुरंत भुगतान का दबाव" else "Pressure to pay now"
            "ACCOUNT_THREAT" -> if (language == AppLanguage.HI) "खाता / कनेक्शन बंद करने की धमकी" else "Threat to block account or service"
            else -> ruleId.replace('_', ' ').lowercase().replaceFirstChar { it.uppercase() }
        }
    }
}
