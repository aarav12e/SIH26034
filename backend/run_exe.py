"""
Entry point for PyInstaller builds (see ../docs/BUILD_EXE.md).
Not needed for normal `uvicorn app.main:app` usage — that's what
start_backend.bat / start_backend.sh use.
"""
import uvicorn

if __name__ == "__main__":
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=False)
