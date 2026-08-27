# NirikshanAI — Architecture Documentation

## 1. High-Level System Architecture

NirikshanAI is a dual-tier platform composed of a **React Native (Expo) mobile client for field officers**, a **Next.js web dashboard for administrators**, and a **FastAPI backend with Neon PostgreSQL database** for AI-assisted compliance verification under the Legal Metrology (Packaged Commodities) Rules, 2011.

```mermaid
graph TD
    subgraph Clients
        M[Mobile App - Expo React Native]
        W[Web Dashboard - Next.js]
    end

    subgraph Backend [FastAPI Server]
        Auth[Auth & RBAC Service]
        OCR[OCR & Quality Gate Service]
        Rules[Rule Engine & Legal Metrology Validator]
        Reports[PDF & DOCX Report Generator]
        Dash[Enforcement Analytics]
    end

    subgraph Storage & Database
        DB[(Neon PostgreSQL)]
        Disk[Local Disk / Cloudinary Storage]
    end

    M -->|REST API| Backend
    W -->|REST API| Backend
    Backend --> DB
    Backend --> Disk
```

## 2. Core Modules

### 2.1 Quality Gate & Preprocessing (`app/ocr/quality.py`)
- Evaluates blur via Laplacian variance ($> 80$ threshold).
- Checks mean brightness ($40 - 220$) and standard deviation contrast.
- Emits real-time corrective guidance to field officers if image capture is suboptimal.

### 2.2 OCR & Extraction Pipeline (`app/ocr/pipeline.py` & `app/services/`)
- Tesseract OCR engine generates raw text and word bounding boxes ($x, y, w, h$).
- Heuristic regex & LLM semantic pattern extractors normalize 6 statutory declarations:
  1. Maximum Retail Price (MRP)
  2. Net Quantity & Standard Metric Unit
  3. Manufacturer / Packer / Marketer Name & Physical Address
  4. Consumer Care Contact Details (email/phone/address)
  5. Month & Year of Manufacture / Packing
  6. Country of Origin

### 2.3 Deterministic Compliance Engine (`app/rules/engine.py`)
- Evaluates versioned Legal Metrology statutory rules against structured declarations.
- Enforces strict legal principle: **AI extracts, deterministic rules decide, humans verify**.
- Unverifiable or missing declarations yield `INCONCLUSIVE` (never synthetic pass/fail).

### 2.4 Reporting Engine (`app/reports/`)
- **PDF Reports**: Generates formal, tamper-evident audit documents via ReportLab.
- **DOCX Reports**: Generates editable Word documents via python-docx with signature blocks and colored status rows.
