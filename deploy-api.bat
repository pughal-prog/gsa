@echo off
rem Publishes the GSA API (Cloudflare Worker "gsa-api") to PRODUCTION.
rem Includes the R2 bucket binding (gsa-media) for gallery photos, student media and the APK download.
set ROOT=%~dp0
cd /d %ROOT%
echo.
echo  This publishes the API to PRODUCTION (gsa-api.pughalanarulmani.workers.dev).
echo  The website, the database data and the mobile apps are not changed.
echo.
choice /c YN /m "Deploy the API now"
if errorlevel 2 goto stopped

echo.
echo == Installing packages ==
call npm install --no-audit --no-fund || goto fail

echo.
echo == Deploying ==
cd /d %ROOT%apps\api
call npx wrangler deploy || goto fail

echo.
echo  Done. Check the APK link: https://gsa-api.pughalanarulmani.workers.dev/public/app/android
echo  (it says "not available yet" until the first APK is uploaded to R2).
echo.
pause
goto :eof

:fail
echo.
echo  A step failed, so the deploy stopped. Copy the red text above and send it to Claude.
echo.
pause
goto :eof

:stopped
echo  Stopped. Nothing was published.
pause
