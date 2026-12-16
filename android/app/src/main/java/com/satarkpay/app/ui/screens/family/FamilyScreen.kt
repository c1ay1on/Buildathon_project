package com.satarkpay.app.ui.screens.family

import android.Manifest
import android.content.pm.PackageManager
import android.os.Build
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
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
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.SwitchDefaults
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.core.content.ContextCompat
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewmodel.compose.viewModel
import com.composables.icons.lucide.Info
import com.composables.icons.lucide.Lucide
import com.composables.icons.lucide.Shield
import com.composables.icons.lucide.Users
import com.satarkpay.app.R
import kotlinx.coroutines.launch
import com.satarkpay.app.data.model.AppLanguage
import com.satarkpay.app.di.AppContainer
import com.satarkpay.app.service.SatarkFirebaseMessagingService
import com.satarkpay.app.ui.components.SatarkCard
import com.satarkpay.app.ui.components.SatarkOutlinedButton
import com.satarkpay.app.ui.components.SatarkPrimaryButton
import com.satarkpay.app.ui.theme.SatarkColors

@Composable
fun FamilyScreen(
    container: AppContainer,
    currentLanguage: AppLanguage,
    onOpenSharedResult: () -> Unit
) {
    val vm: FamilyViewModel = viewModel(factory = FamilyViewModel.Factory(container))
    val uiState by vm.uiState.collectAsStateWithLifecycle()
    val alerts by container.familyAlerts.collectAsStateWithLifecycle()
    val autoShare by container.settingsDataStore.autoShareFamilyFlow.collectAsStateWithLifecycle(initialValue = false)
    val storedCode by container.settingsDataStore.familyCodeFlow.collectAsStateWithLifecycle(initialValue = null)
    val members by container.settingsDataStore.familyMembersFlow.collectAsStateWithLifecycle(initialValue = emptyList())
    val demoData by container.settingsDataStore.demoDataFlow.collectAsStateWithLifecycle(initialValue = true)
    val scope = androidx.compose.runtime.rememberCoroutineScope()
    val isHi = currentLanguage == AppLanguage.HI
    val context = LocalContext.current

    var showJoinDialog by remember { mutableStateOf(false) }
    var joinCode by remember { mutableStateOf("") }
    var joinName by remember { mutableStateOf("") }

    val notificationPermissionLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.RequestPermission()
    ) { _ -> }

    fun maybeRequestNotifications() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            val granted = ContextCompat.checkSelfPermission(
                context,
                Manifest.permission.POST_NOTIFICATIONS
            ) == PackageManager.PERMISSION_GRANTED
            if (!granted) {
                notificationPermissionLauncher.launch(Manifest.permission.POST_NOTIFICATIONS)
            }
        }
    }

    val activeCode = uiState.createdCode ?: storedCode

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(horizontal = 16.dp, vertical = 8.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        // Family Shield alert banner(s) matching PDF Page 9
        alerts.forEach { alert ->
            SatarkCard(contentPadding = PaddingValues(16.dp)) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Icon(
                        imageVector = Lucide.Shield,
                        contentDescription = null,
                        tint = SatarkColors.Navy,
                        modifier = Modifier.size(18.dp)
                    )
                    Text(
                        text = stringResource(R.string.family_alert_header),
                        style = MaterialTheme.typography.bodySmall
                    )
                }
                Spacer(modifier = Modifier.height(6.dp))
                Text(
                    text = stringResource(R.string.family_alert_title),
                    style = MaterialTheme.typography.titleLarge.copy(
                        fontWeight = FontWeight.Bold,
                        color = SatarkColors.TextPrimary
                    )
                )
                Spacer(modifier = Modifier.height(6.dp))
                Text(
                    text = if (currentLanguage == AppLanguage.HI) alert.summaryHi else alert.summaryEn,
                    style = MaterialTheme.typography.bodyLarge.copy(color = SatarkColors.TextSecondary)
                )
                Spacer(modifier = Modifier.height(12.dp))
                SatarkPrimaryButton(
                    text = stringResource(R.string.family_view_shared),
                    onClick = {
                        container.setCurrentAnalysis(alert.sharedAnalysis)
                        onOpenSharedResult()
                    }
                )
            }
        }

        Text(
            text = stringResource(R.string.family_title),
            style = MaterialTheme.typography.headlineLarge
        )

        // Honest status: what is sample data, and whether alerts really reach other phones
        SatarkCard(containerColor = SatarkColors.SuspiciousBg, contentPadding = PaddingValues(16.dp)) {
            Text(
                text = if (demoData) {
                    if (isHi) "डेमो डेटा दिखाया जा रहा है" else "Showing demo data"
                } else {
                    if (isHi) "डेमो डेटा हटाया गया" else "Demo data removed"
                },
                style = MaterialTheme.typography.titleMedium.copy(fontWeight = FontWeight.Bold)
            )
            Spacer(modifier = Modifier.height(4.dp))
            Text(
                text = if (demoData) {
                    if (isHi) "“Mom”, डेमो फ़ैमिली कोड और सिम्युलेटेड अलर्ट केवल नमूना डेटा हैं।"
                    else "\"Mom\", the demo family code and the simulated alert are sample data, not real people or checks."
                } else {
                    if (isHi) "केवल आपके जोड़े गए सदस्य और आपकी अपनी जाँचें दिखेंगी।"
                    else "Only members you add and your own checks are shown."
                },
                style = MaterialTheme.typography.bodyMedium
            )
            Spacer(modifier = Modifier.height(4.dp))
            Text(
                text = if (com.satarkpay.app.BuildConfig.USE_MOCK) {
                    if (isHi) "ध्यान दें: अभी अलर्ट केवल इसी फ़ोन पर दिखते हैं। दूसरे फ़ोन पर भेजने के लिए बैकएंड और Firebase जुड़ना ज़रूरी है।"
                    else "Note: alerts currently appear on this phone only. Sending them to another phone needs the backend and Firebase connected."
                } else {
                    if (isHi) "अलर्ट बैकएंड के ज़रिए भेजे जाते हैं। पुश के लिए Firebase सेटअप ज़रूरी है।"
                    else "Alerts go through the backend. Push to other phones needs Firebase set up."
                },
                style = MaterialTheme.typography.bodySmall
            )
            TextButton(
                onClick = { scope.launch { container.setDemoData(!demoData) } },
                modifier = Modifier.defaultMinSize(minHeight = 48.dp)
            ) {
                Text(
                    text = if (demoData) {
                        if (isHi) "डेमो डेटा हटाएँ" else "Remove demo data"
                    } else {
                        if (isHi) "डेमो डेटा वापस लाएँ" else "Restore demo data"
                    },
                    color = SatarkColors.ActionBlue,
                    fontWeight = FontWeight.SemiBold
                )
            }
        }

        SatarkCard(contentPadding = PaddingValues(16.dp)) {
            if (members.isEmpty()) {
                Text(
                    text = if (isHi) "अभी कोई सदस्य नहीं। परिवार बनाएँ या कोड से जुड़ें।" else "No members yet. Create a family or join with a code.",
                    style = MaterialTheme.typography.bodyLarge
                )
            }
            members.forEachIndexed { index, member ->
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Text(
                        text = member,
                        style = MaterialTheme.typography.titleLarge.copy(fontWeight = FontWeight.Bold),
                        modifier = Modifier
                            .weight(1f)
                            .padding(end = 8.dp)
                    )
                    Surface(
                        shape = RoundedCornerShape(50),
                        color = SatarkColors.LowBg
                    ) {
                        Row(
                            modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            Icon(
                                imageVector = Lucide.Info,
                                contentDescription = null,
                                tint = SatarkColors.LowTeal,
                                modifier = Modifier.size(15.dp)
                            )
                            Text(
                                text = stringResource(R.string.family_safety_contact),
                                color = SatarkColors.LowTeal,
                                fontWeight = FontWeight.SemiBold,
                                fontSize = 14.sp
                            )
                        }
                    }
                }
                if (index < members.lastIndex) {
                    HorizontalDivider(modifier = Modifier.padding(vertical = 10.dp), color = SatarkColors.Divider)
                }
            }

            Spacer(modifier = Modifier.height(14.dp))

            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .defaultMinSize(minHeight = 48.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Text(
                    text = stringResource(R.string.family_auto_share),
                    style = MaterialTheme.typography.bodyLarge.copy(fontWeight = FontWeight.Medium),
                    modifier = Modifier
                        .weight(1f)
                        .padding(end = 12.dp)
                )
                Switch(
                    checked = autoShare,
                    onCheckedChange = { enabled ->
                        if (enabled) maybeRequestNotifications()
                        vm.setAutoShare(enabled)
                    },
                    colors = SwitchDefaults.colors(
                        checkedThumbColor = Color.White,
                        checkedTrackColor = SatarkColors.Navy,
                        uncheckedThumbColor = Color.White,
                        uncheckedTrackColor = SatarkColors.UnknownGrey
                    )
                )
            }

            Spacer(modifier = Modifier.height(8.dp))
            Text(
                text = stringResource(R.string.family_control_note),
                style = MaterialTheme.typography.bodySmall
            )
        }

        if (!activeCode.isNullOrBlank()) {
            SatarkCard(containerColor = SatarkColors.InfoCardBg) {
                Text(
                    text = stringResource(R.string.family_code_title),
                    style = MaterialTheme.typography.labelLarge.copy(color = SatarkColors.Navy)
                )
                Spacer(modifier = Modifier.height(4.dp))
                Text(
                    text = activeCode,
                    style = MaterialTheme.typography.displaySmall.copy(
                        color = SatarkColors.Navy,
                        letterSpacing = 4.sp
                    )
                )
            }
        }

        SatarkPrimaryButton(
            text = stringResource(R.string.family_join_code),
            onClick = { showJoinDialog = true },
            icon = Lucide.Users
        )

        SatarkOutlinedButton(
            text = stringResource(R.string.family_create),
            onClick = { vm.createFamily() }
        )

        if (demoData) TextButton(
            onClick = {
                maybeRequestNotifications()
                val demoAlert = vm.buildDemoAlert()
                container.addFamilyAlert(demoAlert)
                SatarkFirebaseMessagingService.showFamilyShieldNotification(
                    context = context,
                    title = demoAlert.title,
                    body = demoAlert.summaryEn,
                    analysisId = demoAlert.sharedAnalysis.analysisId
                )
            },
            modifier = Modifier.defaultMinSize(minHeight = 48.dp)
        ) {
            Text(
                text = stringResource(R.string.family_simulate_alert),
                color = SatarkColors.ActionBlue,
                fontWeight = FontWeight.SemiBold
            )
        }
        Spacer(modifier = Modifier.height(12.dp))
    }

    if (showJoinDialog) {
        AlertDialog(
            onDismissRequest = { showJoinDialog = false },
            containerColor = SatarkColors.CardSurface,
            title = { Text(stringResource(R.string.family_join_code)) },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    OutlinedTextField(
                        value = joinCode,
                        onValueChange = { input -> joinCode = input.filter { it.isDigit() }.take(6) },
                        label = { Text(stringResource(R.string.family_join_prompt)) },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth()
                    )
                    OutlinedTextField(
                        value = joinName,
                        onValueChange = { joinName = it },
                        label = { Text(stringResource(R.string.family_member_name_prompt)) },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth()
                    )
                }
            },
            confirmButton = {
                TextButton(
                    onClick = {
                        if (joinCode.length == 6) {
                            vm.joinFamily(joinCode, joinName)
                            showJoinDialog = false
                        }
                    },
                    modifier = Modifier.defaultMinSize(minHeight = 48.dp)
                ) {
                    Text(stringResource(R.string.family_join_cta), color = SatarkColors.ActionBlue, fontWeight = FontWeight.Bold)
                }
            },
            dismissButton = {
                TextButton(
                    onClick = { showJoinDialog = false },
                    modifier = Modifier.defaultMinSize(minHeight = 48.dp)
                ) {
                    Text(stringResource(R.string.family_cancel), color = SatarkColors.TextSecondary)
                }
            }
        )
    }
}
