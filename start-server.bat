@echo off
REM Start the development server for audit logs testing

cd /d "%~dp0\server"
echo.
echo ========================================
echo Starting Audit Logs Development Server
echo ========================================
echo.
echo Port: 3001
echo Database: db.sqlite
echo.
echo Press Ctrl+C to stop the server
echo.

node index.js

pause
