# 📋 Vercel + SQLite Deployment Quick Reference

## 🎯 Quick Deployment Path (15 minutes)

### Step 1: Deploy Backend to Railway (5 min)
```bash
# Windows
.\deploy-railway.bat

# macOS/Linux
bash deploy-railway.sh
```

**After deployment:**
- Copy the Railway URL shown (e.g., `https://beaotodus-backend.railway.app`)

### Step 2: Deploy Frontend to Vercel (5 min)
```bash
# Windows
.\deploy-vercel.bat

# macOS/Linux
bash deploy-vercel.sh
```

**When prompted:**
- Paste your Railway backend URL
- Wait for deployment to complete

### Step 3: Verify (5 min)
1. Open your Vercel URL
2. Sign up for an account
3. Upload a document
4. Check backend logs on Railway

---

## 🏗️ Architecture

```
Your Domain (Vercel Frontend)
         ↓ (API calls)
Backend on Railway + SQLite
         ↓ (persistent storage)
SQLite Database File
```

---

## 📁 What Gets Deployed Where

### Vercel (Frontend Only)
- ✅ `src/` directory
- ✅ `index.html`
- ✅ `package.json` (frontend deps)
- ❌ `server/` (not deployed)
- ❌ SQLite database (not needed)

### Railway (Backend Only)
- ✅ `server/index.js`
- ✅ `server/package.json`
- ✅ `db.sqlite` (persistent)
- ✅ `storage/` directory

---

## 🔐 Environment Variables

### Vercel (Frontend)
```
VITE_API_URL=https://beaotodus-backend.railway.app
```

### Railway (Backend)
```
NODE_ENV=production
SERVER_PORT=3001
SERVER_JWT_SECRET=your-secret-key
```

---

## 🧪 Testing After Deployment

### Test 1: Backend is running
```bash
curl https://beaotodus-backend.railway.app/
# Should return HTML or error (not timeout)
```

### Test 2: Frontend loads
```
Open: https://your-vercel-app.vercel.app
# Should load without errors
```

### Test 3: Sign-up works
1. Go to `/signup`
2. Create account with email
3. Should succeed without errors

### Test 4: Check database
```bash
# SSH into Railway
railway shell

# View database
sqlite3 db.sqlite
sqlite> .tables
sqlite> SELECT COUNT(*) FROM users;
sqlite> .quit
```

---

## 🚨 Common Issues & Fixes

### Issue: "Network request failed" on frontend
**Solution:**
1. Check Vercel environment variable `VITE_API_URL` is set correctly
2. Verify Railway backend URL is correct
3. Ensure Railway backend is running: `railway logs`

### Issue: "CORS error" in browser console
**Solution:**
Railway backend has CORS enabled globally. This is OK for MVP.
For production, edit `server/index.js` line ~30:
```javascript
app.use(cors({
  origin: 'https://your-vercel-domain.com'
}));
```

### Issue: Database not found on Railway
**Solution:**
1. SSH into Railway: `railway shell`
2. Check if db.sqlite exists: `ls -la`
3. If missing, re-run: `node init_db.js`

### Issue: Slow performance
**Solution:**
- Railway may be on free tier (shared resources)
- Upgrade to paid plan for better performance
- Consider moving backend to same region as users

---

## 💰 Cost Estimate

| Service | Free Tier | Cost |
|---------|-----------|------|
| Vercel | Yes (5GB/month) | $0 (free tier is generous) |
| Railway | Yes ($5 monthly credit) | $5-20/month after credits |
| Total | Partial | ~$5-20/month |

---

## 📞 Quick Troubleshooting

**Backend not responding:**
```bash
railway logs
# Check for errors in logs
```

**Check backend health:**
```bash
curl -I https://your-railway-url/api/status
# Should return 200 or 404 (not timeout)
```

**View frontend build:**
```bash
vercel --list
# Shows all deployments
```

---

## 🔄 Redeploying After Code Changes

### Frontend changes:
```bash
git add .
git commit -m "Update frontend"
git push origin main
# Vercel auto-deploys

# Or manually:
vercel --prod
```

### Backend changes:
```bash
git add .
git commit -m "Update backend"
git push origin main
# Railway auto-deploys

# Or manually:
railway deploy
```

---

## 📚 Full Documentation

See **[VERCEL_SQLITE_SETUP.md](./VERCEL_SQLITE_SETUP.md)** for:
- Detailed setup instructions
- Security configuration
- Backup strategies
- Monitoring & logging
- Cost optimization

---

## ✅ Checklist

- [ ] Backend deployed to Railway
- [ ] Backend URL copied
- [ ] Frontend deployed to Vercel
- [ ] `VITE_API_URL` set in Vercel
- [ ] Frontend redeployed after setting env vars
- [ ] Tested sign-up flow
- [ ] Checked backend logs for errors
- [ ] Database persists across restarts
