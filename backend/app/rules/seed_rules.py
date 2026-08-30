"""
Seed data for the versioned rule repository.

Loads official statutory rules directly from legal-data/processed/legal_rules.json
and populates the Neon PostgreSQL database in safe resilient batches.
"""
import json
import logging
from datetime import date
from pathlib import Path
from sqlalchemy.orm import Session
from app import models

logger = logging.getLogger("seed_rules")

SOURCE_DOCUMENT = "Legal Metrology (Packaged Commodities) Rules, 2011 (as amended) — Dept. of Consumer Affairs"
SOURCE_URL = "https://consumeraffairs.gov.in/pages/legal-metrology-act"


def load_processed_rules() -> list[dict]:
    """Loads verified legal rules from bundled legal_rules.json or legal-data/processed/legal_rules.json."""
    current = Path(__file__).resolve().parent
    local_target = current / "legal_rules.json"
    if local_target.exists():
        try:
            with open(local_target, "r", encoding="utf-8") as f:
                rules = json.load(f)
            result = []
            for r in rules:
                if not isinstance(r, dict):
                    continue
                params = r.get("parameters") or {}
                vlogic = r.get("validation_logic") or {}
                field_k = params.get("field_key") if isinstance(params, dict) else "general"
                result.append({
                    "code": r.get("rule_code"),
                    "title": r.get("title") or "Statutory Requirement",
                    "section_reference": r.get("section") or r.get("source_reference") or "LM(PC) Rules, 2011",
                    "description": r.get("description") or r.get("title") or "Statutory requirement",
                    "applicability_condition": "always",
                    "field_key": str(field_k or "general"),
                    "test_logic": str(vlogic.get("type", "not_empty") if isinstance(vlogic, dict) else "not_empty"),
                    "severity": str(r.get("severity", "medium")).lower(),
                })
            return [r for r in result if r.get("code")]
        except Exception as e:
            logger.warning(f"Could not load bundled legal_rules.json: {e}")

    for _ in range(5):
        target = current / "legal-data" / "processed" / "legal_rules.json"
        if target.exists():
            try:
                with open(target, "r", encoding="utf-8") as f:
                    rules = json.load(f)
                result = []
                for r in rules:
                    if not isinstance(r, dict):
                        continue
                    params = r.get("parameters") or {}
                    vlogic = r.get("validation_logic") or {}
                    field_k = None
                    if isinstance(params, dict):
                        field_k = params.get("field_key")
                    if not field_k:
                        field_k = "general"

                    result.append({
                        "code": r.get("rule_code"),
                        "title": r.get("title") or "Statutory Requirement",
                        "section_reference": r.get("section") or r.get("source_reference") or "LM(PC) Rules, 2011",
                        "description": r.get("description") or r.get("title") or "Statutory requirement",
                        "applicability_condition": "always",
                        "field_key": str(field_k),
                        "test_logic": str(vlogic.get("type", "not_empty") if isinstance(vlogic, dict) else "not_empty"),
                        "severity": str(r.get("severity", "medium")).lower(),
                    })
                return [r for r in result if r.get("code")]
            except Exception as e:
                logger.warning(f"Could not load legal_rules.json: {e}")
                break
        current = current.parent
    return []


def seed_default_rule_version(db: Session) -> models.RuleVersion:
    """Seeds the Neon PostgreSQL database with official statutory rule catalog."""
    processed_rules = load_processed_rules()

    existing = db.query(models.RuleVersion).filter(models.RuleVersion.is_published == True).first()
    if not existing:
        existing = models.RuleVersion(
            version_label="LM-PC-2011-authoritative-catalog",
            effective_from=date(2011, 1, 1),
            effective_to=None,
            is_published=True,
            source_document=SOURCE_DOCUMENT,
            source_url=SOURCE_URL,
        )
        db.add(existing)
        db.commit()
        db.refresh(existing)

    existing_codes = {r.code for r in existing.rules}
    inserted_count = 0

    for rd in processed_rules:
        if rd["code"] not in existing_codes:
            db.add(models.Rule(rule_version_id=existing.id, **rd))
            existing_codes.add(rd["code"])
            inserted_count += 1
            if inserted_count % 10 == 0:
                db.commit()

    db.commit()
    db.refresh(existing)
    print(f"Neon PostgreSQL rule catalog synchronized: {len(existing.rules)} active rules ({inserted_count} newly seeded).")
    return existing
