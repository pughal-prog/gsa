# GSA face attendance: backup, migrate, deploy, verify. Run from D:\gsa with:  powershell -ExecutionPolicy Bypass -File .\deploy-face.ps1
$ErrorActionPreference = 'Stop'
$id = 'a1655736-cb60-4bba-898b-02ae3e7948d7'
$api = 'https://gsa-api.pughalanarulmani.workers.dev'
Set-Location "$PSScriptRoot\apps\api"

(Get-Content wrangler.toml) -replace '00000000-0000-0000-0000-000000000000', $id | Set-Content wrangler.toml
Write-Host "`n== Pending migrations ==" -ForegroundColor Cyan
npx wrangler d1 migrations list gsa-db --remote
Write-Host "`n== Tables now in production ==" -ForegroundColor Cyan
npx wrangler d1 execute gsa-db --remote --command "SELECT name FROM sqlite_master WHERE type='table' ORDER BY name"

$bk = "D:\gsa-backup-$(Get-Date -Format yyyyMMdd-HHmm).sql"
Write-Host "`n== Backup to $bk ==" -ForegroundColor Cyan
npx wrangler d1 export gsa-db --remote --output $bk
if (-not (Test-Path $bk)) { throw 'Backup file was not created. Stopping.' }

$ok = Read-Host "`nApply the pending migrations and deploy the API to production? (y/n)"
if ($ok -ne 'y') { Write-Host 'Stopped. Nothing was changed.'; exit }

npx wrangler d1 migrations apply gsa-db --remote
npx wrangler deploy

Write-Host "`n== Check: expect 401 Unauthorized device ==" -ForegroundColor Cyan
curl.exe -s -i "$api/device/face/config" | Select-Object -First 12
Write-Host "`nDone. Backup: $bk" -ForegroundColor Green
