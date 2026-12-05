@echo off
rem Starts the API (port 8787) and the website (port 5173) on this PC, then opens the browser.
set ROOT=%~dp0
rem Install any new packages first (for example lenis, added for smooth scrolling).
echo Installing packages, this can take a minute after an update...
cd /d %ROOT%
call npm install --no-audit --no-fund
start "GSA API" cmd /k "cd /d %ROOT%apps\api && npx wrangler dev --port 8787"
start "GSA Web" cmd /k "cd /d %ROOT%apps\web && set VITE_API_URL=http://localhost:8787&& npm run dev -- --port 5173"
timeout /t 12 >nul
start http://localhost:5173
