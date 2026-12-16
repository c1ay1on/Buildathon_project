"""Run: pytest -q   (uses a temp DB)"""
import io
import os
import tempfile

os.environ["DB_PATH"] = os.path.join(tempfile.mkdtemp(), "t.db")

import qrcode
from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)
client.__enter__()   # run startup (db + model)


def qr_png(data: str) -> bytes:
    buf = io.BytesIO()
    qrcode.make(data).save(buf, format="PNG")
    return buf.getvalue()


def test_meena_sms():
    r = client.post("/api/analyze/text", json={"text": "Dear customer your electricity will be cut tonight. Call officer 9876543210 immediately."}).json()
    assert r["risk_score"] >= 60 and r["scam_type"]["key"] == "utility"
    assert r["latency_ms"] < 1000


def test_qr_debit_vs_credit():
    png = qr_png("upi://pay?pa=rahul.k77@ybl&pn=Rahul%20Kumar&am=4999&tn=refund")
    r = client.post("/api/analyze/image", files={"file": ("q.png", png, "image/png")},
                    data={"context_text": "Scan this QR to receive your SBI refund"}).json()
    ids = [f["id"] for f in r["red_flags"]]
    assert "qr_debit_vs_credit" in ids and r["risk_score"] >= 90
    assert r["qr"]["direction"] == "DEBIT"


def test_lookalike_collect():
    r = client.post("/api/analyze/upi", json={"upi_id": "sbi-kyc-update@ybl", "amount": 1, "note": "KYC verification"}).json()
    ids = [f["id"] for f in r["red_flags"]]
    assert "brand_on_personal_handle" in ids and r["risk_score"] >= 60


def test_homoglyph_handle():
    r = client.get("/api/check/hdfc0fficial@okaxix").json()
    ids = [f["id"] for f in r["handle_flags"]]
    assert "lookalike_psp" in ids


def test_safe_message():
    r = client.post("/api/analyze/text", json={"text": "Rs 500 credited to your a/c XX1234 by UPI ref 412345678901."}).json()
    assert r["risk_score"] < 30


def test_hindi():
    r = client.post("/api/analyze/text", json={"text": "आपका बिजली कनेक्शन आज रात काट दिया जाएगा, तुरंत कॉल करें 9988776655"}).json()
    assert r["risk_score"] >= 60 and r["action"]["hi"]


def test_community_and_chain():
    for dev in ["d1", "d2", "d3"]:
        client.post("/api/report", json={"identifier": "refund.help@axl", "scam_type": "refund_qr", "reporter": dev})
    client.post("/api/analyze/text", json={"text": "Your KYC expired, account blocked today", "session_id": "s1"})
    r = client.post("/api/analyze/upi", json={"upi_id": "refund.help@axl", "amount": 2000, "session_id": "s1"}).json()
    ids = [f["id"] for f in r["red_flags"]]
    assert "community_reported" in ids and "attack_chain" in ids
    d = client.get("/api/dashboard").json()
    assert d["most_reported"][0]["identifier"] == "refund.help@axl"


def test_hinglish_pin_to_receive():
    r = client.post("/api/analyze/text", json={"text": "Sir aapka refund 4999 aa gaya hai, receive karne ke liye UPI PIN daalein"}).json()
    assert r["risk_score"] >= 90 and r["scam_type"]["key"] == "refund_qr"


def test_job_advance_fee():
    r = client.post("/api/analyze/text", json={"text": "Work from home, earn 5000 daily liking youtube videos. Pay 999 registration fee on telegram"}).json()
    assert r["risk_score"] >= 60 and r["scam_type"]["key"] == "job_task"


def test_normal_otp_sms_is_safe():
    r = client.post("/api/analyze/text", json={"text": "Your OTP for login is 4521. Do not share it with anyone."}).json()
    assert r["risk_score"] < 30
