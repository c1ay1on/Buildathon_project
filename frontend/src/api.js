// UPI Scam Shield API helper (drop-in for the React app)
// Usage: import { analyze, speak } from "./api";
export const API = import.meta.env.VITE_API_URL || "http://localhost:8000";

export async function analyze({ text = "", upiId = "", amount = "", note = "", payeeName = "", sender = "", file = null, sessionId = "" } = {}) {
  const fd = new FormData();
  fd.append("text", text);
  fd.append("upi_id", upiId);
  if (amount !== "" && amount !== null) fd.append("amount", amount);
  fd.append("note", note);
  fd.append("payee_name", payeeName);
  fd.append("sender", sender);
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

const postJson = (path, body) => fetch(`${API}${path}`, {
  method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
}).then((r) => r.json());

// Link X-ray: where does this (short) link really go?
export const linkXray = (url) => postJson("/api/link-xray", { url });

// Family guardian: get a ready WhatsApp link to alert a trusted person
export const guardianAlert = (body) => postJson("/api/guardian-alert", body);

// False-positive / missed-scam feedback and the review queue
export const sendFeedback = (analysisId, label, comment = "") =>
  postJson("/api/feedback", { analysis_id: analysisId, label, comment });
export const reviewQueue = () => fetch(`${API}/api/review`).then((r) => r.json());
export function resolveReview(id, status) {
  const fd = new FormData();
  fd.append("status", status);
  return fetch(`${API}/api/review/${id}`, { method: "POST", body: fd }).then((r) => r.json());
}

// Voice input (Hindi / English / Hinglish) using the browser's speech recognition
export const canListen = () => !!(window.SpeechRecognition || window.webkitSpeechRecognition);
export function listen(lang = "hi") {
  return new Promise((resolve, reject) => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return reject(new Error("Voice input not supported in this browser"));
    const r = new SR();
    r.lang = lang === "hi" ? "hi-IN" : "en-IN";
    r.interimResults = false;
    r.onresult = (e) => resolve(e.results[0][0].transcript);
    r.onerror = (e) => reject(new Error(e.error));
    r.start();
  });
}

// Read the full verdict + action aloud (not just the action)
export function speakFull(result, lang = "hi") {
  if (!("speechSynthesis" in window) || !result) return;
  const pick = (o) => (o ? (lang === "hi" ? o.hi : o.en) : "");
  const u = new SpeechSynthesisUtterance(`${pick(result.verdict)}. ${pick(result.scam_type)}. ${pick(result.action)}`);
  u.lang = lang === "hi" ? "hi-IN" : "en-IN";
  u.rate = 0.9;
  speechSynthesis.cancel();
  speechSynthesis.speak(u);
}

export const levelColor = (level) => ({ high: "#dc2626", medium: "#f59e0b", low: "#16a34a" }[level] || "#6b7280");

function getSessionId() {
  let id = localStorage.getItem("ss_session");
  if (!id) { id = crypto.randomUUID(); localStorage.setItem("ss_session", id); }
  return id;
}
