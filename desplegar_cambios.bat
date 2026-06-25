@echo off
echo Subiendo cambios a Firebase...
set PATH=%PATH%;%CD%\node-v20.11.1-win-x64
npx firebase-tools deploy --only hosting
echo.
pause
