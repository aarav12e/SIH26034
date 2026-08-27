from fastapi import APIRouter, Depends, Response
from sqlalchemy.orm import Session

from app import models, schemas
from app.database import get_db
from app.core.security import get_current_user
from app.core.cache import cache_engine

router = APIRouter(prefix="/rules", tags=["rules"])


@router.get("/versions", response_model=list[schemas.RuleVersionOut])
def list_rule_versions(
    response: Response,
    db: Session = Depends(get_db),
    user: models.User = Depends(get_current_user),
):
    # Set client-side and CDN caching headers (300 seconds = 5 minutes)
    response.headers["Cache-Control"] = "public, max-age=300, stale-while-revalidate=60"
    
    cache_key = "rules:versions:all"
    cached_data = cache_engine.get(cache_key)
    if cached_data is not None:
        return cached_data

    data = db.query(models.RuleVersion).order_by(models.RuleVersion.effective_from.desc()).all()
    cache_engine.set(cache_key, data, ttl=300)
    return data


@router.get("/versions/{version_id}", response_model=schemas.RuleVersionOut)
def get_rule_version(
    version_id: str,
    response: Response,
    db: Session = Depends(get_db),
    user: models.User = Depends(get_current_user),
):
    response.headers["Cache-Control"] = "public, max-age=300"
    cache_key = f"rules:version:{version_id}"
    cached_data = cache_engine.get(cache_key)
    if cached_data is not None:
        return cached_data

    data = db.query(models.RuleVersion).get(version_id)
    if data:
        cache_engine.set(cache_key, data, ttl=300)
    return data
