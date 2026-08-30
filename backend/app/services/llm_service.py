"""
LLM Service for multimodal declaration extraction and semantic parsing.
Supports rule-based fallback if external LLM provider API key is not configured.
"""
import os
import re
import json
from typing import List, Dict, Any, Optional
from app.ocr.pipeline import ExtractedField
from app.config import settings


def calculate_and_audit_usp(mrp_raw: str, qty_raw: str, declared_usp_raw: str) -> Dict[str, Any]:
    """
    Statutory Unit Sale Price (USP) Mathematical Cross-Validator.
    Enforces Rule 6(1)(e) & Second Schedule of Legal Metrology (Packaged Commodities) Rules, 2011.
    Formula: Expected USP = MRP / Net Quantity.
    Catches mathematical price fraud, unit inflation, and misdeclared consumer unit rates.
    """
    try:
        if not mrp_raw or not qty_raw:
            return {"audited": False, "is_mathematically_accurate": True, "note": "Insufficient fields"}

        mrp_clean = re.search(r"(\d+(?:\.\d+)?)", mrp_raw)
        if not mrp_clean:
            return {"audited": False, "is_mathematically_accurate": True, "note": "MRP number not parsed"}
        mrp = float(mrp_clean.group(1))

        qty_match = re.search(r"(\d+(?:\.\d+)?)\s*(g|kg|ml|l|ltr|pieces|units|n)\b", qty_raw, re.IGNORECASE)
        if not qty_match:
            return {"audited": False, "is_mathematically_accurate": True, "note": "Net quantity not parsed"}
        qty_val = float(qty_match.group(1))
        unit = qty_match.group(2).lower()

        if unit == "kg":
            denom_unit = "per kg" if qty_val >= 1 else "per g"
            normalized_qty = qty_val if qty_val >= 1 else qty_val * 1000.0
        elif unit == "g":
            if qty_val > 1000:
                denom_unit = "per kg"
                normalized_qty = qty_val / 1000.0
            else:
                denom_unit = "per g"
                normalized_qty = qty_val
        elif unit in ("l", "ltr"):
            denom_unit = "per l" if qty_val >= 1 else "per ml"
            normalized_qty = qty_val if qty_val >= 1 else qty_val * 1000.0
        elif unit == "ml":
            if qty_val > 1000:
                denom_unit = "per l"
                normalized_qty = qty_val / 1000.0
            else:
                denom_unit = "per ml"
                normalized_qty = qty_val
        else:
            denom_unit = f"per {unit}"
            normalized_qty = qty_val

        expected_rate = round(mrp / normalized_qty, 2)
        expected_usp_str = f"Rs. {expected_rate:.2f} {denom_unit}"

        if not declared_usp_raw or "MISSING" in declared_usp_raw.upper() or "NOT DECLARED" in declared_usp_raw.upper():
            return {
                "audited": True,
                "mrp": f"Rs. {mrp:.2f}",
                "net_quantity": f"{qty_val} {unit}",
                "expected_usp": expected_usp_str,
                "declared_usp": "NOT DECLARED",
                "is_mathematically_accurate": False,
                "discrepancy_note": f"Mandatory USP is missing on package. Statutory expected rate is {expected_usp_str}."
            }

        decl_clean = re.search(r"(\d+(?:\.\d+)?)", declared_usp_raw)
        if not decl_clean:
            return {
                "audited": True,
                "mrp": f"Rs. {mrp:.2f}",
                "net_quantity": f"{qty_val} {unit}",
                "expected_usp": expected_usp_str,
                "declared_usp": declared_usp_raw,
                "is_mathematically_accurate": True,
                "discrepancy_note": "Declared USP detected."
            }

        decl_rate = float(decl_clean.group(1))
        diff = abs(decl_rate - expected_rate)
        is_accurate = diff <= 0.05

        if is_accurate:
            note = f"Statutorily verified: Declared rate ({declared_usp_raw}) matches legal calculated rate ({expected_usp_str})."
        else:
            if decl_rate > expected_rate:
                note = f"Arithmetic Inflation / Overcharge: Declared USP ({declared_usp_raw}) exceeds actual unit rate ({expected_usp_str}) by Rs. {diff:.2f}."
            else:
                note = f"Arithmetic Mismatch: Declared rate ({declared_usp_raw}) deviates from actual unit rate ({expected_usp_str})."

        return {
            "audited": True,
            "mrp": f"Rs. {mrp:.2f}",
            "net_quantity": f"{qty_val} {unit}",
            "expected_usp": expected_usp_str,
            "declared_usp": declared_usp_raw,
            "is_mathematically_accurate": is_accurate,
            "discrepancy_note": note
        }
    except Exception as e:
        return {"audited": False, "is_mathematically_accurate": True, "note": f"Audit exception: {e}"}


class LLMService:
    def __init__(self):
        self.api_key = settings.OPENAI_API_KEY or settings.GEMINI_API_KEY or os.getenv("OPENAI_API_KEY") or os.getenv("GEMINI_API_KEY")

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
           compliance, including spatial bounding boxes and automated USP math verification.
        """
        api_key = settings.GEMINI_API_KEY or os.getenv("GEMINI_API_KEY")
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

If it IS a packaged commodity, read all visible text, extract the mandatory declarations under Rule 6, and provide 2D bounding boxes:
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
      "explanation": "Complies with Second Schedule standard SI units.",
      "box_2d": [ymin, xmin, ymax, xmax]
    }
  ],
  "raw_text_excerpt": string
}

IMPORTANT:
- box_2d must be normalized coordinates from 0 to 1000 representing the exact bounding box of the declaration on the image: [top_y, left_x, bottom_y, right_x]. If a field is missing, set box_2d to null.
- Do NOT invent declarations! If a field is missing on the package, mark it with "value": "NOT DECLARED / MISSING", "valid": false, and "box_2d": null."""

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

                # Execute Automated Unit Sale Price (USP) Mathematical Verification
                if parsed.get("is_packaged_commodity"):
                    fields_list = parsed.get("fields", [])
                    mrp_f = next((f.get("value", "") for f in fields_list if "mrp" in f.get("label", "").lower() or "retail price" in f.get("label", "").lower()), "")
                    qty_f = next((f.get("value", "") for f in fields_list if "quantity" in f.get("label", "").lower() or "net wt" in f.get("label", "").lower()), "")
                    usp_obj = next((f for f in fields_list if "unit sale price" in f.get("label", "").lower() or "usp" in f.get("label", "").lower()), None)
                    usp_raw = usp_obj.get("value", "") if usp_obj else ""

                    usp_audit = calculate_and_audit_usp(mrp_f, qty_f, usp_raw)
                    parsed["usp_math_audit"] = usp_audit

                    # If mathematically inaccurate, update field validity
                    if usp_audit.get("audited") and not usp_audit.get("is_mathematically_accurate"):
                        if usp_obj:
                            usp_obj["valid"] = False
                            usp_obj["explanation"] = usp_audit.get("discrepancy_note")
                        parsed["status"] = "NON_COMPLIANT"

                return parsed
            except Exception as exc:
                print(f"Gemini multimodal audit warning: {exc}")

        # Intelligent local OCR + pattern parser fallback
        try:
            import cv2
            import numpy as np
            import pytesseract

            nparr = np.frombuffer(image_bytes, np.uint8)
            img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
            if img is not None:
                gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
                ocr_text = pytesseract.image_to_string(gray)
                extracted = self.extract_declarations_from_text(ocr_text)
                if extracted and len(extracted) > 0:
                    fields = []
                    for item in extracted:
                        fields.append({
                            "rule": f"Rule 6 - {item['field_label']}",
                            "label": item["field_label"],
                            "value": item["normalized_value"],
                            "valid": True,
                            "explanation": f"Extracted from package label via OCR ({item['confidence']}%)"
                        })
                    is_compliant = len(fields) >= 4
                    return {
                        "is_packaged_commodity": True,
                        "detected_subject": "Packaged Commodity Label (Local OCR)",
                        "status": "COMPLIANT" if is_compliant else "NON_COMPLIANT",
                        "summary": f"Detected packaged commodity. Extracted {len(fields)} statutory Rule 6 declarations.",
                        "commodity_name": "Packaged Commodity",
                        "fields": fields,
                        "raw_text_excerpt": ocr_text[:300]
                    }
        except Exception as ocr_exc:
            print(f"Fallback OCR warning: {ocr_exc}")

        # Fallback if image has no readable text or subject is invalid:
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

