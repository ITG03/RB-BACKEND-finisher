# 🔧 Troubleshooting: Vercel + SQLite Deployment

## Quick Diagnosis

**Is your app not working?** Follow this flowchart:

```
Does frontend load? (https://your-app.vercel.app)
├─ NO → Check Vercel build logs (Settings → Deployments)
└─ YES → Continue

Can you see the login page?
├─ NO → Check browser console (F12 → Console tab)
└─ YES → Continue

Can you sign up?
├─ NO → Check backend URL in Vercel env vars
└─ YES → Continue

Can you upload documents?
├─ NO → Check backend is running (railway logs)
└─ YES → ✅ Everything working!
```

---

## 🔴 Red Flags & Fixes

### 1. Frontend shows "Network Error" on signup

**Symptom:**
```
POST https://undefined/api/signup → Network Error
```

**Cause:** `VITE_API_URL` environment variable not set

**Fix:**
```bash
# Step 1: Check Vercel env vars
vercel env list

# Should show:
# VITE_API_URL = https://your-backend.railway.app

# Step 2: If missing, add it
vercel env add VITE_API_URL
# Enter: https://your-backend.railway.app

# Step 3: Redeploy
vercel --prod

# Step 4: Clear browser cache
# Press Ctrl+Shift+Delete or Cmd+Shift+Delete
# Delete "All time" → Cache
```

---

### 2. CORS error in browser console

**Error:**
```
Access to XMLHttpRequest at 'https://...' from origin 'https://your-app.vercel.app' 
has been blocked by CORS policy
```

**Cause:** Backend CORS not configured correctly

**Fix:**
```javascript
// Edit server/index.js around line 46
// Change from:
app.use(cors());

// To:
app.use(cors({
  origin: [
    'https://your-app.vercel.app',
    'http://localhost:3000',
    'http://localhost:5173'
  ],
  credentials: true
}));
```

Then redeploy backend:
```bash
git add server/index.js
git commit -m "Fix CORS configuration"
git push origin main
# Railway auto-deploys
```

---

### 3. Backend says "Cannot GET /"

**When accessing:** https://your-backend.railway.app/

**This is normal!** Your backend is an API, not a website. It should:
- ✅ Return error on `/` (not a valid endpoint)
- ✅ Work on `/api/profile` (with proper auth)
- ✅ Work on `/api/login` (for authentication)

**To verify backend is running:**
```bash
curl -i https://your-backend.railway.app/api/status
# Should return: 404 (endpoint not implemented)
# NOT: 503 (service unavailable) or timeout
```

---

### 4. "Database is empty" or "No users found"

**Symptom:**
- Sign-up seems to work
- But can't log in
- `SELECT COUNT(*) FROM users` returns 0

**Cause:** Database not initialized

**Fix:**
```bash
# SSH into Railway
railway shell

# Check if tables exist
sqlite3 db.sqlite ".tables"

# If tables missing, initialize
node init_db.js

# Verify
sqlite3 db.sqlite "SELECT COUNT(*) FROM users;"
exit
```

---

### 5. "500 Internal Server Error" on API calls

**Error appears in:**
- Browser console: `POST /api/signup` → 500
- Railway logs show JavaScript error

**Cause:** Backend code error

**Fix:**
```bash
# Check detailed logs
railway logs

# Look for stack trace, find the issue

# Common issues:
# 1. Database file not found
#    → Run: node init_db.js
# 2. Missing environment variable
#    → railway variables list
# 3. Node version mismatch
#    → railway variables set NODE_VERSION=18
# 4. Port conflict
#    → railway variables set SERVER_PORT=3001

# After fixing, redeploy
git push origin main
```

---

### 6. Documents upload fails

**Symptom:**
- Upload button doesn't work
- Or file disappears after upload

**Cause:** Storage directory missing or permission issues

**Fix:**
```bash
# SSH into Railway
railway shell

# Check storage directory exists
ls -la storage/
# Should show: documents/ photos/

# If missing:
mkdir -p storage/documents
mkdir -p storage/photos

# Check permissions
chmod 755 storage/documents
chmod 755 storage/photos

# Verify
ls -la storage/
exit
```

---

### 7. Login works but can't upload documents

**Issue:** Authenticated but document upload fails

**Cause:** Backend token validation issue

**Fix:**
```bash
# Check token in browser
localStorage.getItem('token')
# Should be a long JWT string starting with "eyJ..."

# Verify backend can validate token
curl -H "Authorization: Bearer YOUR_TOKEN" \
  https://your-backend.railway.app/api/profile

# If returns 401, token is invalid:
# 1. Sign out and sign in again
# 2. Check JWT secret: railway variables list
```

---

### 8. Database corrupted or won't start

**Symptom:**
- Backend crashes on startup
- Logs show: "database is locked" or "corrupted database"

**Fix:**
```bash
# SSH into Railway
railway shell

# Check database integrity
sqlite3 db.sqlite "PRAGMA integrity_check;"
# Should return: "ok"

# If corrupted, backup and recreate:
cp db.sqlite db.sqlite.bak
rm db.sqlite
node init_db.js

# Verify
sqlite3 db.sqlite ".tables"
exit
```

---

### 9. Performance is slow

**Symptom:**
- Sign-up takes 5+ seconds
- File upload very slow
- Dashboard loads slowly

**Cause:** Railway on free tier (limited resources) or network latency

**Fix:**

**Option 1: Upgrade Railway plan (Recommended)**
```
Railway Dashboard → Billing → Upgrade to Pro
```

**Option 2: Optimize backend**
```javascript
// Add database indexing
// Edit server/init_db.js:
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_documents_user ON documents(user_id);
```

**Option 3: Check network latency**
```bash
# Ping your backend
ping your-backend.railway.app
# Should be < 50ms

# If > 100ms, consider changing region
# Railway Settings → Change region closer to you
```

---

### 10. Can't find Railway backend URL

**Where to get it:**
```
1. Go to: railway.app/dashboard
2. Click your project
3. Click "Deployments" tab
4. Look for "Service Endpoint" or "Public URL"
5. Should look like: https://beaotodus-backend.railway.app
```

**If you don't see it:**
```bash
# Use Railway CLI
railway link  # Link to project
railway env   # Show environment variables
railway domains  # Show public URL
```

---

## 📊 Verification Checklist

Run these commands to verify everything:

```bash
# 1. Check frontend is deployed
curl -I https://your-app.vercel.app/
# Should return: 200 OK

# 2. Check backend is running
curl -I https://your-backend.railway.app/
# Should return: 404 (or any non-503 status)

# 3. Check database exists
railway shell
sqlite3 db.sqlite ".tables"
# Should show: users, documents, etc.
exit

# 4. Check environment variables
vercel env list
# Should show: VITE_API_URL = your-backend-url

# 5. Test API connection
curl https://your-backend.railway.app/api/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test"}'
# Should return: {"error":"Invalid credentials"} (or similar)
```

---

## 🆘 Still Stuck?

### Step 1: Check Logs

**Frontend logs:**
```bash
# Vercel Dashboard → Deployments → Select latest → Logs
# Or terminal:
vercel logs
```

**Backend logs:**
```bash
railway logs
# Or with filtering:
railway logs | grep -i error
```

### Step 2: Test Locally

```bash
# Terminal 1: Backend
cd server
npm install
npm start
# Should work locally

# Terminal 2: Frontend
npm install
VITE_API_URL=http://localhost:3001 npm run dev
# Should work locally
```

### Step 3: Check Configuration

```bash
# Vercel config
vercel env list
# Check VITE_API_URL is set

# Railway config
railway variables list
# Check SERVER_JWT_SECRET is set

# GitHub
git status
git log
# Check latest commit is deployed
```

### Step 4: Get Help

1. **Check project documentation:**
   - [COMPLETE_VERCEL_DEPLOYMENT.md](./COMPLETE_VERCEL_DEPLOYMENT.md)
   - [VERCEL_QUICKSTART.md](./VERCEL_QUICKSTART.md)

2. **Check community:**
   - Railway Discord: https://discord.gg/railway
   - Vercel GitHub Discussions: https://github.com/vercel/discussions

3. **Enable debug mode:**
   ```bash
   # Terminal
   DEBUG=* npm run dev

   # Logs will show detailed info
   ```

---

## 🎯 Diagnostic Commands Cheat Sheet

```bash
# Frontend Diagnostics
vercel logs --live              # Stream frontend logs
vercel env list                # Check environment variables
curl https://your-app.vercel.app/ -v  # Test frontend connectivity

# Backend Diagnostics
railway logs                    # Stream backend logs
railway logs --tail 50          # Last 50 lines
railway shell                   # SSH into Railway
  sqlite3 db.sqlite ".tables"   # List tables
  sqlite3 db.sqlite "SELECT COUNT(*) FROM users;"  # Check data
  ls -la storage/               # Check file storage
  exit

# Network Diagnostics
ping your-backend.railway.app   # Test connectivity
curl -I your-backend.railway.app/  # Test HTTP response
nslookup your-backend.railway.app  # Test DNS resolution

# Git/Deploy Diagnostics
git log --oneline -5            # Check recent commits
git status                      # Check uncommitted changes
vercel whoami                   # Check Vercel login
railway whoami                  # Check Railway login
```

---

## ✅ If All Else Fails

**Nuclear Option: Redeploy Everything**

```bash
# 1. Ensure code is clean
git add .
git commit -m "Clean state before redeployment"
git push origin main

# 2. Redeploy frontend
vercel --prod --force

# 3. Redeploy backend
railway deploy

# 4. Clear browser cache
# Ctrl+Shift+Delete → Clear all data

# 5. Test again
# Go to https://your-app.vercel.app
```

**After nuclear redeployment, if still broken:**
1. Check browser console for errors (F12)
2. Check Railway logs: `railway logs`
3. Check Vercel logs: `vercel logs`
4. Try testing locally first

---

## 📝 Common Error Messages & Fixes

| Error | Cause | Fix |
|-------|-------|-----|
| `Failed to fetch` | Backend unreachable | Check `VITE_API_URL` env var |
| `CORS error` | Backend CORS misconfigured | Add your domain to allowed origins |
| `401 Unauthorized` | Invalid token | Sign out, sign in again |
| `500 Internal Error` | Backend crash | Check `railway logs` |
| `Cannot find module` | Missing dependency | Run `npm install` on backend |
| `database is locked` | SQLite conflict | Restart: `railway restart` |
| `ENOENT: no such file` | Missing db file | Run `node init_db.js` |
| `EACCES: permission denied` | File permissions | Run: `chmod 755 storage/` |

---

## 🎓 Learning Resources

- **Railway Docs:** https://railway.app/docs
- **Vercel Docs:** https://vercel.com/docs
- **SQLite Docs:** https://www.sqlite.org/docs.html
- **Express.js Guide:** https://expressjs.com/
- **Node.js Best Practices:** https://nodejs.org/docs

Good luck! 🚀
