#!/usr/bin/env bash
cd "$(dirname "$0")"
if [ ! -d venv ]; then
    echo "Creating virtual environment..."
    python3 -m venv venv
fi
source venv/bin/activate
echo "Installing dependencies (first run only, may take a few minutes)..."
pip install -q -r requirements.txt
if [ ! -f .env ]; then
    cp .env.example .env
fi
echo ""
echo "Starting NirikshanAI backend on http://localhost:8000"
echo "Press CTRL+C to stop."
echo ""
uvicorn app.main:app --host 0.0.0.0 --port 8000
