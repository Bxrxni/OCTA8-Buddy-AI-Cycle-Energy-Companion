@echo off
echo ===================================================
echo     OCTA8 GITHUB PUSHER
echo ===================================================
echo.

:: 1. Check for Git
where git >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Git is not installed or not in your PATH.
    echo Please install Git from: https://git-scm.com/download/win
    echo After installing, restart your terminal and run this script again.
    pause
    exit /b
)

:: 2. Initialize and Commit
echo [INFO] Initializing Git repository...
git init
echo [INFO] Adding files...
git add README.md
git add .
echo [INFO] Committing files...
git commit -m "Initial commit of Octa8 Hybrid App"

:: 3. Configure Remote
echo [INFO] Setting up remote 'origin'...
git branch -M main
git remote add origin https://github.com/Bxrxni/cycle-sync-pro.git
:: If remote already exists, update it just in case
git remote set-url origin https://github.com/Bxrxni/cycle-sync-pro.git

:: 4. Push
echo.
echo [INFO] Pushing to GitHub...
echo        Target: https://github.com/Bxrxni/cycle-sync-pro.git
echo.
git push -u origin main

if %errorlevel% neq 0 (
    echo.
    echo [ERROR] Push failed.
    echo Possible reasons:
    echo 1. The repository 'cycle-sync-pro' does not exist on your GitHub.
    echo    -> Please create it here: https://github.com/new
    echo 2. You are not logged in.
    echo    -> Run 'gh auth login' or use a Personal Access Token.
) else (
    echo.
    echo [SUCCESS] Code pushed successfully!
)

pause
