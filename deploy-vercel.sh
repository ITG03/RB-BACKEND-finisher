#!/bin/bash
# Deploy frontend to Vercel

echo "🚀 Deploying Beaotodus Frontend to Vercel..."

# Check if Vercel CLI is installed
if ! command -v vercel &> /dev/null; then
    echo "❌ Vercel CLI not found. Installing..."
    npm install -g vercel
fi

# Login to Vercel
echo "📧 Logging into Vercel..."
vercel login

# Prompt for backend URL
read -p "Enter your backend URL (e.g., https://beaotodus-backend.railway.app): " BACKEND_URL

if [ -z "$BACKEND_URL" ]; then
    echo "❌ Backend URL is required"
    exit 1
fi

# Deploy to production
echo "📤 Deploying to Vercel..."
vercel --prod --env VITE_API_URL="$BACKEND_URL"

echo ""
echo "✅ Frontend deployment complete!"
echo "🌐 Your app is now live!"
