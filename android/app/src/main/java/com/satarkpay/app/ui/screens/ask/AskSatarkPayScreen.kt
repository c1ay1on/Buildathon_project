package com.satarkpay.app.ui.screens.ask

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.defaultMinSize
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import kotlinx.coroutines.launch
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.satarkpay.app.R
import com.satarkpay.app.data.model.AnalysisPresentation
import com.satarkpay.app.data.model.AppLanguage
import com.satarkpay.app.data.model.RiskLevel
import com.satarkpay.app.di.AppContainer
import com.satarkpay.app.ui.components.SatarkCard
import com.satarkpay.app.ui.components.SatarkOutlinedButton
import com.satarkpay.app.ui.theme.SatarkColors

private data class ChatTurn(
    val isUser: Boolean,
    val text: String,
    val suggestSafePay: Boolean = false
)

@Composable
fun AskSatarkPayScreen(
    container: AppContainer,
    currentLanguage: AppLanguage,
    onOpenSafePay: (String?) -> Unit
) {
    val analysis by container.currentAnalysis.collectAsStateWithLifecycle()
    val item = analysis
    var question by remember { mutableStateOf("") }
    var isThinking by remember { mutableStateOf(false) }
    val scope = rememberCoroutineScope()
    val listState = androidx.compose.foundation.lazy.rememberLazyListState()
    val turns = remember(item?.analysisId, currentLanguage) {
        mutableStateListOf(
            ChatTurn(
                isUser = false,
                text = initialAssistantSummary(item, currentLanguage),
                suggestSafePay = true
            )
        )
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(horizontal = 16.dp, vertical = 8.dp)
    ) {
        Text(
            text = stringResource(R.string.ask_title),
            style = MaterialTheme.typography.headlineLarge
        )
        Text(
            text = stringResource(R.string.ask_subtitle),
            style = MaterialTheme.typography.bodyMedium,
            modifier = Modifier.padding(top = 4.dp, bottom = 8.dp)
        )

        LaunchedEffectScrollToEnd(listState, turns.size + if (isThinking) 1 else 0)

        LazyColumn(
            state = listState,
            modifier = Modifier
                .weight(1f)
                .fillMaxWidth(),
            verticalArrangement = Arrangement.spacedBy(10.dp),
            contentPadding = PaddingValues(vertical = 8.dp)
        ) {
            items(turns) { turn ->
                Surface(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(16.dp),
                    color = if (turn.isUser) SatarkColors.InfoCardBg else SatarkColors.CardSurface
                ) {
                    Column(modifier = Modifier.padding(14.dp)) {
                        Text(
                            text = turn.text,
                            style = MaterialTheme.typography.bodyLarge
                        )
                        if (turn.suggestSafePay && !turn.isUser) {
                            Spacer(modifier = Modifier.height(10.dp))
                            SatarkOutlinedButton(
                                text = stringResource(R.string.ask_open_safepay),
                                onClick = { onOpenSafePay(item?.suggestedSafePayCategory) }
                            )
                        }
                    }
                }
            }
            if (isThinking) {
                item {
                    Surface(
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(16.dp),
                        color = SatarkColors.CardSurface
                    ) {
                        Text(
                            text = if (currentLanguage == AppLanguage.HI) "सोच रहा है…" else "Thinking…",
                            style = MaterialTheme.typography.bodyLarge,
                            modifier = Modifier.padding(14.dp)
                        )
                    }
                }
            }
        }

        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(vertical = 8.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            OutlinedTextField(
                value = question,
                onValueChange = { question = it },
                placeholder = { Text(stringResource(R.string.ask_hint)) },
                modifier = Modifier.weight(1f),
                shape = RoundedCornerShape(14.dp),
                colors = OutlinedTextFieldDefaults.colors(
                    focusedContainerColor = SatarkColors.CardSurface,
                    unfocusedContainerColor = SatarkColors.CardSurface
                )
            )
            Button(
                enabled = !isThinking,
                onClick = {
                    val q = question.trim()
                    if (q.isNotEmpty() && !isThinking) {
                        // History excludes the opening summary bubble
                        val history = turns.drop(1).map { it.isUser to it.text }
                        turns += ChatTurn(isUser = true, text = q)
                        question = ""
                        isThinking = true
                        scope.launch {
                            val aiReply = runCatching {
                                container.askAssistant.reply(item, history, q, currentLanguage)
                            }.getOrNull()
                            val answer = aiReply ?: answerQuestion(q, item, currentLanguage, container)
                            turns += ChatTurn(isUser = false, text = answer, suggestSafePay = true)
                            isThinking = false
                        }
                    }
                },
                modifier = Modifier.defaultMinSize(minHeight = 52.dp),
                shape = RoundedCornerShape(14.dp),
                colors = ButtonDefaults.buttonColors(
                    containerColor = SatarkColors.ActionBlue,
                    contentColor = Color.White
                )
            ) {
                Text(stringResource(R.string.ask_send), fontWeight = FontWeight.SemiBold)
            }
        }
    }
}

private fun initialAssistantSummary(item: AnalysisPresentation?, language: AppLanguage): String {
    if (item == null) {
        return if (language == AppLanguage.HI) {
            "अभी कोई सक्रिय जाँच चयनित नहीं है। पहले संदेश, QR या UPI ID जाँचें।"
        } else {
            "No active check is selected right now. Run a check first or open SafePay to verify official sources."
        }
    }
    val score = item.riskScore?.toString() ?: "?"
    return if (language == AppLanguage.HI) {
        "यह जाँच (${item.inputChipLabelHi}) स्कोर $score/100 दिखाती है। आप इसके संकेतों, QR दिशा या अगले कदम के बारे में पूछ सकते हैं। आधिकारिक वेबसाइट के लिए हमेशा SafePay का उपयोग करें।"
    } else {
        "This check (${item.inputChipLabelEn}) scored $score/100. Ask me about the red flags found, QR direction, or what to do next. For official links, always use SafePay."
    }
}

private fun answerQuestion(
    query: String,
    item: AnalysisPresentation?,
    language: AppLanguage,
    container: AppContainer
): String {
    if (item == null) return initialAssistantSummary(null, language)
    val q = query.lowercase()
    val flagsSummary = if (item.redFlags.isEmpty()) {
        if (language == AppLanguage.HI) "कोई ज्ञात चेतावनी संकेत नहीं मिला, लेकिन यह प्राप्तकर्ता की पुष्टि नहीं करता।"
        else "No known red flags were matched, though this does not verify the recipient."
    } else {
        item.redFlags.joinToString("; ") {
            "${container.formatRuleName(it.ruleId, language)} (${it.evidence})"
        }
    }

    if (q.contains("link") || q.contains("website") || q.contains("official") || q.contains("url") || q.contains("वेबसाइट")) {
        return if (language == AppLanguage.HI) {
            "SatarkPay चैट में कोई लिंक नहीं बनाता। कृपया आधिकारिक वेबसाइट खोलने के लिए नीचे SafePay का उपयोग करें।"
        } else {
            "SatarkPay never generates or opens unverified links from messages. Please use SafePay below to open a reviewed official domain."
        }
    }

    if (q.contains("qr") || q.contains("refund") || q.contains("direction") || q.contains("रिफंड")) {
        val qr = item.qrDetails
        if (qr != null) {
            return if (language == AppLanguage.HI) {
                "UPI QR स्कैन करने से पैसे भेजे जाते हैं, रिफंड नहीं मिलता। इस QR का विवरण: ${qr.payeeVpa ?: "अज्ञात"}। दिशा: ${qr.direction}।"
            } else {
                "Scanning a UPI payment QR initiates an outgoing payment, not a refund. Encoded UPI ID: ${qr.payeeVpa ?: "unknown"}, direction: ${qr.direction}."
            }
        }
    }

    val bandNote = if (item.riskLevel == RiskLevel.LOW_INDICATORS) {
        if (language == AppLanguage.HI) {
            "कम स्कोर का मतलब केवल कम संकेत मिलना है; PIN डालने से पहले अपने UPI ऐप में नाम अवश्य जाँचें।"
        } else {
            "A low score only means few warning signs were detected — always verify the recipient name in your UPI app before entering your PIN."
        }
    } else {
        if (language == AppLanguage.HI) item.actionHi else item.actionEn
    }

    return if (language == AppLanguage.HI) {
        "इस जाँच के संकेत: $flagsSummary। अगला कदम: $bandNote"
    } else {
        "Signals in this check: $flagsSummary. Recommended next step: $bandNote"
    }
}

@Composable
private fun LaunchedEffectScrollToEnd(
    state: androidx.compose.foundation.lazy.LazyListState,
    count: Int
) {
    androidx.compose.runtime.LaunchedEffect(count) {
        if (count > 0) state.animateScrollToItem(count - 1)
    }
}
