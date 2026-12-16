package com.satarkpay.app.ui.screens.alreadypaid

import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.satarkpay.app.ui.components.SatarkCard

@Composable
fun AlreadyPaidScreen() {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        SatarkCard {
            Text("Steps to take immediately if you already paid a scammer:", style = MaterialTheme.typography.titleMedium)
            Spacer(modifier = Modifier.height(8.dp))
            Text("1. Call Cyber Crime Helpline: 1930\n2. Contact your bank immediately to freeze the transaction.\n3. File a complaint on cybercrime.gov.in", style = MaterialTheme.typography.bodyMedium)
        }
    }
}
