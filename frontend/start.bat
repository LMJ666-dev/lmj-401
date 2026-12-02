@echo off
chcp 65001 >nul
cd /d "%~dp0"

echo [1/3] Stopping old server on port 5173 ...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":5173" ^| findstr "LISTENING"') do taskkill /f /pid %%a >nul 2>&1

echo [2/3] Starting static server in:
echo        %cd%
start "" python -m http.server 5173 --bind 0.0.0.0
timeout /t 2 >nul

echo [3/3] Opening http://127.0.0.1:5173/index.html
start "" http://127.0.0.1:5173/index.html

echo Done. Keep this window open while viewing the page.
pause
