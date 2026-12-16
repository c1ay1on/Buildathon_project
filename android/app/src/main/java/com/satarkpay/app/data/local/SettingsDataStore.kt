package com.satarkpay.app.data.local

import android.content.Context
import androidx.datastore.preferences.core.booleanPreferencesKey
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.stringPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import com.satarkpay.app.data.model.AppLanguage
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map

private val Context.settingsDataStore by preferencesDataStore(name = "satark_settings")

class SettingsDataStore(private val context: Context) {

    private object Keys {
        val LANGUAGE = stringPreferencesKey("app_language")
        val AUTO_SHARE_FAMILY = booleanPreferencesKey("auto_share_family")
        val FAMILY_CODE = stringPreferencesKey("family_code")
        val FAMILY_MEMBERS = stringPreferencesKey("family_members")
        val DEMO_DATA = booleanPreferencesKey("demo_data_enabled")
        val GROQ_KEY = stringPreferencesKey("groq_api_key_override")
    }

    /** Sample data (demo family member, seeded recent checks, simulated alert). ON by default. */
    val demoDataFlow: Flow<Boolean> = context.settingsDataStore.data.map { prefs ->
        prefs[Keys.DEMO_DATA] ?: true
    }

    /** Groq key typed in Settings (overrides the build-time key). Stored only on this device. */
    val groqKeyFlow: Flow<String> = context.settingsDataStore.data.map { prefs ->
        prefs[Keys.GROQ_KEY].orEmpty()
    }

    suspend fun setDemoData(enabled: Boolean) {
        context.settingsDataStore.edit { prefs ->
            prefs[Keys.DEMO_DATA] = enabled
            if (!enabled) {
                // Drop the demo member from any saved group
                val raw = prefs[Keys.FAMILY_MEMBERS].orEmpty()
                prefs[Keys.FAMILY_MEMBERS] = raw.split("|").filter { it.isNotBlank() && it != DEMO_MEMBER }.joinToString("|")
            }
        }
    }

    suspend fun setGroqKey(key: String) {
        context.settingsDataStore.edit { prefs ->
            if (key.isBlank()) prefs.remove(Keys.GROQ_KEY) else prefs[Keys.GROQ_KEY] = key.trim()
        }
    }

    companion object {
        const val DEMO_MEMBER = "Mom"
    }

    val languageFlow: Flow<AppLanguage> = context.settingsDataStore.data.map { prefs ->
        when (prefs[Keys.LANGUAGE]) {
            "hi" -> AppLanguage.HI
            else -> AppLanguage.EN
        }
    }

    val autoShareFamilyFlow: Flow<Boolean> = context.settingsDataStore.data.map { prefs ->
        prefs[Keys.AUTO_SHARE_FAMILY] ?: false // Default OFF per spec
    }

    val familyCodeFlow: Flow<String?> = context.settingsDataStore.data.map { prefs ->
        prefs[Keys.FAMILY_CODE]
    }

    val familyMembersFlow: Flow<List<String>> = context.settingsDataStore.data.map { prefs ->
        val raw = prefs[Keys.FAMILY_MEMBERS]
        val demo = prefs[Keys.DEMO_DATA] ?: true
        val saved = raw.orEmpty().split("|").filter { it.isNotBlank() }
        when {
            raw == null -> if (demo) listOf(DEMO_MEMBER) else emptyList()
            demo -> saved
            else -> saved.filter { it != DEMO_MEMBER }
        }
    }

    suspend fun setLanguage(language: AppLanguage) {
        context.settingsDataStore.edit { prefs ->
            prefs[Keys.LANGUAGE] = language.code
        }
    }

    suspend fun setAutoShareFamily(enabled: Boolean) {
        context.settingsDataStore.edit { prefs ->
            prefs[Keys.AUTO_SHARE_FAMILY] = enabled
        }
    }

    suspend fun saveFamilyGroup(code: String, members: List<String>) {
        context.settingsDataStore.edit { prefs ->
            prefs[Keys.FAMILY_CODE] = code
            prefs[Keys.FAMILY_MEMBERS] = members.joinToString("|")
        }
    }
}
