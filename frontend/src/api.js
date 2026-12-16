// UPI Scam Shield API helper (drop-in for the React app)
// Usage: import { analyze, speak } from "./api";
export const API = import.meta.env.VITE_API_URL || "http://localhost:8000";

export async function analyze({ text = "", upiId = "", amount = "", note = "", payeeName = "", file = null, sessionId = "" } = {}) {
  const fd = new FormData();
  fd.append("text", text);
  fd.append("upi_id", upiId);
  if (amount !== "" && amount !== null) fd.append("amount", amount);
  fd.append("note", note);
  fd.append("payee_name", payeeName);
  fd.append("session_id", sessionId || getSessionId());
  if (file) fd.append("file", file);
  const r = await fetch(`${API}/api/analyze`, { method: "POST", body: fd });
  if (!r.ok) throw new Error(`Analyze failed: ${r.status}`);
  return r.json(); // { risk_score, level, verdict{en,hi}, scam_type{key,en,hi}, action{en,hi}, red_flags[], qr, ... }
}

export async function explain(analysis, lang = "hi") {
  const r = await fetch(`${API}/api/explain`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ analysis, lang }),
  });
  return r.json();
}

export async function report(identifier, scamType = "generic", note = "") {
  const r = await fetch(`${API}/api/report`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ identifier, scam_type: scamType, note, reporter: getSessionId() }),
  });
  return r.json();
}

export function streamDashboard(onData) {
  const es = new EventSource(`${API}/api/stream`);
  es.onmessage = (e) => { try { onData(JSON.parse(e.data)); } catch { /* ignore */ } };
  return () => es.close();
}

// Voice: speak the action text in Hindi or English using the browser's built-in voices
export function speak(result, lang = "hi") {
  if (!("speechSynthesis" in window) || !result?.action) return;
  const text = lang === "hi" ? result.action.hi : result.action.en;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang === "hi" ? "hi-IN" : "en-IN";
  const v = speechSynthesis.getVoices().find((x) => x.lang === u.lang);
  if (v) u.voice = v;
  u.rate = 0.95;
  speechSynthesis.cancel();
  speechSynthesis.speak(u);
}

export const levelColor = (level) => ({ high: "#dc2626", medium: "#f59e0b", low: "#16a34a" }[level] || "#6b7280");

function getSessionId() {
  let id = localStorage.getItem("ss_session");
  if (!id) { id = crypto.randomUUID(); localStorage.setItem("ss_session", id); }
  return id;
}
