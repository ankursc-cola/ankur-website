@echo off
REM Double-click to pull the latest code from GitHub and start the local dev server.
cd /d "%~dp0"
call npm run dev
pause
