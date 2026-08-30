import enum
import uuid
from datetime import datetime, date

from sqlalchemy import (
    Column, String, Integer, Float, Boolean, DateTime, Date, ForeignKey,
    Text, Enum as SAEnum, JSON
)
from sqlalchemy.orm import relationship

from app.database import Base


def gen_uuid() -> str:
    return str(uuid.uuid4())


class UserRole(str, enum.Enum):
    admin = "admin"
    inspector = "inspector"
    consumer = "consumer"


class InspectionStatus(str, enum.Enum):
    draft = "draft"
    in_progress = "in_progress"
    submitted = "submitted"
    finalized = "finalized"
    reopened = "reopened"


class ReviewStatus(str, enum.Enum):
    auto_verified = "auto_verified"
    requires_review = "requires_review"
    reviewed_confirmed = "reviewed_confirmed"
    reviewed_corrected = "reviewed_corrected"


class ComplianceOutcome(str, enum.Enum):
    compliant = "compliant"
    non_compliant = "non_compliant"
    partially_compliant = "partially_compliant"
    inconclusive = "inconclusive"


class User(Base):
    __tablename__ = "users"

    id = Column(String, primary_key=True, default=gen_uuid)
    external_subject = Column(String, unique=True, nullable=True)  # firebase uid slot
    email = Column(String, unique=True, nullable=False, index=True)
    full_name = Column(String, nullable=False)
    hashed_password = Column(String, nullable=False)
    role = Column(SAEnum(UserRole), nullable=False, default=UserRole.inspector)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    inspections = relationship("Inspection", back_populates="inspector")


class Product(Base):
    __tablename__ = "products"

    id = Column(String, primary_key=True, default=gen_uuid)
    name = Column(String, nullable=False)
    barcode = Column(String, index=True, nullable=True)
    manufacturer_declared = Column(String, nullable=True)
    category = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    inspections = relationship("Inspection", back_populates="product")


class Inspection(Base):
    __tablename__ = "inspections"

    id = Column(String, primary_key=True, default=gen_uuid)
    inspection_number = Column(String, unique=True, index=True, nullable=False)
    inspector_id = Column(String, ForeignKey("users.id"), nullable=False)
    product_id = Column(String, ForeignKey("products.id"), nullable=True)

    status = Column(SAEnum(InspectionStatus), default=InspectionStatus.draft)
    outcome = Column(SAEnum(ComplianceOutcome), nullable=True)

    location_note = Column(String, nullable=True)
    notes = Column(Text, nullable=True)

    geo_lat = Column(Float, nullable=True)
    geo_lng = Column(Float, nullable=True)
    geo_address = Column(String, nullable=True)
    source_type = Column(String, default="physical_label", nullable=True)
    source_url = Column(String, nullable=True)
    notice_dispatched_at = Column(DateTime, nullable=True)
    notice_recipient = Column(String, nullable=True)

    rule_version_id = Column(String, ForeignKey("rule_versions.id"), nullable=True)

    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    finalized_at = Column(DateTime, nullable=True)

    inspector = relationship("User", back_populates="inspections")
    product = relationship("Product", back_populates="inspections")
    images = relationship("InspectionImage", back_populates="inspection", cascade="all, delete-orphan")
    declarations = relationship("Declaration", back_populates="inspection", cascade="all, delete-orphan")
    violations = relationship("Violation", back_populates="inspection", cascade="all, delete-orphan")
    audit_logs = relationship("AuditLog", back_populates="inspection", cascade="all, delete-orphan")


class InspectionImage(Base):
    __tablename__ = "inspection_images"

    id = Column(String, primary_key=True, default=gen_uuid)
    inspection_id = Column(String, ForeignKey("inspections.id"), nullable=False)
    file_path = Column(String, nullable=False)  # local path or cloud URL
    surface_label = Column(String, nullable=True)  # e.g. "front", "back"
    ocr_raw_text = Column(Text, nullable=True)
    ocr_boxes_json = Column(JSON, nullable=True)  # list of {text, x,y,w,h, confidence}
    uploaded_at = Column(DateTime, default=datetime.utcnow)

    inspection = relationship("Inspection", back_populates="images")


class Declaration(Base):
    """A single normalized extracted field, e.g. MRP, net_quantity, manufacturer_name."""
    __tablename__ = "declarations"

    id = Column(String, primary_key=True, default=gen_uuid)
    inspection_id = Column(String, ForeignKey("inspections.id"), nullable=False)
    image_id = Column(String, ForeignKey("inspection_images.id"), nullable=True)

    field_key = Column(String, nullable=False)  # e.g. "mrp", "net_quantity", "manufacturer_name"
    field_label = Column(String, nullable=False)
    raw_value = Column(String, nullable=True)      # as OCR'd
    normalized_value = Column(String, nullable=True)  # cleaned/typed
    unit = Column(String, nullable=True)

    confidence = Column(Float, default=0.0)
    evidence_box = Column(JSON, nullable=True)  # {x,y,w,h} on the source image
    review_status = Column(SAEnum(ReviewStatus), default=ReviewStatus.requires_review)

    edited_by_user_id = Column(String, ForeignKey("users.id"), nullable=True)
    edited_at = Column(DateTime, nullable=True)

    inspection = relationship("Inspection", back_populates="declarations")


class RuleVersion(Base):
    """A published snapshot of the rule set, so inspections can pin to a version."""
    __tablename__ = "rule_versions"

    id = Column(String, primary_key=True, default=gen_uuid)
    version_label = Column(String, nullable=False)  # e.g. "LM-PC-2011-r2025"
    effective_from = Column(Date, nullable=False)
    effective_to = Column(Date, nullable=True)
    is_published = Column(Boolean, default=False)
    source_document = Column(String, nullable=False)
    source_url = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    rules = relationship("Rule", back_populates="rule_version", cascade="all, delete-orphan")


class Rule(Base):
    __tablename__ = "rules"

    id = Column(String, primary_key=True, default=gen_uuid)
    rule_version_id = Column(String, ForeignKey("rule_versions.id"), nullable=False)

    code = Column(String, nullable=False)  # e.g. "MRP_PRESENT"
    title = Column(String, nullable=False)
    section_reference = Column(String, nullable=False)  # e.g. "Rule 6(1)(e)"
    description = Column(Text, nullable=False)
    applicability_condition = Column(String, nullable=True)  # e.g. "always" / "if imported"
    field_key = Column(String, nullable=False)  # which declaration field this checks
    test_logic = Column(String, nullable=False)  # e.g. "not_empty" / "regex:^\\d+(\\.\\d+)?$" / "min_font_mm:1.5"
    severity = Column(String, default="major")  # major / minor

    rule_version = relationship("RuleVersion", back_populates="rules")


class Violation(Base):
    __tablename__ = "violations"

    id = Column(String, primary_key=True, default=gen_uuid)
    inspection_id = Column(String, ForeignKey("inspections.id"), nullable=False)
    rule_id = Column(String, ForeignKey("rules.id"), nullable=False)
    declaration_id = Column(String, ForeignKey("declarations.id"), nullable=True)

    result = Column(SAEnum(ComplianceOutcome), nullable=False)
    explanation = Column(Text, nullable=False)
    evidence_box = Column(JSON, nullable=True)
    reviewed = Column(Boolean, default=False)

    created_at = Column(DateTime, default=datetime.utcnow)

    inspection = relationship("Inspection", back_populates="violations")


class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(String, primary_key=True, default=gen_uuid)
    inspection_id = Column(String, ForeignKey("inspections.id"), nullable=True)
    user_id = Column(String, ForeignKey("users.id"), nullable=True)
    action = Column(String, nullable=False)  # e.g. "FIELD_EDITED", "FINALIZED"
    detail = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    inspection = relationship("Inspection", back_populates="audit_logs")
