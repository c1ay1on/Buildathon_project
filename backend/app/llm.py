"""Optional Groq LLM layer: a friendlier explanation on top of the rule verdict.

Never changes the score (rules stay the source of truth, so it can't hallucinate a verdict).
Set GROQ_API_KEY in backend/.env to enable. Without it, /api/explain returns the rule text.
"""
from __future__ import annotations

import json
import os

try:
    from dotenv import load_dotenv
    load_dotenv()
except Exception:
    pass

try:
    from groq import Groq
except Exception:  # pragma: no cover
    Groq = None

MODEL = os.environ.get("GROQ_MODEL", "llama-3.1-8b-instant")


def available() -> bool:
    return bool(Groq and os.environ.get("GROQ_API_KEY"))


def explain(result: dict, lang: str = "hi") -> dict:
    flags = [f["en"] for f in result.get("red_flags", [])][:5]
    fallback = {"text": result["action"]["hi" if lang == "hi" else "en"], "source": "rules"}
    if not available():
        return fallback
    language = "simple Hindi (Devanagari)" if lang == "hi" else "simple English"
    prompt = (
        f"You help first-time smartphone users in India avoid UPI scams. In {language}, in at most "
        f"3 short sentences a 60-year-old understands, explain why this is risky and what to do. "
        f"Do NOT change the verdict and do NOT invent facts.\n"
        f"Risk score: {result['risk_score']}/100. Scam type: {result['scam_type']['en']}.\n"
        f"Red flags: {json.dumps(flags)}\nRecommended action: {result['action']['en']}"
    )
    try:
        client = Groq(api_key=os.environ["GROQ_API_KEY"])
        out = client.chat.completions.create(model=MODEL, temperature=0.2, max_tokens=200,
                                             messages=[{"role": "user", "content": prompt}])
        return {"text": out.choices[0].message.content.strip(), "source": f"groq:{MODEL}"}
    except Exception as e:
        return {**fallback, "warning": f"LLM unavailable ({type(e).__name__}); showing rule-based text."}
