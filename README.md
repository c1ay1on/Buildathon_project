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
| `Dear customer your SBI KYC expired, account will be blocked today… share OTP` | **90 · high** · fake KYC |
| UPI `paytm-helpdesk@ybl`, payee "Paytm Customer Care" | **68 · high** · impersonating handle |
| `Work from home, earn 5000 daily… Pay 999 registration fee` | **65 · high** · job scam |
| `Your OTP for login is 4521. Do not share it with anyone.` | **8 · low** · safe (no false alarm) |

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
pytest -q                     # 19 passed

# frontend (new terminal)
cd SatarkpayUpiS
npm install
# .env needs: VITE_API_BASE_URL="http://127.0.0.1:8000"
# optional: VITE_CLERK_PUBLISHABLE_KEY (from the Clerk Dashboard; without it the app runs as guest)
npm run dev                   # http://localhost:3000
```

## What works / what doesn't
**Works (tested)**
- Text analysis in English, Hindi and Hinglish with highlighted evidence; 19 automated backend tests pass (10 scenario + 9 extra).
- UPI look-alike and payee-name checks; QR debit-vs-receive detection.
- Risk score, scam type and bilingual action text. The result page reads the action aloud in the selected language.
- Session attack chain (the frontend sends one `session_id` per browser tab), community reports (one vote per device), live SSE dashboard, false-positive feedback queue.
- Optional Groq explanation with a rule-based fallback when there is no key or no internet.

**Limits**
- Screenshot OCR needs Tesseract. Locally it is installed on this PC; the Docker image also includes it. Without it the API returns a warning.
- The ML model is trained on a small hand-made seed set, so rules carry most of the score.
- UPI handle checks are heuristic; there is no live bank/NPCI registry lookup.
- No auth on the API and no rate limiting; SQLite only — demo grade, not production. Frontend sign-in uses Clerk with Google OAuth on `/sign-in` (combined sign-in / sign-up) and `/sign-up`. New Google users get an account from the same page. The Clerk app currently requires a username, so new users type one after Google. To make Google sign-up one click, turn off "Require username" in the Clerk Dashboard (User & authentication → Email, phone, username). The signed-in name and avatar come from the Clerk account. Profile and history stay in this browser; the cloud sync code was removed. The backend API is still open.
- Text, UPI IDs, QR and screenshots only; no live phone-call detection.
- New pages and buttons added after the first demo (landing quick check, Link X-ray, Review queue, guardian alert, score breakdown, live dashboard, voice buttons, A+ mode) use English labels only.
- Link X-ray and guardian alert need the backend connection; in mock mode (empty `VITE_API_BASE_URL`) OCR, Link X-ray, guardian alert, feedback and the live stream are off.

## Docs
- Backend API details: [`backend/README.md`](backend/README.md)
- 2-minute demo script + Q&A prep: [`docs/DEMO_SCRIPT.md`](docs/DEMO_SCRIPT.md)
- Firestore security rules design notes (not wired in): [`SatarkpayUpiS/security_spec.md`](SatarkpayUpiS/security_spec.md)

## Team Barcodelona
Clayton Dcunha · Rohan Bagade · Arnav Kale · Kshitij More

*All code written during the Buildathon window (16 Dec 2026, 10:00–18:00 IST).*

## More features (in the SatarkPay frontend)
| Feature | What it does | Where |
|---|---|---|
| Landing quick check | Paste or speak a scam message on the landing page and press one big "Check this message" button. Includes a sample message link. The old static preview is replaced by this working check. | `LandingPage.tsx` |
| Sender header check | Real banks/boards SMS from DLT headers like `VM-SBIBNK`. A normal mobile number claiming to be SBI or the electricity board is flagged; a header that doesn't match the claimed company is flagged. Backend only (no screen input yet). | `extras.check_sender`, `sender` field on `/api/analyze` and `/api/analyze/text` |
| Call-this-number check | Threat message + "contact officer 98765…" = personal number posing as an office. Backend only. | `extras.check_call_number` |
| Link X-ray | Fill in a link on the `/link-xray` page. Offline flags: fake brand domains, punycode, raw IPs, cheap TLDs, `.apk` downloads. Deep check: `POST /api/link-xray` follows short links to the real site (+ Google Safe Browsing if `GOOGLE_SAFE_BROWSING_KEY` is set). | `LinkXrayPage.tsx`, `extras.xray` |
| Family guardian alert | On the result page, enter a family member's mobile number. The app makes a ready alert and gives WhatsApp and SMS links (`POST /api/guardian-alert`). | `ResultPage.tsx`, `extras.guardian_links` |
| Review screen that learns | "This is wrong" on the result page sends feedback. The `/review` page lists open items; *Confirmed safe* puts the IDs on a safe list (future score −30 unless critical), *Confirmed scam* adds community reports. | `ResultPage.tsx`, `ReviewPage.tsx`, `POST /api/review/{id}` |
| Voice input and read-aloud | "Speak the message" on the landing page and text tab fills the box with speech (browser speech recognition). "Read aloud" on the result page reads the action and explanation in the selected language. | `src/utils/speech.ts`, `LandingPage.tsx`, `AnalyzePage.tsx`, `ResultPage.tsx` |
| PWA and Android share-target | Installable PWA with `public/manifest.webmanifest`. Share SMS/WhatsApp text to SatarkPay; `/share` opens the text check with the shared text filled in. | `public/manifest.webmanifest`, `SharePage.tsx`, `public/sw.js` |
| Live dashboard and score breakdown | Dashboard listens to `/api/stream` (SSE, one update every 3 s), shows today's checks, high-risk count, reports, average time and "New scam IDs today". Result page shows the rule and ML score breakdown. | `DashboardPage.tsx`, `ResultPage.tsx` |
| Accessibility | A+ large-text mode on the landing page and app top bar (text grows 18%, saved in localStorage). New labels for these features are English only for now. | `useAppSettings.tsx`, `DashboardLayout.tsx`, `LandingPage.tsx` |
| Clerk sign-in | "Sign in" opens the `/sign-in` page (Clerk combined sign-in / sign-up with Google OAuth). New users sign up from the same page and then go to `/dashboard`. `/sign-up` also creates a new account. Without a Clerk key both pages send you home and the app runs in guest mode. | `AuthPages.tsx`, `useAppSettings.tsx` |

Tests: `pytest -q` → 19 passed (10 in `tests/test_scenarios.py` + 9 in `tests/test_extras.py`).
