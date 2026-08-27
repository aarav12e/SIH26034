"""
Products router — PRD §19 "Search previous products"
Optimized with high-speed in-memory TTL caching for instant barcode scanning.
"""
from fastapi import APIRouter, Depends, HTTPException, Query, Response
from sqlalchemy.orm import Session
from sqlalchemy import or_, func

from app import models, schemas
from app.database import get_db
from app.core.security import get_current_user
from app.core.cache import cache_engine

router = APIRouter(prefix="/products", tags=["products"])


@router.get("", response_model=list[schemas.ProductOut])
def list_products(
    search: str = Query("", description="Fuzzy search by name, barcode, or manufacturer"),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
    db: Session = Depends(get_db),
    user: models.User = Depends(get_current_user),
):
    q = db.query(models.Product)
    if search.strip():
        pattern = f"%{search.strip()}%"
        q = q.filter(
            or_(
                func.lower(models.Product.name).like(func.lower(pattern)),
                func.lower(models.Product.barcode).like(func.lower(pattern)),
                func.lower(models.Product.manufacturer_declared).like(func.lower(pattern)),
            )
        )
    return q.order_by(models.Product.name).offset(skip).limit(limit).all()


@router.get("/by-barcode/{barcode}", response_model=schemas.ProductOut)
def get_product_by_barcode(
    barcode: str,
    response: Response,
    db: Session = Depends(get_db),
    user: models.User = Depends(get_current_user),
):
    response.headers["Cache-Control"] = "public, max-age=600"
    cache_key = f"products:barcode:{barcode}"
    cached_val = cache_engine.get(cache_key)
    if cached_val is not None:
        return cached_val

    product = db.query(models.Product).filter(models.Product.barcode == barcode).first()
    if not product:
        raise HTTPException(status_code=404, detail="No product found with that barcode.")
    cache_engine.set(cache_key, product, ttl=600)
    return product


@router.get("/{product_id}", response_model=schemas.ProductOut)
def get_product(
    product_id: str,
    db: Session = Depends(get_db),
    user: models.User = Depends(get_current_user),
):
    product = db.query(models.Product).get(product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found.")
    return product


@router.get("/{product_id}/inspections", response_model=list[schemas.InspectionOut])
def product_inspections(
    product_id: str,
    db: Session = Depends(get_db),
    user: models.User = Depends(get_current_user),
):
    product = db.query(models.Product).get(product_id)
    if not product:
        raise HTTPException(status_code=404, detail="Product not found.")
    return (
        db.query(models.Inspection)
        .filter(models.Inspection.product_id == product_id)
        .order_by(models.Inspection.created_at.desc())
        .all()
    )
