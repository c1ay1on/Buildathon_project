package com.satarkpay.app.ui.screens.safepay

import android.content.Intent
import android.net.Uri
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.composables.icons.lucide.ArrowUpRight
import com.composables.icons.lucide.Lucide
import com.satarkpay.app.data.model.AppLanguage
import com.satarkpay.app.data.model.SafePaySource
import com.satarkpay.app.di.AppContainer
import com.satarkpay.app.ui.components.SatarkCard
import com.satarkpay.app.ui.theme.SatarkColors

@Composable
fun SafePayScreen(
    container: AppContainer,
    currentLanguage: AppLanguage
) {
    var sources by remember { mutableStateOf<List<SafePaySource>>(emptyList()) }
    val currentCategory by container.selectedSafePayCategory.collectAsStateWithLifecycle()
    var selectedFilter by remember(currentCategory) { mutableStateOf(currentCategory.ifBlank { "all" }) }
    val context = LocalContext.current

    LaunchedEffect(selectedFilter) {
        val cat = if (selectedFilter == "all") null else selectedFilter
        sources = container.safePayRepository.getSources(cat)
    }

    val categories = listOf(
        "all" to "All",
        "traffic_challan" to "Traffic",
        "electricity_bill" to "Electricity",
        "telecom" to "Telecom",
        "lpg" to "LPG",
        "bank" to "Banking"
    )

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        Text("Official Verified Portals", style = MaterialTheme.typography.titleLarge)
        Text("Only use these official links to pay bills, challans or check KYC.", style = MaterialTheme.typography.bodyMedium, color = SatarkColors.TextSecondary)

        // Category filter chips
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .horizontalScroll(rememberScrollState()),
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            categories.forEach { (key, label) ->
                val selected = selectedFilter == key
                FilterChip(
                    selected = selected,
                    onClick = {
                        selectedFilter = key
                        container.setSafePayCategory(if (key == "all") "" else key)
                    },
                    label = { Text(label) }
                )
            }
        }

        LazyColumn(
            modifier = Modifier.fillMaxSize(),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            items(sources) { source ->
                SatarkCard {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(source.displayName, style = MaterialTheme.typography.titleMedium)
                            Spacer(modifier = Modifier.height(2.dp))
                            Text(source.organisation, style = MaterialTheme.typography.bodySmall, color = SatarkColors.TextSecondary)
                        }
                        IconButton(onClick = {
                            runCatching {
                                val intent = Intent(Intent.ACTION_VIEW, Uri.parse(source.destinationUrl))
                                context.startActivity(intent)
                            }
                        }) {
                            Icon(Lucide.ArrowUpRight, contentDescription = "Open", tint = SatarkColors.ActionBlue)
                        }
                    }
                    Spacer(modifier = Modifier.height(8.dp))
                    Text(
                        text = if (currentLanguage == AppLanguage.HI) source.purposeHi else source.purposeEn,
                        style = MaterialTheme.typography.bodyMedium
                    )
                    Spacer(modifier = Modifier.height(4.dp))
                    Text(
                        text = "Official: ${source.officialDomain}",
                        style = MaterialTheme.typography.labelSmall,
                        color = SatarkColors.LowTeal
                    )
                }
            }
        }
    }
}
