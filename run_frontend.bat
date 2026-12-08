@echo off
echo Starting PrepPilot AI Vite React Frontend on http://127.0.0.1:5173 ...
cd /d "%~dp0frontend"
npm run dev -- --host 127.0.0.1 --port 5173
pause
