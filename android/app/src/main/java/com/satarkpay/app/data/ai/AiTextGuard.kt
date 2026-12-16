package com.satarkpay.app.data.ai

/**
 * Post-filters for anything an LLM writes before it reaches the screen.
 * - Removes links/domains unless they are on the curated allow-list.
 * - Rejects wording that implies a guarantee ("safe", "genuine", "confirmed scam").
 */
object AiTextGuard {

    private val urlLike = Regex(
        "(https?://\\S+|www\\.\\S+|\\b[a-z0-9-]+(?:\\.[a-z0-9-]+)*\\.(?:com|in|org|net|ly|me|io|co|xyz|info|app|link|site|top|online)\\b[/\\S]*)",
        RegexOption.IGNORE_CASE
    )

    private val forbidden = listOf(
        Regex("\\b(is|looks|seems|appears)\\s+(completely\\s+|totally\\s+)?safe\\b", RegexOption.IGNORE_CASE),
        Regex("\\bsafe to (pay|scan|proceed|use)\\b", RegexOption.IGNORE_CASE),
        Regex("\\bconfirmed scam\\b", RegexOption.IGNORE_CASE),
        Regex("\\b(is|looks)\\s+(genuine|legit|legitimate)\\b", RegexOption.IGNORE_CASE),
        Regex("सुरक्षित है"),
        Regex("असली है")
    )

    fun stripUnapprovedLinks(text: String, allowedDomains: Set<String>, replacement: String): String {
        return urlLike.replace(text) { match ->
            val value = match.value.lowercase()
                .removePrefix("https://").removePrefix("http://").removePrefix("www.")
                .trimEnd('.', ',', ')', ';')
            val host = value.substringBefore('/')
            if (allowedDomains.any { host == it || host.endsWith(".$it") }) match.value else replacement
        }
    }

    fun hasForbiddenClaim(text: String): Boolean = forbidden.any { it.containsMatchIn(text) }
}
