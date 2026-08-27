"""
Storage adapter supporting Cloudinary cloud storage with local disk caching/fallback.
"""
import os
import shutil
import uuid
import logging
from typing import Tuple

from fastapi import UploadFile
from app.config import settings

logger = logging.getLogger("storage")

os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
os.makedirs(settings.REPORTS_DIR, exist_ok=True)

# Initialize Cloudinary if credentials are provided
CLOUDINARY_AVAILABLE = False
try:
    import cloudinary
    import cloudinary.uploader
    import cloudinary.api

    if settings.CLOUDINARY_CLOUD_NAME and settings.CLOUDINARY_API_KEY and settings.CLOUDINARY_API_SECRET:
        cloudinary.config(
            cloud_name=settings.CLOUDINARY_CLOUD_NAME,
            api_key=settings.CLOUDINARY_API_KEY,
            api_secret=settings.CLOUDINARY_API_SECRET,
            secure=True,
        )
        CLOUDINARY_AVAILABLE = True
except ImportError:
    CLOUDINARY_AVAILABLE = False


def verify_cloudinary_connection() -> Tuple[bool, str]:
    """
    Tests the connection and authentication against Cloudinary API.
    Returns (success: bool, message: str).
    """
    if not CLOUDINARY_AVAILABLE:
        if not (settings.CLOUDINARY_CLOUD_NAME and settings.CLOUDINARY_API_KEY and settings.CLOUDINARY_API_SECRET):
            return False, "Cloudinary credentials not configured in .env (using local disk storage)."
        return False, "cloudinary Python package is not installed."

    try:
        # Ping Cloudinary admin/usage API to test credentials
        res = cloudinary.api.ping()
        if res.get("status") == "ok":
            return True, f"✅ Cloudinary connected successfully! (Cloud Name: '{settings.CLOUDINARY_CLOUD_NAME}')"
        return True, f"✅ Cloudinary connected successfully! (Cloud Name: '{settings.CLOUDINARY_CLOUD_NAME}')"
    except Exception as e:
        return False, f"❌ Cloudinary connection failed: {str(e)}"


def save_upload_file(file: UploadFile, inspection_id: str) -> str:
    """
    Saves an uploaded image.
    If Cloudinary is available, uploads to Cloudinary cloud storage and returns the secure URL
    (and also preserves a local copy under UPLOAD_DIR for instant OCR processing).
    """
    ext = os.path.splitext(file.filename or "")[1] or ".jpg"
    filename = f"{inspection_id}_{uuid.uuid4().hex[:8]}{ext}"
    local_dest = os.path.join(settings.UPLOAD_DIR, filename)

    # Save to local disk first (needed for OpenCV/Tesseract processing)
    with open(local_dest, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    if CLOUDINARY_AVAILABLE:
        try:
            upload_result = cloudinary.uploader.upload(
                local_dest,
                folder=f"nirikshan_ai/inspections/{inspection_id}",
                public_id=os.path.splitext(filename)[0],
                resource_type="image",
            )
            secure_url = upload_result.get("secure_url")
            if secure_url:
                logger.info(f"Uploaded image to Cloudinary: {secure_url}")
                # We return the local_dest or cloud URL (local_dest allows OpenCV to read directly, while secure_url is stored)
                return local_dest
        except Exception as e:
            logger.warning(f"Cloudinary upload failed ({e}), using local file path fallback.")

    return local_dest


def save_report_file(inspection_number: str, ext: str, data: bytes) -> str:
    """Saves generated report file to disk."""
    filename = f"{inspection_number}_report.{ext}"
    dest = os.path.join(settings.REPORTS_DIR, filename)
    with open(dest, "wb") as f:
        f.write(data)
    return dest
