package com.satarkpay.app

import android.content.Context
import android.content.Intent
import android.content.res.Configuration
import android.net.Uri
import android.os.Build
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.LocalActivityResultRegistryOwner
import androidx.activity.compose.LocalOnBackPressedDispatcherOwner
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.platform.LocalContext
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.navigation.compose.rememberNavController
import com.satarkpay.app.data.model.AppLanguage
import com.satarkpay.app.data.model.CheckInputType
import com.satarkpay.app.data.model.QrDetails
import com.satarkpay.app.data.model.RedFlag
import com.satarkpay.app.data.model.RiskLevel
import com.satarkpay.app.service.SatarkFirebaseMessagingService
import com.satarkpay.app.ui.navigation.SatarkNavHost
import com.satarkpay.app.ui.navigation.SatarkRoute
import com.satarkpay.app.ui.theme.SatarkPayTheme
import kotlinx.coroutines.launch
import java.util.Locale

class MainActivity : ComponentActivity() {

    override fun onStart() {
        super.onStart()
        (application as SatarkPayApp).container.startFamilyPolling()
    }

    override fun onStop() {
        (application as SatarkPayApp).container.stopFamilyPolling()
        super.onStop()
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        handleIncomingIntent(intent)

        val container = (application as SatarkPayApp).container

        setContent {
            val language by container.settingsDataStore.languageFlow
                .collectAsStateWithLifecycle(initialValue = AppLanguage.EN)
            val scope = rememberCoroutineScope()
            val baseContext = LocalContext.current
            val activity = this@MainActivity

            val localizedContext = remember(baseContext, language) {
                createLocalizedContext(baseContext, language)
            }

            CompositionLocalProvider(
                LocalContext provides localizedContext,
                LocalActivityResultRegistryOwner provides activity,
                LocalOnBackPressedDispatcherOwner provides activity
            ) {
                SatarkPayTheme {
                    val navController = rememberNavController()
                    val pendingText by container.pendingSharedText.collectAsStateWithLifecycle()
                    val pendingImage by container.pendingSharedImageUri.collectAsStateWithLifecycle()
                    val pendingFamilyId by container.pendingFamilyAnalysisId.collectAsStateWithLifecycle()

                    LaunchedEffect(pendingText) {
                        if (!pendingText.isNullOrBlank()) {
                            navController.navigate(SatarkRoute.MessageInput.route) {
                                launchSingleTop = true
                            }
                        }
                    }

                    LaunchedEffect(pendingImage) {
                        if (!pendingImage.isNullOrBlank()) {
                            navController.navigate(SatarkRoute.ScreenshotInput.route) {
                                launchSingleTop = true
                            }
                        }
                    }

                    LaunchedEffect(pendingFamilyId) {
                        val id = pendingFamilyId
                        if (!id.isNullOrBlank()) {
                            val match = container.familyAlerts.value.firstOrNull {
                                it.sharedAnalysis.analysisId == id
                            }?.sharedAnalysis
                            val fallback = com.satarkpay.app.data.model.AnalysisPresentation(
                                analysisId = id,
                                inputType = CheckInputType.QR,
                                inputChipLabelEn = "Refund QR",
                                inputChipLabelHi = "रिफंड QR",
                                status = "completed",
                                riskScore = 94,
                                riskLevel = RiskLevel.HIGH,
                                scamType = "QR_REFUND_DIRECTION_MISMATCH",
                                redFlags = listOf(
                                    RedFlag("DIRECTION_MISMATCH", "sends ₹4,999", 40, "direction_mismatch"),
                                    RedFlag("LOOKALIKE_HANDLE", "sbi-kyc-update@ybl", 39, "lookalike_handle"),
                                    RedFlag("URGENT_THREAT", "disconnected tonight", 15, "urgent_deadline")
                                ),
                                actionEn = "Do not pay with this QR. Banks never ask this.",
                                actionHi = "इस QR से भुगतान न करें। बैंक कभी ऐसा नहीं कहते।",
                                disclaimer = "This is a heuristic check, not proof of fraud or safety.",
                                processingMs = 50,
                                qrDetails = QrDetails(
                                    decodeStatus = "decoded",
                                    payloadType = "upi_payment",
                                    payeeVpa = "sbi-kyc-update@ybl",
                                    payeeName = "S B Refund Desk",
                                    amount = 4999.0,
                                    direction = "PAYMENT_REQUEST",
                                    claimMismatch = true,
                                    messageClaim = "receive_refund"
                                ),
                                suggestedSafePayCategory = "electricity_bill",
                                isReadOnlyShared = true
                            )
                            container.setPendingFamilyAnalysisId(null)
                            // Real alerts open their shared result; the canned one is only for the demo alert.
                            val toShow = match ?: fallback.takeIf { id == "family-shared-qr-94" }
                            if (toShow != null) {
                                container.setCurrentAnalysis(toShow)
                                navController.navigate(SatarkRoute.Result.route) { launchSingleTop = true }
                            } else {
                                navController.navigate(SatarkRoute.Family.route) { launchSingleTop = true }
                            }
                        }
                    }

                    SatarkNavHost(
                        navController = navController,
                        container = container,
                        currentLanguage = language,
                        onLanguageChange = { newLang ->
                            scope.launch {
                                container.settingsDataStore.setLanguage(newLang)
                            }
                        }
                    )
                }
            }
        }
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        handleIncomingIntent(intent)
    }

    private fun handleIncomingIntent(intent: Intent?) {
        if (intent == null) return
        val container = (application as SatarkPayApp).container
        val familyId = intent.getStringExtra(SatarkFirebaseMessagingService.EXTRA_FAMILY_ANALYSIS_ID)
        if (!familyId.isNullOrBlank()) {
            container.setPendingFamilyAnalysisId(familyId)
            return
        }
        when (intent.action) {
            Intent.ACTION_SEND -> {
                val type = intent.type.orEmpty()
                if (type.startsWith("text/")) {
                    val sharedText = intent.getStringExtra(Intent.EXTRA_TEXT)
                    if (!sharedText.isNullOrBlank()) {
                        container.setPendingSharedText(sharedText)
                    }
                } else if (type.startsWith("image/")) {
                    val imageUri: Uri? = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                        intent.getParcelableExtra(Intent.EXTRA_STREAM, Uri::class.java)
                    } else {
                        @Suppress("DEPRECATION")
                        intent.getParcelableExtra(Intent.EXTRA_STREAM)
                    }
                    if (imageUri != null) {
                        container.setPendingSharedImageUri(imageUri.toString())
                    }
                }
            }
        }
    }

    private fun createLocalizedContext(base: Context, language: AppLanguage): Context {
        val locale = if (language == AppLanguage.HI) Locale("hi", "IN") else Locale("en", "IN")
        Locale.setDefault(locale)
        val config = Configuration(base.resources.configuration)
        config.setLocale(locale)
        return base.createConfigurationContext(config)
    }
}
