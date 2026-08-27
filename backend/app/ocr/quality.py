"""
Image quality gate — PRD §11.1

Runs before OCR to assess whether an image is suitable for analysis.
Returns actionable, field-inspector-friendly guidance messages if the
quality is insufficient. Never fabricates an OCR result — a poor-quality
image returns INCONCLUSIVE at the rule level.

Metrics computed:
  - blur_score     : Laplacian variance (higher = sharper)
  - brightness     : mean pixel brightness 0-255
  - contrast_score : standard deviation of pixel values
  - is_acceptable  : boolean overall gate result
  - guidance       : list of human-readable action messages
"""
from dataclasses import dataclass, field
from typing import Optional

import cv2
import numpy as np


# Thresholds (tunable)
BLUR_THRESHOLD = 80.0        # Laplacian variance below this = blurry
BRIGHTNESS_LOW = 40          # Too dark
BRIGHTNESS_HIGH = 220        # Overexposed / glare
CONTRAST_LOW = 25.0          # Low contrast = washed out


@dataclass
class QualityResult:
    blur_score: float
    brightness: float
    contrast_score: float
    is_acceptable: bool
    guidance: list[str] = field(default_factory=list)


def assess_image_quality(image_path: str) -> QualityResult:
    """
    Load an image from disk, compute quality metrics, and return a
    QualityResult with actionable guidance if quality is insufficient.
    Never raises on readable images — returns is_acceptable=False with
    guidance on bad images instead.
    """
    img = cv2.imread(image_path)
    if img is None:
        return QualityResult(
            blur_score=0.0,
            brightness=0.0,
            contrast_score=0.0,
            is_acceptable=False,
            guidance=["Could not read image file. Please capture again."],
        )

    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)

    # Blur: Laplacian variance — a focused image has sharp edges → high variance
    blur_score = float(cv2.Laplacian(gray, cv2.CV_64F).var())

    # Brightness: mean pixel intensity
    brightness = float(np.mean(gray))

    # Contrast: std deviation of pixel values
    contrast_score = float(np.std(gray))

    guidance = []
    is_ok = True

    if blur_score < BLUR_THRESHOLD:
        guidance.append("Image is too blurry — hold the device steady and capture again.")
        is_ok = False

    if brightness < BRIGHTNESS_LOW:
        guidance.append("Image is too dark — move to better lighting or use flash.")
        is_ok = False
    elif brightness > BRIGHTNESS_HIGH:
        guidance.append("Image has glare or overexposure — avoid direct light on the package.")
        is_ok = False

    if contrast_score < CONTRAST_LOW:
        guidance.append("Label text is not clearly visible — capture a closer, clearer image.")
        is_ok = False

    if not guidance:
        guidance = ["Image quality is acceptable."]

    return QualityResult(
        blur_score=round(blur_score, 2),
        brightness=round(brightness, 2),
        contrast_score=round(contrast_score, 2),
        is_acceptable=is_ok,
        guidance=guidance,
    )
