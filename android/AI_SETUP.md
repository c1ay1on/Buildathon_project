# SatarkPay AI setup (Groq)

1. Open `local.properties` in the project root (same folder as `settings.gradle.kts`).
2. Set `GROQ_API_KEY=gsk_...` (no quotes). Optional `GROQ_MODEL=openai/gpt-oss-120b`.
3. File > Sync Project with Gradle Files, then Build > Rebuild Project.
4. Settings screen shows "AI checks: On (Groq ...)" when the key is picked up.

How AI is used
- Message / Screenshot / UPI / QR-with-message: rules score first, then Groq proposes extra signals.
  Each AI signal must quote text that is really in the input, gets fixed points (max +45), and can never lower a score or upgrade an "Unable to assess" result. AI flags show "· AI".
- Result screen: short "AI explanation" card (EN/HI).
- Ask SatarkPay: real chat grounded on the current check; links are stripped except curated SafePay domains and cybercrime.gov.in.
- Any AI error or timeout keeps the rule-based result.

Notes
- The key is compiled into the APK. Fine for a hackathon demo; for production move Groq calls to the backend.
- Never commit `local.properties`.
- USE_MOCK=true still uses on-device rules (no backend needed). Set it to false in app/build.gradle.kts when the FastAPI backend is live; if the backend is unreachable the app falls back to on-device rules.

## Sharing with an external examiner (GitHub)

Never commit the key. `local.properties` is in `.gitignore`. GitHub and Groq also scan public repos and can auto-revoke leaked keys.

**Option A (recommended): CI-built APK.** Repo > Settings > Secrets and variables > Actions > New repository secret: `GROQ_API_KEY`. Every push to `main` (or Actions > Build SatarkPay APK > Run workflow) builds an APK with AI switched on and attaches it to Releases. The examiner installs that APK. The key never appears in the code.

**Option B: the examiner builds from source.** They put their own key in `local.properties`, or paste a key under in-app Settings > AI checks. That key stays on their phone.

Tips: make a separate Groq key just for evaluation, set a spend limit, and revoke it afterwards. Anyone with the APK could extract the key, so keep the repo private (add the examiner as a collaborator) or revoke the key after judging.

## Connecting the Render backend (community reports + Family Shield)

All scam detection (text, links, QR, UPI, screenshots) runs on the phone. The server is used only for:
- **Community reports**: `POST /api/report` and the count from `GET /api/check/{upi_id}`. This adds +10 to +25 points, is always labelled "unverified", and never lowers a score.
- **Family Shield**: `/api/family/create`, `/join`, `/alert`, `/{code}/alerts`. Phones poll every 20 s while the app is open, and every ~15 min in the background (WorkManager). No Firebase is needed.

1. Deploy the backend from the repo (render.yaml creates the web service and a free Postgres database).
2. Copy the service URL, e.g. `https://upi-scam-shield-api.onrender.com`.
3. Add it to `local.properties`:
   ```
   SATARK_BACKEND_URL=https://your-service.onrender.com
   ```
   For CI builds: repo Settings > Secrets and variables > Actions > **Variables** > `SATARK_BACKEND_URL`.
4. Sync Gradle and rebuild. If SATARK_BACKEND_URL is blank, the app keeps the on-device demo behaviour.

Render free tier notes: the service sleeps after 15 min with no traffic and takes about a minute to wake. The app warms it up when opened. Free Postgres expires 30 days after it's created. SQLite on Render is wiped on every restart, so keep DATABASE_URL set.
