package com.satarkpay.app.ui.navigation

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import androidx.navigation.NavHostController
import androidx.navigation.NavType
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.navArgument
import com.satarkpay.app.R
import com.satarkpay.app.data.model.AppLanguage
import com.satarkpay.app.di.AppContainer
import com.satarkpay.app.ui.components.SatarkBottomBar
import com.satarkpay.app.ui.components.SatarkCard
import com.satarkpay.app.ui.components.SatarkTopBar
import com.satarkpay.app.ui.screens.alreadypaid.AlreadyPaidScreen
import com.satarkpay.app.ui.screens.ask.AskSatarkPayScreen
import com.satarkpay.app.ui.screens.family.FamilyScreen
import com.satarkpay.app.ui.screens.home.HomeScreen
import com.satarkpay.app.ui.screens.message.MessageInputScreen
import com.satarkpay.app.ui.screens.preview.PaymentPreviewScreen
import com.satarkpay.app.ui.screens.qr.QrScanScreen
import com.satarkpay.app.ui.screens.report.ReportScreen
import com.satarkpay.app.ui.screens.report.ReportSuccessScreen
import com.satarkpay.app.ui.screens.result.ResultScreen
import com.satarkpay.app.ui.screens.safepay.SafePayScreen
import com.satarkpay.app.ui.screens.screenshot.ScreenshotScreen
import com.satarkpay.app.ui.screens.settings.SettingsScreen
import com.satarkpay.app.ui.screens.upi.UpiInputScreen
import com.satarkpay.app.ui.theme.SatarkColors

@Composable
fun SatarkNavHost(
    navController: NavHostController,
    container: AppContainer,
    currentLanguage: AppLanguage,
    onLanguageChange: (AppLanguage) -> Unit
) {
    val navBackStackEntry by navController.currentBackStackEntryAsState()
    val currentRoute = navBackStackEntry?.destination?.route
    val isTopLevelTab = currentRoute in SatarkRoute.tabRoutes

    fun navigateToTab(route: String) {
        if (route != currentRoute) {
            navController.navigate(route) {
                popUpTo(SatarkRoute.Home.route) { saveState = true }
                launchSingleTop = true
                restoreState = true
            }
        }
    }

    Scaffold(
        containerColor = SatarkColors.Background,
        topBar = {
            SatarkTopBar(
                showBack = !isTopLevelTab,
                onBackClick = { navController.popBackStack() },
                currentLanguage = currentLanguage,
                onLanguageChange = onLanguageChange,
                onSettingsClick = {
                    if (currentRoute != SatarkRoute.Settings.route) {
                        navController.navigate(SatarkRoute.Settings.route)
                    }
                }
            )
        },
        bottomBar = {
            if (isTopLevelTab) {
                SatarkBottomBar(
                    currentRoute = currentRoute,
                    onNavigate = { targetRoute -> navigateToTab(targetRoute) }
                )
            }
        }
    ) { innerPadding ->
        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(SatarkColors.Background)
                .padding(innerPadding)
        ) {
            NavHost(
                navController = navController,
                startDestination = SatarkRoute.Home.route
            ) {
                composable(SatarkRoute.Home.route) {
                    HomeScreen(
                        container = container,
                        onOpenMessage = { navController.navigate("${SatarkRoute.MessageInput.route}?voice=false") },
                        onOpenScreenshot = { navController.navigate(SatarkRoute.ScreenshotInput.route) },
                        onOpenQr = { navController.navigate(SatarkRoute.QrScan.route) },
                        onOpenUpi = { navController.navigate(SatarkRoute.UpiInput.route) },
                        onOpenSpeakMessage = { navController.navigate("${SatarkRoute.MessageInput.route}?voice=true") },
                        onOpenAlreadyPaid = { navController.navigate(SatarkRoute.AlreadyPaid.route) },
                        onOpenSafePay = { navigateToTab(SatarkRoute.SafePay.route) },
                        onOpenRecentCheck = { saved ->
                            container.setCurrentAnalysis(saved)
                            navController.navigate(SatarkRoute.Result.route)
                        }
                    )
                }

                composable(
                    route = "${SatarkRoute.MessageInput.route}?voice={voice}",
                    arguments = listOf(navArgument("voice") {
                        type = NavType.BoolType
                        defaultValue = false
                    })
                ) { entry ->
                    val startWithVoice = entry.arguments?.getBoolean("voice") ?: false
                    MessageInputScreen(
                        container = container,
                        currentLanguage = currentLanguage,
                        startWithVoice = startWithVoice,
                        onResultReady = { navController.navigate(SatarkRoute.Result.route) }
                    )
                }

                composable(SatarkRoute.MessageInput.route) {
                    MessageInputScreen(
                        container = container,
                        currentLanguage = currentLanguage,
                        startWithVoice = false,
                        onResultReady = { navController.navigate(SatarkRoute.Result.route) }
                    )
                }

                composable(SatarkRoute.Result.route) {
                    ResultScreen(
                        container = container,
                        currentLanguage = currentLanguage,
                        onOpenSafePay = { cat ->
                            if (!cat.isNullOrBlank()) {
                                container.setSafePayCategory(cat)
                            }
                            navigateToTab(SatarkRoute.SafePay.route)
                        },
                        onOpenPaymentPreview = { navController.navigate(SatarkRoute.PaymentPreview.route) },
                        onOpenReport = { navigateToTab(SatarkRoute.Report.route) },
                        onOpenAsk = { navController.navigate(SatarkRoute.AskSatarkPay.route) },
                        onScanAgainQr = {
                            navController.popBackStack(SatarkRoute.QrScan.route, inclusive = false)
                        },
                        onSharedToFamily = { navigateToTab(SatarkRoute.Family.route) },
                        onCheckAnother = {
                            navController.popBackStack(SatarkRoute.Home.route, inclusive = false)
                        }
                    )
                }

                composable(SatarkRoute.SafePay.route) {
                    SafePayScreen(
                        container = container,
                        currentLanguage = currentLanguage
                    )
                }
                composable(SatarkRoute.Report.route) {
                    ReportScreen(
                        container = container,
                        onReportSubmitted = { navController.navigate(SatarkRoute.ReportSuccess.route) }
                    )
                }
                composable(SatarkRoute.Family.route) {
                    FamilyScreen(
                        container = container,
                        currentLanguage = currentLanguage,
                        onOpenSharedResult = { navController.navigate(SatarkRoute.Result.route) }
                    )
                }
                composable(SatarkRoute.UpiInput.route) {
                    UpiInputScreen(
                        container = container,
                        onResultReady = { navController.navigate(SatarkRoute.Result.route) }
                    )
                }
                composable(SatarkRoute.QrScan.route) {
                    QrScanScreen(
                        container = container,
                        onResultReady = { navController.navigate(SatarkRoute.Result.route) }
                    )
                }
                composable(SatarkRoute.ScreenshotInput.route) {
                    ScreenshotScreen(
                        container = container,
                        currentLanguage = currentLanguage,
                        onResultReady = { navController.navigate(SatarkRoute.Result.route) }
                    )
                }
                composable(SatarkRoute.PaymentPreview.route) {
                    PaymentPreviewScreen(
                        container = container,
                        onCancel = { navController.popBackStack() }
                    )
                }
                composable(SatarkRoute.ReportSuccess.route) {
                    ReportSuccessScreen(
                        onBackToCheck = {
                            navController.popBackStack(SatarkRoute.Home.route, inclusive = false)
                            navigateToTab(SatarkRoute.Home.route)
                        }
                    )
                }
                composable(SatarkRoute.AlreadyPaid.route) {
                    AlreadyPaidScreen()
                }
                composable(SatarkRoute.AskSatarkPay.route) {
                    AskSatarkPayScreen(
                        container = container,
                        currentLanguage = currentLanguage,
                        onOpenSafePay = { cat ->
                            if (!cat.isNullOrBlank()) {
                                container.setSafePayCategory(cat)
                            }
                            navigateToTab(SatarkRoute.SafePay.route)
                        }
                    )
                }
                composable(SatarkRoute.Settings.route) {
                    SettingsScreen(
                        container = container,
                        currentLanguage = currentLanguage,
                        onLanguageChange = onLanguageChange
                    )
                }
            }
        }
    }
}

@Composable
private fun PlaceholderScreen(title: String, subtitle: String) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        Text(text = title, style = MaterialTheme.typography.headlineLarge)
        SatarkCard {
            Text(text = subtitle, style = MaterialTheme.typography.bodyLarge)
        }
    }
}
