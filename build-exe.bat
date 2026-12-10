@echo off
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js is needed: https://nodejs.org & pause & exit /b 1)
echo Building Soundboard.exe ...
call npm install
if not exist node_moduleslectron\distlectron.exe node node_moduleslectron\install.js
call npx electron-builder --win nsis portable
echo.
echo Done: dist\Soundboard-Setup.exe (installer) and dist\Soundboard.exe (portable)
pause
