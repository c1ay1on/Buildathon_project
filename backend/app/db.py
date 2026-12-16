"""SQLite storage: analyses, community reports, false-positive feedback."""
from __future__ import annotations

import hashlib
import json
import os
import sqlite3
import time
from contextlib import contextmanager

DB_PATH = os.environ.get("DB_PATH", os.path.join(os.path.dirname(__file__), "..", "scamshield.db"))
# Set DATABASE_URL (Render Postgres "Internal Database URL") to keep data across restarts.
# Without it we fall back to local SQLite, which Render wipes on every spin-down/redeploy.
DATABASE_URL = os.environ.get("DATABASE_URL", "").strip()
IS_PG = DATABASE_URL.startswith(("postgres://", "postgresql://"))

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


def _to_pg(sql: str) -> str:
    """Translate the small SQLite dialect used here to Postgres."""
    out = (sql.replace("INTEGER PRIMARY KEY AUTOINCREMENT", "SERIAL PRIMARY KEY")
              .replace(" REAL", " DOUBLE PRECISION")
              .replace("?", "%s"))
    if "INSERT OR IGNORE INTO" in out:
        out = out.replace("INSERT OR IGNORE INTO", "INSERT INTO") + " ON CONFLICT DO NOTHING"
    return out


class _Conn:
    """Thin wrapper so the same code runs on SQLite (local/tests) and Postgres (Render)."""

    def __init__(self, raw):
        self._raw = raw

    def execute(self, sql: str, params=()):
        if IS_PG:
            cur = self._raw.cursor()
            cur.execute(_to_pg(sql), tuple(params))
            return cur
        return self._raw.execute(sql, tuple(params))

    def insert(self, sql: str, params=()) -> int:
        """INSERT and return the new row id on both databases."""
        if IS_PG:
            cur = self._raw.cursor()
            cur.execute(_to_pg(sql) + " RETURNING id", tuple(params))
            return cur.fetchone()["id"]
        return self._raw.execute(sql, tuple(params)).lastrowid

    def executescript(self, script: str):
        for stmt in [x.strip() for x in script.split(";") if x.strip()]:
            self.execute(stmt)


@contextmanager
def conn():
    if IS_PG:
        import psycopg
        from psycopg.rows import dict_row
        raw = psycopg.connect(DATABASE_URL, row_factory=dict_row)
    else:
        raw = sqlite3.connect(DB_PATH)
        raw.row_factory = sqlite3.Row
    try:
        yield _Conn(raw)
        raw.commit()
    finally:
        raw.close()


def init():
    with conn() as c:
        c.executescript(SCHEMA)


def save_analysis(session_id, kinds, score, level, scam_type, flags, identifiers, latency_ms) -> int:
    with conn() as c:
        return c.insert(
            "INSERT INTO analyses(session_id,input_kinds,score,level,scam_type,flags,identifiers,latency_ms,created_at)"
            " VALUES (?,?,?,?,?,?,?,?,?)",
            (session_id, ",".join(kinds), score, level, scam_type,
             json.dumps([f["id"] for f in flags]), json.dumps(identifiers), latency_ms, time.time()))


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
        return c.insert("INSERT INTO reports(identifier,id_type,scam_type,note,reporter,created_at) VALUES (?,?,?,?,?,?)",
                        (identifier, id_type, scam_type, note, reporter, time.time()))


def report_count(identifier: str) -> dict:
    with conn() as c:
        r = c.execute("SELECT COUNT(DISTINCT reporter) n, MIN(created_at) first, MAX(created_at) last,"
                      " (SELECT scam_type FROM reports WHERE identifier=? GROUP BY scam_type ORDER BY COUNT(*) DESC LIMIT 1) top"
                      " FROM reports WHERE identifier=?", (identifier, identifier)).fetchone()
    return {"identifier": identifier, "reports": r["n"], "first_seen": r["first"], "last_seen": r["last"],
            "top_scam_type": r["top"]}


def add_feedback(analysis_id, label, comment) -> int:
    with conn() as c:
        return c.insert("INSERT INTO feedback(analysis_id,label,comment,created_at) VALUES (?,?,?,?)",
                        (analysis_id, label, comment, time.time()))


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
                      " UNION ALL SELECT scam_type FROM reports WHERE created_at>?) t"
                      " GROUP BY scam_type ORDER BY n DESC LIMIT 6", week, week)
        new_handles = q("SELECT identifier, MAX(id_type) id_type, COUNT(DISTINCT reporter) reports, MIN(created_at) first_seen"
                        " FROM reports GROUP BY identifier HAVING MIN(created_at)>? ORDER BY reports DESC LIMIT 10", day)
        top_reported = q("SELECT identifier, MAX(id_type) id_type, COUNT(DISTINCT reporter) reports FROM reports"
                         " GROUP BY identifier ORDER BY reports DESC LIMIT 10")
        hourly = q("SELECT CAST(FLOOR((created_at-?)/3600) AS INT) hour_index, COUNT(*) n, SUM(CASE WHEN score>=60 THEN 1 ELSE 0 END) high"
                   " FROM analyses WHERE created_at>? GROUP BY hour_index ORDER BY hour_index", day, day)
        totals = q("SELECT COUNT(*) checks, SUM(CASE WHEN score>=60 THEN 1 ELSE 0 END) high_risk, ROUND(CAST(AVG(latency_ms) AS NUMERIC),1) avg_latency_ms"
                   " FROM analyses WHERE created_at>?", day)[0]
        reports_today = q("SELECT COUNT(*) n FROM reports WHERE created_at>?", day)[0]["n"]
    return {"today": {**totals, "reports": reports_today}, "top_scam_types": top_types,
            "new_handles_today": new_handles, "most_reported": top_reported, "hourly": hourly,
            "generated_at": now}
