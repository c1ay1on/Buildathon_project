package com.satarkpay.app.ui.screens.screenshot

import android.net.Uri
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.composables.icons.lucide.Image
import com.composables.icons.lucide.Lucide
import com.satarkpay.app.data.model.AppLanguage
import com.satarkpay.app.di.AppContainer
import com.satarkpay.app.ui.components.SatarkCard
import com.satarkpay.app.ui.components.SatarkPrimaryButton
import kotlinx.coroutines.launch

@Composable
fun ScreenshotScreen(
    container: AppContainer,
    currentLanguage: AppLanguage,
    onResultReady: () -> Unit
) {
    val context = LocalContext.current
    val vm = remember { ScreenshotViewModel(container) }
    val uiState by vm.uiState.collectAsStateWithLifecycle()
    val scope = rememberCoroutineScope()
    var errorMsg by remember { mutableStateOf<String?>(null) }

    val imagePickerLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.GetContent()
    ) { uri: Uri? ->
        if (uri != null) {
            vm.onImageSelected(context, uri)
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        SatarkCard {
            Text("Select or load a screenshot of a suspicious chat, payment app or bill.", style = MaterialTheme.typography.bodyMedium)
            Spacer(modifier = Modifier.height(16.dp))
            SatarkPrimaryButton(
                text = "Pick Screenshot",
                onClick = { imagePickerLauncher.launch("image/*") },
                icon = Lucide.Image
            )
            Spacer(modifier = Modifier.height(8.dp))
            TextButton(onClick = { vm.loadDemoSample() }) {
                Text("Load Demo Sample")
            }
        }

        if (uiState.detectedText.isNotBlank()) {
            SatarkCard {
                Text("Extracted Text:", style = MaterialTheme.typography.labelMedium)
                Spacer(modifier = Modifier.height(8.dp))
                OutlinedTextField(
                    value = uiState.detectedText,
                    onValueChange = { vm.onDetectedTextChange(it) },
                    modifier = Modifier.fillMaxWidth().height(120.dp)
                )
            }

            SatarkPrimaryButton(
                text = if (uiState.isChecking) "Analyzing..." else "Analyze Screenshot",
                onClick = {
                    scope.launch {
                        val res = container.analysisRepository.analyzeScreenshotText(uiState.detectedText, currentLanguage.code)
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
                }
            )
        }

        if (errorMsg != null) {
            Text(errorMsg!!, color = MaterialTheme.colorScheme.error)
        }
    }
}
