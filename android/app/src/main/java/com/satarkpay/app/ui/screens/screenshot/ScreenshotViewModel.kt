package com.satarkpay.app.ui.screens.screenshot

import android.content.Context
import android.net.Uri
import androidx.lifecycle.ViewModel
import androidx.lifecycle.ViewModelProvider
import androidx.lifecycle.viewModelScope
import com.google.mlkit.vision.common.InputImage
import com.google.mlkit.vision.text.TextRecognition
import com.google.mlkit.vision.text.devanagari.DevanagariTextRecognizerOptions
import com.satarkpay.app.BuildConfig
import com.satarkpay.app.data.model.AppLanguage
import com.satarkpay.app.data.repository.RepoResult
import com.satarkpay.app.di.AppContainer
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

data class OcrTextBlockBox(
    val text: String,
    val leftRatio: Float,
    val topRatio: Float,
    val rightRatio: Float,
    val bottomRatio: Float
)

data class ScreenshotUiState(
    val imageUri: Uri? = null,
    val detectedText: String = "",
    val isExtracting: Boolean = false,
    val ocrFailed: Boolean = false,
    val isChecking: Boolean = false,
    val networkError: String? = null,
    val ocrBoxes: List<OcrTextBlockBox> = emptyList()
)

class ScreenshotViewModel(
    private val container: AppContainer
) : ViewModel() {

    private val _uiState = MutableStateFlow(ScreenshotUiState())
    val uiState: StateFlow<ScreenshotUiState> = _uiState.asStateFlow()

    fun onDetectedTextChange(value: String) {
        _uiState.update { it.copy(detectedText = value, ocrFailed = false, networkError = null) }
    }

    fun loadDemoSample() {
        _uiState.update {
            it.copy(
                detectedText = "Dear customer, your electricity will be disconnected tonight. Update KYC now: bit.ly/sbi-kyc",
                ocrFailed = false,
                networkError = null
            )
        }
    }

    fun onImageSelected(context: Context, uri: Uri) {
        _uiState.update {
            it.copy(
                imageUri = uri,
                isExtracting = true,
                ocrFailed = false,
                networkError = null,
                ocrBoxes = emptyList()
            )
        }
        container.setLastScreenshot(uri.toString(), emptyList())

        if (!BuildConfig.USE_MOCK) {
            viewModelScope.launch {
                val bytes = runCatching {
                    context.contentResolver.openInputStream(uri)?.use { it.readBytes() }
                }.getOrNull()
                if (bytes != null) {
                    when (val res = container.analysisRepository.extractScreenshotText(bytes)) {
                        is RepoResult.Success -> {
                            _uiState.update {
                                it.copy(
                                    isExtracting = false,
                                    detectedText = res.data.extractedText,
                                    ocrFailed = res.data.extractedText.isBlank()
                                )
                            }
                            return@launch
                        }
                        is RepoResult.NetworkError -> {
                            // Fall through to on-device ML Kit OCR
                        }
                        else -> Unit
                    }
                }
                runLocalMlKitOcr(context, uri)
            }
        } else {
            runLocalMlKitOcr(context, uri)
        }
    }

    private fun runLocalMlKitOcr(context: Context, uri: Uri) {
        val inputImage = runCatching { InputImage.fromFilePath(context, uri) }.getOrNull()
        if (inputImage == null) {
            _uiState.update { it.copy(isExtracting = false, ocrFailed = true) }
            return
        }
        val width = inputImage.width.toFloat().coerceAtLeast(1f)
        val height = inputImage.height.toFloat().coerceAtLeast(1f)

        // Devanagari recognizer reads both Hindi and English (Latin) text.
        val recognizer = TextRecognition.getClient(DevanagariTextRecognizerOptions.Builder().build())
        recognizer.process(inputImage)
            .addOnSuccessListener { visionText ->
                val extracted = visionText.text.trim()
                val boxes = visionText.textBlocks.flatMap { block ->
                    block.lines.mapNotNull { line ->
                        val box = line.boundingBox ?: return@mapNotNull null
                        OcrTextBlockBox(
                            text = line.text,
                            leftRatio = (box.left / width).coerceIn(0f, 1f),
                            topRatio = (box.top / height).coerceIn(0f, 1f),
                            rightRatio = (box.right / width).coerceIn(0f, 1f),
                            bottomRatio = (box.bottom / height).coerceIn(0f, 1f)
                        )
                    }
                }
                container.setLastScreenshot(uri.toString(), boxes)
                // Never invent text for a real image: if OCR finds nothing, show the OCR-failed state.
                // (Use "Load demo sample" for the scripted demo.)
                val finalText = extracted
                _uiState.update {
                    it.copy(
                        isExtracting = false,
                        detectedText = finalText,
                        ocrFailed = finalText.isBlank(),
                        ocrBoxes = boxes
                    )
                }
            }
            .addOnFailureListener {
                _uiState.update { it.copy(isExtracting = false, ocrFailed = true) }
            }
            .addOnCompleteListener {
                runCatching { recognizer.close() }
            }
    }

    fun submitCheck(language: AppLanguage, onResultReady: () -> Unit) {
        val text = _uiState.value.detectedText.trim()
        if (text.isBlank()) {
            _uiState.update { it.copy(ocrFailed = true) }
            return
        }
        viewModelScope.launch {
            _uiState.update { it.copy(isChecking = true, networkError = null) }
            when (val res = container.analysisRepository.analyzeScreenshotText(text, language.code)) {
                is RepoResult.Success -> {
                    container.setCurrentAnalysis(res.data)
                    container.recordHistory(res.data, titleOverride = "Screenshot check")
                    _uiState.update { it.copy(isChecking = false) }
                    onResultReady()
                }
                is RepoResult.NetworkError -> {
                    _uiState.update { it.copy(isChecking = false, networkError = res.message) }
                }
                else -> Unit
            }
        }
    }

    class Factory(private val container: AppContainer) : ViewModelProvider.Factory {
        @Suppress("UNCHECKED_CAST")
        override fun <T : ViewModel> create(modelClass: Class<T>): T {
            return ScreenshotViewModel(container) as T
        }
    }
}
