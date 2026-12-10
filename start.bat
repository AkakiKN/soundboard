@echo off
title Soundboard
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed. Get the LTS version from https://nodejs.org and run this again.
  pause
  exit /b 1
)
rem Install packages only if package.json lists any and they are not installed yet.
node -e "process.exit(Object.keys(require('./package.json').dependencies||{}).length?1:0)"
if errorlevel 1 if not exist node_modules (
  echo Installing packages, first start only...
  call npm install --no-audit --no-fund
  if errorlevel 1 ( pause & exit /b 1 )
)
rem --watch-path restarts the server by itself when server.js or links.js changes.
rem The page in web\ reloads by itself in the browser when you save a file there.
node --watch-path=server.js --watch-path=links.js server.js
echo.
echo The soundboard stopped.
pause
