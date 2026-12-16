"""Extra checks: sender header, call-this-number, link X-ray, guardian alert, reviewed-safe list.

All static checks are offline and take well under a millisecond, so /api/analyze stays < 1 s.
The deep link X-ray (follows short-link redirects) is a separate endpoint because it uses the network.
"""
from __future__ import annotations

import ipaddress
import os
import re
import time
from urllib.parse import quote, urlparse

import httpx

from . import db
from .rules import Flag
from .upi import claimed_orgs, find_phone_numbers

# --------------------------------------------------------------------------
# 1. Sender header check (TRAI DLT). Real banks/boards send SMS from headers
#    like "VM-SBIBNK" or "AX-MSEDCL-S". A normal 10-digit mobile number that
#    claims to be SBI / the electricity board is a strong red flag.
# --------------------------------------------------------------------------
DLT_RE = re.compile(r"^[A-Z]{2}-[A-Z0-9]{3,9}(-[PSTG])?$")
ORG_HEADER_HINTS = {
    "sbi": ["SBI"], "hdfc": ["HDFC"], "icici": ["ICICI"], "axis": ["AXIS"], "paytm": ["PAYTM", "PYTM"],
    "phonepe": ["PHONPE", "PHONEPE"], "amazon": ["AMAZON", "AMZN"], "flipkart": ["FLPKRT", "FKRT"],
    "electricity": ["MSEDCL", "MAHAVT", "BESCOM", "TPOWER", "ADANI", "TATAPW", "BSES", "MSEB"],
    "rbi": ["RBI"], "incometax": ["ITDEPT", "INCOME"], "irctc": ["IRCTC"], "lic": ["LIC"],
}


def check_sender(sender: str, text: str) -> list[Flag]:
    s = (sender or "").strip()
    if not s:
        return []
    orgs = claimed_orgs(text)
    ev = [{"text": s, "start": 0, "end": len(s), "source": "sender"}]
    up = s.upper().replace(" ", "")
    if DLT_RE.match(up):
        header = up.split("-")[1]
        if orgs and orgs[0] in ORG_HEADER_HINTS and not any(h in header for h in ORG_HEADER_HINTS[orgs[0]]):
            return [Flag("sender_header_mismatch", 0.3, "generic",
                         f"The message claims to be {orgs[0].upper()}, but the sender '{s}' is a different company.",
                         f"मैसेज {orgs[0].upper()} के नाम से है, पर भेजने वाला '{s}' कोई और है।", ev)]
        return []  # registered business header: no flag (shown as a safe signal by the UI)
    digits = re.sub(r"\D", "", s)
    if len(digits) >= 10 and orgs and orgs[0] != "police":
        cat = "utility" if orgs[0] == "electricity" else "kyc"
        return [Flag("personal_number_sender", 0.45, cat,
                     f"A normal mobile number ({s}) is pretending to be {orgs[0].upper()}. Real banks and boards send SMS from names like 'VM-SBIBNK'.",
                     f"एक आम मोबाइल नंबर ({s}) ख़ुद को {orgs[0].upper()} बता रहा है। असली बैंक 'VM-SBIBNK' जैसे नाम से SMS भेजते हैं।", ev)]
    return []


def sender_is_registered(sender: str) -> bool:
    return bool(sender) and bool(DLT_RE.match(sender.strip().upper().replace(" ", "")))


# --------------------------------------------------------------------------
# 2. "Call this personal number" inside a threat / official-sounding message.
# --------------------------------------------------------------------------
THREAT_RE = re.compile(r"\b(cut|disconnect\w*|block\w*|suspend\w*|expire\w*|arrest|legal action|band|officer|urgent\w*|immediately|tonight)\b|(कट|बंद|तुरंत)", re.I)


def check_call_number(text: str) -> list[Flag]:
    phones = find_phone_numbers(text or "")
    if not phones or not THREAT_RE.search(text or "") or not claimed_orgs(text):
        return []
    p = phones[0]
    return [Flag("personal_number_to_call", 0.35, "generic",
                 f"Asks you to call a personal mobile number ({p}). Real offices give official helplines, not mobile numbers.",
                 f"निजी मोबाइल नंबर ({p}) पर कॉल करवाता है। असली दफ़्तर सरकारी हेल्पलाइन देते हैं, मोबाइल नंबर नहीं।",
                 [{"text": p, "start": 0, "end": 0, "source": "text"}])]


# --------------------------------------------------------------------------
# 3. Link X-ray. Static part runs inside every analysis; deep part follows redirects.
# --------------------------------------------------------------------------
URL_RE = re.compile(r"(?:https?://|www\.)[^\s<>\"']+|\b[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:xyz|top|club|info|online|site|live|buzz|icu|shop|vip|link|click|in|com|ly|gy)/[^\s<>\"']*", re.I)
SHORTENERS = {"bit.ly", "tinyurl.com", "cutt.ly", "is.gd", "t.ly", "rb.gy", "shorturl.at", "tiny.cc", "goo.gl",
              "ow.ly", "rebrand.ly", "s.id", "v.gd", "t.co", "wa.link"}
CHEAP_TLDS = (".xyz", ".top", ".club", ".info", ".online", ".site", ".live", ".buzz", ".icu", ".shop", ".vip",
              ".work", ".click", ".link", ".fun", ".space", ".cyou", ".rest", ".lol")
OFFICIAL_DOMAINS = {
    "sbi": ["sbi.co.in", "onlinesbi.sbi", "sbi.bank.in", "onlinesbi.com", "sbicard.com"],
    "hdfc": ["hdfcbank.com", "hdfc.bank.in", "hdfc.com"], "icici": ["icicibank.com", "icici.bank.in"],
    "axis": ["axisbank.com", "axis.bank.in"], "paytm": ["paytm.com"], "phonepe": ["phonepe.com"],
    "amazon": ["amazon.in", "amazon.com"], "flipkart": ["flipkart.com"], "rbi": ["rbi.org.in"],
    "incometax": ["incometax.gov.in"], "irctc": ["irctc.co.in"], "lic": ["licindia.in"],
    "msedcl": ["mahadiscom.in"], "mahadiscom": ["mahadiscom.in"], "bescom": ["bescom.co.in"],
    "npci": ["npci.org.in"], "kyc": [],
}


def find_urls(text: str) -> list[str]:
    out = []
    for m in URL_RE.finditer(text or ""):
        u = m.group(0).rstrip(".,)!")
        if "@" not in u:
            out.append(u)
    return list(dict.fromkeys(out))[:5]


def _host(url: str) -> str:
    u = url if url.lower().startswith("http") else "http://" + url
    return (urlparse(u).hostname or "").lower()


def static_link_flags(url: str) -> list[Flag]:
    host = _host(url)
    if not host:
        return []
    path = urlparse(url if url.lower().startswith("http") else "http://" + url).path.lower()
    ev = [{"text": url[:80], "start": 0, "end": 0, "source": "link"}]
    flags: list[Flag] = []
    try:
        ipaddress.ip_address(host)
        flags.append(Flag("ip_link", 0.4, "phishing", f"'{url}' is a raw number address, not a real website.",
                          f"'{url}' असली वेबसाइट नहीं, सिर्फ़ नंबर वाला पता है।", ev))
    except ValueError:
        pass
    if "xn--" in host:
        flags.append(Flag("punycode_link", 0.5, "phishing", f"'{host}' uses disguised letters to copy a real website.",
                          f"'{host}' नकली अक्षरों से असली वेबसाइट की नकल करता है।", ev))
    if host.endswith(CHEAP_TLDS):
        flags.append(Flag("cheap_domain", 0.25, "phishing", f"'{host}' uses a cheap domain ending that scammers often use.",
                          f"'{host}' सस्ता डोमेन है जो धोखेबाज़ अक्सर इस्तेमाल करते हैं।", ev))
    if ".apk" in path:
        flags.append(Flag("apk_download", 0.6, "remote_access", "The link downloads an app file (.apk) from outside the Play Store.",
                          "यह लिंक Play Store के बाहर से ऐप (.apk) डाउनलोड करता है।", ev, critical=True))
    flat = host.replace("-", "").replace(".", "")
    for brand, domains in OFFICIAL_DOMAINS.items():
        if brand in flat and not any(host == d or host.endswith("." + d) for d in domains):
            real = domains[0] if domains else "the official app"
            flags.append(Flag("fake_brand_domain", 0.55, "phishing",
                              f"'{host}' uses the name '{brand.upper()}' but is NOT the real website ({real}).",
                              f"'{host}' में '{brand.upper()}' का नाम है पर यह असली वेबसाइट ({real}) नहीं है।", ev))
            break
    return flags


def xray(url: str, timeout: float = 3.0) -> dict:
    """Follow redirects (HEAD, no body download) and re-check the final address."""
    start = url if url.lower().startswith("http") else "http://" + url
    chain, final, status, error = [start], start, None, None
    try:
        with httpx.Client(follow_redirects=False, timeout=timeout,
                          headers={"User-Agent": "Mozilla/5.0 (Linux; Android 13) ScamShield/1.0"}) as c:
            for _ in range(6):
                r = c.head(final)
                if r.status_code in (403, 405):
                    r = c.get(final)
                status = r.status_code
                loc = r.headers.get("location")
                if r.is_redirect and loc:
                    final = str(httpx.URL(final).join(loc))
                    chain.append(final)
                else:
                    break
    except Exception as e:  # honest: report that we couldn't open it
        error = e.__class__.__name__
    flags = static_link_flags(final)
    if _host(start) in SHORTENERS and len(chain) > 1:
        flags.append(Flag("short_link_hidden", 0.2, "phishing",
                          f"The short link hides its real address: {_host(final)}.",
                          f"छोटा लिंक असली पता छुपाता है: {_host(final)}।"))
    sb = _safe_browsing(final)
    if sb:
        flags.append(Flag("google_safe_browsing", 0.8, "phishing", f"Google Safe Browsing lists this link as {sb}.",
                          f"Google Safe Browsing ने इस लिंक को ख़तरनाक ({sb}) बताया है।", critical=True))
    return {"input": url, "final_url": final, "final_host": _host(final), "redirects": len(chain) - 1,
            "redirect_chain": chain, "http_status": status, "error": error,
            "red_flags": [f.to_dict() for f in flags]}


def _safe_browsing(url: str) -> str | None:
    key = os.getenv("GOOGLE_SAFE_BROWSING_KEY")
    if not key:
        return None
    try:
        r = httpx.post(f"https://safebrowsing.googleapis.com/v4/threatMatches:find?key={key}", timeout=2.0, json={
            "client": {"clientId": "upi-scam-shield", "clientVersion": "1.0"},
            "threatInfo": {"threatTypes": ["MALWARE", "SOCIAL_ENGINEERING", "UNWANTED_SOFTWARE"],
                           "platformTypes": ["ANY_PLATFORM"], "threatEntryTypes": ["URL"],
                           "threatEntries": [{"url": url}]}})
        m = r.json().get("matches")
        return m[0]["threatType"].replace("_", " ").lower() if m else None
    except Exception:
        return None


# --------------------------------------------------------------------------
# 4. Reviewed-safe list: when a reviewer confirms a false positive, its UPI IDs /
#    numbers are remembered so the same mistake isn't repeated.
# --------------------------------------------------------------------------
def init():
    with db.conn() as c:
        c.execute("CREATE TABLE IF NOT EXISTS safe_list (identifier TEXT PRIMARY KEY, created_at REAL)")


def mark_safe(identifiers: list[str]):
    with db.conn() as c:
        for i in identifiers:
            if i:
                c.execute("INSERT OR IGNORE INTO safe_list VALUES (?, ?)", (i.strip().lower(), time.time()))


def reviewed_safe(identifiers: list[str]) -> list[str]:
    if not identifiers:
        return []
    with db.conn() as c:
        return [i for i in identifiers if c.execute("SELECT 1 FROM safe_list WHERE identifier=?", (i.lower(),)).fetchone()]


# --------------------------------------------------------------------------
# 5. Family guardian alert: one tap opens WhatsApp with a ready message (no paid API).
# --------------------------------------------------------------------------
def guardian_links(phone: str, name: str, score: int, scam_type: str, action: str, snippet: str = "") -> dict:
    d = re.sub(r"\D", "", phone or "")
    if len(d) == 10:
        d = "91" + d
    msg = (f"Scam Shield alert: {name or 'Your family member'} just got a likely scam ({scam_type}, risk {score}/100). "
           f"Please call them now. Advice shown: {action}")
    if snippet:
        msg += f'\nMessage: "{snippet[:160]}"'
    return {"message": msg, "whatsapp_url": f"https://wa.me/{d}?text={quote(msg)}", "sms_url": f"sms:+{d}?body={quote(msg)}"}
