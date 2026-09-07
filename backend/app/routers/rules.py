from fastapi import APIRouter, Depends, Response, HTTPException
from sqlalchemy.orm import Session
from typing import Optional

from app import models, schemas
from app.database import get_db
from app.core.cache import cache_engine
from app.rules.seed_rules import seed_default_rule_version

router = APIRouter(prefix="/rules", tags=["rules"])


@router.get("/latest", response_model=schemas.RuleVersionOut)
@router.get("", response_model=schemas.RuleVersionOut)
def get_latest_rule_version(
    response: Response,
    db: Session = Depends(get_db),
):
    # Set client-side and CDN caching headers (5 minutes)
    response.headers["Cache-Control"] = "public, max-age=300, stale-while-revalidate=60"
    cache_key = "rules:version:latest"
    cached_data = cache_engine.get(cache_key)
    if cached_data is not None:
        return cached_data

    version = (
        db.query(models.RuleVersion)
        .order_by(models.RuleVersion.effective_from.desc())
        .first()
    )
    if not version:
        version = seed_default_rule_version(db)

    if version:
        cache_engine.set(cache_key, version, ttl=300)
        return version

    raise HTTPException(status_code=404, detail="No statutory rule version catalog found")


@router.get("/versions", response_model=list[schemas.RuleVersionOut])
def list_rule_versions(
    response: Response,
    db: Session = Depends(get_db),
):
    # Set client-side and CDN caching headers (300 seconds = 5 minutes)
    response.headers["Cache-Control"] = "public, max-age=300, stale-while-revalidate=60"
    
    cache_key = "rules:versions:all"
    cached_data = cache_engine.get(cache_key)
    if cached_data is not None:
        return cached_data

    data = db.query(models.RuleVersion).order_by(models.RuleVersion.effective_from.desc()).all()
    if not data:
        seed_default_rule_version(db)
        data = db.query(models.RuleVersion).order_by(models.RuleVersion.effective_from.desc()).all()

    cache_engine.set(cache_key, data, ttl=300)
    return data


@router.get("/versions/{version_id}", response_model=schemas.RuleVersionOut)
def get_rule_version(
    version_id: str,
    response: Response,
    db: Session = Depends(get_db),
):
    response.headers["Cache-Control"] = "public, max-age=300"
    cache_key = f"rules:version:{version_id}"
    cached_data = cache_engine.get(cache_key)
    if cached_data is not None:
        return cached_data

    data = db.query(models.RuleVersion).get(version_id)
    if not data:
        raise HTTPException(status_code=404, detail="Rule version not found")

    cache_engine.set(cache_key, data, ttl=300)
    return data
