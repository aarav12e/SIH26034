# Building a real standalone `.exe` (optional)

The `start_backend.bat` script is the easiest way to run this on Windows —
double-click it and it handles setup automatically. If you specifically want
a single compiled `.exe` (no visible Python/console setup step), you can
build one **on your own Windows machine** in about a minute using
PyInstaller. This can't be done from this build environment because it has
no Windows target — PyInstaller compiles for whatever OS it runs on.

## Steps (run on your Windows PC, inside `backend/`)

```powershell
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
pip install pyinstaller

pyinstaller --onefile --name LMInspectAI-Backend ^
  --add-data "app;app" ^
  --hidden-import uvicorn.logging ^
  --hidden-import uvicorn.loops.auto ^
  --hidden-import uvicorn.protocols.http.auto ^
  --hidden-import uvicorn.protocols.websockets.auto ^
  run_exe.py
```

This produces `dist/LMInspectAI-Backend.exe`. Double-clicking it starts the
API server on `http://localhost:8000` (it uses the small `run_exe.py`
wrapper included in this folder, which calls `uvicorn.run(...)` directly
instead of the CLI).

**Important limitations to know before doing this:**

- Tesseract OCR is a separate native binary this doesn't bundle — it still
  needs to be installed on the machine (see `README.md`) for OCR to work.
- This packages the *backend* only. The web admin console and mobile app
  are still separate Node/Expo projects — they aren't things a single
  `.exe` can meaningfully contain, since one is a website and the other is
  a phone app.
- If Windows Defender/SmartScreen flags the unsigned `.exe` on first run,
  that's expected for any unsigned executable — click "More info → Run
  anyway", or just use `start_backend.bat` instead, which doesn't trigger
  this since it runs Python directly rather than a compiled binary.
