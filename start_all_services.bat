@echo off
TITLE Psychological Disorder Prediction Platform
cd /d "%~dp0"

echo =====================================================================
echo  Starting Psychological Disorder Prediction Web Application
echo =====================================================================
echo.

echo [0/3] Clearing any previous instances on ports 3000, 8000, 8080...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :3000 ^| findstr LISTENING') do taskkill /f /pid %%a >nul 2>&1
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :8000 ^| findstr LISTENING') do taskkill /f /pid %%a >nul 2>&1
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :8080 ^| findstr LISTENING') do taskkill /f /pid %%a >nul 2>&1

REM Detect PHP Executable (prefer WAMP PHP 8.3 if present)
set "PHP_CMD=php"
if exist "C:\wamp64\bin\php\php8.3.14\php.exe" (
    set "PHP_CMD=C:\wamp64\bin\php\php8.3.14\php.exe"
)

echo [1/3] Starting Python ML Microservice (FastAPI on Port 8000)...
start "1. Python ML Microservice (Port 8000)" /d "%~dp0ml-engine" cmd /k python -m uvicorn server:app --host 127.0.0.1 --port 8000

ping 127.0.0.1 -n 3 >nul

echo [2/3] Starting PHP REST API Middleware (Port 8080)...
start "2. PHP REST API (Port 8080)" /d "%~dp0backend-php" cmd /k "%PHP_CMD%" -S 127.0.0.1:8080 router.php

ping 127.0.0.1 -n 3 >nul

echo [3/3] Starting Next.js Frontend (Port 3000)...
start "3. Next.js Frontend (Port 3000)" /d "%~dp0frontend" cmd /k call npm.cmd run dev

echo.
echo =====================================================================
echo  All 3 services have been launched in separate console windows!
echo =====================================================================
echo  - Frontend Web UI:  http://localhost:3000
echo  - PHP REST API:     http://127.0.0.1:8080/api/stats.php
echo  - Python ML Engine: http://127.0.0.1:8000/health
echo =====================================================================
echo.
echo You can keep this window open or close it. To stop all services,
echo double-click 'stop-servers.bat'.
echo.
pause
