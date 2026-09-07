from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

from app.config import settings

# Engine optimized for production cloud hosting (Render.com + Neon Serverless PostgreSQL)
engine_kwargs = {
    "pool_pre_ping": True,     # Recovers from dropped Neon idle connections automatically
    "pool_recycle": 300,       # Recycles connections every 5 minutes to prevent stale socket errors
}

if not settings.DATABASE_URL.startswith("sqlite"):
    engine_kwargs.update({
        "pool_size": 20,       # Supports up to 20 persistent concurrent connections
        "max_overflow": 40,   # Accommodates concurrent bursts up to 60 connections
        "pool_timeout": 60,   # Avoids connection timeout under simultaneous load
    })
else:
    engine_kwargs["connect_args"] = {"check_same_thread": False}

engine = create_engine(settings.DATABASE_URL, **engine_kwargs)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
