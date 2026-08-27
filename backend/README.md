# NirikshanAI — Backend (FastAPI)

Runs fully locally out of the box: SQLite database, local disk storage,
local JWT auth. No cloud accounts required to get started.

## 1. Install Python dependencies

```bash
cd backend
python3 -m venv venv

# Windows:
venv\Scripts\activate
# macOS / Linux:
source venv/bin/activate

pip install -r requirements.txt
```

Python 3.11 or newer is supported. The dependency ranges include native
packages compatible with current Python releases, including Python 3.14.

## 2. Install Tesseract OCR (required — the OCR pipeline calls the `tesseract` binary)

- **Windows:** download and run the installer from
  https://github.com/UB-Mannheim/tesseract/wiki , then add the install folder
  (e.g. `C:\Program Files\Tesseract-OCR`) to your PATH.
- **macOS:** `brew install tesseract`
- **Linux (Debian/Ubuntu):** `sudo apt-get install tesseract-ocr`

Verify with: `tesseract --version`

## 3. Configure environment

```bash
cp .env.example .env
```

The defaults work as-is (SQLite + local storage + local JWT auth). Only
change `.env` when you're ready to point at real Postgres/Neon, Cloudinary,
or Firebase — see the comments in `app/config.py`, `app/core/storage.py`,
and `app/core/security.py` for the exact swap points.

## 4. Run the server

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

On first run, the app auto-creates the SQLite database, seeds a starter
Legal Metrology rule set, and creates two demo accounts:

| Role      | Email                    | Password      |
|-----------|---------------------------|---------------|
| Admin     | admin@lminspect.app       | admin123      |
| Inspector | inspector@lminspect.app   | inspector123  |

**Change these passwords (or disable the seed block in `app/main.py`)
before using this anywhere beyond your own machine.**

## 5. Explore the API

Open http://localhost:8000/docs for interactive Swagger docs — you can
log in, create an inspection, upload an image, and run analysis directly
from the browser without the web/mobile apps.

## Architecture notes

- `app/models.py` — every entity from the PRD (users, inspections,
  products, images, declarations, versioned rules, violations, audit log).
- `app/ocr/pipeline.py` — OpenCV preprocessing + Tesseract OCR + regex-based
  structured field extraction (MRP, net quantity, manufacturer, consumer
  care, mfg date, country of origin).
- `app/rules/engine.py` — deterministic rule evaluation. Never guesses: a
  missing/low-confidence field always resolves to `inconclusive`, never a
  fabricated pass/fail.
- `app/rules/seed_rules.py` — starter rule set with source references.
  **This is a demo/dev starter set, not a substitute for legal review** —
  see the big comment at the top of that file before using it for anything
  real.
- `app/reports/pdf_report.py` — ReportLab PDF generation.

## Swapping in production infra later

| Component | Local default (this repo) | Production swap (per PRD) |
|---|---|---|
| Database | SQLite | Postgres/Neon — change `DATABASE_URL` to a `postgresql+psycopg://...` URL |
| File storage | Local disk (`uploads/`, `reports_out/`) | Cloudinary — edit `app/core/storage.py` |
| Auth | Local JWT | Firebase Auth — edit `app/core/security.py`, keep writing to `users.external_subject` |
| Background jobs | Synchronous (inline) | Celery + Redis, if you need async OCR at scale |
