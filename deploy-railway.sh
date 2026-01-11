#!/bin/bash
# Deploy backend to Railway.app with SQLite

echo "🚀 Deploying Beaotodus Backend to Railway..."

# Check if railway CLI is installed
if ! command -v railway &> /dev/null; then
    echo "❌ Railway CLI not found. Installing..."
    npm install -g @railway/cli
fi

# Login to Railway
echo "📧 Logging into Railway..."
railway login

# Navigate to server directory
cd server || exit 1

# Initialize Railway project (if needed)
if [ ! -f "railway.json" ]; then
    echo "📝 Initializing Railway project..."
    railway init
fi

# Set environment variables
echo "🔐 Setting environment variables..."
railway variables set NODE_ENV=production
railway variables set SERVER_PORT=3001

# Prompt for JWT secret
read -p "Enter a strong JWT secret (or press Enter for auto-generated): " JWT_SECRET
if [ -z "$JWT_SECRET" ]; then
    JWT_SECRET=$(openssl rand -base64 32)
    echo "Generated JWT secret: $JWT_SECRET"
fi
railway variables set SERVER_JWT_SECRET="$JWT_SECRET"

# Deploy
echo "📤 Deploying to Railway..."
railway up

# Get the deployment URL
echo ""
echo "✅ Deployment complete!"
echo "📍 Your backend URL will be shown above"
echo "📝 Copy the URL and add it to Vercel environment variables as VITE_API_URL"
