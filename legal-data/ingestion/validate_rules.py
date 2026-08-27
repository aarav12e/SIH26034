#!/usr/bin/env python3
"""
Official Legal Rule Validator & Integrity Checker
Part of NirikshanAI Legal-Data Pipeline.

Verifies statutory compliance rules across:
A. JSON syntax
B. Required fields
C. Valid ISO-8601 dates
D. Valid enum values (categories, requirement types, severities, verification statuses)
E. Unique rule IDs
F. Unique rule codes
G. No duplicate active versions per legal rule
H. Rule source_document_id exists in legal_documents.json
I. rule_versions legal_rule_id exists in legal_rules.json
J. rule_applicability rule_id exists in legal_rules.json
K. effective_from <= effective_to temporal validity
L. No invalid empty mandatory fields
M. No approved rule with missing source_document_id

Exits with code 0 on PASS, 1 on ERROR.
"""
import argparse
import json
import logging
import re
import sys
from datetime import datetime
from pathlib import Path
from typing import Any, Dict, List, Set, Tuple

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S",
)
logger = logging.getLogger("validate_rules")

VALID_DOC_TYPES = {"act", "rule", "amendment", "guideline", "notification"}
VALID_DOC_STATUSES = {"draft", "active", "superseded", "archived"}
VALID_RULE_CATEGORIES = {
    "declaration",
    "mrp",
    "quantity",
    "display",
    "font_size",
    "readability",
    "manufacturer",
    "importer",
    "packer",
    "consumer_care",
    "date",
    "country_of_origin",
    "ecommerce",
    "other",
}
VALID_REQUIREMENT_TYPES = {
    "presence",
    "format",
    "value",
    "measurement",
    "placement",
    "readability",
    "semantic",
    "cross_field",
    "manual_review",
}
VALID_SEVERITIES = {"LOW", "MEDIUM", "HIGH", "CRITICAL"}
VALID_VERIFICATION_STATUSES = {
    "unverified",
    "human_verified",
    "approved",
    "superseded",
}
VALID_VERSION_STATUSES = {"draft", "active", "superseded"}

DATE_REGEX = re.compile(r"^\d{4}-\d{2}-\d{2}$")


def validate_iso_date(date_str: Any) -> Tuple[bool, Optional[str]]:
    """Checks if a value is either None or a valid ISO-8601 date string (YYYY-MM-DD)."""
    if date_str is None:
        return True, None
    if not isinstance(date_str, str) or not DATE_REGEX.match(date_str):
        return False, f"Invalid date format '{date_str}', expected YYYY-MM-DD."
    try:
        datetime.strptime(date_str, "%Y-%m-%d")
        return True, None
    except ValueError as e:
        return False, f"Invalid calendar date '{date_str}': {e}"


def check_date_range(effective_from: Any, effective_to: Any) -> Tuple[bool, Optional[str]]:
    """Ensures effective_from <= effective_to if both are present."""
    if effective_from and effective_to:
        ok_from, err_from = validate_iso_date(effective_from)
        ok_to, err_to = validate_iso_date(effective_to)
        if ok_from and ok_to:
            dt_from = datetime.strptime(effective_from, "%Y-%m-%d")
            dt_to = datetime.strptime(effective_to, "%Y-%m-%d")
            if dt_from > dt_to:
                return (
                    False,
                    f"effective_from ({effective_from}) is after effective_to ({effective_to}).",
                )
    return True, None


class RuleValidator:
    def __init__(self, processed_dir: Path):
        self.processed_dir = processed_dir
        self.errors: List[str] = []
        self.warnings: List[str] = []
        self.doc_ids: Set[str] = set()
        self.rule_ids: Set[str] = set()
        self.rule_codes: Set[str] = set()

    def add_error(self, message: str):
        self.errors.append(message)
        logger.error(f"  ❌ ERROR: {message}")

    def add_warning(self, message: str):
        self.warnings.append(message)
        logger.warning(f"  ⚠️ WARNING: {message}")

    def load_json(self, filename: str) -> Optional[List[Dict[str, Any]]]:
        path = self.processed_dir / filename
        if not path.exists():
            self.add_error(f"Missing required file: {filename}")
            return None
        try:
            with open(path, "r", encoding="utf-8") as f:
                data = json.load(f)
            if not isinstance(data, list):
                self.add_error(f"{filename} must contain a JSON Array of records.")
                return None
            return data
        except json.JSONDecodeError as e:
            self.add_error(f"JSON Syntax Error in {filename}: {e}")
            return None
        except Exception as e:
            self.add_error(f"Could not read {filename}: {e}")
            return None

    def validate_documents(self, docs: List[Dict[str, Any]]):
        logger.info(f"Validating legal_documents.json ({len(docs)} records)...")
        seen_ids = set()
        required_fields = ["id", "title", "document_type", "jurisdiction", "authority", "status"]

        for idx, doc in enumerate(docs):
            doc_id = doc.get("id")
            if not doc_id:
                self.add_error(f"legal_documents[{idx}] missing 'id'.")
                continue

            if doc_id in seen_ids:
                self.add_error(f"Duplicate document id '{doc_id}' in legal_documents.json.")
            seen_ids.add(doc_id)
            self.doc_ids.add(doc_id)

            for req in required_fields:
                val = doc.get(req)
                if val is None or (isinstance(val, str) and not val.strip()):
                    self.add_error(f"Document '{doc_id}' missing required field '{req}'.")

            dtype = doc.get("document_type")
            if dtype not in VALID_DOC_TYPES:
                self.add_error(f"Document '{doc_id}' has invalid document_type '{dtype}'. Valid: {VALID_DOC_TYPES}")

            status = doc.get("status")
            if status not in VALID_DOC_STATUSES:
                self.add_error(f"Document '{doc_id}' has invalid status '{status}'. Valid: {VALID_DOC_STATUSES}")

            for dt_field in ["publication_date", "effective_from", "effective_to"]:
                ok, err = validate_iso_date(doc.get(dt_field))
                if not ok:
                    self.add_error(f"Document '{doc_id}' invalid {dt_field}: {err}")

            ok_range, err_range = check_date_range(doc.get("effective_from"), doc.get("effective_to"))
            if not ok_range:
                self.add_error(f"Document '{doc_id}' date range error: {err_range}")

    def validate_rules(self, rules: List[Dict[str, Any]]):
        logger.info(f"Validating legal_rules.json ({len(rules)} records)...")
        required_fields = [
            "id",
            "rule_code",
            "rule_number",
            "title",
            "description",
            "category",
            "requirement_type",
            "severity",
            "source_document_id",
            "source_reference",
            "verification_status",
        ]

        for idx, rule in enumerate(rules):
            rule_id = rule.get("id")
            rule_code = rule.get("rule_code")

            if not rule_id:
                self.add_error(f"legal_rules[{idx}] missing 'id'.")
                continue
            if not rule_code:
                self.add_error(f"legal_rules[{idx}] missing 'rule_code'.")
                continue

            if rule_id in self.rule_ids:
                self.add_error(f"Duplicate rule id '{rule_id}' in legal_rules.json.")
            self.rule_ids.add(rule_id)

            if rule_code in self.rule_codes:
                self.add_error(f"Duplicate rule_code '{rule_code}' in legal_rules.json.")
            self.rule_codes.add(rule_code)

            for req in required_fields:
                val = rule.get(req)
                if val is None or (isinstance(val, str) and not val.strip()):
                    self.add_error(f"Rule '{rule_id}' missing mandatory field '{req}'.")

            # Check source_document_id foreign key
            doc_id = rule.get("source_document_id")
            if doc_id and doc_id not in self.doc_ids:
                self.add_error(
                    f"Rule '{rule_id}' references unknown source_document_id '{doc_id}'."
                )

            # Enum validations
            cat = rule.get("category")
            if cat not in VALID_RULE_CATEGORIES:
                self.add_error(f"Rule '{rule_id}' invalid category '{cat}'. Valid: {VALID_RULE_CATEGORIES}")

            req_type = rule.get("requirement_type")
            if req_type not in VALID_REQUIREMENT_TYPES:
                self.add_error(
                    f"Rule '{rule_id}' invalid requirement_type '{req_type}'. Valid: {VALID_REQUIREMENT_TYPES}"
                )

            sev = rule.get("severity")
            if sev not in VALID_SEVERITIES:
                self.add_error(f"Rule '{rule_id}' invalid severity '{sev}'. Valid: {VALID_SEVERITIES}")

            vstatus = rule.get("verification_status")
            if vstatus not in VALID_VERIFICATION_STATUSES:
                self.add_error(
                    f"Rule '{rule_id}' invalid verification_status '{vstatus}'. Valid: {VALID_VERIFICATION_STATUSES}"
                )

            if vstatus == "approved" and not doc_id:
                self.add_error(
                    f"Approved rule '{rule_id}' MUST have a valid source_document_id."
                )

            # Dates
            for dt_field in ["effective_from", "effective_to"]:
                ok, err = validate_iso_date(rule.get(dt_field))
                if not ok:
                    self.add_error(f"Rule '{rule_id}' invalid {dt_field}: {err}")

            ok_range, err_range = check_date_range(rule.get("effective_from"), rule.get("effective_to"))
            if not ok_range:
                self.add_error(f"Rule '{rule_id}' date range error: {err_range}")

    def validate_versions(self, versions: List[Dict[str, Any]]):
        logger.info(f"Validating rule_versions.json ({len(versions)} records)...")
        seen_version_ids = set()
        active_versions_per_rule: Dict[str, str] = {}
        required_fields = ["id", "legal_rule_id", "version", "source_document_id", "change_summary", "status"]

        for idx, ver in enumerate(versions):
            ver_id = ver.get("id")
            if not ver_id:
                self.add_error(f"rule_versions[{idx}] missing 'id'.")
                continue

            if ver_id in seen_version_ids:
                self.add_error(f"Duplicate version id '{ver_id}' in rule_versions.json.")
            seen_version_ids.add(ver_id)

            for req in required_fields:
                val = ver.get(req)
                if val is None or (isinstance(val, str) and not val.strip()):
                    self.add_error(f"Rule version '{ver_id}' missing mandatory field '{req}'.")

            rule_id = ver.get("legal_rule_id")
            if rule_id and rule_id not in self.rule_ids:
                self.add_error(
                    f"Rule version '{ver_id}' references non-existent legal_rule_id '{rule_id}'."
                )

            doc_id = ver.get("source_document_id")
            if doc_id and doc_id not in self.doc_ids:
                self.add_error(
                    f"Rule version '{ver_id}' references unknown source_document_id '{doc_id}'."
                )

            status = ver.get("status")
            if status not in VALID_VERSION_STATUSES:
                self.add_error(f"Rule version '{ver_id}' invalid status '{status}'. Valid: {VALID_VERSION_STATUSES}")

            if status == "active" and rule_id:
                if rule_id in active_versions_per_rule:
                    self.add_error(
                        f"Rule '{rule_id}' has multiple active versions: '{active_versions_per_rule[rule_id]}' and '{ver_id}'."
                    )
                active_versions_per_rule[rule_id] = ver_id

            for dt_field in ["effective_from", "effective_to"]:
                ok, err = validate_iso_date(ver.get(dt_field))
                if not ok:
                    self.add_error(f"Rule version '{ver_id}' invalid {dt_field}: {err}")

            ok_range, err_range = check_date_range(ver.get("effective_from"), ver.get("effective_to"))
            if not ok_range:
                self.add_error(f"Rule version '{ver_id}' date range error: {err_range}")

    def validate_applicability(self, applicability: List[Dict[str, Any]]):
        logger.info(f"Validating rule_applicability.json ({len(applicability)} records)...")
        seen_app_ids = set()
        required_fields = ["id", "rule_id", "product_category", "priority"]

        for idx, app in enumerate(applicability):
            app_id = app.get("id")
            if not app_id:
                self.add_error(f"rule_applicability[{idx}] missing 'id'.")
                continue

            if app_id in seen_app_ids:
                self.add_error(f"Duplicate applicability id '{app_id}' in rule_applicability.json.")
            seen_app_ids.add(app_id)

            for req in required_fields:
                val = app.get(req)
                if val is None or (isinstance(val, str) and not val.strip()):
                    self.add_error(f"Rule applicability '{app_id}' missing mandatory field '{req}'.")

            rule_id = app.get("rule_id")
            if rule_id and rule_id not in self.rule_ids:
                self.add_error(
                    f"Rule applicability '{app_id}' references non-existent rule_id '{rule_id}'."
                )

            for dt_field in ["effective_from", "effective_to"]:
                ok, err = validate_iso_date(app.get(dt_field))
                if not ok:
                    self.add_error(f"Rule applicability '{app_id}' invalid {dt_field}: {err}")

            ok_range, err_range = check_date_range(app.get("effective_from"), app.get("effective_to"))
            if not ok_range:
                self.add_error(f"Rule applicability '{app_id}' date range error: {err_range}")

    def run(self) -> bool:
        docs = self.load_json("legal_documents.json")
        rules = self.load_json("legal_rules.json")
        versions = self.load_json("rule_versions.json")
        applicability = self.load_json("rule_applicability.json")

        if docs is not None:
            self.validate_documents(docs)
        if rules is not None:
            self.validate_rules(rules)
        if versions is not None:
            self.validate_versions(versions)
        if applicability is not None:
            self.validate_applicability(applicability)

        logger.info("=" * 65)
        logger.info(" NIRIKSHAN AI — LEGAL DATA VALIDATION REPORT")
        logger.info("=" * 65)

        if not self.errors and not self.warnings:
            logger.info("  🟢 RESULT: PASS — All statutory legal rules & schemas are 100% valid.")
            logger.info(f"  📊 Catalog Stats: {len(self.doc_ids)} documents, {len(self.rule_ids)} verified rules.")
            logger.info("=" * 65)
            return True

        if self.warnings:
            logger.info(f"  🟡 WARNINGS: {len(self.warnings)} warning(s) found.")
            for w in self.warnings:
                logger.info(f"    - {w}")

        if self.errors:
            logger.info(f"  🔴 ERRORS: {len(self.errors)} error(s) found.")
            for e in self.errors:
                logger.info(f"    - {e}")
            logger.info("=" * 65)
            return False

        logger.info("=" * 65)
        return True


def main():
    parser = argparse.ArgumentParser(
        description="NirikshanAI Legal Data Catalog Schema & Integrity Validator"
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

    validator = RuleValidator(processed_dir)
    success = validator.run()
    sys.exit(0 if success else 1)


if __name__ == "__main__":
    main()
