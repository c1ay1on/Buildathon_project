"""QR decoding and screenshot OCR. Both degrade honestly when a tool is missing."""
from __future__ import annotations

import os
import shutil
from pathlib import Path

import numpy as np

try:
    import cv2
except Exception:  # pragma: no cover
    cv2 = None

try:
    import pytesseract  # needs the tesseract binary (apt install tesseract-ocr tesseract-ocr-hin)
    if shutil.which("tesseract") is None:
        for _p in (
            r"C:\Program Files\Tesseract-OCR\tesseract.exe",
            r"C:\Program Files (x86)\Tesseract-OCR\tesseract.exe",
        ):
            if os.path.exists(_p):
                pytesseract.pytesseract.tesseract_cmd = _p
                break
    _tessdata = Path(__file__).resolve().parent.parent / "tessdata"
    if _tessdata.is_dir() and "TESSDATA_PREFIX" not in os.environ:
        os.environ["TESSDATA_PREFIX"] = str(_tessdata)
    pytesseract.get_tesseract_version()
    HAS_OCR = True
except Exception:
    pytesseract = None
    HAS_OCR = False


def _load(image_bytes: bytes):
    if cv2 is None:
        return None
    arr = np.frombuffer(image_bytes, np.uint8)
    return cv2.imdecode(arr, cv2.IMREAD_COLOR)


def decode_qr(image_bytes: bytes) -> list[str]:
    """Return every QR payload found. Tries plain, grayscale and upscaled images."""
    img = _load(image_bytes)
    if img is None:
        return []
    det = cv2.QRCodeDetector()
    tries = [img, cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)]
    h, w = img.shape[:2]
    if max(h, w) < 800:
        tries.append(cv2.resize(img, None, fx=2, fy=2, interpolation=cv2.INTER_CUBIC))
    for im in tries:
        try:
            ok, datas, _, _ = det.detectAndDecodeMulti(im)
            found = [d for d in (datas if ok else []) if d]
            if found:
                return found
            d, _, _ = det.detectAndDecode(im)
            if d:
                return [d]
        except cv2.error:
            continue
    return []


def ocr_text(image_bytes: bytes) -> tuple[str, str | None]:
    """Return (text, warning). Never pretends: if OCR is unavailable it says so."""
    if not HAS_OCR:
        return "", "OCR engine not installed on server; paste the text instead for a full check."
    img = _load(image_bytes)
    if img is None:
        return "", "Could not read the image."
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    gray = cv2.resize(gray, None, fx=1.5, fy=1.5, interpolation=cv2.INTER_CUBIC)
    try:
        txt = pytesseract.image_to_string(gray, lang="eng+hin", config="--psm 6")
    except Exception:
        txt = pytesseract.image_to_string(gray, config="--psm 6")
    txt = txt.strip()
    return txt, (None if len(txt) > 8 else "Very little text found in the screenshot; result may be incomplete.")
