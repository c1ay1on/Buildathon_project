package com.satarkpay.app.ui.screens.qr

import androidx.lifecycle.ViewModel
import androidx.lifecycle.ViewModelProvider
import androidx.lifecycle.viewModelScope
import com.satarkpay.app.di.AppContainer
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

data class QrScanUiState(
    val hasCapturedImage: Boolean = false,
    val selectedClaim: String = "Refund QR",
    val pastedMessage: String = "",
    val showScanFirst: Boolean = false,
    val networkError: String? = null,
    val isLoading: Boolean = false,
    val imageUri: String? = null,
    val decodedPayload: String? = null,
    val messageClaim: String = ""
)

class QrScanViewModel(
    private val container: AppContainer
) : ViewModel() {
    private val _uiState = MutableStateFlow(QrScanUiState())
    val uiState: StateFlow<QrScanUiState> = _uiState.asStateFlow()

    fun onQrFrameCaptured(imageBytes: ByteArray, payload: String?) {
        _uiState.update { it.copy(hasCapturedImage = true, decodedPayload = payload ?: "upi://pay?pa=merchant@okaxis&pn=Merchant") }
    }

    fun loadDemoRefundQr() {
        _uiState.update { it.copy(hasCapturedImage = true, decodedPayload = "upi://pay?pa=refund@paytm&pn=RefundCell", selectedClaim = "Refund QR") }
    }

    fun loadDemoUnreadableQr() {
        _uiState.update { it.copy(hasCapturedImage = true, decodedPayload = null, messageClaim = "Send ₹500 to claim prize") }
    }

    fun onClaimSelected(claim: String) {
        _uiState.update { it.copy(selectedClaim = claim) }
    }

    fun onPastedMessageChange(msg: String) {
        _uiState.update { it.copy(pastedMessage = msg) }
    }

    fun submitQrCheck(onResultReady: () -> Unit) {
        viewModelScope.launch {
            _uiState.update { it.copy(isLoading = true, networkError = null) }
            val state = _uiState.value
            val res = container.analysisRepository.analyzeQr(
                imageBytes = null,
                decodedPayload = state.decodedPayload,
                messageClaim = state.messageClaim.ifBlank { state.selectedClaim },
                pastedMessage = state.pastedMessage
            )
            _uiState.update { it.copy(isLoading = false) }
            when (res) {
                is com.satarkpay.app.data.repository.RepoResult.Success -> {
                    container.setCurrentAnalysis(res.data)
                    container.recordHistory(res.data)
                    onResultReady()
                }
                is com.satarkpay.app.data.repository.RepoResult.NetworkError -> {
                    _uiState.update { it.copy(networkError = res.message ?: "Network error") }
                }
                is com.satarkpay.app.data.repository.RepoResult.ApiError -> {
                    _uiState.update { it.copy(networkError = res.message ?: "API error") }
                }
            }
        }
    }

    class Factory(private val container: AppContainer) : ViewModelProvider.Factory {
        @Suppress("UNCHECKED_CAST")
        override fun <T : ViewModel> create(modelClass: Class<T>): T {
            return QrScanViewModel(container) as T
        }
    }
}
