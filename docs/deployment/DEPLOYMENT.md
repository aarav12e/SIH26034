# NirikshanAI — Deployment Guide

## 1. Prerequisites
- Python 3.10+
- Node.js 18+ & npm
- Tesseract OCR (`brew install tesseract` on macOS / `apt-get install tesseract-ocr` on Linux)
- PostgreSQL (or Neon Serverless PostgreSQL)

## 2. Backend Deployment

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt

# Configure .env file
# DATABASE_URL=postgresql+psycopg://user:pass@host/dbname?sslmode=require
# JWT_SECRET_KEY=your-secure-secret-key

# Run FastAPI server with uvicorn
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

## 3. Web Dashboard Deployment

```bash
cd web
npm install
npm run build
npm start
```

## 4. Mobile Client (Expo)

```bash
cd mobile
npm install
npx expo start
```
