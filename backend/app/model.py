"""Tiny explainable ML layer: char n-gram TF-IDF + logistic regression.

Trained in <1 s at startup on seed examples (English, Hindi, Hinglish).
It only ADDS to the rule score; rules stay the primary, explainable signal.
Add rows to data/seed.csv (label,text) to improve it during the day.
"""
from __future__ import annotations

import csv
import os

try:
    from sklearn.feature_extraction.text import TfidfVectorizer
    from sklearn.linear_model import LogisticRegression
    from sklearn.pipeline import make_pipeline
    HAS_SK = True
except Exception:  # pragma: no cover
    HAS_SK = False

SEED = os.path.join(os.path.dirname(__file__), "..", "data", "seed.csv")
_model = None


def _load_seed():
    rows = []
    with open(SEED, encoding="utf-8") as f:
        for r in csv.DictReader(f):
            rows.append((int(r["label"]), r["text"]))
    return rows


def train():
    global _model
    if not HAS_SK:
        return None
    rows = _load_seed()
    y = [r[0] for r in rows]
    X = [r[1].lower() for r in rows]
    _model = make_pipeline(
        TfidfVectorizer(analyzer="char_wb", ngram_range=(2, 5), min_df=1, sublinear_tf=True),
        LogisticRegression(max_iter=1000, class_weight="balanced"),
    )
    _model.fit(X, y)
    return _model


def predict(text: str) -> float | None:
    """Probability (0..1) that text is a scam, or None if no model."""
    if _model is None or not text or not text.strip():
        return None
    return float(_model.predict_proba([text.lower()])[0][1])
