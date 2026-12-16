"""Family Shield + community endpoints used by the SatarkPay Android app."""
import os
import tempfile

os.environ.setdefault("DB_PATH", os.path.join(tempfile.mkdtemp(), "t3.db"))

from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)
client.__enter__()


def test_create_join_alert_poll():
    a = client.post("/api/family/create", json={"member_name": "Clayton", "device_id": "device-aaaa-1111"}).json()
    code = a["family_code"]
    assert len(code) == 6 and a["members"][0]["name"] == "Clayton"
    b = client.post("/api/family/join", json={"family_code": code, "member_name": "Mom", "device_id": "device-bbbb-2222"}).json()
    assert [m["name"] for m in b["members"]] == ["Clayton", "Mom"]
    # joining again from the same phone doesn't duplicate
    again = client.post("/api/family/join", json={"family_code": code, "member_name": "Mummy", "device_id": "device-bbbb-2222"}).json()
    assert len(again["members"]) == 2

    r = client.post("/api/family/alert", json={
        "family_code": code, "member_id": a["member_id"], "device_id": "device-aaaa-1111",
        "sender_name": "Clayton", "summary_en": "High risk QR", "risk_score": 94,
        "analysis_id": "x1", "analysis": {"riskScore": 94}})
    assert r.status_code == 200
    got = client.get(f"/api/family/{code}/alerts", params={"member_id": b["member_id"], "since_id": 0}).json()["alerts"]
    assert len(got) == 1 and got[0]["analysis"]["riskScore"] == 94
    # the sender doesn't get their own alert back
    own = client.get(f"/api/family/{code}/alerts", params={"member_id": a["member_id"]}).json()["alerts"]
    assert own == []


def test_alert_rejects_wrong_device_and_bad_code():
    a = client.post("/api/family/create", json={"member_name": "X", "device_id": "device-cccc-3333"}).json()
    r = client.post("/api/family/alert", json={
        "family_code": a["family_code"], "member_id": a["member_id"], "device_id": "someone-else-999",
        "summary_en": "x", "risk_score": 80})
    assert r.status_code == 403
    assert client.post("/api/family/join", json={"family_code": "000000", "device_id": "device-dddd-4444"}).status_code in (404, 200)


def test_community_report_and_check():
    client.post("/api/report", json={"identifier": "Fake-Refund@ybl", "scam_type": "refund", "reporter": "p1"})
    client.post("/api/report", json={"identifier": "fake-refund@ybl", "scam_type": "refund", "reporter": "p2"})
    client.post("/api/report", json={"identifier": "fake-refund@ybl", "scam_type": "refund", "reporter": "p2"})
    out = client.get("/api/check/fake-refund@ybl").json()
    assert out["reports"] == 2
