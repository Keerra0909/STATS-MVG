@echo off
set PATH=%~dp0node_portable\node-v20.14.0-win-x64;%PATH%

echo =========================================
echo Preparing to deploy to Firebase
echo =========================================

:: Attempt to check if we are logged in. If not, this will prompt a browser window.
npx firebase projects:list >nul 2>&1
if %errorlevel% neq 0 (
    echo You are not logged into Firebase. Opening browser to login...
    npx firebase login
)

echo.
echo Deploying application...
npx firebase deploy

echo.
pause
