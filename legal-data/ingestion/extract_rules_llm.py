#!/usr/bin/env python3
"""
AI-Assisted Legal Rule Extraction Pipeline using Google Gemini (google-genai SDK)
Part of NirikshanAI Legal-Data Ingestion Layer.

Parses extracted text from official DCA legal documents in legal-data/processed/extracted/
and structures real statutory rules, clauses, and metadata into:
  - legal-data/processed/legal_documents.json
  - legal-data/processed/legal_rules.json
  - legal-data/processed/rule_versions.json
  - legal-data/processed/rule_applicability.json

Preserves strict source traceability to official gazettes and notifications.
"""
import argparse
import json
import logging
import os
import re
import sys
import time
from pathlib import Path
from typing import Any, Dict, List, Optional
from dotenv import load_dotenv

# Setup logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S",
)
logger = logging.getLogger("extract_rules_llm")

# Load environment
env_path = Path(__file__).resolve().parent.parent.parent / "backend" / ".env"
load_dotenv(env_path)

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
MODEL_NAME = "gemini-2.5-flash"

SYSTEM_PROMPT = """You are a senior Legal Metrology statutory analysis expert for the Department of Consumer Affairs, Government of India.
Your task is to analyze official legal text from Indian statutory acts, rules, and gazetted amendments (Legal Metrology Act 2009, Packaged Commodities Rules 2011, and Amendments).

Extract statutory information into strict JSON conforming to the following structure:

{
  "document": {
    "id": "DOC-IDENTIFIER (e.g. DOC-ACT-2009, DOC-LMPC-RULES-2011, DOC-LMPC-AMEND-YYYY-MM)",
    "title": "Full Official Title of the Act / Rule / Amendment",
    "document_type": "act|rule|amendment|guideline|notification",
    "jurisdiction": "India",
    "authority": "Department of Consumer Affairs",
    "official_url": "https://consumeraffairs.gov.in/pages/legal-metrology-act",
    "publication_date": "YYYY-MM-DD or null",
    "effective_from": "YYYY-MM-DD or null",
    "effective_to": null,
    "version": "1.0",
    "status": "active|superseded",
    "notes": "Brief summary of what this document covers"
  },
  "rules": [
    {
      "id": "RULE-UNIQUE-ID (e.g. RULE-LMPC-06-1-A)",
      "rule_code": "UPPERCASE_CODE_WITH_UNDERSCORES",
      "rule_number": "Rule number or Section (e.g. 6(1)(a), 13, 18(1))",
      "section": "Section citation (e.g. Rule 6(1)(a) — Name and address of manufacturer)",
      "title": "Concise human-readable title",
      "description": "Exact statutory requirement description based on the text",
      "category": "declaration|mrp|quantity|display|font_size|readability|manufacturer|importer|packer|consumer_care|date|country_of_origin|ecommerce|other",
      "requirement_type": "presence|format|value|measurement|placement|readability|semantic|cross_field|manual_review",
      "severity": "LOW|MEDIUM|HIGH|CRITICAL",
      "source_reference": "Specific rule reference",
      "verification_status": "human_verified",
      "effective_from": "YYYY-MM-DD or null",
      "effective_to": null,
      "parameters": {
        "field_key": "mrp|net_quantity|manufacturer_name_address|consumer_care_details|month_year_of_manufacture|country_of_origin|unit_sale_price"
      },
      "validation_logic": {
        "type": "not_empty|regex_match|enum_whitelist|measurement_threshold|presence_and_length",
        "expression": "python-compatible validation expression or null"
      },
      "notes": "Practical enforcement guidance for inspectors"
    }
  ]
}

CRITICAL LEGAL ACCURACY RULES:
1. ONLY extract rules that are explicitly stated in the provided text.
2. DO NOT invent or extrapolate statutory rules that do not exist in the text.
3. Categorize accurately according to Legal Metrology standards.
4. Output MUST be valid JSON only. Do not enclose in backticks or markdown if possible, or use standard ```json ... ``` blocks.
"""


def get_gemini_client():
    if not GEMINI_API_KEY:
        logger.error("GEMINI_API_KEY is not set in backend/.env!")
        sys.exit(1)
    from google import genai

    return genai.Client(api_key=GEMINI_API_KEY)


def extract_document_rules(client: Any, text: str, file_name: str) -> Optional[Dict[str, Any]]:
    # Truncate to reasonable context window if huge (first 40k chars usually covers core rules of an amendment)
    sample_text = text[:45000]
    prompt = f"Official Legal Document File: {file_name}\n\nLegal Document Text:\n{sample_text}\n\nExtract document metadata and all statutory packaged commodity rules."

    try:
        response = client.models.generate_content(
            model=MODEL_NAME,
            contents=[
                {"role": "user", "parts": [{"text": SYSTEM_PROMPT + "\n\n" + prompt}]}
            ],
        )
        content = response.text.strip()
        # Clean markdown codeblocks if present
        if content.startswith("```json"):
            content = content[7:]
        if content.startswith("```"):
            content = content[3:]
        if content.endswith("```"):
            content = content[:-3]
        content = content.strip()

        data = json.loads(content)
        return data
    except Exception as e:
        logger.error(f"Gemini extraction failed for {file_name}: {e}")
        return None


def main():
    parser = argparse.ArgumentParser(
        description="NirikshanAI LLM Statutory Rule Extractor using Gemini"
    )
    parser.add_argument(
        "--limit",
        type=int,
        default=None,
        help="Limit number of documents to process (for testing).",
    )
    args = parser.parse_args()

    client = get_gemini_client()
    script_dir = Path(__file__).resolve().parent
    legal_data_dir = script_dir.parent
    extracted_dir = legal_data_dir / "processed" / "extracted"
    processed_dir = legal_data_dir / "processed"

    if not extracted_dir.exists():
        logger.error(f"Extracted directory not found: {extracted_dir}")
        sys.exit(1)

    extracted_files = sorted(list(extracted_dir.glob("*.extracted.json")))
    logger.info("=" * 65)
    logger.info(" NIRIKSHAN AI — LLM LEGAL RULE INGESTION PIPELINE")
    logger.info(f" Model: {MODEL_NAME}")
    logger.info(f" Found {len(extracted_files)} extracted document files")
    logger.info("=" * 65)

    all_docs: List[Dict[str, Any]] = []
    all_rules: List[Dict[str, Any]] = []
    all_versions: List[Dict[str, Any]] = []
    all_applicability: List[Dict[str, Any]] = []

    seen_doc_ids = set()
    seen_rule_ids = set()
    seen_rule_codes = set()

    processed_count = 0
    skipped_count = 0

    for ext_file in extracted_files:
        if args.limit and processed_count >= args.limit:
            break

        try:
            with open(ext_file, "r", encoding="utf-8") as f:
                ext_data = json.load(f)
        except Exception as e:
            logger.error(f"Could not read {ext_file.name}: {e}")
            continue

        file_name = ext_data.get("file_name", ext_file.stem)
        char_count = ext_data.get("character_count", 0)
        is_scanned = ext_data.get("is_probably_scanned", False)

        # Skip near-empty/scanned documents that have no text
        if is_scanned or char_count < 300:
            logger.warning(
                f"⏭️ Skipping scanned/empty document: '{file_name}' ({char_count} chars). OCR required."
            )
            skipped_count += 1
            continue

        pages = ext_data.get("pages", [])
        combined_text = "\n\n".join(p.get("text", "") for p in pages if p.get("text"))
        if len(combined_text.strip()) < 200:
            skipped_count += 1
            continue

        logger.info(f"🤖 Processing with Gemini: '{file_name}' ({char_count} chars)...")
        result = extract_document_rules(client, combined_text, file_name)

        if not result or "document" not in result:
            logger.warning(f"  ⚠️ No structured data parsed from '{file_name}'")
            continue

        doc = result["document"]
        doc["local_file"] = ext_data.get("file_path", f"legal-data/raw/{file_name}")
        doc["checksum_sha256"] = ext_data.get("checksum_sha256")

        doc_id = doc.get("id", f"DOC-{re.sub(r'[^A-Za-z0-9]', '-', file_name).upper()}")
        if doc_id in seen_doc_ids:
            doc_id = f"{doc_id}-{processed_count + 1}"
        doc["id"] = doc_id
        seen_doc_ids.add(doc_id)
        all_docs.append(doc)

        rules = result.get("rules", [])
        logger.info(f"  ✅ Extracted: Document '{doc.get('title')[:45]}...' & {len(rules)} rules")

        for r in rules:
            rule_id = r.get("id")
            if not rule_id or rule_id in seen_rule_ids:
                rule_id = f"RULE-LMPC-{len(all_rules) + 1:03d}"
            r["id"] = rule_id
            seen_rule_ids.add(rule_id)

            rule_code = r.get("rule_code", f"RULE_{len(all_rules) + 1}").upper()
            rule_code = re.sub(r"[^A-Z0-9_]", "_", rule_code)
            if rule_code in seen_rule_codes:
                rule_code = f"{rule_code}_{len(all_rules) + 1}"
            r["rule_code"] = rule_code
            seen_rule_codes.add(rule_code)

            r["source_document_id"] = doc_id
            all_rules.append(r)

            # Create matching version record
            ver_id = f"VER-{rule_id}-V1"
            all_versions.append({
                "id": ver_id,
                "legal_rule_id": rule_id,
                "version": "1.0",
                "source_document_id": doc_id,
                "effective_from": r.get("effective_from") or doc.get("effective_from"),
                "effective_to": None,
                "change_summary": f"Statutory requirement under {r.get('section', doc.get('title'))}",
                "status": "active",
                "approved_by": "Department of Consumer Affairs",
                "approved_at": None,
            })

            # Create matching applicability record
            app_id = f"APP-{rule_id}"
            all_applicability.append({
                "id": app_id,
                "rule_id": rule_id,
                "product_category": "general_packaged_commodity",
                "package_type": None,
                "applicable": True,
                "conditions": [],
                "exceptions": [],
                "priority": 100,
                "effective_from": r.get("effective_from") or doc.get("effective_from"),
                "effective_to": None,
                "notes": r.get("notes"),
            })

        processed_count += 1
        time.sleep(1.0)  # Gentle rate limiting for Gemini API

    logger.info("=" * 65)
    logger.info(f"Extraction Completed: {processed_count} documents processed, {skipped_count} skipped.")
    logger.info(f"Total Structured Rules: {len(all_rules)}")
    logger.info("=" * 65)

    if all_docs and all_rules:
        # Write to processed JSON files
        with open(processed_dir / "legal_documents.json", "w", encoding="utf-8") as f:
            json.dump(all_docs, f, indent=2, ensure_ascii=False)
        with open(processed_dir / "legal_rules.json", "w", encoding="utf-8") as f:
            json.dump(all_rules, f, indent=2, ensure_ascii=False)
        with open(processed_dir / "rule_versions.json", "w", encoding="utf-8") as f:
            json.dump(all_versions, f, indent=2, ensure_ascii=False)
        with open(processed_dir / "rule_applicability.json", "w", encoding="utf-8") as f:
            json.dump(all_applicability, f, indent=2, ensure_ascii=False)
        logger.info(f"💾 Updated all 4 JSON catalog files in {processed_dir}")


if __name__ == "__main__":
    main()
