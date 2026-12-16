package com.satarkpay.app

import com.satarkpay.app.util.LinkParser
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class LinkParserMultilineTest {

    @Test
    fun rejoinsLinkBrokenAcrossLines() {
        val links = LinkParser.parseLinks("Update KYC now: bit.ly/sbi-\nkyc-update now")
        assertEquals(listOf("bit.ly/sbi-kyc-update"), links.map { it.rawUrl })
    }

    @Test
    fun rejoinsDomainBrokenAtDot() {
        val links = LinkParser.parseLinks("Visit https://sbi-kyc-update.\ncom/verify today")
        assertEquals("https://sbi-kyc-update.com/verify", links.single().rawUrl)
        assertTrue(links.single().isLookAlike)
    }

    @Test
    fun findsEveryLinkIncludingSameDomain() {
        val links = LinkParser.parseLinks("bit.ly/a1 and bit.ly/b2\nalso tinyurl.com/x9")
        assertEquals(3, links.size)
    }

    @Test
    fun ignoresSentenceEndsAndAmounts() {
        assertTrue(LinkParser.parseLinks("Pay Rs.500 now. disconnected tonight.\nUpdate soon").isEmpty())
    }
}
