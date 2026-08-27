"""
Font-size analysis — PRD §13

Legal Metrology (Packaged Commodities) Rules, 2011:
  - Rule 6(1): Every mandatory declaration shall be in specified font-size
  - MRP: minimum 1 mm height; net quantity: minimum 2 mm height
  - Character height < 1 mm is non-compliant

Approach:
  Uses pytesseract's HOCR/TSV output to get per-word pixel bounding boxes.
  Converts pixel height → physical size using DPI estimate.

  Since we rarely have a reference scale in the image, we:
    1. Attempt to estimate DPI from EXIF metadata (if present)
    2. If no EXIF DPI, flag result as INCONCLUSIVE with guidance
       (inspector must confirm manually or re-capture with a reference scale)
    3. If DPI known, mark PASS / FAIL per PRD minimums

PRD §13 allows AI to flag probable non-compliance even without exact DPI
when character bounding boxes are extremely small relative to image resolution.
"""
import re
from dataclasses import dataclass, field
from typing import Optional

import cv2
import numpy as np
import pytesseract

# Physical minimum heights per LM(PC) Rules, 2011 Rule 6(1), in mm
MRP_MIN_MM = 1.0
QTY_MIN_MM = 2.0
GENERAL_MIN_MM = 1.0

# Pixel-height below which we flag PROBABLE non-compliance regardless of DPI
SUSPECT_PIXEL_HEIGHT = 12   # very small text at any common phone DPI


@dataclass
class FontSizeResult:
    field_key: str
    word: str
    pixel_height: int
    estimated_mm: Optional[float]   # None when DPI unknown
    dpi_used: Optional[float]
    result: str         # "pass" | "fail" | "inconclusive"
    explanation: str


def analyse_font_size(image_path: str, field_key: str, target_word: str) -> FontSizeResult:
    """
    Find the largest bounding box containing `target_word` in the image
    and estimate its physical character height.

    Args:
        image_path: absolute path to the product image
        field_key: e.g. 'mrp', 'net_quantity' — used to select the minimum
        target_word: the OCR-extracted text to search for in the HOCR output
    """
    img = cv2.imread(image_path)
    if img is None:
        return FontSizeResult(
            field_key=field_key, word=target_word, pixel_height=0,
            estimated_mm=None, dpi_used=None, result="inconclusive",
            explanation="Could not read image for font-size analysis.",
        )

    # Try to read DPI from EXIF via Pillow
    dpi = _read_dpi(image_path)

    # Run pytesseract TSV to get word-level bounding boxes
    tsv = pytesseract.image_to_data(img, output_type=pytesseract.Output.DICT)

    best_height = 0
    for i, text in enumerate(tsv["text"]):
        if not text.strip():
            continue
        # Case-insensitive substring match
        if re.search(re.escape(target_word[:8].strip()), text, re.IGNORECASE):
            h = tsv["height"][i]
            if h > best_height:
                best_height = h

    if best_height == 0:
        return FontSizeResult(
            field_key=field_key, word=target_word, pixel_height=0,
            estimated_mm=None, dpi_used=dpi, result="inconclusive",
            explanation=f"Text '{target_word[:30]}' not found in image for font-size measurement.",
        )

    # Convert pixels → mm if DPI known
    if dpi and dpi > 0:
        px_per_mm = dpi / 25.4
        estimated_mm = round(best_height / px_per_mm, 2)
        min_mm = _min_for_field(field_key)
        if estimated_mm < min_mm:
            return FontSizeResult(
                field_key=field_key, word=target_word, pixel_height=best_height,
                estimated_mm=estimated_mm, dpi_used=dpi, result="fail",
                explanation=(
                    f"Font height ~{estimated_mm} mm is below the legal minimum "
                    f"of {min_mm} mm for '{field_key}' "
                    f"[LM(PC) Rules 2011, Rule 6(1)]."
                ),
            )
        else:
            return FontSizeResult(
                field_key=field_key, word=target_word, pixel_height=best_height,
                estimated_mm=estimated_mm, dpi_used=dpi, result="pass",
                explanation=f"Font height ~{estimated_mm} mm ≥ {min_mm} mm minimum.",
            )
    else:
        # No DPI — flag small pixel heights as probable non-compliance
        if best_height < SUSPECT_PIXEL_HEIGHT:
            result = "inconclusive"
            explanation = (
                f"Text bounding box is very small ({best_height}px). "
                "DPI not available — physical size cannot be confirmed. "
                "Manual font-size verification required. "
                "[LM(PC) Rules 2011, Rule 6(1)]."
            )
        else:
            result = "inconclusive"
            explanation = (
                f"Font pixel height is {best_height}px but image DPI is unknown. "
                "Re-capture with a reference scale to confirm physical size. "
                "[LM(PC) Rules 2011, Rule 6(1)]."
            )
        return FontSizeResult(
            field_key=field_key, word=target_word, pixel_height=best_height,
            estimated_mm=None, dpi_used=None, result=result,
            explanation=explanation,
        )


def _min_for_field(field_key: str) -> float:
    if field_key == "mrp":
        return MRP_MIN_MM
    if field_key == "net_quantity":
        return QTY_MIN_MM
    return GENERAL_MIN_MM


def _read_dpi(path: str) -> Optional[float]:
    """Try to extract horizontal DPI from EXIF via Pillow. Returns None on failure."""
    try:
        from PIL import Image
        with Image.open(path) as img:
            info = img.info
            if "dpi" in info:
                dpi_val = info["dpi"]
                if isinstance(dpi_val, (tuple, list)):
                    return float(dpi_val[0])
                return float(dpi_val)
            exif = img.getexif()
            if exif:
                # Tag 282 = XResolution, 296 = ResolutionUnit (2=inch)
                x_res = exif.get(282)
                res_unit = exif.get(296, 2)
                if x_res and res_unit == 2:
                    return float(x_res)
    except Exception:
        pass
    return None
