// Extra UI pieces: link X-ray, family guardian alert, "this is wrong" feedback, review screen.
import { useEffect, useState } from "react";
import { guardianAlert, linkXray, resolveReview, reviewQueue, sendFeedback } from "./api";

export function LinkXray({ links = [], lang }) {
  const [out, setOut] = useState({});
  if (!links.length) return null;
  async function check(u) {
    setOut((o) => ({ ...o, [u]: { loading: true } }));
    try {
      const r = await linkXray(u);
      setOut((o) => ({ ...o, [u]: r }));
    } catch {
      setOut((o) => ({ ...o, [u]: { error: "network" } }));
    }
  }
  return (
    <div className="ss-box">
      <b>🔗 {lang === "hi" ? "लिंक एक्स-रे" : "Link X-ray"}</b>
      {links.map((u) => (
        <div key={u} className="ss-xray">
          <code>{u}</code>{" "}
          <button onClick={() => check(u)}>{lang === "hi" ? "असल में कहाँ जाता है?" : "Where does it really go?"}</button>
          {out[u]?.loading && <span className="ss-muted"> …</span>}
          {out[u]?.final_url && (
            <div className="ss-muted small">
              → <b>{out[u].final_host}</b> ({out[u].redirects} redirect{out[u].redirects === 1 ? "" : "s"})
              {out[u].error && ` · couldn't open (${out[u].error})`}
              {out[u].red_flags.map((f, i) => <div key={i}>⚠ {lang === "hi" ? f.hi : f.en}</div>)}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

export function GuardianAlert({ res, text, lang }) {
  const [phone, setPhone] = useState(localStorage.getItem("ss_guardian") || "");
  if (!res || res.risk_score < 30) return null;
  async function send() {
    if (!phone) return;
    localStorage.setItem("ss_guardian", phone);
    const r = await guardianAlert({
      guardian_phone: phone, user_name: localStorage.getItem("ss_name") || "", risk_score: res.risk_score,
      scam_type: res.scam_type?.en || "", action: res.action?.en || "", snippet: text || "",
    });
    window.open(r.whatsapp_url, "_blank");
  }
  return (
    <div className="ss-box">
      <b>👨‍👩‍👧 {lang === "hi" ? "परिवार को बताएं" : "Alert family"}</b>
      <div className="ss-inline">
        <input value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel"
          placeholder={lang === "hi" ? "बेटे/बेटी का नंबर" : "Son/daughter's number"} />
        <button onClick={send}>📲 WhatsApp</button>
      </div>
    </div>
  );
}

export function FeedbackButton({ res, lang }) {
  const [sent, setSent] = useState(false);
  if (!res?.analysis_id) return null;
  const isSafe = res.level === "low";
  async function send() {
    await sendFeedback(res.analysis_id, isSafe ? "false_negative" : "false_positive");
    setSent(true);
  }
  return (
    <button onClick={send} disabled={sent}>
      {sent ? (lang === "hi" ? "धन्यवाद, जांच के लिए भेजा" : "Thanks, sent for review")
        : isSafe ? (lang === "hi" ? "यह असल में धोखा है" : "This is actually a scam")
          : (lang === "hi" ? "यह गलत है, यह सुरक्षित है" : "Wrong, this is safe")}
    </button>
  );
}

// False-positive review screen: a reviewer confirms each user complaint.
// confirmed_safe -> its UPI IDs/numbers go on the safe list; confirmed_scam -> community report.
export function ReviewPanel() {
  const [rows, setRows] = useState(null);
  const load = () => reviewQueue().then(setRows).catch(() => setRows([]));
  useEffect(() => { load(); }, []);
  async function decide(id, status) { await resolveReview(id, status); load(); }
  if (!rows) return <p className="ss-muted">Loading…</p>;
  if (!rows.length) return <p className="ss-muted">No open reviews. Users' "this is wrong" taps show up here.</p>;
  return rows.map((r) => (
    <div key={r.id} className="ss-box">
      <div className="ss-muted small">#{r.id} · score {r.score} · {r.scam_type} · user says <b>{r.label}</b></div>
      <div className="ss-muted small">Flags: {(JSON.parse(r.flags || "[]") || []).join(", ") || "none"}</div>
      {r.comment && <p>{r.comment}</p>}
      <div className="ss-btns">
        <button onClick={() => decide(r.id, "confirmed_safe")}>✅ Safe (remember)</button>
        <button onClick={() => decide(r.id, "confirmed_scam")}>🚩 Scam (report)</button>
      </div>
    </div>
  ));
}
