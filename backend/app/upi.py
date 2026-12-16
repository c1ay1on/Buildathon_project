"""UPI ID (VPA), UPI QR URI and payee-name checks."""
from __future__ import annotations

import re
from urllib.parse import urlparse, parse_qs, unquote

from .rules import Flag, normalize

VPA_RE = re.compile(r"\b([a-zA-Z0-9.\-_]{2,256})@([a-zA-Z][a-zA-Z0-9]{1,63})\b")

# Common PSP / bank handles (suffix after @). Unknown suffix = suspicious.
KNOWN_HANDLES = {
    "ybl", "ibl", "axl", "paytm", "ptyes", "ptaxis", "pthdfc", "ptsbi", "okaxis", "okhdfcbank",
    "okicici", "oksbi", "upi", "apl", "yapl", "rapl", "abfspay", "axisbank", "axisb", "sbi", "icici",
    "hdfcbank", "kotak", "kmbl", "yesbank", "yesbankltd", "airtel", "freecharge", "fbl", "ikwik",
    "jupiteraxis", "idfcbank", "idfcfirst", "indus", "federal", "barodampay", "pnb", "cnrb", "uboi",
    "mahb", "aubank", "rbl", "dbs", "hsbc", "sc", "citi", "boi", "unionbank", "centralbank", "jio",
    "naviaxis", "superyes", "waaxis", "wahdfcbank", "waicici", "wasbi", "slc", "pingpay", "amazonpay",
    "postbank", "equitas", "dlb", "kbl", "kvb", "tjsb", "cub", "iob", "indianbank", "psb", "ucobank",
}

# Consumer PSP handles where *personal* IDs live (anyone can make one).
CONSUMER_HANDLES = {"ybl", "ibl", "axl", "paytm", "ptyes", "ptaxis", "pthdfc", "ptsbi", "okaxis",
                    "okhdfcbank", "okicici", "oksbi", "apl", "yapl", "fbl", "ikwik", "jupiteraxis",
                    "naviaxis", "superyes", "waaxis", "wahdfcbank", "waicici", "wasbi", "upi", "axl"}

# Brands / authorities scammers impersonate.
BRANDS = ["sbi", "hdfc", "icici", "axis", "kotak", "paytm", "phonepe", "gpay", "googlepay", "amazon",
          "flipkart", "rbi", "npci", "bescom", "msedcl", "mahadiscom", "tatapower", "adani", "torrent",
          "electricity", "incometax", "irctc", "lic", "jio", "airtel", "uidai", "aadhaar", "bajaj"]
BAIT_WORDS = ["kyc", "refund", "support", "helpdesk", "customercare", "care", "official", "verify",
              "update", "reward", "cashback", "lottery", "prize", "govt", "gov", "bill", "claim"]

HOMOGLYPH = str.maketrans({"0": "o", "1": "l", "3": "e", "5": "s", "@": "a", "$": "s", "7": "t", "8": "b"})

CLAIMED_ORG_WORDS = {
    "sbi": ["sbi", "state bank"], "hdfc": ["hdfc"], "icici": ["icici"], "axis": ["axis"],
    "electricity": ["electricity", "bijli", "msedcl", "mahadiscom", "bescom", "power", "बिजली"],
    "paytm": ["paytm"], "phonepe": ["phonepe"], "amazon": ["amazon"], "flipkart": ["flipkart"],
    "rbi": ["rbi", "reserve bank"], "incometax": ["income tax"], "irctc": ["irctc"], "lic": ["lic"],
    "police": ["police", "cyber cell", "cbi"],
}


def _lev(a: str, b: str) -> int:
    if a == b:
        return 0
    prev = list(range(len(b) + 1))
    for i, ca in enumerate(a, 1):
        cur = [i]
        for j, cb in enumerate(b, 1):
            cur.append(min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (ca != cb)))
        prev = cur
    return prev[-1]


def find_vpas(text: str) -> list[str]:
    return [f"{u}@{h}".lower() for u, h in VPA_RE.findall(text or "")]


def check_vpa(vpa: str) -> list[Flag]:
    flags: list[Flag] = []
    vpa = (vpa or "").strip().lower()
    if "@" not in vpa:
        return flags
    user, handle = vpa.rsplit("@", 1)
    ev = [{"text": vpa, "start": 0, "end": len(vpa), "source": "upi_id"}]

    if handle not in KNOWN_HANDLES:
        flags.append(Flag("unknown_handle", 0.3, "lookalike_handle",
                          f"'@{handle}' is not a known bank/UPI app handle.",
                          f"'@{handle}' किसी जाने-माने बैंक/UPI ऐप का हैंडल नहीं है।", ev))
        # look-alike of a real handle, e.g. @okaxix, @ybI
        close = [h for h in KNOWN_HANDLES if _lev(handle.translate(HOMOGLYPH), h) == 1]
        if close:
            flags.append(Flag("lookalike_psp", 0.5, "lookalike_handle",
                              f"'@{handle}' looks like '@{close[0]}' with one letter changed.",
                              f"'@{handle}' असली '@{close[0]}' जैसा दिखता है, एक अक्षर बदला गया है।", ev))

    tokens = re.split(r"[.\-_]", user)
    squashed = user.replace(".", "").replace("-", "").replace("_", "")
    deglyphed = squashed.translate(HOMOGLYPH)
    brand_hit = next((b for b in BRANDS if b in deglyphed), None)
    bait_hit = next((w for w in BAIT_WORDS if w in squashed), None)

    if brand_hit and handle in CONSUMER_HANDLES:
        flags.append(Flag("brand_on_personal_handle", 0.55, "lookalike_handle",
                          f"Uses the name '{brand_hit.upper()}' on a personal UPI app handle. Real banks don't collect money from IDs like this.",
                          f"'{brand_hit.upper()}' का नाम एक निजी UPI आईडी पर है। असली बैंक ऐसी आईडी से पैसे नहीं मांगते।", ev))
    elif brand_hit and brand_hit not in squashed:
        flags.append(Flag("homoglyph", 0.5, "lookalike_handle",
                          f"Spells '{brand_hit.upper()}' with look-alike characters (e.g. 0 for o, 1 for l).",
                          f"'{brand_hit.upper()}' को मिलते-जुलते अक्षरों से लिखा है (जैसे o की जगह 0)।", ev))
    if bait_hit:
        flags.append(Flag("bait_word_in_id", 0.3, "lookalike_handle",
                          f"The UPI ID contains the bait word '{bait_hit}'.",
                          f"UPI आईडी में '{bait_hit}' जैसा झांसे वाला शब्द है।", ev))
    if re.fullmatch(r"[6-9]\d{9}", user) and handle in CONSUMER_HANDLES and brand_hit is None:
        pass  # a plain phone-number ID is normal; don't flag
    return flags


def parse_upi_uri(data: str) -> dict | None:
    """Parse upi://pay?pa=..&pn=..&am=..&tn=.. into a dict. Returns None if not UPI."""
    if not data or not data.lower().startswith("upi://"):
        return None
    u = urlparse(data)
    q = {k.lower(): unquote(v[0]) for k, v in parse_qs(u.query).items()}
    return {
        "action": u.netloc.lower() or u.path.strip("/").lower(),   # pay / collect / mandate
        "payee_vpa": q.get("pa", "").lower(),
        "payee_name": q.get("pn", ""),
        "amount": float(q["am"]) if q.get("am", "").replace(".", "", 1).isdigit() else None,
        "note": q.get("tn", ""),
        "merchant_code": q.get("mc", ""),
        "raw": data,
    }


def claimed_orgs(text: str) -> list[str]:
    t = normalize(text)
    return [org for org, words in CLAIMED_ORG_WORDS.items() if any(w in t for w in words)]


def name_mismatch(context_text: str, payee_name: str, vpa: str = "") -> Flag | None:
    """Message claims to be SBI/Electricity board but payee is 'Rahul Kumar'."""
    orgs = claimed_orgs(context_text)
    if not orgs or not (payee_name or vpa):
        return None
    target = normalize(payee_name + " " + vpa)
    if any(any(w in target for w in CLAIMED_ORG_WORDS[o]) for o in orgs):
        return None
    shown = payee_name or vpa
    return Flag("merchant_mismatch", 0.5, "lookalike_handle",
                f"The message claims to be from {orgs[0].upper()}, but the money goes to '{shown}'.",
                f"मैसेज {orgs[0].upper()} के नाम से है, पर पैसे '{shown}' को जा रहे हैं।",
                [{"text": shown, "start": 0, "end": len(shown), "source": "payee"}])


def amount_flags(amount: float | None, note: str = "") -> list[Flag]:
    flags: list[Flag] = []
    if amount is None:
        return flags
    if 0 < amount <= 10:
        flags.append(Flag("tiny_amount", 0.2, "generic",
                          f"₹{amount:g} 'verification' payments are a common first step to test if you'll pay.",
                          f"₹{amount:g} का 'वेरिफ़िकेशन' पेमेंट अक्सर धोखे का पहला कदम होता है।"))
    if amount >= 10000:
        flags.append(Flag("large_amount", 0.15, "generic",
                          f"Large amount: ₹{amount:,.0f}. Double-check before approving.",
                          f"बड़ी रकम: ₹{amount:,.0f}। मंज़ूर करने से पहले दोबारा जांचें।"))
    return flags


PHONE_RE = re.compile(r"(?<!\d)(?:\+?91[\s-]?)?([6-9]\d{9})(?!\d)")


def find_phone_numbers(text: str) -> list[str]:
    return list(dict.fromkeys(PHONE_RE.findall(text or "")))
