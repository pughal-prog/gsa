@echo off
rem Builds the GSA website and publishes it to Cloudflare Pages (project "globalsportsacademy",
rem custom domain globalsportsacademy.in). The API, database and mobile apps are not touched.
set ROOT=%~dp0
cd /d %ROOT%
echo.
echo  This builds the website and publishes it to PRODUCTION (globalsportsacademy.in).
echo  The API, the database and the mobile apps are not changed.
echo.
choice /c YN /m "Deploy the website now"
if errorlevel 2 goto stopped

echo.
echo == Installing packages ==
call npm install --no-audit --no-fund || goto fail

echo.
echo == Building and deploying ==
cd /d %ROOT%apps\web
call npm run deploy -- --commit-dirty=true || goto fail

echo.
echo  Done. Open https://globalsportsacademy.in and press Ctrl+Shift+R to see the new version.
echo  If the last line above shows a long preview address instead of the production one,
echo  tell Claude: the Pages production branch may have a different name.
echo.
pause
goto :eof

:fail
echo.
echo  A step failed, so the deploy stopped. If the build failed, nothing new was published.
echo  Copy the red text above and send it to Claude.
echo.
pause
goto :eof

:stopped
echo  Stopped. Nothing was published.
pause
