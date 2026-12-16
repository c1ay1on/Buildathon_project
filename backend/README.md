# UPI Scam Shield: Backend (PS-3, Hack4Hack Buildathon 1.0)

FastAPI service that takes an **SMS/WhatsApp text, a payment screenshot, a QR image, or a UPI ID + amount + note** and returns a **0-100 risk score, scam type, exact red flags (with highlighted evidence), and one clear action in Hindi + English**. Typical latency is **~2-5 ms** for text/UPI checks and **under 1 s** with images; every response reports `latency_ms`.

## Run locally
```bash
cd backend
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
# open http://localhost:8000/docs
pytest -q        # 19 tests (10 scenario tests incl. Meena's case + 9 extra tests)
```
Screenshot OCR is optional: install Tesseract (`apt install tesseract-ocr tesseract-ocr-hin`, or the Windows installer). Without it the API still works and says so in `warnings` instead of guessing.

## Endpoints
| Method | Path | What it does |
|---|---|---|
| POST | `/api/analyze` | **One call for everything** (multipart): `text`, `upi_id`, `amount`, `note`, `payee_name`, `session_id`, `file` |
| POST | `/api/analyze/text` | JSON `{text, session_id}` |
| POST | `/api/analyze/upi` | JSON `{upi_id, amount, note, payee_name, context_text}` |
| POST | `/api/analyze/image` | QR photo or payment-request screenshot (auto-detected) + optional `context_text` |
| POST | `/api/qr/decode` | Raw QR decode + parsed UPI fields |
| POST | `/api/report` | Community report of a UPI ID / phone number (one vote per device) |
| GET | `/api/check/{id}` | Report count + look-alike analysis for a UPI ID |
| GET | `/api/dashboard` | Top scam types, new handles today, most reported, hourly checks |
| GET | `/api/stream` | Live dashboard via Server-Sent Events (every 3 s) |
| POST | `/api/feedback` | Mark a verdict as false positive/negative |
| GET/POST | `/api/review` | False-positive review queue |
| POST | `/api/explain` | Optional Groq plain-language explanation (needs `GROQ_API_KEY` in `.env`); never changes the score |
| POST | `/api/link-xray` | Follows short links and checks the final address for red flags |
| POST | `/api/guardian-alert` | Makes a ready WhatsApp/SMS alert for a family guardian number |
| POST | `/api/ocr` | Reads text from a screenshot only (max 5 MB), returns `{text, warning}` (used by the SatarkPay frontend) |
| GET | `/health` | Shows whether OCR, ML model and LLM are loaded |

Extra routes for the SatarkPay frontend (`app/compat.py`): `POST /api/analyze/qr`, `GET /api/dashboard/stats`, `GET /api/analyses/recent`, `POST /api/reports`, `GET /api/community/stats`.

## Response (trimmed)
```json
{
  "risk_score": 91, "level": "high",
  "verdict": {"en": "High risk: likely a scam", "hi": "ज़्यादा खतरा: यह धोखा हो सकता है"},
  "scam_type": {"key": "refund_qr", "en": "Refund / receive-money trap", "hi": "..."},
  "action": {"en": "Do not scan or approve. You never need a PIN to receive money.", "hi": "..."},
  "red_flags": [{"id": "qr_debit_vs_credit", "points": 90, "critical": true, "en": "...", "hi": "...",
                 "evidence": [{"text": "scan", "start": 12, "end": 16, "source": "text"}]}],
  "score_breakdown": {"rules": 98, "model": 62, "blend": "80% rules + 20% model; critical flags force >= 90"},
  "qr": {"direction": "DEBIT", "payee_vpa": "rahul.k77@ybl", "amount": 4999, "explain_en": "..."},
  "latency_ms": 3.4
}
```

## How scoring works (explainable)
1. **Rules** (13 text rules in English, Hindi and Hinglish + UPI-handle rules) each add a weight with the exact matched words.
2. Weights fuse by **noisy-OR**: `score = 1 - Π(1 - w)`, so weak signals add up but never pass 100.
3. **Critical flags** (QR debits while message says "receive", PIN-to-receive, OTP ask, screen-share app) force the score to at least 90.
4. A small **TF-IDF + logistic regression** model (trained at startup on `data/seed.csv`) adds 20%. Add rows to improve it.
5. **Honest uncertainty**: if there are no rules but the wording looks scammy, or input is empty, the verdict is **"Not sure: verify first"**, not "safe".

## What makes it stand out
- **QR debit-vs-credit contradiction**: decodes `upi://pay` and proves the QR takes money while the SMS promises a refund.
- **Look-alike UPI handles**: brand names on personal handles (`sbi-kyc-update@ybl`), homoglyphs (`hdfc0fficial`), fake PSP suffixes one letter off (`@okaxix`).
- **Payee mismatch**: message says "SBI" / "Electricity Board" but money goes to "Rahul Kumar".
- **Attack-chain detection**: same `session_id` sends SMS, then QR/collect within 15 min, flagged as a multi-step script (Meena's exact scenario).
- **Community intelligence** with one vote per device (hashed), feeding a live SSE dashboard.
- **Evidence spans** so the app can highlight the exact scam words.

## Architecture
```
 App / PWA / share-target / extension
            │  multipart or JSON
            ▼
     FastAPI  /api/analyze
   ┌────────┼───────────┬────────────┬─────────────┐
   ▼        ▼           ▼            ▼             ▼
 QR decode  OCR      Text rules   UPI handle    Community DB
 (OpenCV)  (Tesseract) (EN/HI/     checks +      (SQLite) +
   │         │        Hinglish)   payee match   session history
   └─────────┴───────────┴────────────┴─────────────┘
                         ▼
          Fusion (noisy-OR + ML 20% + critical floor)
                         ▼
     score · type · red flags · Hindi/English action
                         ▼
            /api/dashboard  +  /api/stream (SSE)
```

## Deploy (free tier)
Render or Railway: new Web Service from this repo, root `backend`, Docker (uses `Dockerfile`, includes Tesseract). Or Python runtime with start command `uvicorn app.main:app --host 0.0.0.0 --port $PORT`.

## What works / what doesn't (honest status)
**Works (tested, `pytest -q` → 19 passed: 10 scenario + 9 extras)**
- SMS/chat text analysis in English, Hindi (Devanagari) and Hinglish, with 14 explainable rules and the exact matched words returned for highlighting.
- UPI ID checks: look-alike/impersonating handles (e.g. `paytm-helpdesk@ybl`), payee-name vs handle mismatch, community-report count.
- QR decode: tells a **pay (debit)** QR from a receive claim, which catches the "scan to get refund" trap.
- Screenshot OCR through Tesseract: `POST /api/ocr` reads the text, and `/api/analyze/image` checks the screenshot with optional `context_text`.
- Risk score 0–100 (rules + TF-IDF/logistic-regression fusion; critical flags force ≥ 90), scam type, `score_breakdown`, and bilingual action text (EN + HI).
- Session attack chain (several suspicious messages in 15 min with the same `session_id` raise the risk), community reports (one vote per device), live dashboard over SSE, false-positive feedback + review queue.
- Link X-ray (`/api/link-xray`), family guardian alert links (`/api/guardian-alert`), sender header and call-number checks.
- Optional Groq plain-language explanation (`/api/explain`); it never changes the score.

**Partial / limits**
- Screenshot OCR needs Tesseract installed (included in the Dockerfile). Locally set `TESSDATA_PREFIX` to `backend/tessdata` or install the Tesseract Windows build. Without it the API still works and returns a warning.
- ML model is trained on a small hand-made seed set (`data/seed.csv`), so rules carry most of the score.
- No real bank/NPCI data: UPI handle checks are heuristic, not a live registry lookup.
- No auth or rate limiting; SQLite only (fine for a demo, not for production).
- No call/voice-call scam detection, only text, UPI IDs, QR codes and screenshots.
