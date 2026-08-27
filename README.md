# NirikshanAI

AI-assisted Legal Metrology inspection and compliance platform — mobile app for field
inspectors, web console for admins, FastAPI backend with an OCR +
deterministic rule-compliance engine.

Built for the Department of Consumer Affairs.

## What's here

```
nirikshan-ai/
├── backend/     FastAPI — auth, inspections, OCR pipeline, rule engine, PDF & DOCX reports
├── web/         Next.js — admin console (dashboard, violations, products, inspection review, rules)
├── mobile/      Expo/React Native — inspector app (barcode scan, capture, review, finalize, export)
└── docs/        Architecture, API reference, deployment guides
```

## Quickest path to see it working (5 minutes)

1. **Backend:** double-click `backend/start_backend.bat` (Windows) or run
   `backend/start_backend.sh` (Mac/Linux). First run auto-installs
   dependencies, creates the database, and seeds demo accounts.
   *(Also install Tesseract OCR first — see `backend/README.md` step 2, one
   `.exe`/`brew`/`apt` install.)*
2. **Web console:** double-click `web/start_web.bat` or run
   `web/start_web.sh`. Open http://localhost:3000, log in as
   `admin@lminspect.app` / `admin123`.
3. Try the API directly at http://localhost:8000/docs to create an
   inspection and upload a product-label photo — you'll see it OCR the
   image, extract MRP/net quantity/manufacturer/etc, run the rule engine,
   and show up in the web dashboard.
4. **Mobile (optional):** `mobile/start_mobile.bat` or `.sh`, then scan the
   QR code with the Expo Go app on your phone — see `mobile/README.md` for
   the one LAN-IP setting you need to change first.

## What's real vs. what's a demo stand-in

**Fully working, tested end-to-end:**
- Auth (JWT), inspection CRUD, image upload
- OCR pipeline (OpenCV preprocessing + Tesseract) with per-field evidence boxes
- Regex-based structured extraction (MRP, net quantity, manufacturer, consumer care, mfg date, country of origin)
- Deterministic rule engine — evaluates against a versioned, sourced rule set; **never fabricates a pass/fail** for evidence it doesn't have (returns "inconclusive" instead)
- PDF report generation
- Web dashboard, inspection list/detail, rules viewer
- Mobile capture → analyze → review → correct → finalize flow

**Demo-scale starter data — verify before real use:**
- The seeded rule set (`backend/app/rules/seed_rules.py`) covers the
  commonly-cited mandatory declarations under the Legal Metrology (Packaged
  Commodities) Rules, 2011, but is explicitly flagged in that file as a
  starter set that needs legal review before production use — this is the
  same caution the original PRD calls for.
- OCR field extraction uses regex heuristics tuned for common label
  phrasing; real-world labels are messy, so expect to tune the patterns in
  `backend/app/ocr/pipeline.py` against your own sample images.

## On the ".exe" request

A quick note on why this is a folder of source code plus one-click launcher
scripts rather than a single `.exe` file: this system has three genuinely
different runtimes (a database-backed API, a website, and a phone app) that
can't be merged into one Windows executable — that's true of this
architecture regardless of who builds it, not a limitation of this specific
build. `docs/BUILD_EXE.md` covers how to compile the backend piece into an
actual `.exe` on your own Windows machine if you want that specifically,
using PyInstaller.
