import random
import string
from datetime import datetime
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, Query
from sqlalchemy.orm import Session
from sqlalchemy import or_

from app import models, schemas
from app.database import get_db
from app.core.security import get_current_user, require_role
from app.core.storage import save_upload_file
from app.services.ocr_service import ocr_service
from app.services.compliance_service import compliance_service
from app.services.llm_service import llm_service
from app.rules.seed_rules import seed_default_rule_version
from app.core.cache import cache_engine

router = APIRouter(prefix="/inspections", tags=["inspections"])


def _new_inspection_number() -> str:
    suffix = "".join(random.choices(string.digits, k=6))
    return f"LMI-{datetime.utcnow().strftime('%Y%m')}-{suffix}"


def _log(db: Session, inspection_id: str, user_id: str, action: str, detail: str = ""):
    db.add(models.AuditLog(inspection_id=inspection_id, user_id=user_id, action=action, detail=detail))


@router.post("", response_model=schemas.InspectionOut)
def create_inspection(
    payload: schemas.InspectionCreate,
    db: Session = Depends(get_db),
    user: models.User = Depends(require_role("inspector", "admin")),
):
    product = models.Product(name=payload.product_name, barcode=payload.barcode)
    db.add(product)
    db.flush()

    rule_version = seed_default_rule_version(db)

    inspection = models.Inspection(
        inspection_number=_new_inspection_number(),
        inspector_id=user.id,
        product_id=product.id,
        status=models.InspectionStatus.in_progress,
        location_note=payload.location_note,
        notes=payload.notes,
        rule_version_id=rule_version.id,
    )
    db.add(inspection)
    db.flush()
    _log(db, inspection.id, user.id, "CREATED", f"Inspection {inspection.inspection_number} created")
    db.commit()
    db.refresh(inspection)
    cache_engine.invalidate(r"^dashboard:")
    return inspection


@router.get("", response_model=list[schemas.InspectionOut])
def list_inspections(
    status: Optional[str] = Query(None, description="Filter by status (in_progress, finalized)"),
    outcome: Optional[str] = Query(None, description="Filter by outcome (compliant, non_compliant, etc.)"),
    search: Optional[str] = Query(None, description="Search by inspection number, product name, or barcode"),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
    db: Session = Depends(get_db),
    user: models.User = Depends(get_current_user),
):
    q = db.query(models.Inspection).join(models.Product, isouter=True)
    if user.role == models.UserRole.inspector:
        q = q.filter(models.Inspection.inspector_id == user.id)

    if status:
        q = q.filter(models.Inspection.status == status)
    if outcome:
        q = q.filter(models.Inspection.outcome == outcome)
    if search:
        pattern = f"%{search}%"
        q = q.filter(
            or_(
                models.Inspection.inspection_number.ilike(pattern),
                models.Product.name.ilike(pattern),
                models.Product.barcode.ilike(pattern),
            )
        )

    return q.order_by(models.Inspection.created_at.desc()).offset(skip).limit(limit).all()


@router.post("/quick-scan")
async def quick_scan_commodity(
    file: UploadFile = File(...),
):
    """Instant AI Legal Metrology packaging scanner.
    Analyzes an uploaded photo or webcam frame against Rule 6 of the Legal Metrology (PC) Rules, 2011.
    Rejects non-commodity images (e.g., animals, scenery, random objects) and extracts authentic declarations.
    """
    contents = await file.read()
    if not contents:
        raise HTTPException(status_code=400, detail="Empty image file provided")

    mime = file.content_type or "image/jpeg"
    result = llm_service.audit_packaged_commodity(contents, mime)
    return result


@router.get("/{inspection_id}", response_model=schemas.InspectionDetailOut)
def get_inspection(inspection_id: str, db: Session = Depends(get_db), user: models.User = Depends(get_current_user)):
    inspection = db.query(models.Inspection).get(inspection_id)
    if not inspection:
        raise HTTPException(status_code=404, detail="Inspection not found")
    return inspection


@router.post("/{inspection_id}/images", response_model=schemas.ImageOut)
def upload_image(
    inspection_id: str,
    surface_label: str = Form("front"),
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    user: models.User = Depends(require_role("inspector", "admin")),
):
    inspection = db.query(models.Inspection).get(inspection_id)
    if not inspection:
        raise HTTPException(status_code=404, detail="Inspection not found")

    path = save_upload_file(file, inspection_id)
    image = models.InspectionImage(inspection_id=inspection_id, file_path=path, surface_label=surface_label)
    db.add(image)
    _log(db, inspection_id, user.id, "IMAGE_UPLOADED", path)
    db.commit()
    db.refresh(image)
    return image


@router.post("/{inspection_id}/analyze", response_model=schemas.InspectionDetailOut)
def analyze_inspection(
    inspection_id: str,
    db: Session = Depends(get_db),
    user: models.User = Depends(require_role("inspector", "admin")),
):
    """Runs OCR + quality assessment + field extraction on all images, evaluates rules,
    records violations, and computes the overall outcome."""
    inspection = db.query(models.Inspection).get(inspection_id)
    if not inspection:
        raise HTTPException(status_code=404, detail="Inspection not found")
    if not inspection.images:
        raise HTTPException(status_code=400, detail="Upload at least one image before analyzing")

    # Clear prior run
    db.query(models.Declaration).filter(models.Declaration.inspection_id == inspection_id).delete()
    db.query(models.Violation).filter(models.Violation.inspection_id == inspection_id).delete()

    all_declarations: list[models.Declaration] = []
    for image in inspection.images:
        try:
            ocr_result, extracted_fields, quality_info = ocr_service.process_image(image.file_path)
        except Exception as exc:
            raise HTTPException(status_code=500, detail=f"OCR processing failed on image {image.id}: {exc}")

        image.ocr_raw_text = ocr_result.raw_text
        image.ocr_boxes_json = ocr_result.boxes

        for f in extracted_fields:
            # Keep highest-confidence extraction per field across images
            existing = next((d for d in all_declarations if d.field_key == f.field_key), None)
            if existing and existing.confidence >= f.confidence:
                continue
            if existing:
                all_declarations.remove(existing)
            decl = models.Declaration(
                inspection_id=inspection_id,
                image_id=image.id,
                field_key=f.field_key,
                field_label=f.field_label,
                raw_value=f.raw_value,
                normalized_value=f.normalized_value,
                unit=f.unit,
                confidence=f.confidence,
                evidence_box=f.evidence_box,
                review_status=(
                    models.ReviewStatus.auto_verified if f.confidence >= 75
                    else models.ReviewStatus.requires_review
                ),
            )
            all_declarations.append(decl)

    for d in all_declarations:
        db.add(d)
    db.flush()

    rule_version = db.query(models.RuleVersion).get(inspection.rule_version_id)
    results, overall = compliance_service.validate_inspection(rule_version.rules, all_declarations)

    for r in results:
        db.add(models.Violation(
            inspection_id=inspection_id,
            rule_id=r.rule.id,
            declaration_id=r.declaration.id if r.declaration else None,
            result=r.outcome,
            explanation=r.explanation,
            evidence_box=r.declaration.evidence_box if r.declaration else None,
        ))

    inspection.outcome = overall
    inspection.status = models.InspectionStatus.in_progress
    _log(db, inspection_id, user.id, "ANALYZED", f"Outcome: {overall}")
    db.commit()
    db.refresh(inspection)
    return inspection


@router.patch("/declarations/{declaration_id}", response_model=schemas.DeclarationOut)
def edit_declaration(
    declaration_id: str,
    payload: schemas.DeclarationEdit,
    db: Session = Depends(get_db),
    user: models.User = Depends(require_role("inspector", "admin")),
):
    decl = db.query(models.Declaration).get(declaration_id)
    if not decl:
        raise HTTPException(status_code=404, detail="Declaration not found")
    decl.normalized_value = payload.normalized_value
    decl.review_status = models.ReviewStatus.reviewed_corrected
    decl.edited_by_user_id = user.id
    decl.edited_at = datetime.utcnow()
    decl.confidence = max(decl.confidence, 90.0)
    _log(db, decl.inspection_id, user.id, "FIELD_EDITED", f"{decl.field_key} -> {payload.normalized_value}")
    db.commit()
    db.refresh(decl)
    return decl


@router.post("/{inspection_id}/recalculate", response_model=schemas.InspectionDetailOut)
def recalculate(
    inspection_id: str,
    db: Session = Depends(get_db),
    user: models.User = Depends(require_role("inspector", "admin")),
):
    """Re-run the rule engine against current declarations without re-running OCR."""
    inspection = db.query(models.Inspection).get(inspection_id)
    if not inspection:
        raise HTTPException(status_code=404, detail="Inspection not found")

    db.query(models.Violation).filter(models.Violation.inspection_id == inspection_id).delete()

    rule_version = db.query(models.RuleVersion).get(inspection.rule_version_id)
    results, overall = compliance_service.validate_inspection(rule_version.rules, inspection.declarations)

    for r in results:
        db.add(models.Violation(
            inspection_id=inspection_id,
            rule_id=r.rule.id,
            declaration_id=r.declaration.id if r.declaration else None,
            result=r.outcome,
            explanation=r.explanation,
            evidence_box=r.declaration.evidence_box if r.declaration else None,
        ))

    inspection.outcome = overall
    _log(db, inspection_id, user.id, "RECALCULATED", f"Outcome: {overall}")
    db.commit()
    db.refresh(inspection)
    return inspection


@router.post("/{inspection_id}/finalize", response_model=schemas.InspectionOut)
def finalize_inspection(
    inspection_id: str,
    db: Session = Depends(get_db),
    user: models.User = Depends(require_role("inspector", "admin")),
):
    inspection = db.query(models.Inspection).get(inspection_id)
    if not inspection:
        raise HTTPException(status_code=404, detail="Inspection not found")
    if not inspection.outcome:
        raise HTTPException(status_code=400, detail="Run analysis before finalizing")

    inspection.status = models.InspectionStatus.finalized
    inspection.finalized_at = datetime.utcnow()
    _log(db, inspection_id, user.id, "FINALIZED", f"Final outcome: {inspection.outcome}")
    db.commit()
    db.refresh(inspection)
    cache_engine.invalidate(r"^dashboard:")
    return inspection
