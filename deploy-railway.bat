@echo off
REM Deploy backend to Railway.app with SQLite

echo 🚀 Deploying Beaotodus Backend to Railway...

REM Check if railway CLI is installed
where railway >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo ❌ Railway CLI not found. Installing...
    npm install -g @railway/cli
)

REM Login to Railway
echo 📧 Logging into Railway...
call railway login

REM Navigate to server directory
cd server

REM Initialize Railway project
if not exist "railway.json" (
    echo 📝 Initializing Railway project...
    call railway init
)

REM Set environment variables
echo 🔐 Setting environment variables...
call railway variables set NODE_ENV=production
call railway variables set SERVER_PORT=3001

REM Prompt for JWT secret
set /p JWT_SECRET="Enter a strong JWT secret (or press Enter for default): "
if "%JWT_SECRET%"=="" (
    set JWT_SECRET=dev-secret-change-in-production
)
call railway variables set SERVER_JWT_SECRET=%JWT_SECRET%

REM Deploy
echo 📤 Deploying to Railway...
call railway up

REM Display next steps
echo.
echo ✅ Deployment complete!
echo 📍 Your backend URL will be shown above
echo 📝 Copy the URL and add it to Vercel environment variables as VITE_API_URL
pause
