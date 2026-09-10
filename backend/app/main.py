from dotenv import load_dotenv
load_dotenv()

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy import text
import logging

from app.config import settings
from app.database import Base, engine, SessionLocal
from app.routers import auth, inspections, rules, reports, dashboard, products, violations
from app.rules.seed_rules import seed_default_rule_version
from app.core.security import hash_password
from app.core.storage import verify_cloudinary_connection
from app import models

logger = logging.getLogger("nirikshan")

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="NirikshanAI",
    description="Legal Metrology AI Inspection & Compliance Platform — Department of Consumer Affairs Backend API",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# 1. GZip Compression Middleware (compresses responses > 1KB to save mobile/web bandwidth)
app.add_middleware(GZipMiddleware, minimum_size=1000)

# 2. CORS Middleware optimized for Vercel, Expo Mobile & Local Development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"] if settings.cors_origin_list == ["*"] else settings.cors_origin_list,
    allow_origin_regex=r"https://.*\.vercel\.app" if settings.cors_origin_list != ["*"] else None,
    allow_credentials=True if settings.cors_origin_list != ["*"] else False,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["Content-Disposition"],
)

# 3. Register Routers
app.include_router(auth.router)
app.include_router(inspections.router)
app.include_router(products.router)
app.include_router(violations.router)
app.include_router(rules.router)
app.include_router(reports.router)
app.include_router(dashboard.router)


@app.on_event("startup")
def on_startup():
    # 1. Verify Cloudinary Storage Connection
    ok, msg = verify_cloudinary_connection()
    print(msg)

    # 2. Verify Database Connection & Seed Initial State
    db = SessionLocal()
    try:
        db.execute(text("SELECT 1"))
        print("Online Neon PostgreSQL database connected successfully.")
        seed_default_rule_version(db)

        # Seed default accounts
        accounts = [
            ("admin@nirikshan.ai", "Department Administrator", "admin123", models.UserRole.admin),
            ("inspector@nirikshan.ai", "Authorized Legal Metrology Officer", "inspector123", models.UserRole.inspector),
            ("consumer@nirikshan.ai", "Consumer Public User", "consumer123", models.UserRole.consumer),
            ("admin@lminspect.app", "Department Administrator", "admin123", models.UserRole.admin),
            ("inspector@lminspect.app", "Authorized Legal Metrology Officer", "inspector123", models.UserRole.inspector),
            ("consumer@lminspect.app", "Consumer Public User", "consumer123", models.UserRole.consumer),
        ]
        for email, name, pwd, role in accounts:
            if not db.query(models.User).filter(models.User.email == email).first():
                db.add(models.User(
                    email=email,
                    full_name=name,
                    hashed_password=hash_password(pwd),
                    role=role,
                ))
        db.commit()
    except Exception as e:
        logger.error(f"Startup database initialization warning: {e}")
    finally:
        db.close()


@app.api_route("/", methods=["GET", "HEAD"])
def root():
    return {
        "name": "NirikshanAI backend",
        "status": "ok",
        "version": "1.0.0",
        "docs": "/docs",
        "cloud_storage": "Cloudinary Active" if settings.CLOUDINARY_CLOUD_NAME else "Local Disk",
    }


@app.api_route("/health", methods=["GET", "HEAD"])
def health():
    ok, msg = verify_cloudinary_connection()
    return {
        "status": "healthy",
        "cloudinary": {
            "connected": ok,
            "message": msg,
            "cloud_name": settings.CLOUDINARY_CLOUD_NAME,
        },
        "database": "connected",
    }
