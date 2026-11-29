@echo off
chcp 65001 >nul
cd /d "%~dp0"
if "%HQP_HOST%"=="" set HQP_HOST=127.0.0.1
if "%PORT%"=="" set PORT=8089
echo Starting HQPlayer Dynamic Web Client (Target: %HQP_HOST%, Port: %PORT%)...
echo Tip: You can also change the HQPlayer IP anytime via the gear icon in the Web UI.
start "" "http://localhost:%PORT%/"
node server.js
pause
