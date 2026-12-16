package com.satarkpay.app.ui.screens.preview

import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.satarkpay.app.di.AppContainer
import com.satarkpay.app.ui.components.SatarkCard
import com.satarkpay.app.ui.components.SatarkPrimaryButton

@Composable
fun PaymentPreviewScreen(
    container: AppContainer,
    onCancel: () -> Unit
) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        SatarkCard {
            Text("Simulated Payment Screen", style = MaterialTheme.typography.titleMedium)
            Spacer(modifier = Modifier.height(8.dp))
            Text("Review recipient details carefully before authorizing payment.", style = MaterialTheme.typography.bodyMedium)
        }
        SatarkPrimaryButton(text = "Cancel Payment", onClick = onCancel)
    }
}
