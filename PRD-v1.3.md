# Legal Metrology AI Inspection Platform — Product Requirements Document

**Project title:** Software System to Check Compliance of Packaged Commodities under the Legal Metrology (Packaged Commodities) Rules, 2011 by Scanning Products, Images and Labels

**Product name (working):** LM-Inspect AI

**Document version:** 1.0
**Date:** 27 August 2026
**Audience:** SIH 2026 coding team, coding agents, architects, UI/UX, AI/ML, backend, QA, deployment

---

## 1. Executive Summary

LM-Inspect AI is a government-oriented Legal Metrology compliance and inspection platform with three user roles and two client applications. It consists of:

1. **Mobile App** for field inspectors to authenticate, create inspections, capture product images, scan barcodes, upload evidence, review AI findings, and generate/store inspection reports.
2. **Web Application** for administrators to monitor inspections, search products and cases, review violations, manage users, maintain the versioned legal-rule repository, inspect analytics, and access reports; the same web application also exposes a restricted public/consumer product-check experience.
3. **Single FastAPI backend** serving both clients.
4. **PostgreSQL** as the system of record.
5. **Cloudinary** for product/inspection images, evidence crops, thumbnails and report assets; Neon provides the managed PostgreSQL database for structured application data.
6. **AI pipeline** using image preprocessing, OCR, optional vision-language model assistance, and structured extraction.
7. **Deterministic rule engine** that evaluates structured declarations against versioned Legal Metrology requirements.
8. **Evidence and audit layer** so each finding can be traced to an image region, extracted value, rule/version, confidence, and review status.

Core principle:

> **AI detects and extracts. Rules decide. Humans review when evidence is insufficient.**

The product must never represent an LLM output alone as an official legal determination.

---

## 2. Problem Statement

Manual inspection of packaged commodities is repetitive, slow, and difficult to scale across large numbers of products and e-commerce listings. An inspector may need to inspect multiple package surfaces, locate declarations, verify values, assess readability/placement, compare against applicable requirements, record evidence, and generate reports.

The proposed system reduces inspection effort by automating the repetitive parts while keeping the legal decision traceable and reviewable.

---

## 3. Legal / Source-of-Truth Policy

### 3.1 Authoritative sources

The system's legal knowledge base must be populated and maintained from official Department of Consumer Affairs / Government of India sources.

Primary source:
- Department of Consumer Affairs — The Legal Metrology Act and rules page: https://consumeraffairs.gov.in/pages/legal-metrology-act

The Department page currently lists the base Legal Metrology (Packaged Commodities) Rules, 2011 plus multiple amendments, including 2022, 2023, 2025 and 2026 entries. Therefore the implementation must support rule versions and effective dates.

Reference compilation:
- Department of Consumer Affairs, "Book on Legal Metrology (Packaged Commodities) Rules, 2011 with all amendments": https://consumeraffairs.gov.in/public/upload/admin/cmsfiles/whatsnews/Book_on_Legal_Metrology_Packaged_Commodities_Rules%2C2011_with_all_amendments_whatsnews.pdf

### 3.2 Legal safety requirements

- Do not train or prompt an LLM to invent legal rules.
- Do not hard-code a static list of requirements without source references.
- Every compliance rule must have source document, rule/section identifier, version, effective-from date, effective-to date when applicable, applicability condition, and test logic.
- If the system cannot establish a legal conclusion because the image is insufficient or a condition is ambiguous, return **INCONCLUSIVE / REQUIRES REVIEW**, not a fabricated pass/fail.
- The interface must clearly state that AI findings are decision support and final enforcement action remains with authorized officials.

---

## 4. Product Vision

Create a practical digital assistant for Legal Metrology officers that turns a camera-based inspection into an evidence-backed, rule-referenced inspection record in minutes rather than relying on manual transcription and ad-hoc paperwork.

### Vision statement

> **Capture once. Extract automatically. Validate transparently. Preserve evidence. Report instantly.**

---

## 5. Target Users and Roles

### 5.1 Inspector — primary end user

Uses the mobile app in the field.

Capabilities:
- Login
- View assigned inspections/tasks
- Start new inspection
- Capture package images
- Upload images
- Scan barcode/QR where present
- Enter or confirm basic contextual information
- Run AI analysis
- Review extracted declarations
- Inspect highlighted evidence
- Accept/edit/reject extracted fields
- Review violations
- Mark a finding as verified / requires manual review
- Generate inspection report
- Submit/finalize inspection
- View inspection history relevant to permitted scope

### 5.2 Admin

Uses the web application.

Capabilities:
- Dashboard and analytics
- Manage inspectors and consumer access
- Search all inspections/products
- Review violations and evidence
- Approve/reopen/flag inspections
- Manage rule versions and rule metadata
- Publish/deprecate rules
- View audit logs
- Export reports/data
- Monitor AI confidence and false-positive/false-negative review queues

### 5.3 Consumer

Consumer is a supported role in the product from the initial architecture, but is intentionally limited to an **informational product-label check**. A consumer may scan or upload a package image, review detected declarations and see possible issues, but must never be shown an official enforcement decision. Consumer results must be labelled as informational / AI-assisted and cannot create or finalize an official inspection record.

**Consumer capabilities:**
- Firebase sign-up/sign-in
- Scan/upload product label image
- View extracted MRP, quantity, manufacturer and other visible declarations
- View potential issues with evidence snippets
- See clear `INFORMATIONAL ONLY` status
- Cannot create official inspections, edit legal rules, finalize enforcement reports, or access inspector/admin records

---

## 6. Product Surface Strategy

### 6.1 Mobile app

Primary purpose: field inspection for Inspectors and informational label checks for Consumers.

Recommended stack:
- React Native
- Expo
- TypeScript
- Expo Camera
- Expo Barcode Scanner / a maintained barcode package
- Expo Location (optional and permission-controlled)
- Expo SecureStore
- SQLite/local persistent queue for offline-first Phase 2

### 6.2 Web application

Primary purpose: administration, monitoring, review, analytics for Admins, plus a limited informational product-check experience for Consumers.

Recommended stack:
- Next.js
- TypeScript
- Tailwind CSS
- **shadcn/ui** for professional dashboard components
- TanStack Query
- Recharts
- MapLibre GL / Leaflet (optional)

### 6.3 Marketing / landing page

Use **Aceternity UI** for visually distinctive sections such as:
- hero
- animated background
- product preview
- workflow storytelling
- metrics
- feature highlights
- CTA

Use **shadcn/ui** for the operational product itself. Do not use decorative landing-page animation patterns inside the inspector workflow where they reduce usability. Consumer-facing pages may reuse the visual language of the landing page but must remain clear about informational/non-official results.

---

## 7. Recommended Technology Stack

### Frontend
- Web: Next.js + TypeScript
- Mobile: React Native + Expo + TypeScript
- UI: shadcn/ui
- Landing effects: Aceternity UI
- State/server data: TanStack Query
- Validation: Zod
- Charts: Recharts

### Backend
- Python 3.12+
- FastAPI
- Pydantic v2
- SQLAlchemy 2.x
- Alembic
- PostgreSQL 16+ hosted on **Neon**

### AI / CV
- OpenCV
- PaddleOCR
- Pillow
- NumPy
- optional vision-language model API for structured extraction/review assistance
- optional ONNX/Torch inference for future custom detection models

### Async processing
- Redis
- Celery or equivalent task queue

### Storage
- **Cloudinary** for image/evidence/report asset storage

### Authentication
- **Firebase Authentication** for sign-in, identity and token issuance
- Firebase ID tokens verified by FastAPI
- role-based access control enforced by FastAPI
- Store the Firebase `uid` in the `users.external_subject` field as the immutable identity link

### Reports
- ReportLab for PDF
- python-docx for editable DOCX

### Observability
- structured application logs
- Sentry or equivalent error tracking
- optional OpenTelemetry in later phase

### 7.1 Locked infrastructure choices

For the SIH implementation, use these concrete managed services:
- **Neon PostgreSQL**: primary relational database.
- **Cloudinary**: product photos, inspection images, evidence crops, thumbnails and report assets.
- **Firebase Authentication**: authentication and identity; FastAPI verifies Firebase ID tokens.

Do not introduce MongoDB, S3 or Keycloak in the MVP architecture.

### Deployment
- Docker
- Neon managed PostgreSQL
- managed Redis
- Cloudinary media storage
- container hosting for FastAPI and workers
- Next.js deployed on a web platform/CDN

---

## 8. High-Level Architecture

```text
                 +---------------------------+
                 |         MOBILE APP        |
                 |   React Native + Expo     |
                 +-------------+-------------+
                               |
                               |
                 +-------------v-------------+
                 |          FASTAPI           |
                 |     REST API + Auth       |
                 +------+------+------+------+
                        |      |      |
              +---------+      |      +------------------+
              |                |                         |
       +------v------+  +------v------+           +------v------+
       | Neon PostgreSQL| | Redis Queue |        | Cloudinary  |
       | system data|  | background  |           | photos/docs |
       +-------------+  +------+------+           +-------------+
                               |
                        +------v-------+
                        | AI Workers   |
                        | Python       |
                        +------+-------+
                               |
                  +------------+-------------+
                  |            |             |
             +----v----+  +----v----+  +-----v------+
             | OpenCV  |  | Paddle  |  | Vision/LLM |
             |         |  | OCR     |  | assistance  |
             +---------+  +---------+  +------------+
                  \            |             /
                   \-----------+------------/
                               |
                         +-----v------+
                         | Structured  |
                         | extraction  |
                         +-----+------+
                               |
                         +-----v------+
                         | Rule Engine |
                         | versioned   |
                         +-----+------+
                               |
                         +-----v------+
                         | Compliance |
                         | decision    |
                         +-----+------+
                               |
                    +----------+-----------+
                    |                      |
               +----v-----+          +-----v-----+
               | PDF/DOCX |          | Evidence  |
               | reports  |          | + audit   |
               +----------+          +-----------+

                 +---------------------------+
                 |         WEB APP            |
                 | Next.js + shadcn/ui       |
                 +-------------+-------------+
                               |
                               +---- same FastAPI ----+
```

---

## 9. Core User Journeys

### 9.1 Inspector: new inspection

1. Login.
2. Tap **New Inspection**.
3. Enter or confirm inspection context: location, shop/entity, product category, optional seller/manufacturer details.
4. Capture front image.
5. Capture back image.
6. Capture side/other image(s).
7. Optional barcode/QR scan.
8. Upload or queue images.
9. Start analysis.
10. Backend creates asynchronous analysis job.
11. UI shows progress: Uploading -> Preprocessing -> OCR -> Extraction -> Rule validation -> Completed.
12. Show extracted declarations.
13. Show confidence and image evidence.
14. Inspector corrects any extraction errors.
15. Rule engine re-evaluates after corrections.
16. Show compliance status and violations.
17. Inspector reviews and confirms findings.
18. Generate PDF/DOCX.
19. Finalize inspection.

### 9.2 Admin: review inspection

1. Login.
2. Dashboard shows total inspections, open reviews, non-compliant products, high-severity violations.
3. Open an inspection.
4. View product images and annotated evidence.
5. View extracted fields and confidence.
6. View rules used, rule version, source reference, and evaluation result.
7. Approve / return for review / reopen.
8. Download report.
9. Audit action is recorded.

---

## 10. Inspection Workflow State Machine

```text
DRAFT
  |
  v
UPLOADING
  |
  v
PROCESSING
  |
  +--> PROCESSING_FAILED --> RETRYING --> PROCESSING
  |
  v
AI_REVIEW_REQUIRED
  |
  v
RULE_REVIEW_REQUIRED
  |
  +--> INCONCLUSIVE
  |
  v
READY_FOR_FINAL_REVIEW
  |
  v
FINALIZED
```

Allowed terminal outcome values:
- COMPLIANT
- NON_COMPLIANT
- PARTIALLY_COMPLIANT
- INCONCLUSIVE

---

## 11. AI Pipeline

### 11.1 Image quality gate

Before OCR, calculate:
- resolution
- blur score
- brightness/exposure
- skew
- perspective severity
- text region visibility

If quality is poor, return an actionable message such as:
- Move closer
- Improve lighting
- Capture the full back label
- Avoid glare
- Hold package steady

### 11.2 Image preprocessing

Use OpenCV to:
- rotate
- denoise
- normalize brightness/contrast
- perspective-correct where possible
- crop candidate label regions
- create OCR-friendly variants

### 11.3 OCR

Use PaddleOCR to produce token-level output:
- text
- confidence
- bounding box
- page/image identifier

### 11.4 Field extraction

Convert raw OCR into a normalized schema. Target fields should be extensible rather than hard-coded to one product type.

Initial field candidates:
- product_name
- generic_or_common_name
- manufacturer_name
- packer_name
- importer_name
- manufacturer_address
- packer_address
- importer_address
- net_quantity
- unit
- MRP
- month/year of manufacture/packing/import as applicable
- consumer_care_details
- country_of_origin where applicable
- unit_sale_price where applicable
- e-commerce listing attributes where applicable
- other declaration fields defined by applicable rule configuration

### 11.5 LLM usage

The LLM is used for:
- semantic normalization of OCR text
- entity extraction
- field disambiguation
- multilingual normalization
- generating a human-readable explanation of an already-computed rule result

The LLM must output strict JSON validated by Pydantic. The LLM must never invent a field value. Unknown should be null/unknown, not guessed.

### 11.6 Rule engine

Inputs:
- inspection date
- product category/context
- extracted fields
- image/layout measurements
- rule version
- reviewer corrections

Outputs:
- rule_result per rule
- passed/failed/inconclusive
- severity
- reason
- evidence references
- source reference
- confidence / evidence quality

### 11.7 Human-in-the-loop

Any finding with low confidence, missing evidence, or a rule requiring physical verification must be marked for manual review.

---

## 12. Compliance Status Logic

The system should distinguish between:

**PASS:** Applicable rule tested and evidence supports compliance.

**FAIL:** Applicable rule tested and evidence supports non-compliance.

**INCONCLUSIVE:** The system could not establish compliance or non-compliance reliably.

**NOT_APPLICABLE:** Rule does not apply under the rule's applicability conditions.

Inspection-level status should be derived from rule outcomes, for example:

- COMPLIANT: no applicable failed rules and no unresolved high-risk inconclusive rules.
- NON_COMPLIANT: one or more applicable failed rules.
- PARTIALLY_COMPLIANT: at least one failed rule with remaining applicable checks passing or pending; exact policy is configurable.
- INCONCLUSIVE: insufficient evidence prevents a defensible overall result.

Do not use a single arbitrary AI percentage as the legal decision.

---

## 13. Font Size / Readability Strategy

The PS requires readability and font-size analysis. A normal photo does not always provide enough physical scale information to establish physical character height with legal certainty.

Implement a **measurement-confidence model**:

1. Detect text box.
2. Measure pixel height.
3. Determine whether a physical reference scale is available.
4. If a valid scale/reference exists, estimate physical character height.
5. Compare against the applicable rule threshold.
6. If scale is unreliable, mark **INCONCLUSIVE** and request manual verification.

Do not report pixel height as a legally valid physical measurement unless the system has a defensible scale/reference.

Optional future mode: inspector captures an image alongside a known-size reference marker/card.

---

## 14. Product / E-Commerce Listing Support

The PS mentions product information and listings. Support a secondary input mode:

### Listing scan

Input:
- product title
- description
- seller/manufacturer details
- displayed MRP
- displayed quantity
- country-of-origin information
- product images
- listing URL where legally and technically permitted

Pipeline:

```text
Listing text + images
        |
        v
Normalize / extract
        |
        v
Apply listing-relevant rules
        |
        v
Evidence + compliance result
```

Do not scrape sites without permission or violate site terms. For the hackathon demo, manual paste/import is sufficient.

---

## 15. Database Design

Use **Neon PostgreSQL** as the system of record for structured business data. Use Cloudinary for binary media and generated report assets.

### 15.1 Database principles

- UUID primary keys.
- `created_at`, `updated_at` on mutable business records.
- Soft-delete/archive where appropriate.
- Foreign keys and indexes.
- Immutable audit/event records.
- JSONB only for flexible AI payloads; keep critical searchable fields normalized.
- Rule versions are immutable after publication; create a new version for changes.

---

## 16. Tables / Entities

### 16.1 users

Purpose: authenticated identities mapped to application roles.

Fields:
- id UUID PK
- external_subject VARCHAR UNIQUE  # Firebase Authentication uid
- email VARCHAR UNIQUE
- full_name VARCHAR
- phone VARCHAR nullable
- status ENUM(active, suspended, invited)
- last_login_at TIMESTAMP nullable
- created_at TIMESTAMP
- updated_at TIMESTAMP

Indexes:
- unique email
- status

### 16.2 roles

Fields:
- id UUID PK
- code ENUM/controlled string: ADMIN, INSPECTOR, CONSUMER
- name
- description

### 16.3 user_roles

Fields:
- user_id FK users
- role_id FK roles
- PRIMARY KEY(user_id, role_id)

### 16.4 organizations

Represents department/unit/office.

Fields:
- id UUID PK
- name
- organization_type
- state_code nullable
- district nullable
- office_code nullable
- status
- created_at
- updated_at

### 16.5 user_organizations

Fields:
- user_id FK
- organization_id FK
- is_primary BOOLEAN
- PRIMARY KEY(user_id, organization_id)

### 16.6 products

A canonical product record, independent of an individual inspection.

Fields:
- id UUID PK
- barcode VARCHAR nullable
- qr_code_value TEXT nullable
- product_name VARCHAR
- brand_name VARCHAR nullable
- category_code VARCHAR nullable
- manufacturer_name VARCHAR nullable
- packer_name VARCHAR nullable
- importer_name VARCHAR nullable
- canonical_net_quantity DECIMAL nullable
- canonical_unit VARCHAR nullable
- canonical_mrp DECIMAL nullable
- country_of_origin VARCHAR nullable
- first_seen_at
- last_seen_at
- created_at
- updated_at

Indexes:
- barcode
- product_name
- manufacturer_name
- category_code

### 16.7 product_aliases

Supports OCR/name variants.

Fields:
- id UUID PK
- product_id FK
- alias TEXT
- source ENUM(ocr, inspector, listing, imported)
- confidence DECIMAL

### 16.8 inspections

Fields:
- id UUID PK
- inspection_number VARCHAR UNIQUE
- product_id FK nullable
- inspector_id FK users
- organization_id FK organizations nullable
- status ENUM(DRAFT, UPLOADING, PROCESSING, AI_REVIEW_REQUIRED, RULE_REVIEW_REQUIRED, READY_FOR_FINAL_REVIEW, FINALIZED, PROCESSING_FAILED)
- outcome ENUM(COMPLIANT, NON_COMPLIANT, PARTIALLY_COMPLIANT, INCONCLUSIVE) nullable
- inspection_date DATE
- started_at
- completed_at nullable
- latitude DECIMAL nullable
- longitude DECIMAL nullable
- location_accuracy_m DECIMAL nullable
- premises_name VARCHAR nullable
- premises_address TEXT nullable
- seller_name VARCHAR nullable
- notes TEXT nullable
- rule_snapshot_id UUID nullable
- finalized_by UUID nullable
- finalized_at TIMESTAMP nullable
- created_at
- updated_at

Indexes:
- inspection_number unique
- inspector_id + inspection_date
- status
- outcome
- inspection_date
- product_id

### 16.9 inspection_images

Fields:
- id UUID PK
- inspection_id FK
- cloudinary_public_id TEXT
- cloudinary_secure_url TEXT
- thumbnail_secure_url TEXT nullable
- original_filename TEXT nullable
- content_type VARCHAR
- width INT
- height INT
- checksum_sha256 VARCHAR
- capture_type ENUM(front, back, side, top, bottom, label_closeup, evidence, listing_image, other)
- captured_at
- sort_order INT
- quality_status ENUM(unknown, acceptable, poor)
- created_at

### 16.10 image_analysis_runs

Fields:
- id UUID PK
- inspection_image_id FK
- pipeline_version VARCHAR
- status ENUM(queued, running, completed, failed)
- blur_score DECIMAL nullable
- brightness_score DECIMAL nullable
- perspective_score DECIMAL nullable
- ocr_engine VARCHAR nullable
- model_name VARCHAR nullable
- started_at
- completed_at
- error_message TEXT nullable
- raw_result JSONB nullable

### 16.11 ocr_tokens

Fields:
- id UUID PK
- image_analysis_run_id FK
- text TEXT
- confidence DECIMAL
- x1 DECIMAL
- y1 DECIMAL
- x2 DECIMAL
- y2 DECIMAL
- polygon JSONB nullable
- language VARCHAR nullable
- token_order INT

Indexes:
- image_analysis_run_id
- text gin/trigram index if required

### 16.12 extracted_declarations

Fields:
- id UUID PK
- inspection_id FK
- field_code VARCHAR
- field_value_text TEXT nullable
- field_value_numeric DECIMAL nullable
- field_unit VARCHAR nullable
- normalized_value JSONB nullable
- source ENUM(ocr, llm, inspector, barcode, listing)
- confidence DECIMAL
- review_status ENUM(auto, accepted, corrected, rejected)
- corrected_by UUID nullable
- corrected_at nullable
- evidence_image_id UUID nullable
- created_at
- updated_at

Index:
- inspection_id + field_code

### 16.13 evidence_regions

Fields:
- id UUID PK
- inspection_id FK
- image_id FK
- evidence_type ENUM(field, violation, quality_issue, supporting)
- x1 DECIMAL
- y1 DECIMAL
- x2 DECIMAL
- y2 DECIMAL
- polygon JSONB nullable
- label VARCHAR
- explanation TEXT
- confidence DECIMAL
- created_at

### 16.14 rule_sources

Fields:
- id UUID PK
- title TEXT
- authority VARCHAR
- source_url TEXT
- document_identifier VARCHAR nullable
- published_date DATE nullable
- retrieved_at TIMESTAMP
- checksum_sha256 VARCHAR nullable
- status ENUM(active, archived)

### 16.15 rule_versions

Fields:
- id UUID PK
- name VARCHAR
- base_instrument VARCHAR
- version_label VARCHAR
- effective_from DATE
- effective_to DATE nullable
- status ENUM(draft, published, retired)
- source_id FK rule_sources
- notes TEXT
- created_by FK users nullable
- created_at
- published_at nullable

Constraint:
- published versions must not overlap for the same applicability context unless explicitly allowed.

### 16.16 compliance_rules

One atomic rule/test.

Fields:
- id UUID PK
- rule_version_id FK
- rule_code VARCHAR
- legal_reference TEXT
- title VARCHAR
- description TEXT
- category ENUM(declaration, quantity, price, display, readability, packaging, listing, other)
- applicability_expression JSONB
- evaluation_type ENUM(presence, exact_match, numeric_range, regex, relational, image_measurement, manual_review)
- input_schema JSONB
- output_schema JSONB
- severity ENUM(info, low, medium, high, critical)
- test_config JSONB
- evidence_requirements JSONB
- guidance_text TEXT
- sort_order INT
- status ENUM(draft, published, retired)
- created_at
- updated_at

Unique:
- (rule_version_id, rule_code)

### 16.17 inspection_rule_results

Fields:
- id UUID PK
- inspection_id FK
- rule_id FK
- result ENUM(pass, fail, inconclusive, not_applicable)
- evaluated_value JSONB
- expected_value JSONB
- reason TEXT
- confidence DECIMAL nullable
- evidence_quality DECIMAL nullable
- engine_version VARCHAR
- evaluated_at TIMESTAMP

Indexes:
- inspection_id
- result
- rule_id

### 16.18 violations

Fields:
- id UUID PK
- inspection_id FK
- rule_result_id FK
- violation_code VARCHAR
- title VARCHAR
- description TEXT
- severity ENUM(low, medium, high, critical)
- status ENUM(open, verified, dismissed, requires_review, resolved)
- reviewer_id UUID nullable
- reviewer_notes TEXT nullable
- verified_at TIMESTAMP nullable
- created_at
- updated_at

### 16.19 violation_evidence

Fields:
- id UUID PK
- violation_id FK
- evidence_region_id FK nullable
- evidence_image_id FK nullable
- evidence_type VARCHAR
- description TEXT

### 16.20 reports

Fields:
- id UUID PK
- inspection_id FK
- report_number VARCHAR UNIQUE
- report_type ENUM(inspection_pdf, inspection_docx, summary_csv, other)
- cloudinary_public_id TEXT
- sha256 VARCHAR
- generated_by UUID
- generated_at TIMESTAMP
- template_version VARCHAR

### 16.21 review_tasks

For human-in-the-loop queues.

Fields:
- id UUID PK
- inspection_id FK
- task_type ENUM(ocr_review, declaration_review, rule_review, report_review)
- priority ENUM(low, medium, high, critical)
- assigned_to UUID nullable
- status ENUM(open, in_progress, completed, cancelled)
- reason TEXT
- created_at
- due_at nullable
- completed_at nullable

### 16.22 audit_logs

Immutable security/business audit trail.

Fields:
- id UUID PK
- actor_user_id UUID nullable
- action VARCHAR
- entity_type VARCHAR
- entity_id UUID nullable
- previous_value JSONB nullable
- new_value JSONB nullable
- ip_address INET nullable
- user_agent TEXT nullable
- request_id VARCHAR nullable
- created_at TIMESTAMP

Indexes:
- actor_user_id + created_at
- entity_type + entity_id
- created_at

### 16.23 ai_models

Fields:
- id UUID PK
- provider VARCHAR
- model_name VARCHAR
- model_version VARCHAR nullable
- task_type ENUM(ocr, extraction, vision, classification, embedding, report_assistance)
- status ENUM(active, deprecated)
- configuration JSONB
- created_at

### 16.24 pipeline_runs

Fields:
- id UUID PK
- inspection_id FK
- pipeline_version VARCHAR
- status ENUM(queued, running, completed, failed)
- started_at
- completed_at nullable
- total_latency_ms INT nullable
- model_summary JSONB
- errors JSONB nullable

---

## 17. Core Relationships

```text
USER >--< ROLE
USER >--< ORGANIZATION
ORGANIZATION 1---N INSPECTION
USER 1---N INSPECTION
PRODUCT 1---N INSPECTION
INSPECTION 1---N INSPECTION_IMAGE
INSPECTION_IMAGE 1---N IMAGE_ANALYSIS_RUN
IMAGE_ANALYSIS_RUN 1---N OCR_TOKEN
INSPECTION 1---N EXTRACTED_DECLARATION
INSPECTION 1---N EVIDENCE_REGION
RULE_SOURCE 1---N RULE_VERSION
RULE_VERSION 1---N COMPLIANCE_RULE
INSPECTION 1---N INSPECTION_RULE_RESULT
INSPECTION_RULE_RESULT 1---N VIOLATION
VIOLATION 1---N VIOLATION_EVIDENCE
INSPECTION 1---N REPORT
INSPECTION 1---N REVIEW_TASK
ALL IMPORTANT ENTITIES 1---N AUDIT_LOG EVENT REFERENCES
```

---

## 18. Rule Engine Design

### 18.1 Rule model

Each rule must be executable or explicitly manual.

Example structure:

```json
{
  "ruleCode": "LM-PKG-EXAMPLE-001",
  "legalReference": "Rule X, sub-rule Y",
  "category": "declaration",
  "applicability": {
    "productCategories": ["retail_package"]
  },
  "evaluationType": "presence",
  "input": ["manufacturer_name", "manufacturer_address"],
  "expected": {
    "allRequired": true
  },
  "severity": "high",
  "evidenceRequired": true
}
```

This is an implementation pattern only. **Do not insert made-up legal references.** Seed actual rule codes/references only from verified official source documents.

### 18.2 Rule evaluation flow

```text
Inspection context
       |
       v
Select applicable rule version
       |
       v
Select applicable rules
       |
       v
Read normalized declaration data
       |
       +---- missing data ----> INCONCLUSIVE / review
       |
       v
Evaluate atomic rules
       |
       v
Store immutable result snapshot
       |
       v
Create violations for FAIL results
```

### 18.3 Rule version selection

Use inspection date + applicability context to determine which published rule set was effective. If no single applicable rule version can be resolved, block finalization and send to review.

### 18.4 Rule transparency

Every result shown to an inspector/admin must provide:
- rule title
- legal reference
- version
- source document
- evaluated field(s)
- expected condition
- actual condition/value
- result
- evidence

---

## 19. REST API Specification

Base path:
`/api/v1`

### Authentication

```text
GET    /auth/me
POST   /auth/refresh        (if provider architecture requires it)
POST   /auth/logout
```

### Users / roles

```text
GET    /users
POST   /users/invite
PATCH  /users/{id}
GET    /roles
```

### Inspections

```text
POST   /inspections
GET    /inspections
GET    /inspections/{id}
PATCH  /inspections/{id}
POST   /inspections/{id}/finalize
POST   /inspections/{id}/submit-for-review
```

### Images

```text
POST   /inspections/{id}/images/presign
POST   /inspections/{id}/images/complete
GET    /inspections/{id}/images
DELETE /inspections/{id}/images/{image_id}
```

### Analysis

```text
POST   /inspections/{id}/analyze
GET    /inspections/{id}/analysis-status
GET    /inspections/{id}/ocr
GET    /inspections/{id}/declarations
PATCH  /inspections/{id}/declarations/{declaration_id}
```

### Compliance

```text
GET    /inspections/{id}/rule-results
GET    /inspections/{id}/violations
PATCH  /violations/{id}
POST   /inspections/{id}/recalculate
```

### Rules

```text
GET    /rules/versions
POST   /rules/versions
GET    /rules/versions/{id}
POST   /rules/versions/{id}/publish
GET    /rules
POST   /rules
PATCH  /rules/{id}
```

### Products

```text
GET    /products
GET    /products/{id}
GET    /products/by-barcode/{barcode}
```

### Reports

```text
POST   /inspections/{id}/reports/pdf
POST   /inspections/{id}/reports/docx
GET    /inspections/{id}/reports
GET    /reports/{id}/download
```

### Dashboard

```text
GET    /dashboard/summary
GET    /dashboard/violations
GET    /dashboard/inspections-trend
GET    /dashboard/inspector-performance
```

### API conventions

- JSON response envelope where useful.
- RFC 7807-style error details or a consistent equivalent.
- Pagination for list endpoints.
- Sort/filter query parameters.
- Request ID for tracing.
- Idempotency key for finalize/report-generation endpoints.
- Server-side authorization on every protected resource.

---

## 20. Example Analysis Response

```json
{
  "inspectionId": "uuid",
  "status": "READY_FOR_FINAL_REVIEW",
  "outcome": "PARTIALLY_COMPLIANT",
  "declarations": [
    {
      "fieldCode": "mrp",
      "value": 650,
      "unit": "INR",
      "confidence": 0.99,
      "reviewStatus": "auto",
      "evidence": {
        "imageId": "uuid",
        "bbox": [120, 340, 450, 390]
      }
    }
  ],
  "ruleResults": [
    {
      "ruleCode": "VERIFIED_RULE_CODE",
      "result": "pass",
      "legalReference": "VERIFIED SOURCE REFERENCE",
      "confidence": 0.98
    }
  ],
  "violations": [],
  "requiresManualReview": false
}
```

---

## 21. Web Application Information Architecture

### Public/landing page

Use Aceternity UI for:
- Hero with animated product visualization
- "From package photo to rule-backed report" workflow
- AI pipeline visual
- Key benefits
- Inspector/admin split
- product screenshots
- technology trust section
- footer with legal disclaimer and official source link

### Authenticated web

Sidebar:

```text
Overview
Inspections
Products
Violations
Reports
Inspectors
Rules & Versions
Review Queue
Analytics
Audit Logs
Settings
```

### Dashboard cards

- Total inspections
- Inspections today
- Compliant
- Non-compliant
- Inconclusive
- Open review tasks
- High/Critical violations
- AI processing success rate

### Inspection detail page

Sections:
1. Header/status
2. Product summary
3. Image gallery
4. Evidence overlay viewer
5. Extracted declarations
6. Rule-by-rule results
7. Violations
8. Inspector notes
9. Reports
10. Audit timeline

Use shadcn/ui DataTable, Tabs, Dialog, Sheet, Badge, Progress, Alert, Card, DropdownMenu, Tooltip, Form.

---

## 22. Mobile Application Information Architecture

Screens:

```text
Splash
Login
Home
  |
  +-- New Inspection
  |     +-- Context
  |     +-- Capture Front
  |     +-- Capture Back
  |     +-- Capture Side
  |     +-- Barcode
  |     +-- Upload/Sync
  |     +-- Analysis Progress
  |     +-- Declarations Review
  |     +-- Compliance Result
  |     +-- Violations
  |     +-- Evidence
  |     +-- Report
  |
  +-- My Inspections
  +-- Inspection Detail
  +-- Profile
  +-- Sync Queue (offline phase)
```

### Mobile UX requirements

- Large touch targets.
- Camera guidance overlay.
- Clear image-quality feedback.
- Minimal typing.
- Show confidence without overwhelming the user.
- Make "Review" and "Capture again" obvious.
- Preserve the officer's work if connectivity disappears.

---

## 23. Design System

### Operational UI

Use shadcn/ui as the design foundation.

Visual direction:
- premium government-tech aesthetic
- high information density without clutter
- neutral base with restrained accent colors
- strong status colors for pass/fail/warning only
- accessible contrast
- consistent 8px spacing scale
- 12-16px border radius depending on component type
- typography: Geist/Inter/system equivalent

### Landing page

Use Aceternity UI for visual storytelling, but keep motion purposeful.

Suggested hero line:

> **Scan. Verify. Document.**
>
> AI-assisted Legal Metrology inspection for packaged commodities.

### Status semantics

- green = pass
- red = fail/critical
- amber = warning/inconclusive
- neutral = not applicable / draft

Do not rely on color alone; use text labels/icons.

---

## 24. Search and Filters

Global search should support:
- inspection number
- product name
- barcode
- manufacturer/packer/importer
- inspector
- status
- violation code
- date range
- district/state

Inspection filters:
- date
- inspector
- outcome
- severity
- rule version
- review status

Product search:
- barcode exact match
- fuzzy product name
- manufacturer exact/fuzzy match

---

## 25. Reporting Requirements

### PDF report must contain

- Department/product branding placeholder
- Inspection number
- Date/time
- Inspector
- location/premises
- product details
- photographs
- extracted declarations
- rule checks
- violations
- evidence images with annotations
- confidence/evidence quality indicators
- review/finalization metadata
- report version
- disclaimer that the system is decision support unless/ until formally adopted as an official instrument

### DOCX report

Same substantive information in an editable layout.

### CSV export

Admin can export tabular summaries, not raw secrets.

---

## 26. Security Requirements

### Authentication

- Firebase Authentication login.
- Short-lived access tokens.
- Secure refresh strategy.
- Secure storage on mobile.

### Authorization

RBAC plus organization scope. An inspector should only see inspections allowed by scope.

### Data protection

- HTTPS everywhere.
- Encryption at rest through managed infrastructure where available.
- Signed URLs for private images/reports.
- No secrets in source control.
- Separate dev/staging/prod credentials.

### Audit

Record:
- login/security events
- inspection creation
- image upload/delete
- declaration correction
- rule publication
- result override
- inspection finalization
- report generation
- user/role change

### AI safety

- Store model/provider/version used for each analysis.
- Store normalized extraction snapshot.
- Never silently replace a prior AI result.
- Inspector correction must be versioned/audited.

---

## 27. Privacy Requirements

Minimize collection of personal information. Do not collect sensitive personal data unless operationally required and legally permitted.

Inspection evidence should have a defined retention policy.

Recommended fields:
- capture time
- location only when needed for inspection workflow
- officer identity
- premises information where required

Avoid storing unrelated faces/people in images where practical; provide optional redaction in a future phase.

---

## 28. Observability / Reliability

Metrics:
- API latency
- OCR latency
- AI pipeline latency
- queue depth
- failed jobs
- image quality rejection rate
- extraction confidence distribution
- human-review rate
- report-generation success rate

Each request should have a `request_id` and each pipeline run a `pipeline_run_id`.

---

## 29. Performance Targets for MVP

These are engineering targets, not legal guarantees.

- Normal dashboard API response: p95 under 800ms excluding long-running AI work.
- Image upload acknowledged quickly and processed asynchronously.
- Typical single inspection AI pipeline: target 10-30 seconds depending on model/network; show progress instead of blocking UI.
- Report generation: target under 10 seconds for a normal inspection.
- Support at least 50 concurrent inspectors in the demo/staging environment without functional degradation.

---

## 30. Accessibility

- WCAG-oriented color contrast.
- Keyboard navigation on web.
- Screen-reader labels for controls.
- Do not depend on color only.
- Mobile controls usable one-handed where practical.

---

## 31. Error Handling

Examples:

### Poor image

`Image quality insufficient for reliable OCR. Please retake in better lighting.`

### OCR partial

`Some declarations could not be read. Review the highlighted areas or capture a closer image.`

### AI extraction disagreement

`Two extraction methods produced conflicting values. Manual review required.`

### Rule version missing

`No published rule version could be safely resolved for this inspection date/context. Finalization is blocked until reviewed.`

### External LLM unavailable

Fallback:
- OCR-only raw extraction
- mark semantic extraction unavailable
- keep inspection in review state

---

## 32. Offline-First Phase

Not required for the first demo, but architecture must not prevent it.

Mobile local queue stores:
- inspection draft
- captured image metadata
- compressed photos
- sync state

On reconnection:
1. upload images
2. upload inspection metadata
3. start analysis
4. fetch results
5. resolve conflicts
6. mark synced

Do not perform legal finalization entirely offline unless all required rule data is locally versioned and policy explicitly permits it.

---

## 33. Seed Data Strategy for Hackathon Demo

Create synthetic demo products representing different failure modes. Do not claim these are real enforcement cases.

Recommended demo scenarios:

### Scenario A — compliant

All expected declarations visible and readable.

Expected result: COMPLIANT.

### Scenario B — missing declaration

One required declaration intentionally omitted.

Expected result: NON_COMPLIANT.

### Scenario C — poor photo

Glare/blur obscures key text.

Expected result: INCONCLUSIVE / review.

### Scenario D — wrong/odd MRP representation

Use a synthetic package where the displayed price fails a configured rule.

### Scenario E — measurement ambiguity

Text is visible but no reliable physical scale is available.

Expected result: font-size check = INCONCLUSIVE, not a guessed failure.

### Scenario F — e-commerce listing

Listing data conflicts with package photo.

Expected result: discrepancy flag requiring review.

---

## 34. AI Evaluation Dataset

Create a benchmark folder with consented/synthetic images:

```text
ml/evaluation/
  images/
  ground_truth.json
  ocr_metrics.py
  extraction_metrics.py
  compliance_cases.json
```

Metrics:
- OCR character error rate / word accuracy
- field extraction precision/recall/F1
- rule-result accuracy
- false positive rate
- false negative rate
- inconclusive rate
- human override rate

The system should optimize for **low false-negative risk** on important violations and appropriately high use of INCONCLUSIVE where evidence is insufficient.

---

## 35. Testing Strategy

### Unit tests

Backend:
- auth/authorization
- rule evaluation
- rule version resolution
- quantity normalization
- declaration presence checks
- report rendering

AI:
- image preprocessing
- OCR normalization
- field parsing

### Integration tests

- create inspection -> upload -> analysis -> rule engine -> result
- correction -> recalculation
- report generation
- authorization boundaries

### End-to-end

Inspector mobile flow and admin web review flow.

### Security tests

- invalid JWT
- privilege escalation
- object access control
- signed URL expiry
- injection validation

---

## 36. Repository Structure

```text
legal-metrology-system/
│
├── apps/
│   ├── web/                         # Next.js admin + landing
│   └── mobile/                      # React Native + Expo
│
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── api/
│   │   │   └── v1/
│   │   ├── core/
│   │   ├── db/
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── services/
│   │   │   ├── auth/
│   │   │   ├── storage/
│   │   │   ├── ai/
│   │   │   ├── compliance/
│   │   │   └── reports/
│   │   ├── rules/
│   │   └── workers/
│   ├── alembic/
│   ├── tests/
│   ├── requirements.txt
│   └── Dockerfile
│
├── packages/
│   ├── api-contracts/               # OpenAPI-generated/common TS types
│   └── shared-config/
│
├── ml/
│   ├── preprocessing/
│   ├── ocr/
│   ├── extraction/
│   ├── evaluation/
│   └── prompts/
│
├── infra/
│   ├── docker/
│   ├── migrations/
│   └── deployment/
│
├── docs/
│   ├── architecture/
│   ├── legal-sources/
│   ├── api/
│   └── demo/
│
├── .env.example
├── docker-compose.yml
├── README.md
└── LICENSE
```

---

## 37. Environment Variables

```text
APP_ENV=development
API_BASE_URL=
DATABASE_URL=
REDIS_URL=
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
FIREBASE_PROJECT_ID=
FIREBASE_CLIENT_EMAIL=
FIREBASE_PRIVATE_KEY=
FIREBASE_WEB_API_KEY=
LLM_PROVIDER=
LLM_API_KEY=
LLM_MODEL=
OCR_ENGINE=paddleocr
SENTRY_DSN=
REPORT_SIGNING_SECRET=
```

Never commit real secrets.

---

## 38. Coding Agent Rules

This section is intended to be pasted into a coding agent as implementation policy.

1. Build the system as a monorepo with one FastAPI backend serving both mobile and web.
2. Use Neon PostgreSQL, not MongoDB, for primary business data.
3. Use Cloudinary for binary product/inspection images, evidence crops, thumbnails and report assets.
4. Use Firebase Authentication for identity; never implement a second competing login system unless explicitly required.
4. Use shadcn/ui in the authenticated web dashboard.
5. Use Aceternity UI only for landing-page visual storytelling.
6. Use TypeScript everywhere on web/mobile.
7. Use Python 3.12+ for backend/AI.
8. Use strict typing and validation.
9. Generate OpenAPI documentation from FastAPI and keep frontend contracts synchronized.
10. Never put legal decision logic in the LLM prompt.
11. Never fabricate legal rule references.
12. All rule definitions must be sourced and versioned.
13. Every compliance result must be traceable to rule + version + evidence.
14. Every inspector correction must be audited.
15. Use asynchronous jobs for AI analysis.
16. The API must be idempotent for finalize/report operations.
17. UI must be usable on typical laptops and field mobile screens.
18. Add automated tests with every major feature.
19. Keep secrets in environment variables.
20. Use realistic synthetic demo data; label demo cases as synthetic.
21. Prefer explainable result displays over black-box scores.
22. Use INCONCLUSIVE whenever evidence is insufficient.
23. Do not block the demo on optional integrations; provide graceful fallbacks.
24. Build an MVP end-to-end before adding advanced features.

---

## 39. MVP Scope

### Must-have

- Firebase Authentication login
- Inspector mobile login
- Admin web login
- Consumer Firebase login
- Create inspection
- Capture/upload 2-4 package images
- Image quality check
- OCR with bounding boxes
- Structured declaration extraction
- Rule version selection
- Deterministic rule evaluation
- Compliance result
- Evidence region overlays
- Violations
- Inspector review/edit
- PDF report
- DOCX report
- Inspection history
- Admin dashboard
- Search/filter
- Audit trail

### Should-have

- Barcode scan
- e-commerce listing input
- review queue
- analytics
- multilingual OCR
- geolocation

### Could-have

- offline sync
- map visualization
- push notifications
- public consumer mode
- custom object detector
- model evaluation dashboard

### Won't-have for MVP

- nationwide live enforcement integration
- automatic legal enforcement action
- unsupervised legal decisions
- custom foundation model training
- complex microservice fleet

---

## 40. 4-Phase Build Plan

### Phase 1 — Foundation

- monorepo
- FastAPI
- PostgreSQL
- Firebase Authentication
- Next.js
- React Native/Expo
- storage
- inspection CRUD
- roles

### Phase 2 — AI inspection core

- image upload
- preprocessing
- OCR
- extraction
- declarations UI
- evidence regions

### Phase 3 — Compliance engine

- rule source import workflow
- versioned rules
- evaluation engine
- violations
- review queue
- reports

### Phase 4 — Demo polish

- dashboard
- shadcn/ui refinement
- Aceternity landing page
- barcode
- analytics
- seeded synthetic demo cases
- end-to-end test
- deployment
- pitch/demo script

---

## 41. SIH Demo Story

The demo should follow one real-looking end-to-end scenario instead of showing disconnected features.

### Demo script

1. Open landing page.
2. Show the field-inspector value proposition.
3. Login as inspector.
4. Create a new inspection.
5. Capture three synthetic package images.
6. Show live upload / processing states.
7. Show OCR evidence boxes.
8. Show extracted MRP, quantity, manufacturer and other declarations.
9. Show one intentionally failing scenario.
10. Open the failed rule.
11. Show the exact highlighted evidence.
12. Show the rule reference and rule version.
13. Correct one extracted field to demonstrate human review.
14. Recalculate compliance.
15. Generate PDF.
16. Switch to admin web.
17. Show dashboard metrics and inspection history.
18. Open the same inspection.
19. Show audit trail.
20. Close with the architecture and government-scale roadmap.

---

## 42. Competitive Differentiators

The solution should emphasize these differentiators:

1. **Mobile-first field inspection** rather than a generic document scanner.
2. **AI + deterministic rules** rather than LLM-only compliance.
3. **Evidence-first results** with bounding boxes and source images.
4. **Versioned legal rule repository** to track amendments over time.
5. **Human-in-the-loop review** for uncertain cases.
6. **One backend / two clients** so inspection and administration stay synchronized.
7. **Digital report generation** with an auditable trail.
8. **Scalable architecture** using async AI workers and object storage.
9. **Extensible product/listing model** to support multiple package categories and e-commerce.
10. **Explicit uncertainty handling** instead of pretending image analysis is legally perfect.

---

## 43. Future Roadmap

Phase 2 after hackathon:
- offline inspections
- multilingual UI
- mobile evidence capture guidance
- more product categories
- official system integrations
- automated rule-source ingestion pipeline with human approval
- model monitoring
- analytics by geography/category/manufacturer
- secure inter-department reporting
- consumer informational mode

Phase 3:
- edge AI for low-connectivity inspection
- custom label-region detection models
- domain-specific visual models
- digital signatures for finalized reports if adopted by the authority

---

## 44. Acceptance Criteria

The MVP is considered complete when all of the following work end-to-end:

1. Inspector can log in on mobile.
2. Inspector can create an inspection.
3. Inspector can capture/upload package images.
4. Backend stores images securely.
5. AI pipeline extracts OCR text and coordinates.
6. System creates normalized declaration fields.
7. Inspector can edit extracted values.
8. Applicable rule version is resolved or the inspection is sent to review.
9. Rule engine produces pass/fail/inconclusive outcomes with source references.
10. Violations link back to image evidence.
11. Admin can view the inspection on the web app.
12. PDF and DOCX reports can be generated.
13. Finalization is role-protected and audited.
14. Search can find the inspection by inspection number/product/barcode.
15. Dashboard counts match database records.
16. No LLM output is accepted as an unsupported legal rule.
17. The system can gracefully return INCONCLUSIVE when evidence is insufficient.

---

## 45. Definition of Done

A feature is done only when:

- backend endpoint exists and is authorized
- validation exists
- database migration exists if needed
- frontend/mobile integration exists
- error states are implemented
- audit/security implications are considered
- unit/integration tests exist
- documentation is updated
- synthetic demo case covers it

---

## 46. Final Product Summary

LM-Inspect AI is not merely an OCR scanner. It is an **AI-assisted, evidence-backed Legal Metrology inspection platform**.

```text
CAPTURE
  -> IMAGE QUALITY
  -> OPENCV PREPROCESSING
  -> OCR
  -> STRUCTURED EXTRACTION
  -> DECLARATION NORMALIZATION
  -> VERSIONED RULE SELECTION
  -> DETERMINISTIC COMPLIANCE ENGINE
  -> EVIDENCE + VIOLATION
  -> HUMAN REVIEW
  -> PDF/DOCX REPORT
  -> AUDIT TRAIL
```

This architecture is designed to be credible for an enforcement workflow, practical for a hackathon, and extensible toward a production government platform.

---

## Appendix A — Official Source References

1. Department of Consumer Affairs — Legal Metrology Act and rules hub:
   https://consumeraffairs.gov.in/pages/legal-metrology-act

2. Department of Consumer Affairs — consolidated Packaged Commodities Rules document:
   https://consumeraffairs.gov.in/public/upload/admin/cmsfiles/whatsnews/Book_on_Legal_Metrology_Packaged_Commodities_Rules%2C2011_with_all_amendments_whatsnews.pdf

3. Department of Consumer Affairs — Legal Metrology overview:
   https://consumeraffairs.gov.in/pages/legal-metrology-overview

**Implementation note:** before seeding production rules, the team must review the currently published official amendments and encode their effective dates and applicability from the authoritative documents. The Department's current page shows multiple 2026 packaged-commodity amendment entries, so the rule table must remain updateable.

---

## Appendix B — Suggested UI Navigation Labels

### Web
- Overview
- New Inspection
- Inspections
- Products
- Violations
- Reports
- Review Queue
- Rules & Versions
- Inspectors
- Analytics
- Audit Logs
- Settings

### Mobile
- Home
- New Inspection
- My Inspections
- Review Queue
- Profile

---

## Appendix C — Suggested Result Copy

### Compliant
**Compliant — all evaluated applicable checks passed.**

### Non-compliant
**Non-compliant — one or more applicable checks failed. Review evidence before finalization.**

### Partially compliant
**Partially compliant — both passing and failing checks were identified.**

### Inconclusive
**Inconclusive — available evidence is insufficient for a reliable determination. Manual verification required.**

---

**End of PRD**
