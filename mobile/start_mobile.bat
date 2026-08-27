@echo off
cd /d "%~dp0"
IF NOT EXIST node_modules (
    echo Installing dependencies (first run only)...
    call npm install
)
echo.
echo Starting Expo dev server. Scan the QR code with the "Expo Go" app
echo on your phone (same WiFi network as this PC). Edit lib/api.ts first
echo to point API_BASE_URL at your PC's LAN IP.
echo.
call npx expo start
pause
