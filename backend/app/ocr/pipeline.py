"""
Image preprocessing + OCR + structured field extraction.

Pipeline: load -> grayscale/denoise/threshold (OpenCV) -> OCR with per-word
bounding boxes (pytesseract) -> regex-based field extraction against the
raw text -> Declaration records with an evidence box for each field.

Requires the Tesseract OCR binary to be installed on the machine
(see backend/README.md). This module never invents values: if a field
can't be found with reasonable confidence, it is simply omitted and the
rule engine will mark the corresponding rule INCONCLUSIVE / REQUIRES REVIEW.
"""
import re
from dataclasses import dataclass, field
from typing import Optional

import cv2
import numpy as np
import pytesseract
from pytesseract import Output


@dataclass
class ExtractedField:
    field_key: str
    field_label: str
    raw_value: str
    normalized_value: str
    unit: Optional[str]
    confidence: float
    evidence_box: dict  # {x, y, w, h}


@dataclass
class OcrResult:
    raw_text: str
    boxes: list[dict] = field(default_factory=list)  # [{text,x,y,w,h,confidence}]


def preprocess(image_path: str) -> np.ndarray:
    img = cv2.imread(image_path)
    if img is None:
        raise ValueError(f"Could not read image: {image_path}")
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    gray = cv2.bilateralFilter(gray, 9, 75, 75)
    thresh = cv2.adaptiveThreshold(
        gray, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C, cv2.THRESH_BINARY, 31, 11
    )
    return thresh


def run_ocr(image_path: str) -> OcrResult:
    processed = preprocess(image_path)
    data = pytesseract.image_to_data(processed, output_type=Output.DICT)

    boxes = []
    words = []
    n = len(data["text"])
    for i in range(n):
        text = data["text"][i].strip()
        conf_raw = data.get("conf", ["-1"] * n)[i]
        try:
            conf = float(conf_raw)
        except (ValueError, TypeError):
            conf = -1.0
        if text and conf > 0:
            boxes.append({
                "text": text,
                "x": int(data["left"][i]),
                "y": int(data["top"][i]),
                "w": int(data["width"][i]),
                "h": int(data["height"][i]),
                "confidence": round(conf, 1),
            })
            words.append(text)

    raw_text = " ".join(words)
    return OcrResult(raw_text=raw_text, boxes=boxes)


# ---- Structured extraction rules (regex, deterministic, source-inspectable) ----

_MRP_PATTERNS = [
    re.compile(r"(?:MRP|M\.R\.P|Maximum Retail Price)[^\d₹]{0,15}(?:Rs\.?|₹|INR)?\s*([\d]+(?:[.,]\d{1,2})?)", re.I),
]
_QTY_PATTERNS = [
    re.compile(r"(?:Net\s*(?:Qty|Quantity|Wt|Weight|Volume)?)[^\d]{0,10}([\d]+(?:\.\d+)?)\s*(g|gm|gms|kg|ml|l|litre|liter|pcs|pieces|units)", re.I),
]
_MFR_PATTERNS = [
    re.compile(r"(?:Mfd\.?\s*by|Manufactured\s*by|Marketed\s*by|Packed\s*by)\s*[:\-]?\s*([A-Za-z0-9&.,\-\s]{4,60})", re.I),
]
_CONSUMER_CARE_PATTERNS = [
    re.compile(r"(?:Consumer\s*Care|Customer\s*Care|For\s*(?:complaints|queries))\s*[:\-]?\s*([A-Za-z0-9@.,\-\s]{4,80})", re.I),
]
_COUNTRY_ORIGIN_PATTERNS = [
    re.compile(r"(?:Country\s*of\s*Origin)\s*[:\-]?\s*([A-Za-z\s]{3,40})", re.I),
]
_MFG_DATE_PATTERNS = [
    re.compile(r"(?:Mfg\.?\s*Date|Manufactured\s*Date|Packed\s*on|Mfd\.?\s*Date)\s*[:\-]?\s*([\d]{1,2}[/\-.][\d]{1,2}[/\-.][\d]{2,4}|[A-Za-z]{3,9}\s*\d{4})", re.I),
]

_FIELD_PATTERNS = {
    "mrp": ("Maximum Retail Price (MRP)", _MRP_PATTERNS, "currency"),
    "net_quantity": ("Net Quantity", _QTY_PATTERNS, None),
    "manufacturer_name": ("Manufacturer / Packer / Marketer Name", _MFR_PATTERNS, None),
    "consumer_care": ("Consumer Care Details", _CONSUMER_CARE_PATTERNS, None),
    "country_of_origin": ("Country of Origin", _COUNTRY_ORIGIN_PATTERNS, None),
    "mfg_date": ("Date of Manufacture/Packing", _MFG_DATE_PATTERNS, None),
}


def _locate_box_for_match(matched_text: str, boxes: list[dict]) -> dict:
    """Best-effort: find the OCR word box(es) whose text overlaps the match,
    to give an evidence bounding region. Falls back to a zero box."""
    tokens = [t for t in re.split(r"\s+", matched_text.strip()) if t]
    hits = [b for b in boxes if any(t.lower() in b["text"].lower() or b["text"].lower() in t.lower() for t in tokens)]
    if not hits:
        return {"x": 0, "y": 0, "w": 0, "h": 0}
    x0 = min(b["x"] for b in hits)
    y0 = min(b["y"] for b in hits)
    x1 = max(b["x"] + b["w"] for b in hits)
    y1 = max(b["y"] + b["h"] for b in hits)
    return {"x": x0, "y": y0, "w": x1 - x0, "h": y1 - y0}


def extract_fields(ocr: OcrResult) -> list[ExtractedField]:
    results: list[ExtractedField] = []
    for field_key, (label, patterns, kind) in _FIELD_PATTERNS.items():
        for pattern in patterns:
            m = pattern.search(ocr.raw_text)
            if not m:
                continue
            raw_value = m.group(0).strip()
            value = m.group(1).strip() if m.groups() else raw_value
            unit = None
            if field_key == "net_quantity" and len(m.groups()) >= 2:
                unit = m.group(2)
            box = _locate_box_for_match(value, ocr.boxes)
            # crude confidence: average confidence of contributing OCR words, else 55 default
            conf = 55.0
            matched_boxes = [b for b in ocr.boxes if b["text"].lower() in raw_value.lower()]
            if matched_boxes:
                conf = round(sum(b["confidence"] for b in matched_boxes) / len(matched_boxes), 1)

            results.append(ExtractedField(
                field_key=field_key,
                field_label=label,
                raw_value=raw_value,
                normalized_value=value,
                unit=unit,
                confidence=conf,
                evidence_box=box,
            ))
            break  # first matching pattern wins per field
    return results
