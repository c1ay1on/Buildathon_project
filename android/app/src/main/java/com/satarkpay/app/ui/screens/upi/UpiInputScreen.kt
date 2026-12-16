package com.satarkpay.app.ui.screens.upi

import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.satarkpay.app.di.AppContainer
import com.satarkpay.app.ui.components.SatarkCard
import com.satarkpay.app.ui.components.SatarkPrimaryButton
import kotlinx.coroutines.launch

@Composable
fun UpiInputScreen(
    container: AppContainer,
    onResultReady: () -> Unit
) {
    var upiId by remember { mutableStateOf("") }
    var amount by remember { mutableStateOf("") }
    var note by remember { mutableStateOf("") }
    var org by remember { mutableStateOf("") }
    var errorMsg by remember { mutableStateOf<String?>(null) }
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
                value = upiId,
                onValueChange = { upiId = it; errorMsg = null },
                label = { Text("UPI ID (e.g. scammer@okaxis)") },
                modifier = Modifier.fillMaxWidth()
            )
            Spacer(modifier = Modifier.height(12.dp))
            OutlinedTextField(
                value = org,
                onValueChange = { org = it },
                label = { Text("Claimed Organisation (optional)") },
                modifier = Modifier.fillMaxWidth()
            )
            Spacer(modifier = Modifier.height(12.dp))
            OutlinedTextField(
                value = amount,
                onValueChange = { amount = it },
                label = { Text("Amount ₹ (optional)") },
                modifier = Modifier.fillMaxWidth()
            )
        }

        if (errorMsg != null) {
            Text(errorMsg!!, color = MaterialTheme.colorScheme.error)
        }

        SatarkPrimaryButton(
            text = if (isLoading) "Checking..." else "Verify UPI ID",
            onClick = {
                if (upiId.isBlank()) {
                    errorMsg = "Please enter a UPI ID"
                    return@SatarkPrimaryButton
                }
                scope.launch {
                    isLoading = true
                    val amtDouble = amount.toDoubleOrNull()
                    val res = container.analysisRepository.analyzeUpi(upiId, amtDouble, note.takeIf { it.isNotBlank() }, org.takeIf { it.isNotBlank() })
                    isLoading = false
                    when (res) {
                        is com.satarkpay.app.data.repository.RepoResult.Success -> {
                            container.setCurrentAnalysis(res.data)
                            container.recordHistory(res.data)
                            onResultReady()
                        }
                        is com.satarkpay.app.data.repository.RepoResult.NetworkError -> {
                            errorMsg = res.message ?: "Network error"
                        }
                        is com.satarkpay.app.data.repository.RepoResult.ApiError -> {
                            errorMsg = res.message ?: "API error"
                        }
                    }
                }
            },
            enabled = !isLoading
        )
    }
}
