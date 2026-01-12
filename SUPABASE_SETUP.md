# Switching to Supabase (PostgreSQL) - Complete Setup Guide

## Overview
This guide explains how to migrate your system from SQLite to Supabase, a PostgreSQL-based backend as a service.

## Why Supabase?
- ✅ Fully managed PostgreSQL database
- ✅ Real-time capabilities
- ✅ Authentication ready
- ✅ Better performance for production
- ✅ Scalable infrastructure
- ✅ Free tier available

## Step 1: Create Supabase Project

1. Go to [https://supabase.com](https://supabase.com)
2. Click **"Start your project"**
3. Sign up or log in with GitHub
4. Create a new organization/project
5. Choose region closest to your users
6. Set a strong password for postgres user
7. Wait for project to initialize (~2 minutes)

## Step 2: Get Your Credentials

1. Go to **Settings → API**
2. Copy:
   - **Project URL** → `SUPABASE_URL`
   - **anon public key** → `SUPABASE_ANON_KEY`
   - **service_role key** → `SUPABASE_SERVICE_KEY`

3. For direct PostgreSQL connection:
   - Go to **Settings → Database**
   - Copy **Connection String** (URI mode)
   - URI format: `postgresql://postgres:[password]@db.[project].supabase.co:5432/postgres`
   - This goes in `SUPABASE_DB_URL`

## Step 3: Update Environment Variables

### For Local Development

Edit `.env.local`:

```env
# Switch to Supabase
DATABASE_TYPE=supabase

# Add your Supabase credentials
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_DB_URL=postgresql://postgres:yourpassword@db.yourproject.supabase.co:5432/postgres
```

### For Production (Vercel/Railway/Render)

Set these environment variables in your deployment platform:

```
DATABASE_TYPE=supabase
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_DB_URL=postgresql://postgres:yourpassword@db.yourproject.supabase.co:5432/postgres
```

## Step 4: Create Database Schema

### Option A: Using Supabase SQL Editor (Recommended)

1. In Supabase dashboard, go to **SQL Editor**
2. Click **"New Query"**
3. Copy the entire contents of `server/supabase-schema.sql`
4. Paste into the SQL editor
5. Click **"Run"**
6. Wait for all tables to be created

### Option B: Using psql (Command Line)

```bash
# Download the schema file and run it
psql "postgresql://postgres:yourpassword@db.yourproject.supabase.co:5432/postgres" < server/supabase-schema.sql
```

## Step 5: Install Required Packages

```bash
cd project
npm install pg @supabase/supabase-js
# or
pnpm add pg @supabase/supabase-js
```

## Step 6: Update Server Code

The server will automatically detect `DATABASE_TYPE=supabase` and use the PostgreSQL connection instead of SQLite.

Key file changes:
- `server/index.js` - Already configured to support both SQLite and Supabase
- `server/supabase-db.js` - PostgreSQL connection helper
- `server/db.js` - Database abstraction layer

## Step 7: Migrate Data (If You Have Existing SQLite Data)

### From SQLite to Supabase

```bash
# Export SQLite data to CSV (example for users table)
sqlite3 db.sqlite "SELECT * FROM users;" > users.csv

# Then import into Supabase using dashboard or psql
```

Or use a migration script (create `server/migrate-to-supabase.js`):

```javascript
const sqlite3 = require('sqlite3');
const { Pool } = require('pg');

const sqliteDb = new sqlite3.Database('./db.sqlite');
const pgPool = new Pool({
  connectionString: process.env.SUPABASE_DB_URL,
  ssl: { rejectUnauthorized: false }
});

async function migrateTables() {
  // Get all users from SQLite
  sqliteDb.all('SELECT * FROM users', async (err, rows) => {
    if (err) throw err;
    
    for (const row of rows) {
      await pgPool.query(
        'INSERT INTO users (id, email, password, full_name, address, photo_url, is_admin, created_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)',
        [row.id, row.email, row.password, row.full_name, row.address, row.photo_url, row.is_admin, row.created_at]
      );
    }
    
    console.log('✅ Users migrated');
    // Repeat for other tables...
  });
}

migrateTables();
```

## Step 8: Test the Connection

```bash
cd server
npm start
# or
pnpm start
```

Watch for these logs:
```
✅ Supabase (PostgreSQL) database connected
📦 Database Type: SUPABASE
📁 Database Path: postgresql://postgres:***@db...
```

## Step 9: Enable Row Level Security (Optional but Recommended)

In Supabase SQL Editor:

```sql
-- Enable RLS on sensitive tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;

-- Create policy: Users can only see their own data
CREATE POLICY "Users can view own data"
ON users FOR SELECT
USING (auth.uid()::text = id::text);
```

## Switching Back to SQLite

Simply change in `.env.local`:

```env
DATABASE_TYPE=sqlite
DATABASE_PATH=db.sqlite
```

## Troubleshooting

### Connection Refused Error

**Problem**: `Error: connect ECONNREFUSED 127.0.0.1:5432`

**Solution**: Verify you're using the correct `SUPABASE_DB_URL` from Settings → Database

### Invalid JWT Error

**Problem**: `Error: Invalid Authorization format`

**Solution**: Make sure you're using `SUPABASE_SERVICE_KEY` (not anon key) in `SUPABASE_SERVICE_KEY` env variable

### SSL Error: `self signed certificate`

**Problem**: `Error: self signed certificate in certificate chain`

**Solution**: Already handled in code with `ssl: { rejectUnauthorized: false }` for Supabase

### Table Does Not Exist

**Problem**: `Error: relation "users" does not exist`

**Solution**: 
1. Check that schema was created successfully
2. Verify you're querying correct table names (lowercase in PostgreSQL)
3. In Supabase, go to Tables to verify they exist

### Deployment Issues

#### On Vercel

1. Go to **Settings → Environment Variables**
2. Add all `SUPABASE_*` variables
3. Redeploy

#### On Railway/Render

1. Add environment variables in project settings
2. Trigger new deployment

## Performance Tips

1. **Enable Supabase Realtime** (optional):
   ```javascript
   supabase
     .from('transactions')
     .on('*', payload => console.log('Change:', payload))
     .subscribe();
   ```

2. **Use Supabase Edge Functions** for serverless operations

3. **Enable Connection Pooling** (in Supabase Settings):
   - Select PgBouncer mode for production
   - Use "Transaction" mode for Railway

4. **Create Indexes** for frequently queried fields:
   ```sql
   CREATE INDEX idx_transactions_user_created ON transactions(user_id, created_at DESC);
   ```

## Files Added/Modified

- ✅ `server/db.js` - Database abstraction layer
- ✅ `server/supabase-db.js` - PostgreSQL connection helper
- ✅ `server/supabase-schema.sql` - Full database schema for Supabase
- ✅ `.env.example` - Updated with Supabase variables
- ✅ `.env.local` - Updated with Supabase variables
- ✅ `server/index.js` - Already configured for both SQLite and Supabase

## Next Steps

1. Test locally with Supabase
2. Deploy frontend to Vercel
3. Deploy backend to Railway/Render
4. Monitor database usage in Supabase dashboard
5. Set up automated backups

## Support

For issues:
- Check [Supabase Docs](https://supabase.com/docs)
- Visit [Supabase Community](https://supabase.com/community)
- Check project logs in Supabase dashboard
