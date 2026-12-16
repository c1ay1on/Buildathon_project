package com.satarkpay.app.data.ai

import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable
import kotlinx.serialization.json.Json
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import java.util.concurrent.TimeUnit

@Serializable
data class GroqMessage(
    val role: String,
    val content: String
)

@Serializable
data class GroqResponseFormat(val type: String)

@Serializable
data class GroqChatRequest(
    val model: String,
    val messages: List<GroqMessage>,
    val temperature: Double,
    @SerialName("max_completion_tokens") val maxCompletionTokens: Int,
    @SerialName("response_format") val responseFormat: GroqResponseFormat? = null,
    @SerialName("reasoning_effort") val reasoningEffort: String? = null
)

@Serializable
data class GroqChoiceMessage(val content: String? = null)

@Serializable
data class GroqChoice(val message: GroqChoiceMessage? = null)

@Serializable
data class GroqChatResponse(val choices: List<GroqChoice> = emptyList())

/**
 * Minimal Groq (OpenAI-compatible) chat client.
 * Returns null on any failure so callers can fall back to the rule-based result.
 * The API key is never logged.
 */
class GroqClient(
    // Read on every call so a key typed in Settings works without restarting
    private val apiKeyProvider: () -> String,
    private val model: String
) {
    private val apiKey: String get() = apiKeyProvider().trim()

    val isConfigured: Boolean
        get() = apiKey.let { it.isNotBlank() && !it.startsWith("YOUR_") }

    private val json = Json {
        ignoreUnknownKeys = true
        isLenient = true
        // encodeDefaults=false (default) keeps null optional fields out of the request body
    }

    private val http = OkHttpClient.Builder()
        .connectTimeout(8, TimeUnit.SECONDS)
        .readTimeout(15, TimeUnit.SECONDS)
        .writeTimeout(8, TimeUnit.SECONDS)
        .callTimeout(18, TimeUnit.SECONDS)
        .build()

    private val isReasoningModel: Boolean
        get() = model.startsWith("openai/gpt-oss") || model.startsWith("qwen/")

    suspend fun chat(
        messages: List<GroqMessage>,
        jsonMode: Boolean,
        maxTokens: Int = 700,
        temperature: Double = 0.2
    ): String? = withContext(Dispatchers.IO) {
        if (!isConfigured) return@withContext null
        val first = runCatching { send(messages, jsonMode, maxTokens, temperature) }.getOrNull()
        if (first != null) return@withContext first
        // Some models reject json mode; retry once as plain text.
        if (jsonMode) runCatching { send(messages, false, maxTokens, temperature) }.getOrNull() else null
    }

    private fun send(
        messages: List<GroqMessage>,
        jsonMode: Boolean,
        maxTokens: Int,
        temperature: Double
    ): String? {
        val key = apiKey
        val body = GroqChatRequest(
            model = model,
            messages = messages,
            temperature = temperature,
            maxCompletionTokens = maxTokens,
            responseFormat = if (jsonMode) GroqResponseFormat("json_object") else null,
            reasoningEffort = if (isReasoningModel) "low" else null
        )
        val request = Request.Builder()
            .url(ENDPOINT)
            .header("Authorization", "Bearer $key")
            .header("Content-Type", "application/json")
            .post(json.encodeToString(GroqChatRequest.serializer(), body).toRequestBody(JSON_MEDIA))
            .build()

        http.newCall(request).execute().use { response ->
            if (!response.isSuccessful) return null
            val raw = response.body?.string() ?: return null
            val parsed = json.decodeFromString(GroqChatResponse.serializer(), raw)
            return parsed.choices.firstOrNull()?.message?.content?.trim()?.takeIf { it.isNotBlank() }
        }
    }

    companion object {
        private const val ENDPOINT = "https://api.groq.com/openai/v1/chat/completions"
        private val JSON_MEDIA = "application/json".toMediaType()
    }
}
