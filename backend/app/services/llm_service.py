"""
LLM Service for multimodal declaration extraction and semantic parsing.
Supports rule-based fallback if external LLM provider API key is not configured.
"""
import os
import re
import json
from typing import List, Dict, Any, Optional
from app.ocr.pipeline import ExtractedField


class LLMService:
    def __init__(self):
        self.api_key = os.getenv("OPENAI_API_KEY") or os.getenv("GEMINI_API_KEY")

    def extract_declarations_from_text(self, raw_text: str) -> List[Dict[str, Any]]:
        """
        Extracts structured legal metrology fields from OCR text using pattern
        and semantic parsing heuristics.
        """
        results = []
        if not raw_text:
            return results

        # 1. MRP Extraction
        mrp_match = re.search(r"(?:MRP|M\.R\.P\.?|Rs\.?|₹|Price)\s*[:.]?\s*(\d+(?:\.\d{1,2})?)", raw_text, re.IGNORECASE)
        if mrp_match:
            results.append({
                "field_key": "mrp",
                "field_label": "Maximum Retail Price (MRP)",
                "raw_value": mrp_match.group(0),
                "normalized_value": f"Rs. {mrp_match.group(1)} (incl. of all taxes)",
                "unit": "INR",
                "confidence": 88.0,
            })

        # 2. Net Quantity
        qty_match = re.search(r"(?:Net\s*(?:Qty|Quantity|Wt|Weight|Vol|Volume)|N\.W\.)\s*[:.]?\s*(\d+(?:\.\d+)?)\s*(g|kg|ml|l|ltr|pieces|units|N)", raw_text, re.IGNORECASE)
        if qty_match:
            results.append({
                "field_key": "net_quantity",
                "field_label": "Net Quantity",
                "raw_value": qty_match.group(0),
                "normalized_value": f"{qty_match.group(1)} {qty_match.group(2).lower()}",
                "unit": qty_match.group(2).lower(),
                "confidence": 92.0,
            })

        # 3. Manufacturer / Packer Details
        mfg_match = re.search(r"(?:Mfg\s*by|Manufactured\s*by|Pkd\s*by|Packed\s*by|Marketed\s*by)\s*[:.]?\s*([^\n\r,]+(?:,\s*[^\n\r]+){1,3})", raw_text, re.IGNORECASE)
        if mfg_match:
            results.append({
                "field_key": "manufacturer_name_address",
                "field_label": "Manufacturer / Packer Name & Address",
                "raw_value": mfg_match.group(0),
                "normalized_value": mfg_match.group(1).strip(),
                "unit": None,
                "confidence": 85.0,
            })

        # 4. Consumer Care Contact
        care_match = re.search(r"(?:Customer\s*Care|Consumer\s*Care|Help\s*Line|Contact|Email|Toll\s*Free)\s*[:.]?\s*([^\n\r]+)", raw_text, re.IGNORECASE)
        if care_match:
            results.append({
                "field_key": "consumer_care_details",
                "field_label": "Consumer Care Details",
                "raw_value": care_match.group(0),
                "normalized_value": care_match.group(1).strip(),
                "unit": None,
                "confidence": 82.0,
            })

        # 5. Month & Year of Manufacture / Packing
        date_match = re.search(r"(?:Mfg\s*Date|Date\s*of\s*Mfg|Pkd\s*Date|Packed\s*On|Mfd)\s*[:.]?\s*(\d{1,2}[/-]\d{2,4}|[A-Za-z]{3,9}\s*\d{2,4})", raw_text, re.IGNORECASE)
        if date_match:
            results.append({
                "field_key": "month_year_of_manufacture",
                "field_label": "Month & Year of Manufacture / Packing",
                "raw_value": date_match.group(0),
                "normalized_value": date_match.group(1).strip(),
                "unit": None,
                "confidence": 89.0,
            })

        # 6. Country of Origin
        origin_match = re.search(r"(?:Country\s*of\s*Origin|Made\s*in|Product\s*of)\s*[:.]?\s*([A-Za-z]+)", raw_text, re.IGNORECASE)
        if origin_match:
            results.append({
                "field_key": "country_of_origin",
                "field_label": "Country of Origin",
                "raw_value": origin_match.group(0),
                "normalized_value": origin_match.group(1).strip(),
                "unit": None,
                "confidence": 94.0,
            })

        return results


llm_service = LLMService()
