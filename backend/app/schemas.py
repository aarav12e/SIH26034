from datetime import datetime, date
from typing import Optional, Any

from pydantic import BaseModel, EmailStr


# ---------- Auth ----------

class UserCreate(BaseModel):
    email: EmailStr
    full_name: str
    password: str
    role: str = "inspector"


class UserOut(BaseModel):
    id: str
    email: str
    full_name: str
    role: str
    is_active: bool

    class Config:
        from_attributes = True


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


# ---------- Products / Inspections ----------

class ProductCreate(BaseModel):
    name: str
    barcode: Optional[str] = None
    manufacturer_declared: Optional[str] = None
    category: Optional[str] = None


class ProductOut(ProductCreate):
    id: str

    class Config:
        from_attributes = True


class InspectionCreate(BaseModel):
    product_name: str
    barcode: Optional[str] = None
    location_note: Optional[str] = None
    notes: Optional[str] = None


class InspectionOut(BaseModel):
    id: str
    inspection_number: str
    status: str
    outcome: Optional[str]
    location_note: Optional[str]
    notes: Optional[str]
    geo_lat: Optional[float] = None
    geo_lng: Optional[float] = None
    geo_address: Optional[str] = None
    source_type: Optional[str] = "physical_label"
    source_url: Optional[str] = None
    notice_dispatched_at: Optional[datetime] = None
    notice_recipient: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    finalized_at: Optional[datetime]
    product: Optional[ProductOut]

    class Config:
        from_attributes = True


class AuditUrlRequest(BaseModel):
    url: str


class DispatchNoticeRequest(BaseModel):
    recipient_email: str
    recipient_phone: Optional[str] = None
    subject: Optional[str] = None
    custom_message: Optional[str] = None


class DeclarationOut(BaseModel):
    id: str
    field_key: str
    field_label: str
    raw_value: Optional[str]
    normalized_value: Optional[str]
    unit: Optional[str]
    confidence: float
    evidence_box: Optional[Any]
    review_status: str
    image_id: Optional[str]

    class Config:
        from_attributes = True


class DeclarationEdit(BaseModel):
    normalized_value: str


class ViolationOut(BaseModel):
    id: str
    rule_id: str
    result: str
    explanation: str
    evidence_box: Optional[Any]
    reviewed: bool

    class Config:
        from_attributes = True


class ImageOut(BaseModel):
    id: str
    file_path: str
    surface_label: Optional[str]
    ocr_raw_text: Optional[str]

    class Config:
        from_attributes = True


class InspectionDetailOut(InspectionOut):
    images: list[ImageOut] = []
    declarations: list[DeclarationOut] = []
    violations: list[ViolationOut] = []


# ---------- Rules ----------

class RuleOut(BaseModel):
    id: str
    code: str
    title: str
    section_reference: str
    description: str
    applicability_condition: Optional[str]
    field_key: str
    test_logic: str
    severity: str

    class Config:
        from_attributes = True


class RuleVersionOut(BaseModel):
    id: str
    version_label: str
    effective_from: date
    effective_to: Optional[date]
    is_published: bool
    source_document: str
    source_url: Optional[str]
    rules: list[RuleOut] = []

    class Config:
        from_attributes = True


# ---------- Dashboard ----------

class DashboardStats(BaseModel):
    total_inspections: int
    compliant: int
    non_compliant: int
    partially_compliant: int
    inconclusive: int
    pending_review: int
