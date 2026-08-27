#!/usr/bin/env bash
cd "$(dirname "$0")"
if [ ! -d node_modules ]; then
    echo "Installing dependencies (first run only)..."
    npm install
fi
echo ""
echo "Starting Expo dev server. Scan the QR code with the 'Expo Go' app"
echo "on your phone (same WiFi network as this machine). Edit lib/api.ts"
echo "first to point API_BASE_URL at your machine's LAN IP."
echo ""
npx expo start
