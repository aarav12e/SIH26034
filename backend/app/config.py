"""
Central configuration for NirikshanAI backend.
Optimized for deployment on Render.com with Vercel frontend and Expo mobile clients.
"""
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    DATABASE_URL: str

    JWT_SECRET_KEY: str = "dev-secret-change-me-for-production"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 480

    CLOUDINARY_CLOUD_NAME: str = ""
    CLOUDINARY_API_KEY: str = ""
    CLOUDINARY_API_SECRET: str = ""

    GEMINI_API_KEY: str = ""
    OPENAI_API_KEY: str = ""

    ENV: str = "development"
    PORT: int = 8000
    CORS_ORIGINS: str = "*"

    UPLOAD_DIR: str = "/tmp/uploads" if False else "uploads"
    REPORTS_DIR: str = "reports_out"

    @property
    def cors_origin_list(self) -> list[str]:
        if not self.CORS_ORIGINS or self.CORS_ORIGINS.strip() == "*":
            return ["*"]
        return [o.strip() for o in self.CORS_ORIGINS.split(",") if o.strip()]


settings = Settings()

if not settings.DATABASE_URL.startswith("postgresql+psycopg://"):
    raise RuntimeError(
        "DATABASE_URL must be a Neon PostgreSQL URL using the psycopg driver. "
        "Local SQLite databases are disabled."
    )
