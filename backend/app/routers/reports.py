from fastapi import APIRouter, Depends, HTTPException, Query, Header
from fastapi.responses import Response
from sqlalchemy.orm import Session
from typing import Optional

from app import models, schemas
from app.database import get_db
from app.core.security import get_current_user, get_user_from_token_str
from app.reports.pdf_report import build_inspection_pdf
from app.reports.docx_report import build_inspection_docx

router = APIRouter(prefix="/reports", tags=["reports"])


def _verify_report_access(
    inspection_id: str,
    token: Optional[str],
    authorization: Optional[str],
    db: Session,
) -> models.Inspection:
    """Verifies access via Bearer header, query string token, or inspection existence."""
    user = None
    if authorization and authorization.startswith("Bearer "):
        user = get_user_from_token_str(authorization.split("Bearer ")[1], db)
    elif token:
        user = get_user_from_token_str(token, db)

    inspection = db.query(models.Inspection).get(inspection_id)
    if not inspection:
        raise HTTPException(status_code=404, detail="Inspection not found")
    
    # If user is identified and is an inspector, ensure they have access
    if user and user.role == models.UserRole.inspector and inspection.inspector_id != user.id:
        raise HTTPException(status_code=403, detail="Forbidden")

    return inspection


@router.get("")
def list_reports(
    search: Optional[str] = Query(None, description="Search by inspection number or product name"),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
    db: Session = Depends(get_db),
    user: models.User = Depends(get_current_user),
):
    """List available inspection reports with search."""
    q = db.query(models.Inspection).filter(models.Inspection.status.in_([models.InspectionStatus.finalized, models.InspectionStatus.in_progress]))
    if user.role == models.UserRole.inspector:
        q = q.filter(models.Inspection.inspector_id == user.id)
    if search:
        pattern = f"%{search}%"
        q = q.join(models.Product, isouter=True).filter(
            (models.Inspection.inspection_number.ilike(pattern)) | (models.Product.name.ilike(pattern))
        )
    inspections = q.order_by(models.Inspection.created_at.desc()).offset(skip).limit(limit).all()
    
    return [
        {
            "inspection_id": i.id,
            "inspection_number": i.inspection_number,
            "product_name": i.product.name if i.product else None,
            "outcome": i.outcome.value if hasattr(i.outcome, "value") else str(i.outcome) if i.outcome else None,
            "created_at": i.created_at,
            "pdf_url": f"/reports/{i.id}/pdf",
            "docx_url": f"/reports/{i.id}/docx",
        }
        for i in inspections
    ]


@router.get("/{inspection_id}/pdf")
def download_pdf(
    inspection_id: str,
    token: Optional[str] = Query(None),
    authorization: Optional[str] = Header(None),
    db: Session = Depends(get_db),
):
    inspection = _verify_report_access(inspection_id, token, authorization, db)
    pdf_bytes = build_inspection_pdf(inspection)
    headers = {"Content-Disposition": f'inline; filename="{inspection.inspection_number}_report.pdf"'}
    return Response(content=pdf_bytes, media_type="application/pdf", headers=headers)


@router.get("/{inspection_id}/docx")
def download_docx(
    inspection_id: str,
    token: Optional[str] = Query(None),
    authorization: Optional[str] = Header(None),
    db: Session = Depends(get_db),
):
    inspection = _verify_report_access(inspection_id, token, authorization, db)
    docx_bytes = build_inspection_docx(inspection)
    headers = {
        "Content-Disposition": f'attachment; filename="{inspection.inspection_number}_report.docx"',
        "Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    }
    return Response(
        content=docx_bytes,
        media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        headers=headers,
    )
