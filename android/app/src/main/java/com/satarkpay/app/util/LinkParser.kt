package com.satarkpay.app.util

data class ParsedLinkInfo(
    val rawUrl: String,
    val domain: String,
    val isShortener: Boolean,
    val isLookAlike: Boolean
)

object LinkParser {
    // Last label must be letters (a real TLD), so "Rs.500" or "4.999" never match.
    private val urlRegex = Regex(
        """(?:https?://)?(?:www\.)?((?:[a-zA-Z0-9-]+\.)+[a-zA-Z]{2,})(?:/[^\s,)"'<>]*)?""",
        RegexOption.IGNORE_CASE
    )

    private val shortenerDomains = setOf(
        "bit.ly", "tinyurl.com", "t.co", "rb.gy", "cutt.ly",
        "is.gd", "goo.gl", "shorturl.at", "ow.ly", "tiny.cc", "cli.re",
        "t.ly", "s.id", "v.gd", "shorturl.gg", "bitly.com", "tinu.be"
    )

    // Used only when a match has no scheme, no www and no path, so plain words
    // like "tonight.Update" (missing space after a full stop) aren't treated as links.
    private val knownTlds = setOf(
        "com", "in", "org", "net", "ly", "co", "io", "me", "gov", "info", "xyz", "top", "site",
        "online", "link", "app", "cc", "gy", "gd", "at", "sbi", "shop", "live", "club", "biz",
        "us", "uk", "tk", "ml", "ga", "cf", "buzz", "ru", "cn", "vip", "icu", "store", "tech",
        "click", "pro", "id", "be", "in.net", "ai", "page", "work", "support", "help", "bank"
    )

    private val impersonatedKeywords = listOf(
        "sbi", "hdfc", "icici", "axis", "kotak", "pnb", "bob",
        "paytm", "phonepe", "gpay", "npci", "bhim", "uidai",
        "echallan", "parivahan", "bescom", "msedcl", "tata-power", "kyc", "refund"
    )

    private val officialExactDomains = setOf(
        "echallan.parivahan.gov.in",
        "parivahan.gov.in",
        "onlinesbi.sbi",
        "sbi.co.in",
        "hdfcbank.com",
        "icicibank.com",
        "axisbank.com",
        "npci.org.in",
        "uidai.gov.in",
        "cybercrime.gov.in",
        "trai.gov.in",
        "mylpg.in",
        "sancharsaathi.gov.in",
        "bharatbillpay.com",
        "rbi.org.in"
    )

    private val urlChars = Regex("""^[A-Za-z0-9/._~:?#\[\]@!$&'*+=%-]+$""")
    private val continuationEnd = charArrayOf('.', '/', '-', '_', '=', '?', '&', '%', '#', ':')

    /**
     * Rejoins links that OCR or a narrow SMS bubble broke across lines, e.g.
     *   "bit.ly/sbi-\nkyc"  -> "bit.ly/sbi-kyc"
     *   "https://sbi-kyc-update.\ncom/verify" -> "https://sbi-kyc-update.com/verify"
     *   "https://\nbit.ly/x" -> "https://bit.ly/x"
     * Pure string work. Nothing is fetched.
     */
    fun joinBrokenLinks(text: String): String {
        if (!text.contains('\n')) return text
        val lines = text.replace("\r\n", "\n").split('\n')
        val out = StringBuilder()
        var i = 0
        var current = lines[0]
        while (i < lines.lastIndex) {
            val next = lines[i + 1]
            val lastToken = current.trimEnd().substringAfterLast(' ')
            val nextTrim = next.trimStart()
            val nextFirst = nextTrim.substringBefore(' ')
            if (shouldJoin(lastToken, nextFirst, nextTrim)) {
                current = current.trimEnd() + nextTrim
            } else {
                out.append(current).append('\n')
                current = next
            }
            i++
        }
        out.append(current)
        return out.toString()
    }

    private fun shouldJoin(lastToken: String, nextFirst: String, nextLine: String): Boolean {
        if (lastToken.isEmpty() || nextFirst.isEmpty()) return false
        if (!urlChars.matches(lastToken) || !urlChars.matches(nextFirst)) return false
        if (lastToken.contains('@') && !lastToken.contains('/')) return false // UPI IDs / emails
        val lower = lastToken.lowercase()
        val hasScheme = lower.startsWith("http://") || lower.startsWith("https://") || lower.startsWith("www.")
        val looksLikeUrl = hasScheme || urlRegex.containsMatchIn(lastToken) && (lastToken.contains('/') || lastToken.contains('.'))
        if (!looksLikeUrl && !(lower == "https://" || lower == "http://")) return false

        // a) the link clearly continues: line ends mid-URL ("sbi-", "bit.ly/", "update.")
        if (lastToken.last() in continuationEnd) {
            // "...tonight." followed by a capitalised word is a sentence, not a URL
            val isSentenceEnd = lastToken.last() == '.' && !hasScheme && !lastToken.contains('/') &&
                nextFirst.first().isUpperCase()
            return !isSentenceEnd
        }
        // b) a URL with a path, followed by a lone fragment line ("bit.ly/sbi-ky" + "c-update")
        val lastHasPath = lastToken.substringAfter("://").contains('/')
        val nextIsLoneFragment = !nextLine.trim().contains(' ') && nextLine.trim().length <= 40 &&
            nextFirst.first().let { it.isLowerCase() || it.isDigit() || it == '/' }
        return lastHasPath && nextIsLoneFragment
    }

    /**
     * Parses URLs purely as strings. Never fetches, opens, or expands any URL.
     * Finds every link in the text (several links on one image are all returned).
     */
    fun parseLinks(text: String): List<ParsedLinkInfo> {
        if (text.isBlank()) return emptyList()
        val source = joinBrokenLinks(text)
        return urlRegex.findAll(source)
            .mapNotNull { match ->
                val raw = match.value.trimEnd('.', ',', ';', ')', ']', '!', '?', ':')
                val domain = match.groupValues.getOrNull(1)?.lowercase()?.removePrefix("www.") ?: return@mapNotNull null
                if (!domain.contains('.')) return@mapNotNull null
                // Skip UPI IDs / emails like name@bank.in
                val startIndex = match.range.first
                if (startIndex > 0 && source[startIndex - 1] == '@') return@mapNotNull null

                val lowerRaw = raw.lowercase()
                val hasSchemeOrWww = lowerRaw.startsWith("http") || lowerRaw.startsWith("www.")
                val hasPath = raw.substringAfter("://").contains('/')
                val tld = domain.substringAfterLast('.')
                if (!hasSchemeOrWww && !hasPath && tld !in knownTlds && domain !in shortenerDomains) {
                    return@mapNotNull null
                }

                val isShortener = domain in shortenerDomains
                val isOfficial = officialExactDomains.any { domain == it || domain.endsWith(".$it") }
                val isLookAlike = !isOfficial && (
                    domain.startsWith("xn--") ||
                        impersonatedKeywords.any { kw -> domain.contains(kw) }
                    )

                ParsedLinkInfo(
                    rawUrl = raw,
                    domain = domain,
                    isShortener = isShortener,
                    isLookAlike = isLookAlike
                )
            }
            // Keep different links on the same domain (e.g. two bit.ly links), drop exact repeats only
            .distinctBy { normalise(it.rawUrl) }
            .toList()
    }

    private fun normalise(url: String): String =
        url.lowercase().removePrefix("https://").removePrefix("http://").removePrefix("www.").trimEnd('/')
}
