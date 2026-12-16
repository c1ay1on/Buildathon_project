package com.satarkpay.app.data.local

import android.content.Context
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import com.satarkpay.app.data.model.RecentCheckItem
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.combine
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json

private val Context.historyDataStore by preferencesDataStore(name = "satark_history")

class HistoryDataStore(
    private val context: Context,
    private val demoDataFlow: Flow<Boolean>
) {

    private val json = Json { ignoreUnknownKeys = true }

    private object Keys {
        val HISTORY_JSON = stringPreferencesKey("recent_checks_json")
        val SEEDED = stringPreferencesKey("history_seeded_v1")
    }

    val historyFlow: Flow<List<RecentCheckItem>> = context.historyDataStore.data.combine(demoDataFlow) { prefs, demo ->
        val raw = prefs[Keys.HISTORY_JSON]
        val items = if (raw.isNullOrBlank()) {
            if (prefs[Keys.SEEDED] == "true") emptyList() else defaultSeedHistory()
        } else {
            runCatching { json.decodeFromString<List<RecentCheckItem>>(raw) }.getOrElse { emptyList() }
        }
        if (demo) items else items.filterNot { it.isDemoEntry() }
    }

    private fun RecentCheckItem.isDemoEntry() = isDemo || id.startsWith("seed-")

    /** Permanently removes the seeded demo entries but keeps the user's own checks. */
    suspend fun removeDemoEntries() {
        context.historyDataStore.edit { prefs ->
            val current = prefs[Keys.HISTORY_JSON]?.let {
                runCatching { json.decodeFromString<List<RecentCheckItem>>(it) }.getOrNull()
            } ?: emptyList()
            prefs[Keys.HISTORY_JSON] = json.encodeToString(current.filterNot { it.isDemoEntry() })
            prefs[Keys.SEEDED] = "true"
        }
    }

    /** Puts the demo entries back (for a presentation) without touching the user's checks. */
    suspend fun restoreDemoEntries() {
        context.historyDataStore.edit { prefs ->
            val current = prefs[Keys.HISTORY_JSON]?.let {
                runCatching { json.decodeFromString<List<RecentCheckItem>>(it) }.getOrNull()
            } ?: emptyList()
            prefs[Keys.HISTORY_JSON] = json.encodeToString(current.filterNot { it.isDemoEntry() } + defaultSeedHistory())
            prefs[Keys.SEEDED] = "true"
        }
    }

    suspend fun addCheck(item: RecentCheckItem) {
        context.historyDataStore.edit { prefs ->
            val current = prefs[Keys.HISTORY_JSON]?.let {
                runCatching { json.decodeFromString<List<RecentCheckItem>>(it) }.getOrNull()
            } ?: if (prefs[Keys.SEEDED] == "true") emptyList() else defaultSeedHistory()
            val updated = (listOf(item) + current.filterNot { it.id == item.id }).take(15)
            prefs[Keys.HISTORY_JSON] = json.encodeToString(updated)
            prefs[Keys.SEEDED] = "true"
        }
    }

    suspend fun clearHistory() {
        context.historyDataStore.edit { prefs ->
            prefs[Keys.HISTORY_JSON] = "[]"
            prefs[Keys.SEEDED] = "true"
        }
    }

    private fun defaultSeedHistory(): List<RecentCheckItem> {
        val now = System.currentTimeMillis()
        return listOf(
            RecentCheckItem(
                id = "seed-1",
                inputType = "MESSAGE",
                title = "Your electricity will be d…",
                riskLevel = "HIGH",
                riskScore = 75,
                timestampLabel = "2 min ago",
                epochMillis = now - 120_000L,
                isDemo = true
            ),
            RecentCheckItem(
                id = "seed-2",
                inputType = "UPI",
                title = "merchant@okaxis · ₹250",
                riskLevel = "LOW_INDICATORS",
                riskScore = 12,
                timestampLabel = "Yesterday",
                epochMillis = now - 86_400_000L,
                isDemo = true
            ),
            RecentCheckItem(
                id = "seed-3",
                inputType = "SCREENSHOT",
                title = "Refund QR screenshot",
                riskLevel = "SUSPICIOUS",
                riskScore = 54,
                timestampLabel = "12 Dec",
                epochMillis = now - 3 * 86_400_000L,
                isDemo = true
            )
        )
    }
}
