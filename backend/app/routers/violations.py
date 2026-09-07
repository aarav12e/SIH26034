"""
Violations router — PRD §8.4 "Violation monitoring"

Endpoints:
  GET  /violations               — paginated list with filtering (admin/inspector)
  GET  /violations/summary       — aggregated counts by rule code + result
  GET  /violations/{id}          — single violation detail
  PATCH /violations/{id}/review  — mark violation reviewed / dismissed
"""
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import Optional
from pydantic import BaseModel

from app import models, schemas
from app.database import get_db
from app.core.security import get_current_user, require_role

router = APIRouter(prefix="/violations", tags=["violations"])


@router.get("", response_model=list[schemas.ViolationOut])
def list_violations(
    result: Optional[str] = Query(None, description="Filter by result: pass | fail | inconclusive"),
    reviewed: Optional[bool] = Query(None, description="Filter by reviewed status"),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
    db: Session = Depends(get_db),
    user: models.User = Depends(get_current_user),
):
    """
    List all violations.

    Admin: sees all violations.
    Inspector: sees only violations from their own inspections.
    """
    q = db.query(models.Violation).join(models.Inspection)

    # Inspectors and consumers see only their own
    if user.role.value in ("inspector", "consumer"):
        q = q.filter(models.Inspection.inspector_id == user.id)

    if result:
        q = q.filter(models.Violation.result == result)
    if reviewed is not None:
        q = q.filter(models.Violation.reviewed == reviewed)

    return q.order_by(models.Violation.created_at.desc()).offset(skip).limit(limit).all()


@router.get("/summary")
def violations_summary(
    db: Session = Depends(get_db),
    user: models.User = Depends(require_role("admin")),
):
    """
    Aggregated violation counts grouped by result + rule explanation prefix.
    Used by the enforcement activity dashboard.
    """
    rows = (
        db.query(
            models.Violation.result,
            func.count(models.Violation.id).label("count"),
        )
        .group_by(models.Violation.result)
        .all()
    )
    return [{"result": r.result, "count": r.count} for r in rows]


@router.get("/{violation_id}", response_model=schemas.ViolationOut)
def get_violation(
    violation_id: str,
    db: Session = Depends(get_db),
    user: models.User = Depends(get_current_user),
):
    v = db.query(models.Violation).get(violation_id)
    if not v:
        raise HTTPException(status_code=404, detail="Violation not found.")
    return v


@router.patch("/{violation_id}/review")
def review_violation(
    violation_id: str,
    db: Session = Depends(get_db),
    user: models.User = Depends(require_role("admin", "inspector")),
):
    """Mark a violation as reviewed (officer has acknowledged the finding)."""
    v = db.query(models.Violation).get(violation_id)
    if not v:
        raise HTTPException(status_code=404, detail="Violation not found.")
    v.reviewed = True
    db.commit()
    db.refresh(v)
    return {"id": v.id, "reviewed": v.reviewed}


class BatchReviewRequest(BaseModel):
    result: Optional[str] = None
    violation_ids: Optional[list[str]] = None


@router.post("/batch-review")
def batch_review_violations(
    payload: BatchReviewRequest,
    db: Session = Depends(get_db),
    user: models.User = Depends(require_role("admin", "inspector")),
):
    """Batch acknowledge or verify multiple infractions in a single atomic database transaction."""
    q = db.query(models.Violation).join(models.Inspection)

    # Inspectors see/review only violations from their own inspections
    if user.role.value == "inspector":
        q = q.filter(models.Inspection.inspector_id == user.id)

    # Filter unreviewed
    q = q.filter(models.Violation.reviewed == False)

    if payload.violation_ids:
        q = q.filter(models.Violation.id.in_(payload.violation_ids))
    elif payload.result:
        q = q.filter(models.Violation.result == payload.result)

    matching_violations = q.all()
    count = len(matching_violations)

    for v in matching_violations:
        v.reviewed = True

    db.commit()
    return {
        "success": True,
        "reviewed_count": count,
        "message": f"Successfully marked {count} statutory infractions as reviewed."
    }
