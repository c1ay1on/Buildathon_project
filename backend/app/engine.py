"""Orchestrates every check and fuses them into one explainable verdict."""
from __future__ import annotations

import time

from . import db, model, upi, vision
from .rules import (ACTIONS, SCAM_TYPES, Flag, claims_receiving, fuse,
                    pick_scam_type, run_text_rules)

COMMUNITY_MIN = 2          # distinct reporters before a handle counts as "reported"
RULE_W, MODEL_W = 0.8, 0.2  # blend; rules dominate so every point is explainable


def _level(score: int) -> tuple[str, str, str]:
    if score >= 60:
        return "high", "High risk: likely a scam", "ज़्यादा खतरा: यह धोखा हो सकता है"
    if score >= 30:
        return "medium", "Suspicious: be careful", "संदिग्ध: सावधान रहें"
    return "low", "Low risk", "कम खतरा"


def analyze(text: str = "", upi_id: str = "", amount: float | None = None, note: str = "",
            payee_name: str = "", image: bytes | None = None, session_id: str = "") -> dict:
    t0 = time.perf_counter()
    flags: list[Flag] = []
    kinds: list[str] = []
    warnings: list[str] = []
    qr_info = None
    identifiers: list[str] = []

    # ---- 1. Image: QR first (fast), then OCR for screenshots ---------------
    ocr_txt = ""
    if image:
        payloads = vision.decode_qr(image)
        if payloads:
            kinds.append("qr")
            parsed = upi.parse_upi_uri(payloads[0])
            if parsed:
                qr_info = {**parsed, "direction": "DEBIT"}
                qr_info["explain_en"] = ("Scanning this QR SENDS money from your account"
                                         + (f" (₹{parsed['amount']:g})" if parsed["amount"] else "") +
                                         f" to {parsed['payee_name'] or parsed['payee_vpa']}.")
                qr_info["explain_hi"] = ("इस QR को स्कैन करने से आपके खाते से पैसे जाएंगे"
                                         + (f" (₹{parsed['amount']:g})" if parsed["amount"] else "") + "।")
                upi_id = upi_id or parsed["payee_vpa"]
                payee_name = payee_name or parsed["payee_name"]
                amount = amount if amount is not None else parsed["amount"]
                note = note or parsed["note"]
            else:
                qr_info = {"direction": "NOT_UPI", "raw": payloads[0]}
                flags += run_text_rules(payloads[0], source="qr")
        else:
            kinds.append("screenshot")
            ocr_txt, warn = vision.ocr_text(image)
            if warn:
                warnings.append(warn)

    # ---- 2. Text rules on everything the user gave us ---------------------
    all_text = " ".join(x for x in [text, ocr_txt, note] if x)
    if text:
        kinds.append("text")
        flags += run_text_rules(text, "text")
    if ocr_txt:
        flags += run_text_rules(ocr_txt, "screenshot")
    if note:
        flags += run_text_rules(note, "upi_note")

    # ---- 3. UPI ID checks (given, from QR, or found inside the text) -------
    vpas = ([upi_id.lower()] if upi_id else []) + upi.find_vpas(all_text)
    vpas = list(dict.fromkeys(v for v in vpas if v))
    if upi_id and "upi" not in kinds:
        kinds.append("upi")
    for v in vpas:
        identifiers.append(v)
        flags += upi.check_vpa(v)

    mm = upi.name_mismatch(all_text, payee_name, vpas[0] if vpas else "")
    if mm:
        flags.append(mm)
    flags += upi.amount_flags(amount, note)

    # ---- 4. THE key cross-check: QR debits while the story says "receive" --
    if qr_info and qr_info.get("direction") == "DEBIT" and claims_receiving(all_text):
        flags.append(Flag("qr_debit_vs_credit", 0.9, "refund_qr",
                          "The message says you will RECEIVE money, but this QR will TAKE money from you.",
                          "मैसेज कहता है आपको पैसे मिलेंगे, लेकिन यह QR आपके खाते से पैसे काटेगा।",
                          [{"text": qr_info["raw"][:80], "start": 0, "end": 0, "source": "qr"}], critical=True))

    # ---- 5. Community intelligence ----------------------------------------
    community = []
    for ident in identifiers + upi.find_phone_numbers(all_text):
        rc = db.report_count(ident)
        if rc["reports"]:
            community.append(rc)
        if rc["reports"] >= COMMUNITY_MIN:
            flags.append(Flag("community_reported", min(0.3 + 0.1 * rc["reports"], 0.8),
                              rc["top_scam_type"] or "generic",
                              f"{rc['reports']} people have reported {ident} as a scam.",
                              f"{rc['reports']} लोगों ने {ident} को धोखा बताया है।",
                              [{"text": ident, "start": 0, "end": 0, "source": "community"}]))

    # ---- 6. Attack-chain detection across one session ---------------------
    hist = db.session_history(session_id)
    seen = set(k for h in hist for k in (h["input_kinds"] or "").split(",")) | set(kinds)
    risky_steps = sum(1 for h in hist if h["score"] >= 30) + (1 if flags else 0)
    if session_id and len(seen & {"text", "qr", "upi", "screenshot"}) >= 2 and risky_steps >= 2:
        flags.append(Flag("attack_chain", 0.5, pick_scam_type(flags) if flags else "generic",
                          f"This is step {len(hist) + 1} of a multi-step scam script (message, then QR/collect request) seen in the last 15 minutes.",
                          f"यह पिछले 15 मिनट में आए कई-चरण वाले धोखे का हिस्सा है (मैसेज के बाद QR/रिक्वेस्ट)।"))

    # ---- 7. Fuse -----------------------------------------------------------
    rule_score = fuse(flags)
    ml_p = model.predict(all_text) if all_text else None
    if ml_p is None:
        score = rule_score
    else:
        score = round(RULE_W * rule_score + MODEL_W * ml_p * 100)
        if any(f.critical for f in flags):
            score = max(score, 90)

    scam_key = pick_scam_type(flags)
    level, label_en, label_hi = _level(score)

    # Honest uncertainty: little input, or model and rules disagree strongly
    unsure = False
    if not flags and ml_p is not None and ml_p > 0.6:
        unsure = True
        warnings.append("No clear red flags, but the wording resembles past scams.")
    if not (text or ocr_txt or qr_info or upi_id):
        unsure = True
        warnings.append("Nothing to analyse.")
    if unsure and level == "low":
        level, label_en, label_hi = "unsure", "Not sure: verify first", "पक्का नहीं: पहले जांच करें"

    action_key = scam_key if flags else ("unsure" if unsure else "safe")
    type_en, type_hi = SCAM_TYPES.get(scam_key, ("No scam pattern found", "कोई धोखा नहीं मिला")) if flags else ("No scam pattern found", "कोई धोखा नहीं मिला")
    flags.sort(key=lambda f: (-int(f.critical), -f.weight))
    flag_dicts = [f.to_dict() for f in flags]

    latency = round((time.perf_counter() - t0) * 1000, 1)
    aid = db.save_analysis(session_id, kinds, score, level, scam_key, flag_dicts, identifiers, latency)

    return {
        "analysis_id": aid,
        "risk_score": score,
        "level": level,
        "verdict": {"en": label_en, "hi": label_hi},
        "scam_type": {"key": scam_key if flags else "none", "en": type_en, "hi": type_hi},
        "action": {"en": ACTIONS[action_key][0], "hi": ACTIONS[action_key][1]},
        "red_flags": flag_dicts,
        "score_breakdown": {"rules": rule_score, "model": None if ml_p is None else round(ml_p * 100),
                            "blend": f"{int(RULE_W*100)}% rules + {int(MODEL_W*100)}% model; critical flags force >= 90"},
        "qr": qr_info,
        "ocr_text": ocr_txt or None,
        "community": community,
        "identifiers": identifiers,
        "inputs": kinds,
        "warnings": warnings,
        "latency_ms": latency,
    }
