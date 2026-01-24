@echo off
echo ===================================================
echo     OCTA8 HYBRID DEPLOYMENT STARTER
echo ===================================================
echo.

:: 1. Check for Python
py --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Python not found. Please install Python.
    pause
    exit /b
)

:: 2. Start Backend
echo.
echo [INFO] Starting Backend Server on Port 5000...
echo        - Health Check: http://localhost:5000/health
echo.
cd backend
py app.py
pause
