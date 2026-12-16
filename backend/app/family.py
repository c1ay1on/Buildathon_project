"""Family Shield: link family phones with a 6-digit code and share high-risk check alerts.

No Firebase needed: phones poll GET /api/family/{code}/alerts (every ~20 s while the app is
open, ~15 min in the background). Stored in the same DB as reports (Postgres on Render).
"""
from __future__ import annotations

import hashlib
import json
import secrets
import time
from typing import Optional

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from . import db

router = APIRouter(prefix="/api/family", tags=["family"])

SCHEMA = """
CREATE TABLE IF NOT EXISTS families (
  code TEXT PRIMARY KEY, created_at REAL
);
CREATE TABLE IF NOT EXISTS family_members (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  family_code TEXT, name TEXT, device_hash TEXT, created_at REAL
);
CREATE TABLE IF NOT EXISTS family_alerts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  family_code TEXT, member_id INTEGER, sender_name TEXT, summary_en TEXT, summary_hi TEXT,
  risk_score INTEGER, analysis_id TEXT, analysis_json TEXT, created_at REAL
);
CREATE INDEX IF NOT EXISTS ix_family_members_code ON family_members(family_code);
CREATE INDEX IF NOT EXISTS ix_family_alerts_code ON family_alerts(family_code, id)
"""

MAX_MEMBERS = 8
MAX_ANALYSIS_BYTES = 30_000


def init():
    with db.conn() as c:
        c.executescript(SCHEMA)


def _hash(device_id: str) -> str:
    return hashlib.sha256((device_id or "anon").encode()).hexdigest()[:20]


def _members(c, code: str) -> list[dict]:
    rows = c.execute("SELECT id, name FROM family_members WHERE family_code=? ORDER BY id", (code,)).fetchall()
    return [{"id": r["id"], "name": r["name"], "role": "Safety contact"} for r in rows]


def _add_member(c, code: str, name: str, device_id: str) -> int:
    dh = _hash(device_id)
    row = c.execute("SELECT id FROM family_members WHERE family_code=? AND device_hash=?", (code, dh)).fetchone()
    if row:  # same phone joining again: keep one entry, update the name
        c.execute("UPDATE family_members SET name=? WHERE id=?", (name, row["id"]))
        return row["id"]
    count = c.execute("SELECT COUNT(*) n FROM family_members WHERE family_code=?", (code,)).fetchone()["n"]
    if count >= MAX_MEMBERS:
        raise HTTPException(409, "This family is full")
    return c.insert("INSERT INTO family_members(family_code,name,device_hash,created_at) VALUES (?,?,?,?)",
                    (code, name, dh, time.time()))


class CreateIn(BaseModel):
    member_name: str = Field("You", max_length=40)
    device_id: str = Field(..., min_length=8, max_length=64)


class JoinIn(BaseModel):
    family_code: str = Field(..., pattern=r"^\d{6}$")
    member_name: str = Field("Family member", max_length=40)
    device_id: str = Field(..., min_length=8, max_length=64)


class AlertIn(BaseModel):
    family_code: str = Field(..., pattern=r"^\d{6}$")
    member_id: int
    device_id: str = Field(..., min_length=8, max_length=64)
    sender_name: str = Field("Family member", max_length=40)
    summary_en: str = Field(..., max_length=500)
    summary_hi: Optional[str] = Field("", max_length=500)
    risk_score: int = Field(..., ge=0, le=100)
    analysis_id: str = Field("", max_length=80)
    analysis: Optional[dict] = None   # the app's result, so family can open it read-only


@router.post("/create")
def create(body: CreateIn):
    with db.conn() as c:
        for _ in range(20):
            code = f"{secrets.randbelow(1_000_000):06d}"
            if not c.execute("SELECT 1 FROM families WHERE code=?", (code,)).fetchone():
                break
        else:
            raise HTTPException(503, "Could not create a code, try again")
        c.execute("INSERT INTO families(code,created_at) VALUES (?,?)", (code, time.time()))
        mid = _add_member(c, code, body.member_name.strip() or "You", body.device_id)
        return {"family_code": code, "member_id": mid, "members": _members(c, code)}


@router.post("/join")
def join(body: JoinIn):
    with db.conn() as c:
        if not c.execute("SELECT 1 FROM families WHERE code=?", (body.family_code,)).fetchone():
            raise HTTPException(404, "Family code not found")
        mid = _add_member(c, body.family_code, body.member_name.strip() or "Family member", body.device_id)
        return {"family_code": body.family_code, "member_id": mid, "members": _members(c, body.family_code)}


@router.get("/{code}/members")
def members(code: str):
    with db.conn() as c:
        if not c.execute("SELECT 1 FROM families WHERE code=?", (code,)).fetchone():
            raise HTTPException(404, "Family code not found")
        return {"family_code": code, "members": _members(c, code)}


@router.post("/alert")
def alert(body: AlertIn):
    with db.conn() as c:
        m = c.execute("SELECT id, device_hash FROM family_members WHERE id=? AND family_code=?",
                      (body.member_id, body.family_code)).fetchone()
        if not m or m["device_hash"] != _hash(body.device_id):
            raise HTTPException(403, "Not a member of this family")
        analysis_json = json.dumps(body.analysis, ensure_ascii=False) if body.analysis else None
        if analysis_json and len(analysis_json.encode()) > MAX_ANALYSIS_BYTES:
            analysis_json = None
        aid = c.insert("INSERT INTO family_alerts(family_code,member_id,sender_name,summary_en,summary_hi,"
                       "risk_score,analysis_id,analysis_json,created_at) VALUES (?,?,?,?,?,?,?,?,?)",
                       (body.family_code, body.member_id, body.sender_name, body.summary_en,
                        body.summary_hi or "", body.risk_score, body.analysis_id, analysis_json, time.time()))
        return {"alert_id": aid}


@router.get("/{code}/alerts")
def alerts(code: str, member_id: int, since_id: int = 0, limit: int = 20):
    """New alerts for this member (their own alerts are skipped)."""
    with db.conn() as c:
        rows = c.execute("SELECT * FROM family_alerts WHERE family_code=? AND id>? AND member_id<>?"
                         " ORDER BY id LIMIT ?", (code, since_id, member_id, max(1, min(limit, 50)))).fetchall()
    return {"alerts": [{
        "id": r["id"], "sender_name": r["sender_name"], "summary_en": r["summary_en"],
        "summary_hi": r["summary_hi"], "risk_score": r["risk_score"], "analysis_id": r["analysis_id"],
        "analysis": json.loads(r["analysis_json"]) if r["analysis_json"] else None,
        "created_at": r["created_at"]} for r in rows]}
