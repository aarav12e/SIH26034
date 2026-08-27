"""
OCR Service orchestrator: coordinates OCR execution, field extraction, and quality verification.
"""
from typing import List
from app.ocr.pipeline import run_ocr, extract_fields, OcrResult, ExtractedField
from app.services.vision_service import vision_service
from app.services.llm_service import llm_service


class OCRService:
    @staticmethod
    def process_image(image_path: str) -> tuple[OcrResult, List[ExtractedField], dict]:
        """
        Executes quality gate, OCR text & bounding box extraction, and field identification.
        """
        quality = vision_service.evaluate_quality(image_path)
        ocr_result = run_ocr(image_path)
        extracted = extract_fields(ocr_result)

        # Supplement with LLM / pattern parser for any missing keys
        llm_extracted = llm_service.extract_declarations_from_text(ocr_result.raw_text)
        existing_keys = {f.field_key for f in extracted}
        for item in llm_extracted:
            if item["field_key"] not in existing_keys:
                extracted.append(
                    ExtractedField(
                        field_key=item["field_key"],
                        field_label=item["field_label"],
                        raw_value=item["raw_value"],
                        normalized_value=item["normalized_value"],
                        unit=item["unit"],
                        confidence=item["confidence"],
                        evidence_box={},
                    )
                )

        return ocr_result, extracted, {
            "blur_score": quality.blur_score,
            "brightness": quality.brightness,
            "contrast_score": quality.contrast_score,
            "is_acceptable": quality.is_acceptable,
            "guidance": quality.guidance,
        }


ocr_service = OCRService()
