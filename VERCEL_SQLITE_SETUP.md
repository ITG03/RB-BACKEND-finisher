# 🚀 Deploying Beaotodus to Vercel with SQLite Backend

This guide explains how to deploy your **frontend on Vercel** and **backend on a persistent platform** while keeping SQLite as your database.

---

## 📋 Architecture Overview

Since Vercel Functions are **stateless and ephemeral**, SQLite (file-based) cannot work directly on Vercel. Instead:

```
┌─────────────────────────────────────────────────────────────┐
│  Frontend: Beaotodus React App (Vercel)                     │
│  - Next.js/Vite SPA deployed on Vercel                      │
│  - Environment: VITE_API_URL = https://backend-domain.com   │
└────────────────────┬────────────────────────────────────────┘
                     │
                     │ HTTPS API Calls
                     │ (Cors Enabled)
                     │
┌────────────────────▼────────────────────────────────────────┐
│  Backend: Node.js + Express + SQLite                        │
│  - Deployed on: Railway, Render, Fly.io, or AWS EC2        │
│  - Persistent filesystem for SQLite database               │
│  - File uploads stored in /storage directory               │
└─────────────────────────────────────────────────────────────┘
```

---

## 🎯 Step 1: Prepare Frontend for Vercel

### 1.1 Create `.env.vercel` file

```bash
# For production on Vercel
VITE_API_URL=https://your-backend-domain.com
```

### 1.2 Update `vercel.json`

```json
{
  "version": 2,
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "env": {
    "VITE_API_URL": "@backend_url"
  },
  "headers": [
    {
      "source": "/api/(.*)",
      "headers": [
        {
          "key": "Access-Control-Allow-Origin",
          "value": "*"
        }
      ]
    }
  ]
}
```

### 1.3 Deploy to Vercel

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy frontend only
vercel --prod
```

When prompted for environment variables, set:
- `VITE_API_URL` = `https://your-backend-url.com` (backend domain)

---

## 🎯 Step 2: Deploy Backend with SQLite

Choose one of these platforms that support persistent filesystems:

### **Option A: Railway.app (Recommended - Easiest)**

#### 2.1 Create Railway Account
1. Go to [railway.app](https://railway.app)
2. Sign up with GitHub
3. Create a new project

#### 2.2 Deploy Backend
```bash
# Install Railway CLI
npm install -g @railway/cli

# Login to Railway
railway login

# Initialize Railway
railway init

# Set environment variables
railway variables set SERVER_JWT_SECRET="your-secret-key"
railway variables set SERVER_PORT=3001

# Deploy
railway up
```

#### 2.3 Get Backend URL
After deployment, Railway provides a public URL like:
```
https://beaotodus-backend-production.up.railway.app
```

### **Option B: Render.com**

#### 2.1 Create Render Account
1. Go to [render.com](https://render.com)
2. Connect GitHub repository
3. Create new Web Service

#### 2.2 Configuration
- **Build Command**: `cd server && npm install`
- **Start Command**: `cd server && npm start`
- **Environment Variables**:
  ```
  SERVER_JWT_SECRET=your-secret-key
  SERVER_PORT=3001
  NODE_ENV=production
  ```

#### 2.3 Deploy
Push to GitHub → Render auto-deploys

### **Option C: Fly.io**

```bash
# Install Fly CLI
curl -L https://fly.io/install.sh | sh

# Login and initialize
fly auth login
cd server
fly launch

# Set secrets
fly secrets set SERVER_JWT_SECRET="your-secret-key"

# Deploy
fly deploy
```

### **Option D: AWS EC2 (Self-hosted)**

```bash
# Launch t3.micro instance (free tier eligible)
# SSH into instance
ssh -i your-key.pem ec2-user@your-instance.ip

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Clone repository
git clone https://github.com/your-username/beaotodus.git
cd beaotodus/server

# Install dependencies
npm install

# Create .env file
cat > .env << EOF
SERVER_JWT_SECRET=your-secret-key
SERVER_PORT=3001
NODE_ENV=production
EOF

# Install PM2 for process management
sudo npm install -g pm2

# Start backend
pm2 start index.js --name beaotodus-server
pm2 startup
pm2 save

# Open port 3001
sudo ufw allow 3001

# Get your EC2 public IP and use as backend URL
```

---

## 🔗 Step 3: Connect Frontend to Backend

### 3.1 Update Vercel Environment Variables

After deploying backend, update Vercel:

```bash
vercel env add VITE_API_URL
# Enter: https://your-backend-domain.com
```

Or in Vercel Dashboard:
1. Go to Project Settings
2. Environment Variables
3. Add `VITE_API_URL = https://your-backend-domain.com`

### 3.2 Redeploy Frontend

```bash
vercel --prod
```

---

## ✅ Step 4: Verify Setup

### 4.1 Test API Connection

```bash
# From terminal
curl -X GET https://your-backend-domain.com/api/status

# Should return 200 OK
```

### 4.2 Test Frontend Sign-up

1. Go to `https://your-vercel-domain.com/signup`
2. Create account
3. Check backend logs for database activity

### 4.3 Check Backend Logs

**Railway:**
```bash
railway logs
```

**Render:**
```
Dashboard → Service → Logs
```

**Fly.io:**
```bash
fly logs
```

**EC2:**
```bash
pm2 logs beaotodus-server
```

---

## 🔒 Security Considerations

### 1. CORS Configuration
Backend already has CORS enabled. Verify in [server/index.js](./server/index.js):

```javascript
app.use(cors()); // Allows all origins
```

For production, restrict CORS:

```javascript
const allowedOrigins = [
  'https://your-vercel-domain.com',
  'https://your-custom-domain.com'
];

app.use(cors({
  origin: allowedOrigins,
  credentials: true
}));
```

### 2. JWT Secret
Always use a strong, unique secret:

```bash
# Generate random secret
openssl rand -base64 32
```

Set it in production environment variables.

### 3. HTTPS Only
Ensure all API calls use HTTPS in production:

```typescript
// In AuthContext.tsx - production will use HTTPS via VITE_API_URL
const API = import.meta.env.VITE_API_URL || 'http://localhost:3001';
```

### 4. Database Backup
For Railway/Render/EC2, set up automated backups:

```bash
# Railway backup
railway backup create

# AWS S3 backup (monthly)
0 0 1 * * /path/to/backup-script.sh
```

---

## 🔄 Database Persistence

Your SQLite database will persist across:

- ✅ Server restarts (all platforms)
- ✅ Code redeployments (all platforms)
- ✅ Automatic scaling (Railway/Render)
- ✅ Crash recovery (PM2/systemd handles)

---

## 📊 Monitoring & Logs

### Real-time Logs

**Railway Dashboard:**
```
Project → Logs (real-time streaming)
```

**Render Dashboard:**
```
Service → Logs (last 100 lines)
```

**EC2 with PM2:**
```bash
pm2 monit                    # Live monitoring
pm2 logs beaotodus-server    # View logs
pm2 logs beaotodus-server --lines 100  # Last 100 lines
pm2 logs beaotodus-server --err        # Error logs only
```

---

## 🚨 Troubleshooting

### Frontend can't connect to backend
1. Check `VITE_API_URL` in Vercel environment variables
2. Verify backend domain is correct and accessible
3. Check CORS settings in backend
4. Check browser console for network errors

### Database errors on backend
1. SSH into server and check SQLite:
   ```bash
   cd server
   sqlite3 db.sqlite
   .tables  # List tables
   ```

2. Check disk space:
   ```bash
   df -h  # Check storage
   du -sh storage/  # Check storage folder size
   ```

### High latency between frontend and backend
- Use backend and frontend in the same region (if possible)
- Enable caching for static files
- Consider using CDN for frontend (Vercel handles this)

---

## 📈 Cost Estimate

| Service | Tier | Cost |
|---------|------|------|
| Vercel | Hobby (Free) | $0 |
| Railway | Free credits + Pay-as-you-go | $5-20/month |
| Render | Free (with limitations) | $7+/month |
| Fly.io | Free allowance + usage | $5-15/month |
| AWS EC2 | t3.micro (Free tier 1 year) | $0-11/month after |

**Total: $0-30/month** (depending on traffic)

---

## 🎯 Production Checklist

- [ ] Backend deployed to persistent platform
- [ ] Database backed up and accessible
- [ ] Frontend deployed to Vercel
- [ ] Environment variables set correctly
- [ ] API connection tested end-to-end
- [ ] CORS configured for production domains
- [ ] JWT secret set to strong value
- [ ] HTTPS enforced everywhere
- [ ] Error logging configured
- [ ] Monitoring/alerts set up
- [ ] Backup strategy implemented

---

## 📚 Next Steps

1. Choose a backend hosting platform
2. Deploy backend (follow platform guide above)
3. Get backend URL
4. Update Vercel environment variables
5. Redeploy frontend
6. Test signup/login flow
7. Monitor logs for errors
8. Set up automated backups

Good luck! Your SQLite database will work perfectly on this architecture. 🎉
