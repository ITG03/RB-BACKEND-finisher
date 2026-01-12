# Supabase Switch - Quick Reference

## 📋 Files Added

| File | Purpose |
|------|---------|
| `server/db.js` | Database abstraction layer (SQLite & Supabase) |
| `server/supabase-db.js` | PostgreSQL connection with `pg` library |
| `server/supabase-schema.sql` | Complete database schema for Supabase |
| `server/migrate-to-supabase.js` | Migration tool (SQLite → Supabase) |
| `SUPABASE_SETUP.md` | Complete setup guide |

## 🚀 Quick Start (3 Steps)

### Step 1: Create Supabase Project
```
https://supabase.com → Create Project → Copy credentials
```

### Step 2: Update `.env.local`
```env
DATABASE_TYPE=supabase
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_KEY=your-service-role-key
SUPABASE_DB_URL=postgresql://postgres:password@db.yourproject.supabase.co:5432/postgres
```

### Step 3: Create Schema
Copy `server/supabase-schema.sql` → Supabase SQL Editor → Run

## 🔄 Stay on SQLite (Default)

```env
DATABASE_TYPE=sqlite
DATABASE_PATH=db.sqlite
```

Server will auto-detect and use SQLite.

## 🔀 Switch to Supabase

```env
DATABASE_TYPE=supabase
SUPABASE_URL=...
SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_KEY=...
SUPABASE_DB_URL=...
```

## 📦 Install Dependencies

```bash
npm install pg @supabase/supabase-js
```

## 🚛 Migrate Existing Data

```bash
# Migrate all data from SQLite to Supabase
npm run migrate:supabase
```

## 🧪 Test Connection

```bash
npm run server
# Should show: "✅ Supabase (PostgreSQL) database connected"
```

## 🔑 Getting Credentials from Supabase

1. **Project Settings** → **API**
   - `SUPABASE_URL` = Project URL
   - `SUPABASE_ANON_KEY` = anon public key
   - `SUPABASE_SERVICE_KEY` = service_role key

2. **Settings** → **Database**
   - `SUPABASE_DB_URL` = Connection String (URI mode)

## ⚙️ Environment Variables Priority

1. `.env.local` (local development)
2. `.env` (git ignored)
3. `.env.example` (template, committed)

## 🌍 Deployment

### Vercel (Frontend)
- Settings → Environment Variables → Add `VITE_API_URL`

### Railway/Render (Backend)
- Add all `SUPABASE_*` variables
- Trigger redeploy

## 🔍 Check Connection Status

Server logs show:
```
✅ Database Type: SQLITE
or
✅ Database Type: SUPABASE
```

## 📊 Monitor Supabase

- **Database** → View tables, rows, data
- **Logs** → Server logs at `Logs` section
- **Backups** → Auto-backups every 24h

## 🆘 Troubleshooting

| Error | Solution |
|-------|----------|
| `self signed certificate` | Already handled in code |
| `relation "users" does not exist` | Run schema SQL in Supabase |
| `Invalid password` | Check SUPABASE_DB_URL format |
| `Connection refused` | Verify correct region in Supabase |

## 📚 Complete Setup Guide

See `SUPABASE_SETUP.md` for detailed instructions.

## 🔄 Switch Back to SQLite

```env
DATABASE_TYPE=sqlite
```

All data remains in `db.sqlite` file.

---

**Status**: ✅ Production Ready
**Last Updated**: January 12, 2026
