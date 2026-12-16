import { useEffect, useState } from "react";
import { analyze, explain, report, speak, speakFull, streamDashboard, levelColor, API, canListen, listen } from "./api";
import { FeedbackButton, GuardianAlert, LinkXray, ReviewPanel } from "./Extras";
import "./ScamShield.css";

const SAMPLES = [
  { label: "Refund PIN trap", text: "Sir aapka refund 4999 aa gaya hai, receive karne ke liye UPI PIN daalein" },
  { label: "Fake KYC", text: "Dear customer your SBI KYC expired, account will be blocked today. Update now: http://sbi-kyc-update.xyz share OTP" },
  { label: "Job scam", text: "Work from home, earn 5000 daily liking youtube videos. Pay 999 registration fee on telegram" },
  { label: "Electricity cut", text: "Dear consumer your electricity will be disconnected tonight 9:30 PM as last month bill not updated. Contact officer 9876543210 immediately", sender: "+91 98765 43210" },
  { label: "Safe OTP", text: "Your OTP for login is 4521. Do not share it with anyone." },
  { label: "Real bank SMS", text: "Rs.250 debited from A/c XX1234 to SWIGGY on 16Dec. Not you? Call 1800 1234", sender: "VM-SBIBNK-S" },
];

export default function ScamShield() {
  const [text, setText] = useState("");
  const [upiId, setUpiId] = useState("");
  const [payeeName, setPayeeName] = useState("");
  const [amount, setAmount] = useState("");
  const [file, setFile] = useState(null);
  const [lang, setLang] = useState("hi");
  const [res, setRes] = useState(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [why, setWhy] = useState("");
  const [reported, setReported] = useState("");
  const [dash, setDash] = useState(null);
  const [sender, setSender] = useState("");
  const [tab, setTab] = useState("check");
  const [big, setBig] = useState(localStorage.getItem("ss_big") === "1");

  // Android share-target (PWA manifest): sharing an SMS/WhatsApp text to the app opens /?text=... and auto-checks it
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const shared = [p.get("title"), p.get("text"), p.get("url")].filter(Boolean).join(" ");
    if (shared) {
      setText(shared);
      analyze({ text: shared }).then(setRes).catch(() => {});
      window.history.replaceState({}, "", "/");
    }
  }, []);

  async function voiceIn() {
    try { const said = await listen(lang); setText((x) => (x ? x + " " : "") + said); }
    catch (e) { setErr(`Voice: ${e.message}`); }
  }

  useEffect(() => streamDashboard(setDash), []);

  async function run() {
    if (!text && !upiId && !file) { setErr("Paste a message, enter a UPI ID, or upload a QR/screenshot."); return; }
    setLoading(true); setErr(""); setWhy(""); setReported("");
    try {
      const r = await analyze({ text, upiId, payeeName, amount, sender, file });
      setRes(r);
      if (r.risk_score >= 60) speak(r, lang);
    } catch (e) {
      setErr(`Could not reach the server at ${API}. Is the backend running?`);
    } finally { setLoading(false); }
  }

  async function getWhy() {
    setWhy("Thinking…");
    try { const e = await explain(res, lang); setWhy(e.text || ""); } catch { setWhy(""); }
  }

  async function doReport() {
    const id = upiId || res?.identifiers?.[0] || res?.qr?.payee_vpa;
    if (!id) return;
    const r = await report(id, res?.scam_type?.key || "generic");
    setReported(`Reported. ${r.reports ?? ""} people have flagged this.`.replace("  ", " "));
  }

  const t = (o) => (o ? (lang === "hi" ? o.hi : o.en) : "");

  return (
    <div className={`ss ${big ? "ss-big" : ""}`}>
      <header className="ss-head">
        <h1>🛡️ UPI Scam Shield</h1>
        <p>Check before you pay. Paste the message, UPI ID or QR.</p>
        <div className="ss-lang">
          <button className={lang === "hi" ? "on" : ""} onClick={() => setLang("hi")}>हिंदी</button>
          <button className={lang === "en" ? "on" : ""} onClick={() => setLang("en")}>English</button>
          <button className={big ? "on" : ""} onClick={() => { setBig(!big); localStorage.setItem("ss_big", big ? "0" : "1"); }} title="Large text">A+</button>
          <button className={tab === "review" ? "on" : ""} onClick={() => setTab(tab === "review" ? "check" : "review")}>{tab === "review" ? "← Back" : "Review"}</button>
        </div>
      </header>

      {tab === "review" && <main className="ss-card"><h3>False-positive review</h3><ReviewPanel /></main>}
      <main className="ss-grid" style={{ display: tab === "review" ? "none" : undefined }}>
        <section className="ss-card">
          <label>Message / SMS</label>
          <textarea rows={4} value={text} onChange={(e) => setText(e.target.value)}
            placeholder="Paste the SMS or WhatsApp message here" />
          <div className="ss-samples">
            {SAMPLES.map((s) => <button key={s.label} onClick={() => { setText(s.text); setSender(s.sender || ""); }}>{s.label}</button>)}
            {canListen() && <button onClick={voiceIn}>🎤 {lang === "hi" ? "बोलकर बताएं" : "Speak"}</button>}
          </div>
          <label>{lang === "hi" ? "किसने भेजा (वैकल्पिक)" : "Sender (optional)"}</label>
          <input value={sender} onChange={(e) => setSender(e.target.value)} placeholder="VM-SBIBNK or +91 98765 43210" />
          <div className="ss-row">
            <div><label>UPI ID</label><input value={upiId} onChange={(e) => setUpiId(e.target.value)} placeholder="name@bank" /></div>
            <div><label>Payee name</label><input value={payeeName} onChange={(e) => setPayeeName(e.target.value)} placeholder="Shown in app" /></div>
            <div><label>Amount ₹</label><input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} /></div>
          </div>
          <label>QR code or screenshot</label>
          <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] || null)} />
          <button className="ss-go" onClick={run} disabled={loading}>{loading ? "Checking…" : "Check now"}</button>
          {err && <p className="ss-err">{err}</p>}
        </section>

        <section className="ss-card">
          {!res ? <p className="ss-muted">Your result appears here.</p> : (
            <>
              <div className="ss-score" style={{ borderColor: levelColor(res.level) }}>
                <span style={{ color: levelColor(res.level) }}>{res.risk_score}</span>
                <small>/100 · {res.level.toUpperCase()}</small>
              </div>
              <h2 style={{ color: levelColor(res.level) }}>{t(res.verdict)}</h2>
              <p className="ss-type">{t(res.scam_type)}</p>
              <div className="ss-action">
                <b>{lang === "hi" ? "क्या करें:" : "What to do:"}</b> {t(res.action)}
                <button onClick={() => speakFull(res, lang)} title="Speak">🔊</button>
              </div>

              {res.qr && <p className="ss-qr">QR: <b>{res.qr.direction}</b> {res.qr.payee_vpa} {res.qr.amount ? `₹${res.qr.amount}` : ""}
                {res.qr.explain_en && <><br />{lang === "hi" ? res.qr.explain_hi : res.qr.explain_en}</>}</p>}
              {res.sender?.registered && <p className="ss-ok small">✓ {lang === "hi" ? `भेजने वाला '${res.sender.value}' रजिस्टर्ड बिज़नेस हेडर है` : `Sender '${res.sender.value}' is a registered business SMS header`}</p>}

              {res.red_flags?.length > 0 && <>
                <h3>{lang === "hi" ? "खतरे के संकेत" : "Red flags"}</h3>
                <ul className="ss-flags">
                  {res.red_flags.map((f, i) => (
                    <li key={i}>
                      <span className={f.critical ? "crit" : ""}>+{f.points}</span> {t(f)}
                      {f.evidence?.length > 0 && <div className="ss-ev">{f.evidence.map((e, j) => <mark key={j}>{e.text}</mark>)}</div>}
                    </li>
                  ))}
                </ul>
              </>}

              <div className="ss-btns">
                <button onClick={getWhy}>{lang === "hi" ? "आसान भाषा में समझाएं" : "Explain simply"}</button>
                {(upiId || res.qr?.payee_vpa || res.identifiers?.length > 0) && <button onClick={doReport}>🚩 Report</button>}
              </div>
              <LinkXray links={res.links} lang={lang} />
              <GuardianAlert res={res} text={text} lang={lang} />
              <div className="ss-btns"><FeedbackButton key={res.analysis_id} res={res} lang={lang} /></div>
              {why && <p className="ss-why">{why}</p>}
              {reported && <p className="ss-ok">{reported}</p>}
              <p className="ss-muted small">Rules {res.score_breakdown?.rules} · Model {res.score_breakdown?.model ?? "–"} · {res.latency_ms} ms</p>
              {res.warnings?.length > 0 && <p className="ss-muted small">⚠ {res.warnings.join(" · ")}</p>}
            </>
          )}
        </section>

        <section className="ss-card ss-dash">
          <h3>📊 Live today</h3>
          {!dash ? <p className="ss-muted">Connecting…</p> : (
            <>
              <div className="ss-stats">
                <div><b>{dash.today?.checks ?? 0}</b><small>checks</small></div>
                <div><b>{dash.today?.high_risk ?? 0}</b><small>high risk</small></div>
                <div><b>{dash.today?.reports ?? 0}</b><small>reports</small></div>
                <div><b>{dash.today?.avg_latency_ms ?? "–"}</b><small>ms avg</small></div>
              </div>
              {dash.top_scam_types?.length > 0 && <>
                <h4>Top scam types (7 days)</h4>
                <ul>{dash.top_scam_types.map((s) => <li key={s.scam_type}>{s.scam_type} <b>{s.n}</b></li>)}</ul>
              </>}
              {dash.new_handles_today?.length > 0 && <>
                <h4>🆕 New scam IDs today</h4>
                <ul>{dash.new_handles_today.map((s) => <li key={s.identifier}>{s.identifier} <b>{s.reports}</b></li>)}</ul>
              </>}
              {dash.most_reported?.length > 0 && <>
                <h4>Most reported IDs</h4>
                <ul>{dash.most_reported.map((s) => <li key={s.identifier}>{s.identifier} <b>{s.reports}</b></li>)}</ul>
              </>}
            </>
          )}
        </section>
      </main>
      <footer className="ss-foot">Never share your UPI PIN or OTP. Cyber fraud helpline: 1930 · cybercrime.gov.in</footer>
    </div>
  );
}
