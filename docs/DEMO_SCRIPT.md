# UPI Scam Shield: 2-minute demo script

**0:00–0:15 · Problem (speaker 1)**
"Every day people lose money to UPI scams: fake KYC SMS, 'scan this QR to get your refund', fake customer-care UPI IDs. Most victims aren't careless; the message just looks real. UPI Scam Shield checks it before you pay, and tells you why, in Hindi or English."

**0:15–0:45 · Demo 1: refund QR trap (the wow moment)**
Paste: `Sir aapka refund 4999 aa gaya hai, receive karne ke liye UPI PIN daalein`
- Score jumps to **90+ (high)**, type "Refund / receive-money trap".
- Point at the highlighted words ("refund … PIN daalein").
- Click 🔊: app speaks the Hindi action, "पैसे पाने के लिए PIN कभी नहीं लगता।"
Line: "A PIN is only ever needed to SEND money. We encode that rule, so this is caught every time."

**0:45–1:05 · Demo 2: fake UPI ID**
Enter UPI `paytm-helpdesk@ybl`, payee name "Paytm Customer Care".
- Score **75 (high)**, "Impersonating UPI handle".
Line: "Brands don't collect money on personal handles. We catch look-alikes and name mismatches."

**1:05–1:20 · Demo 3: safe message (no false alarm)**
Paste: `Your OTP for login is 4521. Do not share it with anyone.` → **0, low**.
Line: "A normal bank OTP isn't flagged. We tuned for low false positives."

**1:20–1:40 · Under the hood (speaker 2)**
"14 explainable rules in English, Hindi and Hinglish, fused with a small ML model. Critical flags force the score to 90+. Every flag returns the exact words, so it's never a black box. There's also QR decoding, screenshot OCR, attack-chain detection across messages, and community reports."
Show the live dashboard updating (SSE).

**1:40–2:00 · Impact + close**
"Built for people like our parents: one paste, one score, one spoken instruction in their language. Next: a WhatsApp/SMS share-to-check and bank partnerships. Thank you."

## Backup if Wi-Fi/LLM fails
Everything except `/api/explain` runs offline. Run locally: `uvicorn app.main:app` and keep the demo on localhost.

## Likely Q&A
- *Why not just an LLM?* Fast (≈5 ms), offline, explainable and consistent. The LLM is optional, for wording only.
- *False positives?* Feedback button → review queue; normal OTP/payment messages score 0 in tests.
- *Data?* Hand-made seed set from public scam patterns (RBI/NPCI advisories); no user data stored beyond hashed device IDs for reports.
