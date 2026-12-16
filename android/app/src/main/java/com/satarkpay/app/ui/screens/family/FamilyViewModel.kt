package com.satarkpay.app.ui.screens.family

import androidx.lifecycle.ViewModel
import androidx.lifecycle.ViewModelProvider
import androidx.lifecycle.viewModelScope
import com.satarkpay.app.data.model.FamilyAlert
import com.satarkpay.app.di.AppContainer
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

data class FamilyUiState(
    val createdCode: String? = null,
    val members: List<String> = emptyList(),
    val isLoading: Boolean = false,
    val error: String? = null
)

class FamilyViewModel(
    private val container: AppContainer
) : ViewModel() {
    private val _uiState = MutableStateFlow(FamilyUiState())
    val uiState: StateFlow<FamilyUiState> = _uiState.asStateFlow()

    fun setAutoShare(enabled: Boolean) {
        viewModelScope.launch {
            container.settingsDataStore.setAutoShareFamily(enabled)
        }
    }

    fun createFamily(name: String = "Me") {
        viewModelScope.launch {
            _uiState.update { it.copy(isLoading = true) }
            when (val res = container.familyRepository.createFamily(name)) {
                is com.satarkpay.app.data.repository.RepoResult.Success -> {
                    val (code, mems) = res.data
                    container.settingsDataStore.saveFamilyGroup(code, mems)
                    _uiState.update { it.copy(createdCode = code, members = mems, isLoading = false) }
                }
                else -> _uiState.update { it.copy(isLoading = false, error = "Failed to create family") }
            }
        }
    }

    fun joinFamily(code: String, name: String) {
        viewModelScope.launch {
            _uiState.update { it.copy(isLoading = true) }
            when (val res = container.familyRepository.joinFamily(code, name)) {
                is com.satarkpay.app.data.repository.RepoResult.Success -> {
                    val (c, mems) = res.data
                    container.settingsDataStore.saveFamilyGroup(c, mems)
                    _uiState.update { it.copy(createdCode = c, members = mems, isLoading = false) }
                }
                else -> _uiState.update { it.copy(isLoading = false, error = "Failed to join family") }
            }
        }
    }

    fun buildDemoAlert(): FamilyAlert {
        val analysis = com.satarkpay.app.data.model.AnalysisPresentation(
            analysisId = "demo-${System.currentTimeMillis()}",
            inputType = com.satarkpay.app.data.model.CheckInputType.QR,
            inputChipLabelEn = "Refund QR",
            inputChipLabelHi = "रिफंड QR",
            status = "flagged",
            riskScore = 85,
            riskLevel = com.satarkpay.app.data.model.RiskLevel.HIGH,
            scamType = "Fake Refund",
            redFlags = emptyList(),
            actionEn = "Do not pay",
            actionHi = "भुगतान न करें",
            disclaimer = "",
            processingMs = 100
        )
        return FamilyAlert(
            id = "alert-${System.currentTimeMillis()}",
            title = "Family Shield – High risk",
            summaryEn = "A family member checked a Refund QR. Score 85/100. Recommended: Do not pay.",
            summaryHi = "परिवार के सदस्य ने एक रिफंड QR की जाँच की। स्कोर 85/100।",
            score = 85,
            timestampLabel = "now",
            sharedAnalysis = analysis
        )
    }

    class Factory(private val container: AppContainer) : ViewModelProvider.Factory {
        @Suppress("UNCHECKED_CAST")
        override fun <T : ViewModel> create(modelClass: Class<T>): T {
            return FamilyViewModel(container) as T
        }
    }
}
