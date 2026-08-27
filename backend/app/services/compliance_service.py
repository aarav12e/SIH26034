"""
Compliance validation service.
Executes Legal Metrology rules against extracted declarations and evaluates violations.
"""
from typing import List, Tuple
from app import models
from app.rules.engine import evaluate_inspection, RuleEvalResult


class ComplianceService:
    @staticmethod
    def validate_inspection(
        rules: List[models.Rule],
        declarations: List[models.Declaration]
    ) -> Tuple[List[RuleEvalResult], str]:
        """
        Runs compliance engine to validate all rules against declarations.
        """
        return evaluate_inspection(rules, declarations)


compliance_service = ComplianceService()
