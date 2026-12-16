"""UPI Scam Shield API (Hack4Hack Buildathon 1.0, PS-3).

Run:  uvicorn app.main:app --reload --port 8000
Docs: http://localhost:8000/docs
"""
from __future__ import annotations

import asyncio
import json
from typing import Optional

from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field

from . import db, engine, extras, family, llm, model, upi, vision

app = FastAPI(title="UPI Scam Shield API", version="1.0",
              description="Risk score, scam type, red flags and a Hindi + English action in under 1 second.")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

app.include_router(family.router)

MAX_IMAGE = 5 * 1024 * 1024


@app.on_event("startup")
def _startup():
    db.init()
    extras.init()
    family.init()
    model.train()


# ---------------------------------------------------------------- schemas
class TextIn(BaseModel):
    text: str = Field(..., examples=["Your electricity will be cut tonight. Scan QR to receive refund."])
    sender: Optional[str] = Field("", examples=["+91 98765 43210"])   # SMS header (VM-SBIBNK) or number
    session_id: Optional[str] = None


class UpiIn(BaseModel):
    upi_id: str = Field(..., examples=["sbi-kyc-update@ybl"])
    amount: Optional[float] = Field(None, examples=[1])
    note: Optional[str] = Field("", examples=["KYC verification refund"])
    payee_name: Optional[str] = ""
    context_text: Optional[str] = ""     # the SMS that came with it, if any
    session_id: Optional[str] = None


class ReportIn(BaseModel):
    identifier: str = Field(..., examples=["sbi-kyc-update@ybl"])   # UPI ID or phone number
    scam_type: Optional[str] = "generic"
    note: Optional[str] = ""
    reporter: Optional[str] = None   # device id; hashed, never stored raw


class FeedbackIn(BaseModel):
    analysis_id: int
    label: str = Field(..., examples=["false_positive"])   # false_positive | false_negative | correct
    comment: Optional[str] = ""


# ---------------------------------------------------------------- endpoints
@app.get("/")
def home():
    return {"message": "UPI Scam Shield backend running", "docs": "/docs"}


@app.get("/health")
def health():
    return {"status": "healthy", "ocr": vision.HAS_OCR, "model": model._model is not None,
            "llm": llm.available()}


@app.post("/api/analyze/text")
def analyze_text(body: TextIn):
    return engine.analyze(text=body.text, sender=body.sender or "", session_id=body.session_id or "")


@app.post("/api/analyze/upi")
def analyze_upi(body: UpiIn):
    return engine.analyze(text=body.context_text or "", upi_id=body.upi_id, amount=body.amount,
                          note=body.note or "", payee_name=body.payee_name or "",
                          session_id=body.session_id or "")


@app.post("/api/analyze/image")
async def analyze_image(file: UploadFile = File(...), context_text: str = Form(""),
                        session_id: str = Form("")):
    """QR code photo or payment-request screenshot (auto-detected)."""
    data = await file.read()
    if len(data) > MAX_IMAGE:
        raise HTTPException(413, "Image too large (max 5 MB)")
    return engine.analyze(text=context_text, image=data, session_id=session_id)


@app.post("/api/analyze")
async def analyze_all(text: str = Form(""), upi_id: str = Form(""), amount: Optional[float] = Form(None),
                      note: str = Form(""), payee_name: str = Form(""), session_id: str = Form(""),
                      sender: str = Form(""), file: Optional[UploadFile] = File(None)):
    """One endpoint for everything: send any mix of SMS text, UPI details and an image."""
    data = await file.read() if file else None
    if data and len(data) > MAX_IMAGE:
        raise HTTPException(413, "Image too large (max 5 MB)")
    return engine.analyze(text=text, upi_id=upi_id, amount=amount, note=note,
                          payee_name=payee_name, image=data or None, session_id=session_id, sender=sender)


class ExplainIn(BaseModel):
    analysis: dict          # the full response from any /api/analyze call
    lang: str = "hi"        # hi | en


@app.post("/api/explain")
def explain(body: ExplainIn):
    """Optional Groq-written plain-language explanation. Never changes the score."""
    return llm.explain(body.analysis, body.lang)


@app.post("/api/qr/decode")
async def qr_decode(file: UploadFile = File(...)):
    payloads = vision.decode_qr(await file.read())
    return {"payloads": payloads, "upi": [upi.parse_upi_uri(p) for p in payloads]}


@app.post("/api/report")
def report(body: ReportIn):
    ident = body.identifier.strip().lower()
    id_type = "upi" if "@" in ident else ("phone" if upi.find_phone_numbers(ident) else "other")
    if id_type == "phone":
        ident = upi.find_phone_numbers(ident)[0]
    rid = db.add_report(ident, id_type, body.scam_type, body.note, body.reporter)
    return {"report_id": rid, **db.report_count(ident)}


@app.get("/api/check/{identifier}")
def check(identifier: str):
    ident = identifier.strip().lower()
    out = db.report_count(ident)
    out["handle_flags"] = [f.to_dict() for f in upi.check_vpa(ident)] if "@" in ident else []
    return out


@app.get("/api/dashboard")
def dashboard():
    return db.dashboard()


@app.get("/api/stream")
async def stream():
    """Server-sent events: the dashboard refreshes itself every 3 s."""
    async def gen():
        while True:
            yield f"data: {json.dumps(db.dashboard())}\n\n"
            await asyncio.sleep(3)
    return StreamingResponse(gen(), media_type="text/event-stream")


@app.post("/api/feedback")
def feedback(body: FeedbackIn):
    return {"feedback_id": db.add_feedback(body.analysis_id, body.label, body.comment)}


@app.get("/api/review")
def review():
    """False-positive review screen data."""
    return db.review_queue()


@app.post("/api/review/{fid}")
def review_resolve(fid: int, status: str = Form(...)):
    """status: confirmed_safe (false positive -> remember its IDs as safe) | confirmed_scam (-> community report)."""
    db.resolve_feedback(fid, status)
    with db.conn() as c:
        row = c.execute("SELECT a.identifiers, a.scam_type FROM feedback f JOIN analyses a ON a.id=f.analysis_id"
                        " WHERE f.id=?", (fid,)).fetchone()
    ids = json.loads(row["identifiers"] or "[]") if row else []
    if status == "confirmed_safe":
        extras.mark_safe(ids)
    elif status == "confirmed_scam":
        for i in ids:
            db.add_report(i, "upi" if "@" in i else "phone", row["scam_type"] or "generic", "confirmed in review", "reviewer")
    return {"ok": True, "status": status, "identifiers": ids}


class LinkIn(BaseModel):
    url: str = Field(..., examples=["https://bit.ly/3xyz"])


@app.post("/api/link-xray")
def link_xray(body: LinkIn):
    """Follow a (short) link to where it really goes and check the final address. Uses the network, ~0.5-3 s."""
    return extras.xray(body.url)


class GuardianIn(BaseModel):
    guardian_phone: str = Field(..., examples=["9876543210"])
    user_name: Optional[str] = ""
    risk_score: int
    scam_type: str
    action: str
    snippet: Optional[str] = ""


@app.post("/api/guardian-alert")
def guardian_alert(body: GuardianIn):
    """Family guardian mode: returns a one-tap WhatsApp/SMS link with a ready-made alert."""
    return extras.guardian_links(body.guardian_phone, body.user_name, body.risk_score, body.scam_type,
                                 body.action, body.snippet)
