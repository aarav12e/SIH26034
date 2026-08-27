@echo off
cd /d "%~dp0"
IF NOT EXIST venv (
    echo Creating virtual environment...
    python -m venv venv
)
call venv\Scripts\activate
echo Installing dependencies (first run only, may take a few minutes)...
pip install -r requirements.txt -q
IF NOT EXIST .env (
    copy .env.example .env
)
echo.
echo Starting NirikshanAI backend on http://localhost:8000
echo Press CTRL+C to stop.
echo.
uvicorn app.main:app --host 0.0.0.0 --port 8000
pause
