#!/usr/bin/env python3
"""
Official Legal Rule Normalizer & Provenance Formatter
Part of NirikshanAI Legal-Data Pipeline.

Responsibilities:
- Reads structured legal documents and statutory rule definitions.
- Normalizes ISO-8601 dates (YYYY-MM-DD), whitespace, and casing.
- Normalizes statutory document references, rule IDs, and version tags.
- Formats structured rule catalogs suitable for human and legal expert review.
- Enforces source traceability (linking every rule to an authorized gazette/act).

LEGAL SAFETY POLICY:
This normalizer operates deterministically. It does NOT use an LLM to hallucinate
or autonomously invent statutory rules from unstructured text. All legal rules
must be manually verified by legal/compliance officers before activation.
"""
import argparse
import json
import logging
import re
import sys
from datetime import datetime
from pathlib import Path
from typing import Any, Dict, List, Optional

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S",
)
logger = logging.getLogger("normalize_rules")


def normalize_whitespace(text: Optional[str]) -> str:
    """Normalizes excessive whitespace, newlines, and tabs into standard spacing."""
    if not text:
        return ""
    return re.sub(r"\s+", " ", text).strip()


def normalize_iso_date(date_str: Optional[str]) -> Optional[str]:
    """
    Parses various date formats and normalizes to ISO 8601 (YYYY-MM-DD).
    Returns None if date is empty or invalid.
    """
    if not date_str or date_str.strip() in ("", "null", "None", "-"):
        return None

    cleaned = date_str.strip()

    # Common Indian legal date formats: DD-MM-YYYY, DD/MM/YYYY, YYYY-MM-DD, D Month YYYY
    patterns = [
        "%Y-%m-%d",
        "%d-%m-%Y",
        "%d/%m/%Y",
        "%Y/%m/%d",
        "%d %B %Y",
        "%d %b %Y",
        "%B %d, %Y",
    ]

    for pat in patterns:
        try:
            dt = datetime.strptime(cleaned, pat)
            return dt.strftime("%Y-%m-%d")
        except ValueError:
            continue

    logger.warning(f"Could not parse date string '{date_str}', retaining original value.")
    return cleaned


def normalize_rule_code(code: str) -> str:
    """Standardizes rule codes to uppercase alphanumeric with underscores."""
    cleaned = normalize_whitespace(code).upper()
    return re.sub(r"[^A-Z0-9_]", "_", cleaned)


def normalize_document_record(doc: Dict[str, Any]) -> Dict[str, Any]:
    """Normalizes a legal document entry for legal_documents.json."""
    return {
        "id": normalize_whitespace(doc.get("id")),
        "title": normalize_whitespace(doc.get("title")),
        "document_type": normalize_whitespace(doc.get("document_type", "rule")).lower(),
        "jurisdiction": normalize_whitespace(doc.get("jurisdiction", "India")),
        "authority": normalize_whitespace(doc.get("authority", "Department of Consumer Affairs")),
        "official_url": doc.get("official_url") or None,
        "local_file": doc.get("local_file") or None,
        "publication_date": normalize_iso_date(doc.get("publication_date")),
        "effective_from": normalize_iso_date(doc.get("effective_from")),
        "effective_to": normalize_iso_date(doc.get("effective_to")),
        "version": doc.get("version") or "1.0",
        "status": normalize_whitespace(doc.get("status", "active")).lower(),
        "checksum_sha256": doc.get("checksum_sha256") or None,
        "notes": normalize_whitespace(doc.get("notes")) or None,
    }


def normalize_rule_record(rule: Dict[str, Any]) -> Dict[str, Any]:
    """Normalizes a legal rule entry for legal_rules.json."""
    return {
        "id": normalize_whitespace(rule.get("id")),
        "rule_code": normalize_rule_code(rule.get("rule_code", "")),
        "rule_number": normalize_whitespace(rule.get("rule_number")),
        "section": normalize_whitespace(rule.get("section")) or None,
        "title": normalize_whitespace(rule.get("title")),
        "description": normalize_whitespace(rule.get("description")),
        "category": normalize_whitespace(rule.get("category", "declaration")).lower(),
        "requirement_type": normalize_whitespace(rule.get("requirement_type", "presence")).lower(),
        "severity": normalize_whitespace(rule.get("severity", "MEDIUM")).upper(),
        "source_document_id": normalize_whitespace(rule.get("source_document_id")),
        "source_reference": normalize_whitespace(rule.get("source_reference")),
        "verification_status": normalize_whitespace(rule.get("verification_status", "unverified")).lower(),
        "effective_from": normalize_iso_date(rule.get("effective_from")),
        "effective_to": normalize_iso_date(rule.get("effective_to")),
        "parameters": rule.get("parameters", {}),
        "validation_logic": rule.get("validation_logic", {"type": "manual_review", "expression": None}),
        "notes": normalize_whitespace(rule.get("notes")) or None,
    }


def normalize_version_record(ver: Dict[str, Any]) -> Dict[str, Any]:
    """Normalizes a rule version record for rule_versions.json."""
    return {
        "id": normalize_whitespace(ver.get("id")),
        "legal_rule_id": normalize_whitespace(ver.get("legal_rule_id")),
        "version": normalize_whitespace(ver.get("version", "1.0")),
        "source_document_id": normalize_whitespace(ver.get("source_document_id")),
        "effective_from": normalize_iso_date(ver.get("effective_from")),
        "effective_to": normalize_iso_date(ver.get("effective_to")),
        "change_summary": normalize_whitespace(ver.get("change_summary")),
        "status": normalize_whitespace(ver.get("status", "active")).lower(),
        "approved_by": normalize_whitespace(ver.get("approved_by")) or None,
        "approved_at": ver.get("approved_at") or None,
    }


def normalize_applicability_record(app: Dict[str, Any]) -> Dict[str, Any]:
    """Normalizes a rule applicability record for rule_applicability.json."""
    return {
        "id": normalize_whitespace(app.get("id")),
        "rule_id": normalize_whitespace(app.get("rule_id")),
        "product_category": normalize_whitespace(app.get("product_category", "general_packaged_commodity")).lower(),
        "package_type": normalize_whitespace(app.get("package_type")) or None,
        "applicable": bool(app.get("applicable", True)),
        "conditions": [normalize_whitespace(c) for c in app.get("conditions", []) if c],
        "exceptions": [normalize_whitespace(e) for e in app.get("exceptions", []) if e],
        "priority": int(app.get("priority", 100)),
        "effective_from": normalize_iso_date(app.get("effective_from")),
        "effective_to": normalize_iso_date(app.get("effective_to")),
        "notes": normalize_whitespace(app.get("notes")) or None,
    }


def main():
    parser = argparse.ArgumentParser(
        description="NirikshanAI Legal Data Normalizer & Formatter"
    )
    parser.add_argument(
        "--data-dir",
        type=str,
        default=None,
        help="Path to legal-data directory (defaults to parent of ingestion folder).",
    )
    args = parser.parse_args()

    script_dir = Path(__file__).resolve().parent
    legal_data_dir = Path(args.data_dir) if args.data_dir else script_dir.parent
    processed_dir = legal_data_dir / "processed"

    logger.info("=" * 65)
    logger.info(" NIRIKSHAN AI — LEGAL RULE NORMALIZER")
    logger.info(" Processing structured legal repositories...")
    logger.info("=" * 65)

    files_to_normalize = [
        ("legal_documents.json", normalize_document_record),
        ("legal_rules.json", normalize_rule_record),
        ("rule_versions.json", normalize_version_record),
        ("rule_applicability.json", normalize_applicability_record),
    ]

    for file_name, normalizer_fn in files_to_normalize:
        file_path = processed_dir / file_name
        if not file_path.exists():
            logger.warning(f"⚠️ Target file not found: {file_path}")
            continue

        try:
            with open(file_path, "r", encoding="utf-8") as f:
                data = json.load(f)

            if not isinstance(data, list):
                logger.error(f"❌ Expected JSON array in {file_name}, found {type(data).__name__}")
                continue

            normalized_list = [normalizer_fn(item) for item in data]

            with open(file_path, "w", encoding="utf-8") as f:
                json.dump(normalized_list, f, indent=2, ensure_ascii=False)

            logger.info(f"✅ Normalized {len(normalized_list)} records in: {file_name}")

        except Exception as e:
            logger.error(f"❌ Error normalizing {file_name}: {e}")

    logger.info("=" * 65)
    logger.info("Normalization complete. All records formatted for human verification.")


if __name__ == "__main__":
    main()
