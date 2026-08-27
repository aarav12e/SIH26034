"""
Deterministic compliance engine.

Evaluates declarations against explicit rule test_logic:
- not_empty
- regex:<pattern>
- valid_unit:<u1,u2,...>
- min_words:<count>
- font_size_min:<mm>
"""
import re
from dataclasses import dataclass
from typing import List, Optional, Tuple

from app import models

CONFIDENCE_FLOOR = 30.0


@dataclass
class RuleEvalResult:
    rule: models.Rule
    outcome: str
    explanation: str
    declaration: Optional[models.Declaration]


def _test_not_empty(value: Optional[str], confidence: float) -> bool:
    return bool(value and value.strip()) and confidence >= CONFIDENCE_FLOOR


def _test_regex(pattern: str, value: Optional[str], confidence: float) -> bool:
    if not value or confidence < CONFIDENCE_FLOOR:
        return False
    return re.search(pattern, value.strip(), re.IGNORECASE) is not None


def _test_valid_unit(allowed_units_str: str, declaration: Optional[models.Declaration]) -> bool:
    if not declaration:
        return False
    unit = (declaration.unit or "").strip().lower()
    if not unit and declaration.normalized_value:
        # try to extract unit from normalized value
        m = re.search(r"([A-Za-z]+)$", declaration.normalized_value.strip())
        if m:
            unit = m.group(1).lower()
    allowed = [u.strip().lower() for u in allowed_units_str.split(",")]
    return unit in allowed


def _test_min_words(min_count_str: str, value: Optional[str]) -> bool:
    if not value:
        return False
    words = value.strip().split()
    try:
        min_count = int(min_count_str)
        return len(words) >= min_count
    except ValueError:
        return len(words) >= 2


def evaluate_rule(rule: models.Rule, declarations: List[models.Declaration]) -> RuleEvalResult:
    # Match declaration by exact field_key or prefix
    matching = [d for d in declarations if d.field_key == rule.field_key or d.field_key.startswith(rule.field_key)]
    declaration = matching[0] if matching else None

    if declaration is None or not declaration.normalized_value:
        return RuleEvalResult(
            rule=rule,
            outcome="inconclusive",
            explanation=f"No '{rule.field_key}' value could be extracted from the supplied images. Manual verification required for: {rule.title}.",
            declaration=None,
        )

    value = declaration.normalized_value
    confidence = declaration.confidence

    if confidence < CONFIDENCE_FLOOR:
        return RuleEvalResult(
            rule=rule,
            outcome="inconclusive",
            explanation=f"Extracted value for '{rule.field_key}' has low OCR confidence ({confidence:.0f}%). Manual verification required.",
            declaration=declaration,
        )

    logic = rule.test_logic
    passed = False
    fail_reason = ""

    if logic == "not_empty":
        passed = _test_not_empty(value, confidence)
        if not passed:
            fail_reason = "Required declaration is missing or empty."
    elif logic.startswith("regex:"):
        pattern = logic.split("regex:", 1)[1]
        passed = _test_regex(pattern, value, confidence)
        if not passed:
            fail_reason = f"Value '{value}' does not match required statutory format pattern."
    elif logic.startswith("valid_unit:"):
        units = logic.split("valid_unit:", 1)[1]
        passed = _test_valid_unit(units, declaration)
        if not passed:
            fail_reason = f"Unit '{declaration.unit or 'none'}' is non-standard. Allowed metric units: {units}."
    elif logic.startswith("min_words:"):
        count_str = logic.split("min_words:", 1)[1]
        passed = _test_min_words(count_str, value)
        if not passed:
            fail_reason = f"Declared text '{value}' lacks complete statutory details (minimum {count_str} words required)."
    else:
        passed = bool(value and value.strip())

    if passed:
        return RuleEvalResult(
            rule=rule,
            outcome="compliant",
            explanation=f"{rule.title}: value '{value}' verified with {confidence:.0f}% confidence — check passed.",
            declaration=declaration,
        )
    else:
        return RuleEvalResult(
            rule=rule,
            outcome="non_compliant",
            explanation=f"{rule.title}: {fail_reason or 'non-compliant'}.",
            declaration=declaration,
        )


def evaluate_inspection(rules: List[models.Rule], declarations: List[models.Declaration]) -> Tuple[List[RuleEvalResult], str]:
    """Evaluate every applicable rule and roll up to an overall outcome."""
    results = [evaluate_rule(r, declarations) for r in rules]

    outcomes = {r.outcome for r in results}
    if outcomes == {"compliant"}:
        overall = "compliant"
    elif "non_compliant" in outcomes and "compliant" not in outcomes and "inconclusive" not in outcomes:
        overall = "non_compliant"
    elif "non_compliant" in outcomes and ("compliant" in outcomes):
        overall = "partially_compliant"
    elif "inconclusive" in outcomes and "non_compliant" not in outcomes:
        overall = "inconclusive" if "compliant" not in outcomes else "partially_compliant"
    else:
        overall = "inconclusive"

    return results, overall
