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

:: 2. Check for Ollama
where ollama >nul 2>&1
if %errorlevel% neq 0 (
    echo [WARNING] Ollama command not found.
    echo Please make sure Ollama is installed and running in the background.
    echo If it is running, you can ignore this warning.
) else (
    echo [INFO] Ollama found. Ensuring it is served...
    start /B ollama serve
)

:: 3. Start Backend
echo.
echo [INFO] Starting Backend Server on Port 5000...
echo        - Health Check: http://localhost:5000/health
echo.
cd octa8_python
py app.py
pause
