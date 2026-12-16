"""Explainable rule engine for UPI scam detection.

Every rule returns evidence (the exact matched words + character span) so the
frontend can highlight them, and a weight in 0..1. Scores are fused with a
noisy-OR so many weak signals add up but the total never passes 100.
"""
from __future__ import annotations

import re
import unicodedata
from dataclasses import dataclass, field, asdict


@dataclass
class Flag:
    id: str
    weight: float            # 0..1 contribution
    category: str            # maps to a scam type
    en: str                  # plain-English reason
    hi: str                  # plain-Hindi reason
    evidence: list = field(default_factory=list)   # [{"text":..,"start":..,"end":..,"source":..}]
    critical: bool = False   # forces score >= 90

    def to_dict(self):
        d = asdict(self)
        d["points"] = round(self.weight * 100)
        return d


# --------------------------------------------------------------------------
# Rule table: (id, category, weight, critical, [regex...], en, hi)
# Regexes run on lower-cased, NFKC-normalised text. Hindi (Devanagari) and
# Hinglish (Roman Hindi) are included on purpose.
# --------------------------------------------------------------------------
RULES = [
    ("urgency", "generic", 0.25, False, [
        r"\b(urgent(ly)?|immediately|right now|asap|last (warning|chance|reminder)|final notice)\b",
        r"\b(today|tonight|within \d+ ?(hours?|hrs?|minutes?|mins?))\b",
        r"\b(turant|abhi|aaj raat|jaldi)\b",
        r"(तुरंत|अभी|आज रात|अंतिम चेतावनी|जल्दी)",
    ], "Creates panic and rushes you to act fast.",
       "डर और जल्दबाज़ी पैदा करता है ताकि आप सोचें नहीं।"),

    ("threat_disconnect", "utility", 0.35, False, [
        r"\b(electricity|power|bijli|light|connection|gas)\b.{0,40}\b(cut|disconnect\w*|band|suspend\w*)",
        r"\b(will be|hoga|ho jayega)\s+(cut|disconnected|blocked|suspended|band)",
        r"(बिजली|कनेक्शन).{0,30}(कट|काट|बंद)",
    ], "Threatens to cut your electricity or service. Real boards send a notice, not an SMS with a phone number.",
       "बिजली/सेवा काटने की धमकी देता है। असली बिजली विभाग ऐसे SMS नहीं भेजता।"),

    ("kyc", "kyc", 0.4, False, [
        r"\b(kyc|re-?kyc|pan (card )?(update|link)|aadha?a?r (update|link)|account (will be )?(blocked|suspended|frozen|deactivated))\b",
        r"(केवाईसी|खाता बंद|अकाउंट बंद)",
    ], "Asks you to 'update KYC' or says your account will be blocked. Banks never do KYC over SMS, calls or UPI.",
       "KYC अपडेट या खाता बंद होने की बात करता है। बैंक कभी SMS/कॉल/UPI से KYC नहीं करते।"),

    ("receive_by_pay", "refund_qr", 0.6, True, [
        r"\b(scan|enter (your )?(upi )?pin|approve|accept)\b.{0,50}\b(receive|refund|get (the )?money|credit\w*|cashback|claim)",
        r"\b(receive|refund|credit|cashback|claim)\w*\b.{0,50}\b(scan|enter (your )?(upi )?pin|approve the request|accept the request)",
        r"(पैसे पाने|रिफंड|कैशबैक).{0,30}(स्कैन|पिन)",
        r"\b(paise|refund)\b.{0,30}\b(lene|paane)\b.{0,20}\b(scan|pin)\b",
        r"\b(receive|refund|paise|cashback|paane|lene)\b.{0,40}\b(pin|scan)\b.{0,15}\b(daal\w*|dal\w*|enter|karo|karein|kijiye)\b",
        r"\b(pin|scan)\b.{0,15}\b(daal\w*|dalo|enter karo|karo)\b.{0,40}\b(receive|refund|paise|cashback|milenge|paane)\b",
    ], "Says you must scan a QR / enter PIN / approve to RECEIVE money. A UPI PIN is only ever needed to SEND money.",
       "पैसे पाने के लिए QR स्कैन या PIN डालने को कहता है। UPI PIN सिर्फ पैसे भेजने के लिए लगता है, पाने के लिए कभी नहीं।"),

    ("lottery", "lottery", 0.45, False, [
        r"\b(won|winner|lottery|lucky draw|jackpot|prize|kbc|congratulations|selected for (a )?reward)\b",
        r"(लॉटरी|इनाम|जीत|बधाई हो)",
    ], "Promises a prize or lottery you never entered.",
       "ऐसे इनाम/लॉटरी का वादा करता है जिसमें आपने कभी भाग नहीं लिया।"),

    ("wrong_transfer", "wrong_transfer", 0.45, False, [
        r"\b(sent|transferred|paid)\b.{0,25}\b(by mistake|wrongly|galti se)\b",
        r"\b(galti se|by mistake)\b.{0,40}\b(return|wapas|refund|bhej)",
        r"\bplease (return|send (it )?back)\b",
        r"(गलती से).{0,30}(भेज|वापस)",
    ], "'I sent money by mistake, please return it' is a known trick. Check your bank app balance, not the SMS.",
       "'गलती से पैसे भेज दिए, वापस करो' एक जानी-मानी चाल है। SMS नहीं, बैंक ऐप में बैलेंस देखें।"),

    ("call_number", "generic", 0.3, False, [
        r"\b(call|contact|whatsapp|sampark)\b.{0,25}(\+?91[\s-]?)?[6-9]\d{9}\b",
        r"(कॉल करें|संपर्क करें).{0,25}[6-9]\d{9}",
    ], "Pushes you to call a personal mobile number instead of the official helpline.",
       "आधिकारिक हेल्पलाइन की जगह किसी निजी मोबाइल नंबर पर कॉल करने को कहता है।"),

    ("link", "phishing", 0.35, False, [
        r"\b(bit\.ly|tinyurl|t\.co|cutt\.ly|rb\.gy|is\.gd|shorturl|tiny\.cc|goo\.gl)/\S+",
        r"https?://\S+",
        r"\b\S+\.apk\b",
    ], "Contains a link. Scam links copy bank pages to steal your details.",
       "इसमें एक लिंक है। फ़र्ज़ी लिंक बैंक जैसा पेज दिखाकर जानकारी चुराते हैं।"),

    ("otp_pin_ask", "generic", 0.55, True, [
        r"\b(share|send|tell|batao|bata do)\b.{0,20}\b(otp|pin|cvv|password)\b",
        r"\b(otp|pin|cvv)\b.{0,20}\b(share|send|batao|bata do|tell|daal\w*|dalo|enter kar\w*)\b",
        r"(ओटीपी|पिन).{0,20}(बताएं|भेजें|शेयर)",
    ], "Asks for your OTP / PIN / CVV. No bank or company ever asks for these.",
       "OTP/PIN/CVV मांगता है। कोई भी बैंक या कंपनी ये कभी नहीं मांगती।"),

    ("remote_app", "remote_access", 0.55, True, [
        r"\b(anydesk|teamviewer|quick ?support|rustdesk|airdroid|screen ?share)\b",
    ], "Asks you to install a screen-sharing app. That lets the scammer see and control your phone.",
       "स्क्रीन-शेयर ऐप इंस्टॉल करवाता है जिससे ठग आपका फ़ोन देख और चला सकता है।"),

    ("authority", "impersonation", 0.4, False, [
        r"\b(cbi|police|cyber ?cell|customs|narcotics|ed officer|trai|digital arrest|arrest warrant|fedex|parcel (seized|held))\b",
        r"(पुलिस|गिरफ्तार|साइबर सेल|कस्टम)",
    ], "Pretends to be police/CBI/customs. Agencies never demand payment on a call or UPI.",
       "पुलिस/CBI/कस्टम बनकर डराता है। सरकारी एजेंसियां कॉल या UPI पर पैसे नहीं मांगतीं।"),

    ("job_task", "job_task", 0.4, False, [
        r"\b(work from home|part[- ]time job|daily (earn|income)|earn ₹?\d+.{0,15}(daily|per day)|like (youtube )?videos|rate (hotels|products)|telegram task)\b",
        r"\b(liking|like|rate|review)\b.{0,20}\b(videos?|hotels?|products?|reviews?)\b",
        r"\bearn\b.{0,20}\b(daily|per day|roz)\b",
    ], "Easy-money job or 'task' offer. These ask for a deposit later and never pay back.",
       "आसान कमाई वाली नौकरी/टास्क का ऑफ़र। बाद में पैसे जमा करवाकर वापस नहीं देते।"),

    ("advance_fee", "job_task", 0.45, False, [
        r"\b(registration|joining|security|processing|activation)\s+(fee|deposit|charge|amount)s?\b",
        r"\b(pay|deposit|jama)\b.{0,15}₹?\s?\d+.{0,25}\b(to (start|join|unlock|withdraw)|fee|deposit)\b",
        r"(रजिस्ट्रेशन फीस|जमा राशि)",
    ], "Asks you to pay a fee first to get a job, prize or loan. That money never comes back.",
       "नौकरी/इनाम/लोन के लिए पहले फीस मांगता है। वो पैसा कभी वापस नहीं आता।"),

    ("collect_request", "refund_qr", 0.3, False, [
        r"\b(collect request|payment request|requested ₹?\s?\d+|request(ed)? money|has requested)\b",
        r"(पेमेंट रिक्वेस्ट|पैसे मांगे)",
    ], "This is a COLLECT request: approving it takes money OUT of your account.",
       "यह 'कलेक्ट रिक्वेस्ट' है: मंज़ूर करने पर पैसे आपके खाते से कटेंगे।"),
]

_COMPILED = [(rid, cat, w, crit, [re.compile(p, re.I) for p in pats], en, hi)
             for rid, cat, w, crit, pats, en, hi in RULES]

SCAM_TYPES = {
    "refund_qr": ("Refund / receive-money trap (QR or collect request)", "रिफंड / पैसे पाने का झांसा (QR या कलेक्ट रिक्वेस्ट)"),
    "kyc": ("Fake KYC / account-block scam", "फ़र्ज़ी KYC / खाता बंद होने का धोखा"),
    "utility": ("Electricity / utility disconnection scam", "बिजली कटने का फ़र्ज़ी मैसेज"),
    "lottery": ("Lottery / prize scam", "लॉटरी / इनाम का धोखा"),
    "wrong_transfer": ("'Sent by mistake, return it' scam", "'गलती से भेजे, वापस करो' धोखा"),
    "impersonation": ("Police / CBI / digital-arrest impersonation", "पुलिस / CBI बनकर धोखा"),
    "remote_access": ("Remote screen-access scam", "स्क्रीन-शेयर ऐप वाला धोखा"),
    "job_task": ("Job / task scam", "नौकरी / टास्क वाला धोखा"),
    "phishing": ("Phishing link", "फ़र्ज़ी लिंक"),
    "lookalike_handle": ("Impersonating UPI handle", "नकली UPI आईडी"),
    "generic": ("Suspicious payment message", "संदिग्ध पेमेंट मैसेज"),
}

ACTIONS = {
    "refund_qr": ("Do not scan or approve. You never need a PIN to receive money.",
                  "स्कैन या मंज़ूर न करें। पैसे पाने के लिए PIN कभी नहीं लगता।"),
    "kyc": ("Do not reply or click. Banks never ask for KYC by SMS. Visit your branch or official app.",
            "जवाब या क्लिक न करें। बैंक SMS से KYC नहीं मांगते। ब्रांच या आधिकारिक ऐप पर जाएं।"),
    "utility": ("Do not pay or call this number. Check your bill on the official electricity board app.",
                "पैसे न दें, इस नंबर पर कॉल न करें। बिल आधिकारिक बिजली ऐप पर देखें।"),
    "lottery": ("Ignore it. You cannot win a lottery you never entered.",
                "अनदेखा करें। बिना भाग लिए लॉटरी नहीं जीती जाती।"),
    "wrong_transfer": ("Do not send money back. Check your bank app; if real, the bank reverses it.",
                       "पैसे वापस न भेजें। बैंक ऐप में चेक करें; सच में आया हो तो बैंक लौटाएगा।"),
    "impersonation": ("Hang up. Police never demand money on a call. Report at 1930.",
                      "फ़ोन काट दें। पुलिस कॉल पर पैसे नहीं मांगती। 1930 पर शिकायत करें।"),
    "remote_access": ("Do not install anything. Uninstall the app if you already did.",
                      "कुछ भी इंस्टॉल न करें। अगर कर लिया है तो तुरंत हटाएं।"),
    "job_task": ("Do not pay any deposit. Real jobs never charge you.",
                 "कोई जमा राशि न दें। असली नौकरी पैसे नहीं मांगती।"),
    "phishing": ("Do not open the link. Type the bank's address yourself.",
                 "लिंक न खोलें। बैंक की वेबसाइट खुद टाइप करें।"),
    "lookalike_handle": ("Do not pay. This UPI ID is pretending to be a bank or company.",
                         "पेमेंट न करें। यह UPI आईडी बैंक/कंपनी होने का दिखावा कर रही है।"),
    "generic": ("Pause. Verify with the official app or helpline before paying.",
                "रुकें। पेमेंट से पहले आधिकारिक ऐप या हेल्पलाइन से पुष्टि करें।"),
    "safe": ("No scam signs found. Still, never share your PIN or OTP.",
             "धोखे के संकेत नहीं मिले। फिर भी PIN या OTP कभी शेयर न करें।"),
    "unsure": ("Not sure. Verify with the sender through a number you already trust.",
               "पक्का नहीं कह सकते। भरोसेमंद नंबर से भेजने वाले से पुष्टि करें।"),
}


def normalize(text: str) -> str:
    return unicodedata.normalize("NFKC", text or "").lower()


def run_text_rules(text: str, source: str = "text") -> list[Flag]:
    """Run every rule on the text and return flags with evidence spans."""
    norm = normalize(text)
    flags: list[Flag] = []
    for rid, cat, w, crit, pats, en, hi in _COMPILED:
        ev = []
        for p in pats:
            for m in p.finditer(norm):
                ev.append({"text": text[m.start():m.end()] if len(text) == len(norm) else m.group(0),
                           "start": m.start(), "end": m.end(), "source": source})
                if len(ev) >= 3:
                    break
        if ev:
            flags.append(Flag(rid, w, cat, en, hi, ev, crit))
    return flags


CLAIM_RECEIVE = re.compile(r"\b(receive|refund|credit\w*|cashback|get money|claim|prize|won|paane|milenge)\b|(पैसे पाने|रिफंड|कैशबैक|मिलेंगे)", re.I)


def claims_receiving(text: str) -> bool:
    return bool(CLAIM_RECEIVE.search(normalize(text)))


def fuse(flags: list[Flag]) -> int:
    """Noisy-OR fusion: 1 - prod(1 - w). Explainable and capped at 100."""
    p = 1.0
    for f in flags:
        p *= (1 - min(max(f.weight, 0), 0.95))
    score = round((1 - p) * 100)
    if any(f.critical for f in flags):
        score = max(score, 90)
    return min(score, 100)


def pick_scam_type(flags: list[Flag]) -> str:
    """Strongest non-generic category wins."""
    if not flags:
        return "safe"
    totals: dict[str, float] = {}
    for f in flags:
        totals[f.category] = totals.get(f.category, 0) + f.weight + (0.5 if f.critical else 0)
    specific = {k: v for k, v in totals.items() if k != "generic"}
    pool = specific or totals
    return max(pool, key=pool.get)
