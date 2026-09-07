from fastapi import APIRouter, Depends, Response
from sqlalchemy.orm import Session
from sqlalchemy import func, cast, Date
from datetime import datetime, timedelta

from app import models, schemas
from app.database import get_db
from app.core.security import require_role, get_current_user
from app.core.cache import cache_engine

router = APIRouter(prefix="/dashboard", tags=["dashboard"])


@router.get("/stats", response_model=schemas.DashboardStats)
def stats(
    response: Response,
    db: Session = Depends(get_db),
    user: models.User = Depends(require_role("admin", "inspector", "consumer")),
):
    response.headers["Cache-Control"] = "public, max-age=15, stale-while-revalidate=15"
    cache_key = f"dashboard:stats:{user.id}:{user.role}"
    cached_val = cache_engine.get(cache_key)
    if cached_val is not None:
        return cached_val

    q = db.query(models.Inspection)
    if user.role in (models.UserRole.inspector, models.UserRole.consumer):
        q = q.filter(models.Inspection.inspector_id == user.id)
    total = q.count()

    def count_outcome(val):
        return q.filter(models.Inspection.outcome == val).count()

    pending_query = db.query(models.Declaration).filter(models.Declaration.review_status == models.ReviewStatus.requires_review)
    if user.role in (models.UserRole.inspector, models.UserRole.consumer):
        pending_query = pending_query.join(models.Inspection).filter(models.Inspection.inspector_id == user.id)
    pending_review = pending_query.count()

    data = schemas.DashboardStats(
        total_inspections=total,
        compliant=count_outcome(models.ComplianceOutcome.compliant),
        non_compliant=count_outcome(models.ComplianceOutcome.non_compliant),
        partially_compliant=count_outcome(models.ComplianceOutcome.partially_compliant),
        inconclusive=count_outcome(models.ComplianceOutcome.inconclusive),
        pending_review=pending_review,
    )
    cache_engine.set(cache_key, data, ttl=30)
    return data


@router.get("/enforcement-activity")
def enforcement_activity(
    response: Response,
    db: Session = Depends(get_db),
    user: models.User = Depends(require_role("admin", "inspector", "consumer")),
):
    response.headers["Cache-Control"] = "public, max-age=30"
    cache_key = f"dashboard:enforcement:activity:{user.id}:{user.role}"
    cached_val = cache_engine.get(cache_key)
    if cached_val is not None:
        return cached_val

    violations_q = db.query(models.Violation).filter(models.Violation.result == models.ComplianceOutcome.non_compliant)
    reviewed_q = db.query(models.Violation).filter(
        models.Violation.result == models.ComplianceOutcome.non_compliant,
        models.Violation.reviewed == True,
    )
    if user.role in (models.UserRole.inspector, models.UserRole.consumer):
        violations_q = violations_q.join(models.Inspection).filter(models.Inspection.inspector_id == user.id)
        reviewed_q = reviewed_q.join(models.Inspection).filter(models.Inspection.inspector_id == user.id)

    total_violations = violations_q.count()
    reviewed_violations = reviewed_q.count()
    pending_enforcement = total_violations - reviewed_violations

    top_v_q = (
        db.query(
            models.Rule.code,
            models.Rule.title,
            models.Rule.severity,
            func.count(models.Violation.id).label("count")
        )
        .join(models.Violation, models.Violation.rule_id == models.Rule.id)
        .filter(models.Violation.result == models.ComplianceOutcome.non_compliant)
    )
    if user.role in (models.UserRole.inspector, models.UserRole.consumer):
        top_v_q = top_v_q.join(models.Inspection, models.Violation.inspection_id == models.Inspection.id).filter(models.Inspection.inspector_id == user.id)

    top_violations = (
        top_v_q
        .group_by(models.Rule.code, models.Rule.title, models.Rule.severity)
        .order_by(func.count(models.Violation.id).desc())
        .limit(10)
        .all()
    )

    seven_days_ago = datetime.utcnow() - timedelta(days=7)
    recent_q = (
        db.query(
            cast(models.Inspection.created_at, Date).label("date"),
            func.count(models.Inspection.id).label("count")
        )
        .filter(models.Inspection.created_at >= seven_days_ago)
    )
    if user.role in (models.UserRole.inspector, models.UserRole.consumer):
        recent_q = recent_q.filter(models.Inspection.inspector_id == user.id)

    recent_inspections = (
        recent_q
        .group_by(cast(models.Inspection.created_at, Date))
        .order_by(cast(models.Inspection.created_at, Date))
        .all()
    )

    result = {
        "total_violations_detected": total_violations,
        "reviewed_violations": reviewed_violations,
        "pending_enforcement_actions": pending_enforcement,
        "top_infractions": [
            {
                "rule_code": r[0],
                "rule_title": r[1],
                "severity": r[2].value if hasattr(r[2], "value") else str(r[2]),
                "count": r[3],
            }
            for r in top_violations
        ],
        "activity_trend": [
            {"date": str(r[0]), "inspections": r[1]}
            for r in recent_inspections
        ],
    }
    cache_engine.set(cache_key, result, ttl=30)
    return result


@router.get("/inspector-performance")
def inspector_performance(db: Session = Depends(get_db), user: models.User = Depends(require_role("admin"))):
    cache_key = "dashboard:inspector:performance"
    cached_val = cache_engine.get(cache_key)
    if cached_val is not None:
        return cached_val

    inspectors = db.query(models.User).filter(models.User.role == models.UserRole.inspector).all()
    result = []
    for insp in inspectors:
        insp_count = db.query(models.Inspection).filter(models.Inspection.inspector_id == insp.id).count()
        viol_count = (
            db.query(models.Violation)
            .join(models.Inspection)
            .filter(models.Inspection.inspector_id == insp.id, models.Violation.result == models.ComplianceOutcome.non_compliant)
            .count()
        )
        result.append({
            "inspector_id": insp.id,
            "full_name": insp.full_name,
            "email": insp.email,
            "inspections_conducted": insp_count,
            "violations_found": viol_count,
        })
    cache_engine.set(cache_key, result, ttl=30)
    return result
