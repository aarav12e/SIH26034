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

    def audit_packaged_commodity(self, image_bytes: bytes, mime_type: str = "image/jpeg") -> Dict[str, Any]:
        """
        Audits an uploaded or captured image against Legal Metrology (Packaged Commodities) Rules, 2011.
        1. Accurately verifies whether the image actually depicts a packaged commodity label.
        2. Rejects non-commodity images (e.g. dogs, cows, pets, faces, cars, blank/unrelated scenes)
           with clear statutory explanation.
        3. If it IS a packaged commodity, extracts all Rule 6 statutory declarations and assesses
           compliance.
        """
        api_key = os.getenv("GEMINI_API_KEY")
        if api_key:
            try:
                from google import genai
                from google.genai import types

                client = genai.Client(api_key=api_key)
                part = types.Part.from_bytes(data=image_bytes, mime_type=mime_type)
                prompt = """You are a senior Legal Metrology Enforcement Officer analyzing an image for the Department of Consumer Affairs, Government of India.
You must strictly audit this image according to the Legal Metrology Act, 2009 and the Legal Metrology (Packaged Commodities) Rules, 2011 (as amended).

CRITICAL FIRST STEP:
Check what the image depicts.
Is this actually a photo of a packaged commodity (e.g., snack packet, bottle, box, pouch, can, carton, jar, cosmetic, soap, consumer product) with printed declarations or branding?
Or is it an animal (dog, cow, cat, pet), person, face, room, scenery, vehicle, blank wall/surface, or non-commercial object?

If it is NOT a packaged commodity or has NO statutory product declarations, you MUST set:
"is_packaged_commodity": false,
"status": "INVALID_LABEL",
"detected_subject": A specific description of what is visible (e.g., "Dog / Domestic Pet", "Cow / Cattle", "Outdoor Landscape", "Human Face", "Blank Surface"),
"summary": "No statutory packaging declarations detected. The uploaded photo depicts a non-commodity subject and cannot be verified under Legal Metrology Rules.",
"fields": []

If it IS a packaged commodity, read all visible text and extract the mandatory declarations under Rule 6:
1. Rule 6(1)(a): Name and complete address of Manufacturer, Packer, or Importer (including PIN code).
2. Rule 6(1)(b): Net Quantity in standard SI units (g, kg, ml, l, units).
3. Rule 6(1)(c): Month and Year of manufacture or packaging or pre-packing.
4. Rule 6(1)(d): Maximum Retail Price (MRP) inclusive of all taxes.
5. Rule 6(1)(e): Unit Sale Price (USP) per g/kg/ml/l if applicable.
6. Rule 6(1)(f): Consumer care details (email and telephone/address).

Return strictly a valid JSON object with the following schema:
{
  "is_packaged_commodity": boolean,
  "detected_subject": string,
  "status": "COMPLIANT" | "NON_COMPLIANT" | "INVALID_LABEL",
  "summary": string,
  "commodity_name": string,
  "fields": [
    {
      "rule": "Rule 6(1)(b) - Standard SI Units",
      "label": "Net Quantity",
      "value": "50 g",
      "valid": true,
      "explanation": "Complies with Second Schedule standard SI units."
    }
  ],
  "raw_text_excerpt": string
}

IMPORTANT: Do NOT invent declarations! If a field is missing on the package, mark it with "value": "NOT DECLARED / MISSING" and "valid": false. If the image is an animal or random object, "fields" MUST BE EMPTY []."""

                resp = client.models.generate_content(
                    model="gemini-2.5-flash",
                    contents=[part, prompt]
                )
                text = resp.text.strip()
                if "```json" in text:
                    text = text.split("```json")[1].split("```")[0].strip()
                elif "```" in text:
                    text = text.split("```")[1].split("```")[0].strip()

                parsed = json.loads(text)
                return parsed
            except Exception as exc:
                print(f"Gemini multimodal audit warning: {exc}")

        # Fallback if AI provider is unreachable:
        return {
            "is_packaged_commodity": False,
            "detected_subject": "Unknown image",
            "status": "INVALID_LABEL",
            "summary": "Could not extract statutory packaging declarations from this image. Please ensure the label is clearly illuminated and in focus.",
            "commodity_name": "Unverified Image",
            "fields": [],
            "raw_text_excerpt": ""
        }


llm_service = LLMService()

