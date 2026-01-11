# 🚀 Beaotodus: Complete Vercel Deployment Guide (SQLite Edition)

> **TL;DR**: Deploy backend to Railway (keeps SQLite), frontend to Vercel. Takes ~15 minutes.

---

## 📊 Why This Approach?

**The Problem:**
- Vercel is serverless → ephemeral filesystem
- SQLite is file-based → needs persistent storage
- ❌ SQLite can't work directly on Vercel

**The Solution:**
- ✅ Backend (Express + SQLite) on Railway.app (persistent VM)
- ✅ Frontend (React) on Vercel (serverless, optimal for SPA)
- ✅ CORS enabled → both communicate seamlessly

**Benefits:**
- 🛡️ Keeps your SQLite database (no migration needed)
- 🚀 Frontend still on Vercel (fast, scalable)
- 💰 Cheapest option (~$5-20/month)
- 📦 Minimal code changes
- 🔄 Auto-deploys from GitHub

---

## 🎯 Architecture Diagram

```
┌──────────────────────────────────────────────────────────────┐
│                     CLIENT BROWSER                           │
│                                                               │
│  https://your-app.vercel.app (React SPA)                    │
└─────────────────────────────┬────────────────────────────────┘
                              │
                              │ HTTPS API Calls
                              │ (JSON, JWT Auth)
                              │
┌─────────────────────────────▼────────────────────────────────┐
│              RAILWAY VM (Linux Container)                    │
│                                                               │
│  └─ Node.js Express Server (port 3001)                      │
│     ├─ CORS enabled                                          │
│     ├─ JWT authentication                                    │
│     ├─ File uploads (/storage)                               │
│     └─ SQLite connection                                     │
│                                                               │
│  └─ SQLite Database                                          │
│     ├─ users table                                           │
│     ├─ documents table                                       │
│     ├─ audit_logs table                                      │
│     └─ Persistent across restarts ✅                         │
│                                                               │
│  └─ Storage Directory                                        │
│     ├─ /storage/documents (user files)                       │
│     ├─ /storage/photos (user avatars)                        │
│     └─ Persistent across restarts ✅                         │
└──────────────────────────────────────────────────────────────┘
```

---

## 📋 Pre-Deployment Checklist

- [ ] GitHub repository created and code pushed
- [ ] Node.js 18+ installed locally
- [ ] `npm` working on your machine
- [ ] Git configured with your GitHub account
- [ ] Vercel account created
- [ ] Railway account created

---

## 🚀 Deployment Steps

### Phase 1: Prepare Repository (5 min)

**1.1 Ensure code is in GitHub**
```bash
cd your-project
git remote -v
# Should show: origin https://github.com/your-username/beaotodus.git

# If not, initialize:
git init
git remote add origin https://github.com/your-username/beaotodus.git
git add .
git commit -m "Initial commit"
git branch -M main
git push -u origin main
```

**1.2 Verify local setup works**
```bash
# Terminal 1: Start backend
cd server
npm install
npm start
# Should see: "Server running on port 3001"

# Terminal 2: Start frontend
npm install
npm run dev
# Should see: "http://localhost:5174"
```

**1.3 Test locally**
- Open http://localhost:5174
- Try signup (should work)
- Check http://localhost:3001/api/profile (should return 401)

---

### Phase 2: Deploy Backend to Railway (5 min)

**2.1 Create Railway Account**
- Visit: https://railway.app
- Sign up with GitHub
- Create new project

**2.2 Deploy Backend**

**Option A: Using Automated Script (Easiest for Windows)**
```bash
# Windows users:
.\deploy-railway.bat

# macOS/Linux users:
bash deploy-railway.sh

# Follow prompts to:
# 1. Login to Railway
# 2. Set environment variables
# 3. Deploy

# Wait for completion → Copy backend URL
```

**Option B: Manual Deployment**
```bash
# Install Railway CLI
npm install -g @railway/cli

# Login
railway login

# Deploy
cd server
railway up

# Get URL from terminal output
```

**2.3 Verify Backend is Running**
```bash
# Replace with your Railway URL
curl https://your-backend.railway.app/

# Should return: 200 OK (with HTML or error message, not timeout)
```

---

### Phase 3: Deploy Frontend to Vercel (5 min)

**3.1 Create Vercel Project**
- Visit: https://vercel.com
- Sign up / Login with GitHub
- Import your GitHub repository
- Choose to deploy `main` branch

**3.2 Set Environment Variable**

In Vercel Dashboard:
1. Go to: Settings → Environment Variables
2. Add variable:
   ```
   Name:  VITE_API_URL
   Value: https://your-backend.railway.app  (from Step 2.3)
   ```
3. Save and redeploy

**Alternative: Using Deployment Script**
```bash
# Windows:
.\deploy-vercel.bat

# macOS/Linux:
bash deploy-vercel.sh

# When prompted, paste your Railway URL
```

**3.3 Verify Frontend is Running**
- Visit: https://your-app.vercel.app
- Should load React app without errors
- Check browser console (F12) for any errors

---

### Phase 4: Test Integration (5 min)

**4.1 Test Sign-up**
1. Go to `/signup` page
2. Fill in details:
   - Email: test@example.com
   - Password: Test@123
   - Full Name: Test User
3. Click sign-up
4. Should create account and redirect to dashboard

**4.2 Test API Connection**
```bash
# In browser console (F12):
const token = localStorage.getItem('token');
fetch('https://your-backend.railway.app/api/profile', {
  headers: { 'Authorization': `Bearer ${token}` }
})
.then(r => r.json())
.then(d => console.log(d))
```

**4.3 Verify Database**
```bash
# SSH into Railway backend
railway shell

# Check database
sqlite3 db.sqlite
sqlite> SELECT COUNT(*) FROM users;
sqlite> .exit
```

**4.4 Test File Upload**
1. On dashboard, upload a document
2. Should see file appear in list
3. Download should work
4. Check Rails storage: `railway shell` → `ls -la storage/`

---

## 🔐 Security Configuration

### 1. Update JWT Secret (Important!)

**Current (Development):**
```
SERVER_JWT_SECRET=dev-secret-change-in-production
```

**Generate Strong Secret:**
```bash
# Generate 32-character random secret
openssl rand -base64 32
# OR
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

**Update in Railway:**
```bash
railway variables set SERVER_JWT_SECRET="your-generated-secret"
```

### 2. Enable CORS Only for Your Domain

Edit `server/index.js` around line 46:

```javascript
// Replace this:
app.use(cors());

// With this:
const allowedOrigins = [
  'https://your-app.vercel.app',
  'https://your-custom-domain.com'
];

app.use(cors({
  origin: (origin, callback) => {
    if (allowedOrigins.includes(origin) || !origin) {
      callback(null, true);
    } else {
      callback(new Error('CORS not allowed'));
    }
  },
  credentials: true
}));
```

Then redeploy backend:
```bash
git push origin main
# Railway auto-deploys
```

### 3. HTTPS Enforcement

- ✅ Vercel: Automatic HTTPS
- ✅ Railway: Automatic HTTPS
- ✅ Update frontend to use `https://` URLs only

---

## 📊 Database Persistence Verification

Your SQLite database persists across:

✅ **Server restarts:**
```bash
railway restart  # Restarts container
# Database still accessible → ✅ Works
```

✅ **Code redeployments:**
```bash
git push origin main
# Railway rebuilds and restarts
# Database still accessible → ✅ Works
```

✅ **Automatic crashes:**
```bash
# If process crashes, Railway auto-restarts
# Database still accessible → ✅ Works
```

---

## 📈 Monitoring & Debugging

### View Backend Logs

**Railway Dashboard:**
```
1. Go to: railway.app/dashboard
2. Click your project
3. Click "Logs" tab
4. See real-time logs
```

**Terminal:**
```bash
railway logs
railway logs --follow  # Stream logs
```

### Common Issues & Solutions

**Issue: "Cannot GET /" when visiting Railway URL**
```
✓ Normal! Railway backend is not a web server
✓ It's just an API
✓ Test with: curl https://your-railway-url/api/profile
```

**Issue: Frontend shows "Network error"**
1. Check Vercel env var `VITE_API_URL` is correct
2. Check Railway backend is running: `railway logs`
3. Test CORS: `curl -I https://your-railway-url/`

**Issue: Sign-up fails with "500 error"**
1. Check Railway logs: `railway logs`
2. Check database exists: `railway shell` → `sqlite3 db.sqlite .tables`
3. Re-initialize if needed: `node init_db.js`

**Issue: Database is empty**
```bash
# SSH into Railway
railway shell

# Re-initialize database
node init_db.js

# Verify
sqlite3 db.sqlite ".tables"
```

---

## 💰 Cost Breakdown

| Service | Tier | Cost | Notes |
|---------|------|------|-------|
| **Vercel** | Hobby (Free) | $0/month | Includes 100GB bandwidth |
| **Railway** | Free + Usage | $5-20/month | $5 monthly credit, then pay-as-you-go |
| **Custom Domain** | Optional | $12+/year | Domain registrar (Namecheap, GoDaddy) |
| **Total** | | **$0-30/month** | Scales with traffic |

**Breakdown:**
- 1,000 monthly users: ~$5-8/month
- 10,000 monthly users: ~$15-20/month
- 100,000+ monthly users: Upgrade to Railway Pro ($25+/month)

---

## 🔄 Updating Your Application

### After Code Changes:

**Frontend:**
```bash
git add .
git commit -m "Update dashboard"
git push origin main
# Vercel auto-deploys from main branch
```

**Backend:**
```bash
git add server/
git commit -m "Fix API endpoint"
git push origin main
# Railway auto-deploys from main branch
```

**Deploy Manually:**
```bash
# Frontend
vercel --prod

# Backend
railway deploy
```

---

## 🔒 Production Checklist

- [ ] JWT secret is strong (32+ chars, random)
- [ ] CORS limited to your domain
- [ ] HTTPS enforced everywhere
- [ ] Database backed up (Railway → Settings → Backups)
- [ ] Environment variables set in both Vercel and Railway
- [ ] Tested sign-up, login, file upload
- [ ] Verified database persists
- [ ] Checked error logs for warnings
- [ ] Set up monitoring (Railway alerts)
- [ ] Configured auto-restart on failure

---

## 📚 Next Steps

### Immediate:
1. Follow Phase 1-4 above (15 minutes)
2. Test all features work
3. Celebrate! 🎉

### Short Term (Week 1):
- [ ] Set up custom domain (optional)
- [ ] Configure backups
- [ ] Add monitoring/alerts
- [ ] Review security logs

### Medium Term (Month 1):
- [ ] Optimize database indexes
- [ ] Add caching layer
- [ ] Monitor performance metrics
- [ ] Plan for scaling

### Long Term (After 1000 users):
- [ ] Consider PostgreSQL migration
- [ ] Set up Redis caching
- [ ] Implement CDN
- [ ] Scale database replicas

---

## 📞 Support Resources

**Official Docs:**
- Railway: https://railway.app/docs
- Vercel: https://vercel.com/docs
- Node.js: https://nodejs.org/docs

**Common Issues:**
- See [VERCEL_QUICKSTART.md](./VERCEL_QUICKSTART.md)
- See [VERCEL_SQLITE_SETUP.md](./VERCEL_SQLITE_SETUP.md)

**Community Help:**
- Railway Discord: https://discord.gg/railway
- Vercel Discussions: https://github.com/vercel/discussions

---

## 🎊 Congratulations!

You've successfully deployed a full-stack application with:
- ✅ Persistent SQLite database
- ✅ Node.js/Express backend on Railway
- ✅ React frontend on Vercel
- ✅ Secure authentication
- ✅ File uploads & storage
- ✅ Real-time data sync

**Your app is now live!** 🚀

For questions about specific features, see the respective documentation files:
- Admin panel: [ADMIN_GUIDE.md](./ADMIN_GUIDE.md)
- Learning modules: [LEARNING_HUB_IMPROVEMENTS.md](./LEARNING_HUB_IMPROVEMENTS.md)
- Finances: [FINANCES_README.md](./FINANCES_README.md)
- Audit logs: [AUDIT_LOGS_README.md](./AUDIT_LOGS_README.md)
