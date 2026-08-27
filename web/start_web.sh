#!/usr/bin/env bash
cd "$(dirname "$0")"
if [ ! -d node_modules ]; then
    echo "Installing dependencies (first run only)..."
    npm install
fi
if [ ! -f .env.local ]; then
    cp .env.local.example .env.local
fi
echo ""
echo "Starting NirikshanAI web admin console on http://localhost:3000"
echo "Make sure the backend is already running on http://localhost:8000"
echo ""
npm run dev
