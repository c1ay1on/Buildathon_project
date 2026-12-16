package com.satarkpay.app.ui.navigation

sealed class SatarkRoute(val route: String) {
    object Home : SatarkRoute("home")
    object MessageInput : SatarkRoute("message_input")
    object ScreenshotInput : SatarkRoute("screenshot_input")
    object QrScan : SatarkRoute("qr_scan")
    object UpiInput : SatarkRoute("upi_input")
    object AlreadyPaid : SatarkRoute("already_paid")
    object SafePay : SatarkRoute("safe_pay")
    object Result : SatarkRoute("result")
    object Report : SatarkRoute("report")
    object ReportSuccess : SatarkRoute("report_success")
    object Family : SatarkRoute("family")
    object PaymentPreview : SatarkRoute("payment_preview")
    object AskSatarkPay : SatarkRoute("ask_satarkpay")
    object Settings : SatarkRoute("settings")

    companion object {
        val tabRoutes = setOf(
            Home.route,
            SafePay.route,
            Report.route,
            Family.route,
            Settings.route
        )
    }
}
