@echo off
REM Quick GitHub Push Script for Beaotodus
REM This script will push your local changes to GitHub

echo.
echo ================================
echo Beaotodus - GitHub Push Script
echo ================================
echo.

REM Check if git is initialized
if not exist .git (
    echo Error: Git not initialized. Run 'git init' first.
    pause
    exit /b 1
)

REM Check git status
echo Checking repository status...
git status

echo.
echo ================================
echo Ready to push?
echo ================================
echo.

REM Stage all changes
echo Staging changes...
git add .

REM Get commit message
set /p message="Enter commit message: "

if "%message%"=="" (
    echo Error: Commit message cannot be empty
    pause
    exit /b 1
)

REM Commit
echo Committing changes...
git commit -m "%message%"

REM Check if remote is set
git remote get-url origin >nul 2>&1
if errorlevel 1 (
    echo.
    echo Remote not set! Setting up remote...
    set /p remote_url="Enter GitHub repository URL: "
    git remote add origin "%remote_url%"
    echo Remote added successfully!
)

REM Push to GitHub
echo.
echo Pushing to GitHub...
git push -u origin main

echo.
echo ================================
echo Push complete!
echo ================================
echo Your changes are now on GitHub.
echo.
pause
