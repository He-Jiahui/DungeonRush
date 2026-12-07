@echo off
setlocal
cd /d "%~dp0"
node -e "process.exit(Number(process.versions.node.split('.')[0]) >= 24 ? 0 : 1)" >nul 2>&1
if errorlevel 1 (
  echo Install Node.js 24 or newer from https://nodejs.org/ and start the server again.
  pause
  exit /b 1
)
node server.mjs %*
if errorlevel 1 (pause & exit /b 1)
pause
