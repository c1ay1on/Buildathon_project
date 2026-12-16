package com.satarkpay.app.ui.screens.message

import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.satarkpay.app.data.model.AppLanguage
import com.satarkpay.app.di.AppContainer
import com.satarkpay.app.ui.components.SatarkCard
import com.satarkpay.app.ui.components.SatarkPrimaryButton
import kotlinx.coroutines.launch

@Composable
fun MessageInputScreen(
    container: AppContainer,
    currentLanguage: AppLanguage,
    startWithVoice: Boolean,
    onResultReady: () -> Unit
) {
    var text by remember { mutableStateOf("") }
    var isLoading by remember { mutableStateOf(false) }
    var errorMsg by remember { mutableStateOf<String?>(null) }
    val scope = rememberCoroutineScope()

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        SatarkCard {
            Text("Paste suspicious message, SMS or WhatsApp text below:", style = MaterialTheme.typography.bodyMedium)
            Spacer(modifier = Modifier.height(12.dp))
            OutlinedTextField(
                value = text,
                onValueChange = { text = it; errorMsg = null },
                modifier = Modifier
                    .fillMaxWidth()
                    .height(160.dp),
                placeholder = { Text("e.g. Dear customer, your electricity will be disconnected...") }
            )
        }

        if (errorMsg != null) {
            Text(errorMsg!!, color = MaterialTheme.colorScheme.error)
        }

        SatarkPrimaryButton(
            text = if (isLoading) "Analyzing..." else "Analyze Message",
            onClick = {
                if (text.isBlank()) {
                    errorMsg = "Please enter a message"
                    return@SatarkPrimaryButton
                }
                scope.launch {
                    isLoading = true
                    val res = container.analysisRepository.analyzeText(text, currentLanguage.code)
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
                        else -> Unit
                    }
                }
            },
            enabled = !isLoading
        )
    }
}
