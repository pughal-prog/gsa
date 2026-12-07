@echo off
rem Builds the GSA website and uploads it to the spare Cloudflare Pages project "globalsportsacademy"
rem (globalsportsacademy.pages.dev). The live site globalsportsacademy.in is the "gsa-web" project,
rem which redeploys by itself on every push to GitHub. The API, database and mobile apps are not touched.
set ROOT=%~dp0
cd /d %ROOT%
echo.
echo  This builds the website and uploads it to globalsportsacademy.pages.dev (a spare copy).
echo  The live site globalsportsacademy.in updates by itself when you push to GitHub.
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
echo  Done. Open https://globalsportsacademy.pages.dev and press Ctrl+Shift+R to see this copy.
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
