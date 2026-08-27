"""
Vision service for image processing, quality gating, and contour/bounding box analysis.
"""
from typing import Dict, Any
from app.ocr.quality import assess_image_quality, QualityResult
from app.rules.font_size import analyse_font_size, FontSizeResult


class VisionService:
    @staticmethod
    def evaluate_quality(image_path: str) -> QualityResult:
        """Evaluates image quality for blur, lighting, and contrast before OCR."""
        return assess_image_quality(image_path)

    @staticmethod
    def check_font_size(image_path: str, field_key: str, text: str) -> FontSizeResult:
        """Performs character height and font-size rule verification."""
        return analyse_font_size(image_path, field_key, text)


vision_service = VisionService()
