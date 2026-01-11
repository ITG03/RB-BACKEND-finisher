@echo off
REM Deploy frontend to Vercel

echo 🚀 Deploying Beaotodus Frontend to Vercel...

REM Check if Vercel CLI is installed
where vercel >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo ❌ Vercel CLI not found. Installing...
    call npm install -g vercel
)

REM Login to Vercel
echo 📧 Logging into Vercel...
call vercel login

REM Prompt for backend URL
set /p BACKEND_URL="Enter your backend URL (e.g., https://beaotodus-backend.railway.app): "

if "%BACKEND_URL%"=="" (
    echo ❌ Backend URL is required
    exit /b 1
)

REM Deploy to production
echo 📤 Deploying to Vercel...
call vercel --prod --env VITE_API_URL=%BACKEND_URL%

echo.
echo ✅ Frontend deployment complete!
echo 🌐 Your app is now live!
pause
