# 🛡️ UPI Scam Shield — Team Barcodelona

**Hack4Hack Buildathon 1.0 · PS-3: UPI Scam Shield**

Check a UPI payment **before** you pay. Paste an SMS/WhatsApp message, type a UPI ID, or upload a QR code or screenshot, and get a **risk score (0–100)**, the **scam type**, the **exact words that look suspicious**, and **one clear instruction spoken aloud in Hindi or English**.

It ships as a **web app** (React + FastAPI) and a native **Android app, SatarkPay** (Kotlin + Jetpack Compose). The Android app scans QR codes and reads screenshots on the phone, and it keeps working without internet.

## The problem
UPI fraud works because the message looks real: "update your KYC or your account is blocked", "scan this QR to receive your refund", a fake "Paytm Customer Care" UPI ID. Victims are often older or first-time digital users who get no warning before they pay. Banks show nothing at the moment of decision.

## What it does
| Input | What we check |
|---|---|
| SMS / chat text (English, Hindi, Hinglish) | 14 explainable rules: fake KYC, PIN-to-receive refund trap, job/advance-fee, lottery, police/"digital arrest", remote-access apps, OTP asks, links, urgency… |
| UPI ID + payee name | Look-alike / impersonating handles (`paytm-helpdesk@ybl`), name vs handle mismatch, community report count |
| QR code image | Decodes the UPI QR and tells **pay (debit)** apart from a "receive money" claim |
| Screenshot | OCR (Tesseract on the web; ML Kit on Android, Hindi + English) → same text checks. On Android the user confirms the read text before the check runs |
| Several messages in one session | Attack-chain detection raises risk when scam steps repeat |

**Output:** score + level, verdict, scam type, action (EN + HI), red flags with highlighted evidence, score breakdown, optional plain-language explanation (Groq LLM — never lowers the score), one-tap community report, and a live dashboard of today's checks.

## Android app — SatarkPay
| Screen | What it does |
|---|---|
| Home | One tap to check a message, UPI ID, QR or screenshot |
| QR scan | Live camera scan with CameraX + ML Kit, decoded on the phone; flags a QR that **pays** when the message claims you'll **receive** |
| Message / UPI / Screenshot | Same checks as the web; screenshots are read on the phone (ML Kit, Latin + Devanagari) |
| Share to SatarkPay | Share any SMS/WhatsApp text or image from another app and it checks automatically (Android share-target) |
| Result | Score, scam type, red flags, one clear action in Hindi/English, read aloud with Android TextToSpeech |
| Ask SatarkPay | Chat grounded on the current check; links stripped except trusted domains and cybercrime.gov.in |
| Already paid? | What to do now: call 1930 (National Cyber Crime Helpline), report at cybercrime.gov.in |
| SafePay | Official sources to pay bills safely instead of through a link |
| Family | Create or join a family code and send an alert to a family member about a risky check |
| Report / Settings | Community report; language, AI on/off status |

To test the app on your own device:
1. On your Android phone, open: https://github.com/c1ay1on/Buildathon_project/releases/latest
2. Under Assets, tap the .apk file to download it
3. Open it and allow "Install unknown apps" for your browser if asked
4. If Play Protect warns you, tap "Install anyway" (it's a test build, not on the Play Store yet)

**How the app decides (hybrid):**
1. **Rules first.** The FastAPI backend scores the input; if the backend can't be reached, the same rules run **on the phone**, so the check still works offline.
2. **AI adds evidence, never decides.** If a Groq key is set, the model proposes extra signals. Each one must **quote text that is really in the input**, gets **fixed points set in code** (max +45 in total), and can **never lower a score** or upgrade an "Unable to assess" result. AI flags are marked "· AI".
3. **Any AI error or timeout keeps the rule-based result.**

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
5. Fully explainable, offline, ~5 ms per check. The LLM only rewrites the explanation in simple words (web) or adds quoted, capped evidence (Android).

## Architecture
```
React (Vite) ─────────┐
                      ├──► FastAPI /api/analyze ──► rules.py (EN/HI/Hinglish)
Android (SatarkPay) ──┘          │                ├► upi.py (handle + name checks)
  │  CameraX + ML Kit (QR, OCR)  │                ├► vision.py (QR decode, OCR)
  │  on-device rules (offline)   │                ├► model.py (TF-IDF + LR)
  │  Groq signals → AiRiskMerger │                └► engine.py (fusion, attack chain)
  │  TextToSpeech (hi/en)        ├► db.py (SQLite: analyses, reports, feedback)
  └  DataStore (history)         ├► /api/stream (SSE live dashboard)
                                 └► llm.py (optional Groq explanation)
```

## Tech stack
**Backend:** Python, FastAPI, scikit-learn, OpenCV (QR decode), Tesseract OCR, SQLite, Groq (optional) · **Frontend:** React + Vite, Web Speech API (hi-IN voice) · **Android (SatarkPay):** Kotlin, Jetpack Compose + Material 3, CameraX, ML Kit (barcode scanning + Latin/Devanagari text recognition), Android TextToSpeech, Retrofit + OkHttp, kotlinx.serialization, DataStore, WorkManager, Firebase Cloud Messaging, Groq (optional), Android 8+ · **CI:** GitHub Actions builds the APK on every push · **Deploy:** Docker on Render (`render.yaml`)

## Run locally
```bash
# backend
cd backend
pip install -r requirements.txt
cp .env.example .env          # optional: add GROQ_API_KEY
uvicorn app.main:app --reload # http://localhost:8000/docs
pytest -q                     # 19 passed

# frontend (new terminal)
cd frontend
npm install
npm run dev                   # http://localhost:5173
# point at a deployed backend: set VITE_API_URL=https://<your-render-url>
```

**Android app**
```bash
cd android
cp local.properties.example local.properties   # optional: add GROQ_API_KEY, SATARK_BACKEND_URL
./gradlew assembleDebug                         # APK in app/build/outputs/apk/debug/
./gradlew test                                  # unit tests (AI merger, link parser)
```
Or open `android/` in Android Studio and press Run. A ready-to-install APK is published under **Releases** by the GitHub Actions workflow.

## What works / what doesn't
**Works (tested)**
- Text analysis in English, Hindi and Hinglish with highlighted evidence; 19 backend tests pass.
- UPI look-alike and payee-name checks; QR debit-vs-receive detection.
- Risk score, scam type and bilingual action text, spoken aloud (browser voice on web, TextToSpeech on Android).
- Session attack chain, community reports (one vote per device), live SSE dashboard, false-positive feedback queue.
- Optional Groq explanation with a rule-based fallback when there is no key or no internet.
- Family Shield (create/join a 6-digit family code, send alerts) and community reports are stored server-side in Render Postgres.
- Android: on-phone QR scanning and screenshot OCR, share-target from SMS/WhatsApp, offline checks with on-device rules, AI signals that can only add quoted, capped evidence.

**Limits**
- Screenshot OCR on the web needs Tesseract (included in the Docker image); without it the API returns a warning.
- The ML model is trained on a small hand-made seed set, so rules carry most of the score.
- UPI handle checks are heuristic; there is no live bank/NPCI registry lookup.
- No auth or rate limiting; SQLite only — demo grade, not production.
- Text, UPI IDs, QR and screenshots only; no live phone-call detection.
- The Android scam check runs on-device (`USE_MOCK=true`) for speed and offline use. Community reports and Family Shield always go to the Render backend and are stored in Render Postgres (`DATABASE_URL`), so they are shared across phones.
- On Android the Groq key is compiled into the APK — fine for a demo; production would move Groq calls to the backend.

## Docs
- Backend API details: [`backend/README.md`](backend/README.md)
- Android AI setup: [`android/AI_SETUP.md`](android/AI_SETUP.md)
- 2-minute demo script + Q&A prep: [`docs/DEMO_SCRIPT.md`](docs/DEMO_SCRIPT.md)

## More features
| Feature | What it does | Where |
|---|---|---|
| Sender header check | Real banks/boards SMS from DLT headers like `VM-SBIBNK`. A normal mobile number claiming to be SBI or the electricity board is flagged; a header that doesn't match the claimed company is flagged; a matching registered header shows a ✓ | `extras.check_sender`, `sender` field on `/api/analyze` and `/api/analyze/text` |
| Call-this-number check | Threat message + "contact officer 98765…" = personal number posing as an office | `extras.check_call_number` |
| Link X-ray | Offline: fake brand domains (`sbi-kyc-verify.xyz` ≠ `onlinesbi.sbi`), punycode, raw IPs, cheap TLDs, `.apk` downloads (critical). Deep: `POST /api/link-xray` follows short links to the real site (+ Google Safe Browsing if `GOOGLE_SAFE_BROWSING_KEY` is set) | `extras.static_link_flags`, `extras.xray` |
| Family guardian alert | Web: one tap opens WhatsApp with a ready alert to a son/daughter (`POST /api/guardian-alert`). Android: family code + alert from the result screen | `extras.guardian_links`, `Extras.jsx`, `FamilyScreen.kt` |
| Review screen that learns | "This is wrong" button → Review tab → *confirmed safe* puts the IDs on a safe list (future score −30 unless critical); *confirmed scam* adds community reports | `POST /api/review/{id}`, `ReviewPanel` |
| Voice input | Speak the message in Hindi/English (browser speech recognition); full verdict read aloud | `api.listen`, `api.speakFull` |
| Share-target | Web: installable PWA. Android: native share-target for text and images | `public/manifest.webmanifest`, `AndroidManifest.xml` |
| Accessibility | A+ large-text mode, QR explanation in Hindi/English, Noto Sans Devanagari font, new scam IDs today on the dashboard | `ScamShield.jsx`, Android `res/font` |

Tests: backend `pytest -q` → 19 passed (10 core + 9 extras in `tests/test_extras.py`) · Android `./gradlew test` → AI merger + link parser unit tests.

## Team Barcodelona
Clayton Dcunha · Rohan Bagade · Arnav Kale · Kshitij More

*All code written during the Buildathon window (16 Dec 2026, 10:00–18:00 IST).*
