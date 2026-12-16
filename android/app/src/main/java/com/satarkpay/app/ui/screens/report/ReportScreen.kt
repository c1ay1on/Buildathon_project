package com.satarkpay.app.ui.screens.report

import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.satarkpay.app.data.model.ReportRequestDto
import com.satarkpay.app.di.AppContainer
import com.satarkpay.app.ui.components.SatarkCard
import com.satarkpay.app.ui.components.SatarkPrimaryButton
import kotlinx.coroutines.launch

@Composable
fun ReportScreen(
    container: AppContainer,
    onReportSubmitted: () -> Unit
) {
    val prefillType by container.prefillReportType.collectAsStateWithLifecycle()
    val prefillValue by container.prefillReportValue.collectAsStateWithLifecycle()
    var indicatorValue by remember { mutableStateOf(prefillValue) }
    var description by remember { mutableStateOf("") }
    var isLoading by remember { mutableStateOf(false) }
    val scope = rememberCoroutineScope()

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        SatarkCard {
            OutlinedTextField(
                value = indicatorValue,
                onValueChange = { indicatorValue = it },
                label = { Text("Indicator Value (UPI / Phone / Link)") },
                modifier = Modifier.fillMaxWidth()
            )
            Spacer(modifier = Modifier.height(12.dp))
            OutlinedTextField(
                value = description,
                onValueChange = { description = it },
                label = { Text("Description / Details") },
                modifier = Modifier.fillMaxWidth().height(100.dp)
            )
        }

        SatarkPrimaryButton(
            text = if (isLoading) "Submitting..." else "Submit Report",
            onClick = {
                scope.launch {
                    isLoading = true
                    container.reportRepository.submitReport(
                        ReportRequestDto(
                            indicatorType = prefillType,
                            indicatorValue = indicatorValue,
                            category = "Scam",
                            description = description,
                            consentToShare = true
                        )
                    )
                    isLoading = false
                    onReportSubmitted()
                }
            },
            enabled = !isLoading && indicatorValue.isNotBlank()
        )
    }
}

@Composable
fun ReportSuccessScreen(
    onBackToCheck: () -> Unit
) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(24.dp),
        verticalArrangement = Arrangement.Center,
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Text("Thank you!", style = MaterialTheme.typography.headlineMedium)
        Spacer(modifier = Modifier.height(8.dp))
        Text("Your report has been submitted to help protect the community.", style = MaterialTheme.typography.bodyMedium)
        Spacer(modifier = Modifier.height(24.dp))
        SatarkPrimaryButton(text = "Back to Home", onClick = onBackToCheck)
    }
}
