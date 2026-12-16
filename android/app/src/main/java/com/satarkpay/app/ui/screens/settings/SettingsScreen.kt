package com.satarkpay.app.ui.screens.settings

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.defaultMinSize
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.composables.icons.lucide.Lucide
import com.composables.icons.lucide.Trash2
import com.satarkpay.app.R
import com.satarkpay.app.data.model.AppLanguage
import com.satarkpay.app.di.AppContainer
import com.satarkpay.app.ui.components.SatarkCard
import com.satarkpay.app.ui.components.SatarkOutlinedButton
import com.satarkpay.app.ui.theme.SatarkColors
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import kotlinx.coroutines.launch

@Composable
fun SettingsScreen(
    container: AppContainer,
    currentLanguage: AppLanguage,
    onLanguageChange: (AppLanguage) -> Unit
) {
    val scope = rememberCoroutineScope()
    var historyCleared by remember { mutableStateOf(false) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        Text(
            text = stringResource(R.string.settings_title),
            style = MaterialTheme.typography.headlineLarge
        )

        // AI (Groq) status + optional key typed on this phone (for examiners / testers)
        val savedKey by container.settingsDataStore.groqKeyFlow.collectAsStateWithLifecycle(initialValue = "")
        val demoData by container.settingsDataStore.demoDataFlow.collectAsStateWithLifecycle(initialValue = true)
        var keyInput by remember { mutableStateOf("") }
        val isHi = currentLanguage == AppLanguage.HI
        val aiOn = savedKey.isNotBlank() || com.satarkpay.app.BuildConfig.GROQ_API_KEY.isNotBlank()
        SatarkCard(contentPadding = PaddingValues(16.dp)) {
            Text(
                text = if (isHi) "AI जाँच" else "AI checks",
                style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold)
            )
            Text(
                text = when {
                    savedKey.isNotBlank() -> if (isHi) "चालू: इस फ़ोन पर सेव की गई Groq key" else "On: using the Groq key saved on this phone"
                    aiOn -> if (isHi) "चालू: ऐप में शामिल Groq key" else "On: using the Groq key built into this app"
                    else -> if (isHi) "बंद। नीचे अपनी Groq key डालें। नियम-आधारित जाँच फिर भी चलती है।" else "Off. Paste a Groq key below. Rule-based checks still work."
                } + " (${com.satarkpay.app.BuildConfig.GROQ_MODEL})",
                style = MaterialTheme.typography.bodyLarge
            )
            androidx.compose.material3.OutlinedTextField(
                value = keyInput,
                onValueChange = { keyInput = it.trim() },
                label = { Text(if (isHi) "Groq API key (gsk_...)" else "Groq API key (gsk_...)") },
                singleLine = true,
                visualTransformation = androidx.compose.ui.text.input.PasswordVisualTransformation(),
                modifier = Modifier.fillMaxWidth().padding(top = 8.dp)
            )
            androidx.compose.foundation.layout.Row(
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                modifier = Modifier.padding(top = 8.dp)
            ) {
                androidx.compose.material3.TextButton(
                    enabled = keyInput.startsWith("gsk_") && keyInput.length > 20,
                    onClick = {
                        scope.launch { container.settingsDataStore.setGroqKey(keyInput) }
                        keyInput = ""
                    }
                ) { Text(if (isHi) "Key सेव करें" else "Save key") }
                if (savedKey.isNotBlank()) {
                    androidx.compose.material3.TextButton(
                        onClick = { scope.launch { container.settingsDataStore.setGroqKey("") } }
                    ) { Text(if (isHi) "Key हटाएँ" else "Remove key") }
                }
            }
            Text(
                text = if (isHi) "Key केवल इसी फ़ोन पर रहती है और कहीं भेजी नहीं जाती, सिवाय Groq के।"
                else "The key stays on this phone and is only sent to Groq.",
                style = MaterialTheme.typography.bodySmall
            )
        }

        // Demo data switch
        SatarkCard(contentPadding = PaddingValues(16.dp)) {
            androidx.compose.foundation.layout.Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = androidx.compose.ui.Alignment.CenterVertically
            ) {
                Column(modifier = Modifier.weight(1f).padding(end = 12.dp)) {
                    Text(
                        text = if (isHi) "डेमो डेटा दिखाएँ" else "Show demo data",
                        style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold)
                    )
                    Text(
                        text = if (isHi) "नमूना जाँचें, डेमो परिवार सदस्य और सिम्युलेटेड अलर्ट" else "Sample recent checks, demo family member and simulated alert",
                        style = MaterialTheme.typography.bodySmall
                    )
                }
                androidx.compose.material3.Switch(
                    checked = demoData,
                    onCheckedChange = { enabled -> scope.launch { container.setDemoData(enabled) } }
                )
            }
        }

        SatarkCard(contentPadding = PaddingValues(16.dp)) {
            Text(
                text = if (currentLanguage == AppLanguage.HI) "AI जाँच" else "AI checks",
                style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold)
            )
            Text(
                text = if (container.isAiEnabled) {
                    if (currentLanguage == AppLanguage.HI) "चालू (Groq · ${com.satarkpay.app.BuildConfig.GROQ_MODEL})"
                    else "On (Groq · ${com.satarkpay.app.BuildConfig.GROQ_MODEL})"
                } else {
                    if (currentLanguage == AppLanguage.HI) "बंद: local.properties में GROQ_API_KEY जोड़ें। अभी केवल नियम-आधारित जाँच चल रही है।"
                    else "Off: add GROQ_API_KEY to local.properties. Rule-based checks still work."
                },
                style = MaterialTheme.typography.bodyLarge
            )
        }

        SatarkCard(contentPadding = PaddingValues(16.dp)) {
            Text(
                text = stringResource(R.string.settings_language),
                style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold)
            )
            Spacer(modifier = Modifier.height(10.dp))
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                LanguageChoiceChip(
                    label = "English",
                    selected = currentLanguage == AppLanguage.EN,
                    onClick = { onLanguageChange(AppLanguage.EN) },
                    modifier = Modifier.weight(1f)
                )
                LanguageChoiceChip(
                    label = "हिन्दी",
                    selected = currentLanguage == AppLanguage.HI,
                    onClick = { onLanguageChange(AppLanguage.HI) },
                    modifier = Modifier.weight(1f)
                )
            }
        }

        SatarkOutlinedButton(
            text = stringResource(R.string.settings_clear_history),
            icon = Lucide.Trash2,
            onClick = {
                scope.launch {
                    container.historyDataStore.clearHistory()
                    historyCleared = true
                }
            }
        )

        if (historyCleared) {
            SatarkCard(containerColor = SatarkColors.InfoCardBg) {
                Text(
                    text = stringResource(R.string.settings_history_cleared),
                    color = SatarkColors.Navy,
                    fontWeight = FontWeight.Medium
                )
            }
        }

        SatarkCard(contentPadding = PaddingValues(18.dp)) {
            Text(
                text = stringResource(R.string.settings_about_title),
                style = MaterialTheme.typography.titleLarge.copy(
                    color = SatarkColors.Navy,
                    fontWeight = FontWeight.Bold
                )
            )
            Spacer(modifier = Modifier.height(6.dp))
            Text(
                text = stringResource(R.string.settings_about_tagline),
                style = MaterialTheme.typography.titleMedium.copy(
                    color = SatarkColors.ActionBlue,
                    fontWeight = FontWeight.SemiBold
                )
            )
            Spacer(modifier = Modifier.height(8.dp))
            Text(
                text = stringResource(R.string.settings_about_body),
                style = MaterialTheme.typography.bodyLarge.copy(color = SatarkColors.TextSecondary)
            )
        }
    }
}

@Composable
private fun LanguageChoiceChip(
    label: String,
    selected: Boolean,
    onClick: () -> Unit,
    modifier: Modifier = Modifier
) {
    Surface(
        modifier = modifier
            .defaultMinSize(minHeight = 48.dp)
            .clickable(role = Role.RadioButton, onClick = onClick),
        shape = RoundedCornerShape(12.dp),
        color = if (selected) SatarkColors.Navy else SatarkColors.CardSurface,
        border = BorderStroke(1.5.dp, SatarkColors.Navy)
    ) {
        Box(
            modifier = Modifier.padding(12.dp),
            contentAlignment = Alignment.Center
        ) {
            Text(
                text = label,
                color = if (selected) Color.White else SatarkColors.Navy,
                fontWeight = FontWeight.SemiBold
            )
        }
    }
}
