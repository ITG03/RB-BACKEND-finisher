# Quick Start Guide

## 🚀 Start the System in 3 Steps

### Step 1: Start the Backend Server
```powershell
cd server
node index.js
```

Expected output:
```
✅ Loaded .env.local into process.env
✅ SQLite database connected
✅ Server running on port 3001
📦 Database Type: SQLITE
📁 Database Path: ...server/db.sqlite
🔐 JWT secret: dev-secret (change in production)
```

### Step 2: Start the Frontend Dev Server (New Terminal)
```powershell
npm run dev
```

Expected output:
```
VITE v6.4.1  ready in XXX ms

➜  Local:   http://localhost:5173/
```

### Step 3: Open in Browser
Visit: **http://localhost:5173**

---

## 🔑 Login Credentials

### First Time Setup
When you create the first user, they automatically become an admin:

**Create Admin:**
```
Email: admin@example.com
Password: Admin123!
Name: System Administrator
```

Click "Signup" and you'll be logged in as admin.

### Create Regular User
Open an incognito/private window and sign up with:
```
Email: client@example.com
Password: Client123!
Name: Regular Client
```

---

## 📱 System Features to Test

### Admin Features
1. **Users Management** - `/admin` 
   - Search users by name/email
   - Click on user to view details
   - Delete users

2. **Finance Applications** - `/admin/finances` ✨ NEW
   - View pending finance requests
   - Filter by status and type
   - Approve or reject applications

3. **Audit Logs** - `/admin/audit-logs`
   - View all system activity
   - Filter by action, admin, date

4. **Learning Management** - `/admin/learning`
   - Create courses
   - Add course materials
   - Track student progress

### Client Features
1. **Dashboard** - `/dashboard`
   - Market overview
   - News feed
   - Market indicators

2. **Documents** - `/documents`
   - Upload documents
   - Download files
   - Manage your files

3. **Learning** - `/learning`
   - Browse available courses
   - View course progress
   - Complete materials

4. **Finances** - `/finances`
   - Apply for investments
   - Apply for loans
   - Apply for mutual funds
   - Apply for savings plans
   - Track application status

5. **Account** - `/account`
   - Update profile
   - Upload profile photo
   - Change personal info

---

## 📝 Test Flow: Finance Application

1. **Login as Admin** - Create some financial products first
   - Go to `/admin/finances` and navigate to create (or use existing test data)

2. **Login as Client** - Apply for a product
   - Go to `/finances`
   - Click "Apply" for an investment/loan/fund/savings plan
   - Fill out the form
   - Click Submit

3. **Back to Admin** - Review and approve/reject
   - Go to `/admin/finances`
   - See the pending application
   - Click "Approve" or "Reject"
   - (Optional) Enter rejection reason

4. **Back to Client** - Check status
   - Go to `/finances` 
   - See your application status updated

---

## 🛠️ Common Commands

### Build for Production
```powershell
npm run build
# Creates optimized dist/ folder for deployment
```

### Type Check
```powershell
npm run typecheck
# Check TypeScript errors
```

### Lint
```powershell
npm run lint
# Check code style
```

### Reset Database
```powershell
Remove-Item server/db.sqlite
node server/init_db.js
# Recreates fresh database
```

---

## 📍 Key File Locations

| File/Folder | Purpose |
|-------------|---------|
| `server/index.js` | Main backend server (1952 lines) |
| `server/db.js` | Database abstraction layer |
| `src/pages/AdminFinancesPage.tsx` | ✨ NEW Admin finance mgmt |
| `src/App.tsx` | Route definitions |
| `.env.local` | Environment configuration |
| `server/db.sqlite` | SQLite database file |

---

## 🐛 Troubleshooting

### "Address already in use" error
```powershell
taskkill /F /IM node.exe
# Then start the server again
```

### Server crashes on startup
```powershell
# Delete and reinitialize database
Remove-Item server/db.sqlite
node server/init_db.js
# Restart server
node server/index.js
```

### Frontend shows "API connection failed"
- Verify backend is running on port 3001
- Check `.env.local` has `VITE_API_URL=http://localhost:3001`
- Check browser console (F12) for specific error messages

### Page shows "Not Found"
- Make sure you're logged in first (check URL doesn't redirect to `/login`)
- Clear browser cache (Ctrl+Shift+Delete)
- Restart frontend dev server

---

## 📊 Architecture Overview

```
┌─────────────────────────────────────────────┐
│         Frontend (React/TypeScript)         │
│         http://localhost:5173               │
└──────────────────┬──────────────────────────┘
                   │ HTTP/JSON
                   ↓
┌─────────────────────────────────────────────┐
│       Backend (Express.js)                  │
│       http://localhost:3001                 │
├─────────────────────────────────────────────┤
│  API Routes                                 │
│  ├─ /api/auth (signup, login)              │
│  ├─ /api/users (management)                │
│  ├─ /api/documents (file uploads)          │
│  ├─ /api/learning (courses & progress)     │
│  ├─ /api/finances (products & apps)        │
│  ├─ /api/admin/* (admin endpoints)         │
│  └─ /api/audit-logs (system activity)      │
└──────────────────┬──────────────────────────┘
                   │
                   ↓
┌─────────────────────────────────────────────┐
│       SQLite Database                       │
│       server/db.sqlite                      │
└─────────────────────────────────────────────┘
```

---

## ✨ What's New

This implementation includes:
- ✅ Complete admin finance application management interface
- ✅ Course completion endpoint with timestamps
- ✅ Retry logic for external API calls
- ✅ Secured API credentials in environment variables
- ✅ Fixed database schema with proper columns
- ✅ Local SQLite setup for development

---

## 🎓 Learning Resources

- **React Docs**: https://react.dev
- **Express.js Docs**: https://expressjs.com
- **Tailwind CSS**: https://tailwindcss.com
- **SQLite**: https://www.sqlite.org
- **JWT Auth**: https://jwt.io

---

## 📞 Need Help?

Check these files for documentation:
- [IMPLEMENTATION_SUMMARY.md](IMPLEMENTATION_SUMMARY.md) - Detailed technical summary
- [.env.example](.env.example) - Configuration reference
- [README.md](README.md) - Original project README

---

**Ready to develop! 🚀**
