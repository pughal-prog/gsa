@echo off
rem Opens the GSA website on your phone over the same Wi-Fi as this PC.
rem Close the "GSA API" and "GSA Web" windows from run-local.bat before running this.
set ROOT=%~dp0
echo Installing packages, this can take a minute after an update...
cd /d %ROOT%
call npm install --no-audit --no-fund
start "GSA API" cmd /k "cd /d %ROOT%apps\api && npx wrangler dev --port 8787"
start "GSA Web (phone)" cmd /k "cd /d %ROOT%apps\web && set VITE_API_URL=http://localhost:8787&& npm run dev -- --port 5173 --host"
echo.
echo ============================================================
echo  In the "GSA Web (phone)" window, find the line that says
echo     Network:  http://192.168.x.x:5173/
echo  Type that address into your phone's browser.
echo  The phone must be on the same Wi-Fi as this PC.
echo  If Windows asks to allow Node.js on private networks, click Allow.
echo ============================================================
echo.
pause
