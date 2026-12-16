"""SQLite storage: analyses, community reports, false-positive feedback."""
from __future__ import annotations

import hashlib
import json
import os
import sqlite3
import time
from contextlib import contextmanager

DB_PATH = os.environ.get("DB_PATH", os.path.join(os.path.dirname(__file__), "..", "scamshield.db"))

SCHEMA = """
CREATE TABLE IF NOT EXISTS analyses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  session_id TEXT, input_kinds TEXT, score INTEGER, level TEXT, scam_type TEXT,
  flags TEXT, identifiers TEXT, latency_ms REAL, created_at REAL
);
CREATE TABLE IF NOT EXISTS reports (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  identifier TEXT, id_type TEXT, scam_type TEXT, note TEXT, reporter TEXT, created_at REAL
);
CREATE TABLE IF NOT EXISTS feedback (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  analysis_id INTEGER, label TEXT, comment TEXT, status TEXT DEFAULT 'open', created_at REAL
);
CREATE INDEX IF NOT EXISTS ix_reports_ident ON reports(identifier);
CREATE INDEX IF NOT EXISTS ix_analyses_session ON analyses(session_id);
"""


@contextmanager
def conn():
    c = sqlite3.connect(DB_PATH)
    c.row_factory = sqlite3.Row
    try:
        yield c
        c.commit()
    finally:
        c.close()


def init():
    with conn() as c:
        c.executescript(SCHEMA)


def save_analysis(session_id, kinds, score, level, scam_type, flags, identifiers, latency_ms) -> int:
    with conn() as c:
        cur = c.execute(
            "INSERT INTO analyses(session_id,input_kinds,score,level,scam_type,flags,identifiers,latency_ms,created_at)"
            " VALUES (?,?,?,?,?,?,?,?,?)",
            (session_id, ",".join(kinds), score, level, scam_type,
             json.dumps([f["id"] for f in flags]), json.dumps(identifiers), latency_ms, time.time()))
        return cur.lastrowid


def session_history(session_id: str, within_s: int = 900) -> list[dict]:
    if not session_id:
        return []
    with conn() as c:
        rows = c.execute("SELECT * FROM analyses WHERE session_id=? AND created_at>? ORDER BY id",
                         (session_id, time.time() - within_s)).fetchall()
    return [dict(r) for r in rows]


def add_report(identifier, id_type, scam_type, note, reporter_raw) -> int:
    reporter = hashlib.sha256((reporter_raw or "anon").encode()).hexdigest()[:16]
    with conn() as c:
        dup = c.execute("SELECT id FROM reports WHERE identifier=? AND reporter=?",
                        (identifier, reporter)).fetchone()
        if dup:
            return dup["id"]   # one vote per reporter per identifier (anti-spam)
        cur = c.execute("INSERT INTO reports(identifier,id_type,scam_type,note,reporter,created_at) VALUES (?,?,?,?,?,?)",
                        (identifier, id_type, scam_type, note, reporter, time.time()))
        return cur.lastrowid


def report_count(identifier: str) -> dict:
    with conn() as c:
        r = c.execute("SELECT COUNT(DISTINCT reporter) n, MIN(created_at) first, MAX(created_at) last,"
                      " (SELECT scam_type FROM reports WHERE identifier=? GROUP BY scam_type ORDER BY COUNT(*) DESC LIMIT 1) top"
                      " FROM reports WHERE identifier=?", (identifier, identifier)).fetchone()
    return {"identifier": identifier, "reports": r["n"], "first_seen": r["first"], "last_seen": r["last"],
            "top_scam_type": r["top"]}


def add_feedback(analysis_id, label, comment) -> int:
    with conn() as c:
        cur = c.execute("INSERT INTO feedback(analysis_id,label,comment,created_at) VALUES (?,?,?,?)",
                        (analysis_id, label, comment, time.time()))
        return cur.lastrowid


def review_queue() -> list[dict]:
    with conn() as c:
        rows = c.execute("SELECT f.*, a.score, a.scam_type, a.flags FROM feedback f "
                         "LEFT JOIN analyses a ON a.id=f.analysis_id WHERE f.status='open' ORDER BY f.id DESC").fetchall()
    return [dict(r) for r in rows]


def resolve_feedback(fid: int, status: str):
    with conn() as c:
        c.execute("UPDATE feedback SET status=? WHERE id=?", (status, fid))


def dashboard() -> dict:
    now = time.time()
    day = now - 86400
    week = now - 7 * 86400
    with conn() as c:
        q = lambda s, *a: [dict(r) for r in c.execute(s, a).fetchall()]
        top_types = q("SELECT scam_type, COUNT(*) n FROM ("
                      " SELECT scam_type FROM analyses WHERE created_at>? AND score>=60"
                      " UNION ALL SELECT scam_type FROM reports WHERE created_at>?)"
                      " GROUP BY scam_type ORDER BY n DESC LIMIT 6", week, week)
        new_handles = q("SELECT identifier, id_type, COUNT(DISTINCT reporter) reports, MIN(created_at) first_seen"
                        " FROM reports GROUP BY identifier HAVING first_seen>? ORDER BY reports DESC LIMIT 10", day)
        top_reported = q("SELECT identifier, id_type, COUNT(DISTINCT reporter) reports FROM reports"
                         " GROUP BY identifier ORDER BY reports DESC LIMIT 10")
        hourly = q("SELECT CAST((created_at-?)/3600 AS INT) hour_index, COUNT(*) n, SUM(score>=60) high"
                   " FROM analyses WHERE created_at>? GROUP BY hour_index ORDER BY hour_index", day, day)
        totals = q("SELECT COUNT(*) checks, SUM(score>=60) high_risk, ROUND(AVG(latency_ms),1) avg_latency_ms"
                   " FROM analyses WHERE created_at>?", day)[0]
        reports_today = q("SELECT COUNT(*) n FROM reports WHERE created_at>?", day)[0]["n"]
    return {"today": {**totals, "reports": reports_today}, "top_scam_types": top_types,
            "new_handles_today": new_handles, "most_reported": top_reported, "hourly": hourly,
            "generated_at": now}
