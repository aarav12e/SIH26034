@echo off
cd /d "%~dp0"
IF NOT EXIST node_modules (
    echo Installing dependencies (first run only)...
    call npm install
)
IF NOT EXIST .env.local (
    copy .env.local.example .env.local
)
echo.
echo Starting NirikshanAI web admin console on http://localhost:3000
echo Make sure the backend is already running on http://localhost:8000
echo Press CTRL+C to stop.
echo.
call npm run dev
pause
