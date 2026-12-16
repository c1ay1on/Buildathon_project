# 🛡️ UPI Scam Shield — Team Barcodelona

**Hack4Hack Buildathon 1.0 · PS-3: UPI Scam Shield**

Check a UPI payment **before** you pay. Paste an SMS/WhatsApp message, type a UPI ID, or upload a QR code or screenshot, and get a **risk score (0–100)**, the **scam type**, the **exact words that look suspicious**, and **one clear instruction spoken aloud in Hindi or English**.

## The problem
UPI fraud works because the message looks real: "update your KYC or your account is blocked", "scan this QR to receive your refund", a fake "Paytm Customer Care" UPI ID. Victims are often older or first-time digital users who get no warning before they pay. Banks show nothing at the moment of decision.

## What it does
| Input | What we check |
|---|---|
| SMS / chat text (English, Hindi, Hinglish) | 14 explainable rules: fake KYC, PIN-to-receive refund trap, job/advance-fee, lottery, police/"digital arrest", remote-access apps, OTP asks, links, urgency… |
| UPI ID + payee name | Look-alike / impersonating handles (`paytm-helpdesk@ybl`), name vs handle mismatch, community report count |
| QR code image | Decodes the UPI QR and tells **pay (debit)** apart from a "receive money" claim |
| Screenshot | OCR (Tesseract) → same text checks |
| Several messages in one session | Attack-chain detection raises risk when scam steps repeat |

**Output:** score + level, verdict, scam type, action (EN + HI), red flags with highlighted evidence, score breakdown, optional plain-language explanation (Groq LLM — never changes the score), one-tap community report, and a live dashboard of today's checks.

## Demo inputs (try these)
| Input | Result |
|---|---|
| `Sir aapka refund 4999 aa gaya hai, receive karne ke liye UPI PIN daalein` | **90 · high** · refund/receive trap |
| `Dear customer your SBI KYC expired, account will be blocked today… share OTP` | **91 · high** · fake KYC |
| UPI `paytm-helpdesk@ybl`, payee "Paytm Customer Care" | **75 · high** · impersonating handle |
| `Work from home, earn 5000 daily… Pay 999 registration fee` | **67 · high** · job scam |
| `Your OTP for login is 4521. Do not share it with anyone.` | **0 · low** · safe (no false alarm) |

## How the score works
1. **Rules** in English, Devanagari Hindi and Hinglish each add a weight and return the matched words.
2. Weights combine by **noisy-OR** (`1 − Π(1 − w)`), so weak signals add up but never pass 100.
3. A **TF-IDF + logistic regression** model adds a 20% vote.
4. **Critical flags** (PIN/QR to *receive* money, OTP/PIN ask, screen-share apps) force the score to **≥ 90**.
5. Fully explainable, offline, ~5 ms per check. The LLM only rewrites the explanation in simple words.

## Architecture
```
React (Vite) ──► FastAPI /api/analyze ──► rules.py (EN/HI/Hinglish)
                      │                 ├► upi.py (handle + name checks)
                      │                 ├► vision.py (QR decode, OCR)
                      │                 ├► model.py (TF-IDF + LR)
                      │                 └► engine.py (fusion, attack chain)
                      ├► db.py (SQLite: analyses, reports, feedback)
                      ├► /api/stream (SSE live dashboard)
                      └► llm.py (optional Groq explanation)
```

## Tech stack
**Backend:** Python, FastAPI, scikit-learn, OpenCV (QR decode), Tesseract OCR, SQLite, Groq (optional) · **Frontend:** React + Vite, Web Speech API (hi-IN voice) · **Deploy:** Docker on Render (`render.yaml`)

## Run locally
```bash
# backend
cd backend
pip install -r requirements.txt
cp .env.example .env          # optional: add GROQ_API_KEY
uvicorn app.main:app --reload # http://localhost:8000/docs
pytest -q                     # 10 passed

# frontend (new terminal)
cd frontend
npm install
npm run dev                   # http://localhost:5173
# point at a deployed backend: set VITE_API_URL=https://<your-render-url>
```

## What works / what doesn't
**Works (tested)**
- Text analysis in English, Hindi and Hinglish with highlighted evidence; 10 automated tests pass.
- UPI look-alike and payee-name checks; QR debit-vs-receive detection.
- Risk score, scam type and bilingual action text, spoken via the browser voice.
- Session attack chain, community reports (one vote per device), live SSE dashboard, false-positive feedback queue.
- Optional Groq explanation with a rule-based fallback when there is no key or no internet.

**Limits**
- Screenshot OCR needs Tesseract (included in the Docker image); without it the API returns a warning.
- The ML model is trained on a small hand-made seed set, so rules carry most of the score.
- UPI handle checks are heuristic; there is no live bank/NPCI registry lookup.
- No auth or rate limiting; SQLite only — demo grade, not production.
- Text, UPI IDs, QR and screenshots only; no live phone-call detection.

## Docs
- Backend API details: [`backend/README.md`](backend/README.md)
- 2-minute demo script + Q&A prep: [`docs/DEMO_SCRIPT.md`](docs/DEMO_SCRIPT.md)

## Team Barcodelona
Clayton Dcunha · Rohan Bagade · Arnav Kale · Kshitij More

*All code written during the Buildathon window (16 Dec 2026, 10:00–18:00 IST).*

## More features
| Feature | What it does | Where |
|---|---|---|
| Sender header check | Real banks/boards SMS from DLT headers like `VM-SBIBNK`. A normal mobile number claiming to be SBI or the electricity board is flagged; a header that doesn't match the claimed company is flagged; a matching registered header shows a ✓ | `extras.check_sender`, `sender` field on `/api/analyze` and `/api/analyze/text` |
| Call-this-number check | Threat message + "contact officer 98765…" = personal number posing as an office | `extras.check_call_number` |
| Link X-ray | Offline: fake brand domains (`sbi-kyc-verify.xyz` ≠ `onlinesbi.sbi`), punycode, raw IPs, cheap TLDs, `.apk` downloads (critical). Deep: `POST /api/link-xray` follows short links to the real site (+ Google Safe Browsing if `GOOGLE_SAFE_BROWSING_KEY` is set) | `extras.static_link_flags`, `extras.xray` |
| Family guardian alert | One tap opens WhatsApp with a ready alert to a son/daughter (`POST /api/guardian-alert`) | `extras.guardian_links`, `Extras.jsx` |
| Review screen that learns | "This is wrong" button → Review tab → *confirmed safe* puts the IDs on a safe list (future score −30 unless critical); *confirmed scam* adds community reports | `POST /api/review/{id}`, `ReviewPanel` |
| Voice input | Speak the message in Hindi/English (browser speech recognition); full verdict read aloud | `api.listen`, `api.speakFull` |
| Android share-target | Installable PWA; share any SMS/WhatsApp text to Scam Shield and it auto-checks | `public/manifest.webmanifest` |
| Accessibility | A+ large-text mode, QR explanation in Hindi/English, new scam IDs today on the dashboard | `ScamShield.jsx` |

Tests: `pytest -q` → 19 passed (10 core + 9 extras in `tests/test_extras.py`).
