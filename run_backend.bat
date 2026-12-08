@echo off
echo Starting PrepPilot AI FastAPI Backend Server on http://127.0.0.1:8000 ...
cd /d "%~dp0backend"
if exist venv\Scripts\activate.bat (
    call venv\Scripts\activate.bat
)
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
pause
