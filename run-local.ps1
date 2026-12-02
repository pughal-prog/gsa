# Runs the website and the API on this PC. Open http://localhost:5173 when both windows say ready.
# Needs Node 20+. First time only: run "npm install" once in D:\gsa.
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
Start-Process powershell -ArgumentList '-NoExit','-Command',"cd '$root\apps\api'; npx wrangler dev --port 8787"
Start-Process powershell -ArgumentList '-NoExit','-Command',"cd '$root\apps\web'; `$env:VITE_API_URL='http://localhost:8787'; npm run dev -- --port 5173"
Start-Sleep 8
Start-Process 'http://localhost:5173'
