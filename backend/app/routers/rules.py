from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app import models, schemas
from app.database import get_db
from app.core.security import get_current_user

router = APIRouter(prefix="/rules", tags=["rules"])


@router.get("/versions", response_model=list[schemas.RuleVersionOut])
def list_rule_versions(db: Session = Depends(get_db), user: models.User = Depends(get_current_user)):
    return db.query(models.RuleVersion).order_by(models.RuleVersion.effective_from.desc()).all()


@router.get("/versions/{version_id}", response_model=schemas.RuleVersionOut)
def get_rule_version(version_id: str, db: Session = Depends(get_db), user: models.User = Depends(get_current_user)):
    return db.query(models.RuleVersion).get(version_id)
