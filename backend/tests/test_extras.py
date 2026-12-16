"""Tests for the extra checks: sender header, call-number, link X-ray, review -> safe list, guardian."""
import os
import tempfile

os.environ.setdefault("DB_PATH", os.path.join(tempfile.mkdtemp(), "t2.db"))

from fastapi.testclient import TestClient

from app import extras
from app.main import app

client = TestClient(app)
client.__enter__()


def ids(r):
    return {f["id"] for f in r["red_flags"]}


def test_mobile_number_pretending_to_be_bank():
    r = client.post("/api/analyze/text", json={"text": "Your SBI KYC is pending, account will be blocked today.",
                                                "sender": "+91 98765 43210"}).json()
    assert "personal_number_sender" in ids(r) and r["risk_score"] >= 60


def test_registered_header_no_false_alarm():
    r = client.post("/api/analyze/text", json={"text": "Rs.250 debited from A/c XX1234 to SWIGGY on 16Dec.",
                                                "sender": "VM-SBIBNK-S"}).json()
    assert r["risk_score"] < 30 and r["sender"]["registered"]


def test_header_mismatch():
    r = client.post("/api/analyze/text", json={"text": "Dear SBI customer, update PAN", "sender": "AX-OFFERZ"}).json()
    assert "sender_header_mismatch" in ids(r)


def test_electricity_call_number():
    r = client.post("/api/analyze/text", json={"text": "Your electricity will be disconnected tonight. Contact officer 9876543210"}).json()
    assert "personal_number_to_call" in ids(r)


def test_fake_brand_domain():
    r = client.post("/api/analyze/text", json={"text": "Update KYC at http://sbi-kyc-verify.xyz/login"}).json()
    assert {"fake_brand_domain", "cheap_domain"} <= ids(r)
    assert r["links"]


def test_real_domain_not_flagged():
    assert not [f for f in extras.static_link_flags("https://www.onlinesbi.sbi/") if f.id == "fake_brand_domain"]


def test_apk_is_critical():
    r = client.post("/api/analyze/text", json={"text": "Install SBI rewards app http://1.2.3.4/sbi.apk"}).json()
    assert "apk_download" in ids(r) and r["risk_score"] >= 90


def test_guardian_link():
    r = client.post("/api/guardian-alert", json={"guardian_phone": "9876543210", "risk_score": 90,
                                                  "scam_type": "Fake KYC", "action": "Do not pay"}).json()
    assert r["whatsapp_url"].startswith("https://wa.me/919876543210?text=")


def test_review_marks_safe():
    r = client.post("/api/analyze/upi", json={"upi_id": "kirana.store@okaxis", "payee_name": "Kirana Store",
                                               "note": "refund for return"}).json()
    fb = client.post("/api/feedback", json={"analysis_id": r["analysis_id"], "label": "false_positive"}).json()
    out = client.post(f"/api/review/{fb['feedback_id']}", data={"status": "confirmed_safe"}).json()
    assert "kirana.store@okaxis" in out["identifiers"]
    assert extras.reviewed_safe(["kirana.store@okaxis"])
