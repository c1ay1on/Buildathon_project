"""Endpoints used by the SatarkPay web frontend (SatarkpayUpiS).

The core API (main.py) keeps its own response shape. This router adds the
paths the SatarkPay frontend calls: QR analysis from a decoded payload,
dashboard stats, recent checks, community reports and community stats.
"""
from __future__ import annotations

import hashlib
from collections import Counter, defaultdict
from datetime import datetime, timezone, timedelta
from typing import Optional

from fastapi import APIRouter, File, HTTPException, UploadFile
from pydantic import BaseModel, Field

from . import db, engine, upi, vision
from .rules import SCAM_TYPES

router = APIRouter()

CLAIM_TEXT = {
    "receive_refund": "Scan this QR to receive your refund",
    "pay_bill": "Pay your bill by scanning this QR code",
    "send_money": "Send money by scanning this QR code",
    "other_unsure": "",
}

SCAM_KEY_BY_CATEGORY = {
    "Fake Refund": "refund_qr",
    "Electricity Bill Scam": "utility",
    "Traffic Challan Scam": "phishing",
    "Bank / KYC Impersonation": "kyc",
    "Fake Delivery / Parcel": "phishing",
    "Suspicious QR Payment": "refund_qr",
    "Other": "generic",
}

CATEGORY_BY_SCAM = {
    "refund_qr": "Fake Refund",
    "kyc": "Bank / KYC Impersonation",
    "utility": "Electricity Bill Scam",
}


def _iso(ts: float | None) -> str:
    if not ts:
        return datetime.now(timezone.utc).isoformat()
    return datetime.fromtimestamp(ts, tz=timezone.utc).isoformat()


def _mask_identifier(ident: str) -> str:
    ident = ident.strip()
    if "@" in ident:
        user, handle = ident.split("@", 1)
        if len(user) > 5:
            return f"{user[:3]}***{user[-2:]}@{handle}"
        return f"{user[:1]}***@{handle}"
    if ident.isdigit() and len(ident) >= 6:
        return f"{ident[:2]}******{ident[-2:]}"
    return ident


# --------------------------------------------------------------- OCR read
MAX_IMAGE = 5 * 1024 * 1024


@router.post("/api/ocr")
async def ocr_image(file: UploadFile = File(...)):
    """Read text from a screenshot. Analysis stays in /api/analyze/image."""
    data = await file.read()
    if len(data) > MAX_IMAGE:
        raise HTTPException(413, "Image too large (max 5 MB)")
    if not vision.HAS_OCR:
        return {"text": "", "warning": "OCR engine not installed on server; paste the text instead for a full check."}
    text, warning = vision.ocr_text(data)
    return {"text": text, "warning": warning}


# ----------------------------------------------------------------- QR check
class QRIn(BaseModel):
    payload: Optional[str] = None
    message_claim: str = "other_unsure"


@router.post("/api/analyze/qr")
def analyze_qr(body: QRIn):
    payload = (body.payload or "").strip()
    intent = body.message_claim if body.message_claim in CLAIM_TEXT else "other_unsure"
    if not payload:
        return {
            "decode_status": "not_decoded",
            "raw_preview_masked": "",
            "payload_type": "unknown",
            "payee_vpa": None, "masked_vpa": None, "payee_name": None, "amount": None,
            "transaction_note": None, "direction": "UNKNOWN", "claim_intent": intent,
            "claim_mismatch": None, "analysis": engine.analyze(text=""),
        }

    parsed = upi.parse_upi_uri(payload)
    if parsed and parsed.get("payee_vpa"):
        vpa = parsed["payee_vpa"]
        pn = parsed.get("payee_name") or ""
        amt = parsed.get("amount")
        note = parsed.get("note") or ""
        claim = CLAIM_TEXT[intent]
        text = " ".join(x for x in [claim, pn, note, vpa] if x)
        raw = engine.analyze(text=text, upi_id=vpa, amount=amt, note=note, payee_name=pn)
        mismatch = intent == "receive_refund"
        masked = _mask_identifier(vpa)
        return {
            "decode_status": "decoded",
            "raw_preview_masked": payload.replace(vpa, masked),
            "payload_type": "upi_payment",
            "payee_vpa": vpa,
            "masked_vpa": masked,
            "payee_name": pn or None,
            "amount": (f"{amt:g}" if amt is not None else None),
            "transaction_note": note or None,
            "direction": "PAYMENT_REQUEST",
            "claim_intent": intent,
            "claim_mismatch": mismatch,
            "analysis": raw,
        }

    payload_type = "url" if payload.lower().startswith(("http://", "https://")) else "text"
    return {
        "decode_status": "decoded",
        "raw_preview_masked": payload[:120],
        "payload_type": payload_type,
        "payee_vpa": None, "masked_vpa": None, "payee_name": None, "amount": None,
        "transaction_note": None, "direction": "UNKNOWN", "claim_intent": intent,
        "claim_mismatch": None, "analysis": engine.analyze(text=payload),
    }


# ------------------------------------------------------- dashboard numbers
@router.get("/api/dashboard/stats")
def dashboard_stats():
    with db.conn() as c:
        a = c.execute("SELECT COUNT(*) total, COALESCE(SUM(score>=60),0) high FROM analyses").fetchone()
        patterns_a = c.execute("SELECT COUNT(DISTINCT scam_type) n FROM analyses WHERE score>=60").fetchone()["n"]
        r = c.execute("SELECT COUNT(*) n, COUNT(DISTINCT identifier) ids FROM reports").fetchone()
    return {
        "total_analyses": a["total"],
        "high_risk_detections": a["high"],
        "suspicious_patterns_identified": patterns_a + r["ids"],
        "community_reports": r["n"],
        "is_demo_data": False,
    }


@router.get("/api/analyses/recent")
def recent_analyses(limit: int = 20):
    with db.conn() as c:
        rows = c.execute(
            "SELECT id, score, level, scam_type, identifiers, input_kinds, latency_ms, created_at"
            " FROM analyses ORDER BY id DESC LIMIT ?", (limit,)).fetchall()
    out = []
    for r in rows:
        en, hi = SCAM_TYPES.get(r["scam_type"] or "generic", SCAM_TYPES["generic"])
        out.append({
            "id": r["id"],
            "score": r["score"],
            "level": r["level"],
            "scam_type": r["scam_type"] or "generic",
            "scam_type_en": en,
            "scam_type_hi": hi,
            "input_kinds": (r["input_kinds"] or "").split(","),
            "identifiers": r["identifiers"],
            "latency_ms": r["latency_ms"],
            "created_at": r["created_at"],
        })
    return out


# ------------------------------------------------------ community reports
class ReportPayload(BaseModel):
    category: str = "Other"
    suspicious_upi_id: Optional[str] = None
    suspicious_phone: Optional[str] = None
    suspicious_domain: Optional[str] = None
    message_pattern: str = ""
    additional_context: Optional[str] = None
    consent_to_share: bool = True


@router.post("/api/reports")
def create_report(body: ReportPayload):
    raw_upi = (body.suspicious_upi_id or "").strip().lower()
    digits = "".join(ch for ch in (body.suspicious_phone or "") if ch.isdigit())
    domain = (body.suspicious_domain or "").strip().lower()
    pattern = (body.message_pattern or "").strip()
    context = (body.additional_context or "").strip()

    if raw_upi:
        ident, itype = raw_upi, "upi_id"
    elif digits:
        ident, itype = digits, "phone"
    elif domain:
        ident, itype = domain, "domain"
    else:
        digest = hashlib.sha256((pattern.lower() + " " + context.lower()).encode()).hexdigest()[:16]
        ident, itype = f"pattern:{digest}", "pattern"

    db_type = "upi" if itype == "upi_id" else ("phone" if itype == "phone" else "other")
    note = (pattern + (" | " + context if context else "")).strip()[:400]
    rid = db.add_report(ident, db_type, SCAM_KEY_BY_CATEGORY.get(body.category, "generic"), note, "anon")
    count = db.report_count(ident)["reports"]

    if itype == "upi_id":
        summary = _mask_identifier(ident)
    elif itype == "phone":
        summary = _mask_identifier(ident)
    elif itype == "domain":
        summary = ident
    else:
        summary = "Pattern submission"

    return {
        "id": f"rep-{rid}",
        "created_at": _iso(None),
        "category": body.category if body.category else "Other",
        "indicator_summary": summary,
        "indicator_type": itype,
        "message_pattern": pattern,
        "additional_context": context or None,
        "status": "unverified",
        "report_count": max(1, count),
    }


@router.get("/api/community/stats")
def community_stats():
    with db.conn() as c:
        reps = [dict(r) for r in c.execute("SELECT * FROM reports ORDER BY created_at DESC").fetchall()]

    grouped: dict[str, list[dict]] = defaultdict(list)
    for r in reps:
        grouped[r["identifier"]].append(r)

    recent_reports = []
    for ident, rows in grouped.items():
        reporters = {r["reporter"] for r in rows}
        count = len(reporters)
        latest = max(r["created_at"] for r in rows)
        top_scam = Counter(r["scam_type"] or "generic" for r in rows).most_common(1)[0][0]
        note = next((r["note"] for r in rows if r["note"]), None)
        id_type = rows[0]["id_type"] or "other"
        if id_type == "upi":
            itype, summary = "upi_id", _mask_identifier(ident)
        elif id_type == "phone":
            itype, summary = "phone", _mask_identifier(ident)
        elif "@" not in ident and not ident.isdigit() and not ident.startswith("pattern:"):
            itype, summary = "domain", ident
        else:
            itype, summary = "pattern", "Pattern submission"
        recent_reports.append({
            "id": f"rep-{rows[0]['id']}",
            "created_at": _iso(latest),
            "category": CATEGORY_BY_SCAM.get(top_scam, "Other"),
            "indicator_summary": summary,
            "indicator_type": itype,
            "message_pattern": note or "Reported by the community.",
            "additional_context": None,
            "status": "under_review" if count >= 5 else "unverified",
            "report_count": count,
            "_ts": latest,
        })

    recent_reports.sort(key=lambda x: x["_ts"], reverse=True)
    for item in recent_reports:
        item.pop("_ts", None)

    total = sum(r["report_count"] for r in recent_reports)
    unverified = sum(r["report_count"] for r in recent_reports
                     if r["status"] in ("unverified", "under_review"))
    cat_counts: Counter[str] = Counter()
    for r in recent_reports:
        cat_counts[r["category"]] += r["report_count"]
    breakdown = [
        {"category": cat, "count": n, "percentage": round(n * 100 / total) if total else 0}
        for cat, n in cat_counts.most_common()
    ]

    now = datetime.now(timezone.utc)
    days = [(now - timedelta(days=i)).date() for i in range(6, -1, -1)]
    day_counts = Counter(datetime.fromtimestamp(r["created_at"], tz=timezone.utc).date() for r in reps)
    trend = [
        {"label": "Today" if d == days[-1] else d.strftime("%a"), "count": day_counts.get(d, 0)}
        for d in days
    ]

    return {
        "total_reports": total,
        "unverified_count": unverified,
        "reviewed_count": total - unverified,
        "category_breakdown": breakdown,
        "recent_reports": recent_reports,
        "trend_series": trend,
        "is_demo_data": False,
    }
