/**
 * EXAMPLE: Using the Supabase-enabled System
 * 
 * This shows how the database abstraction works automatically
 * based on DATABASE_TYPE environment variable.
 */

// ============================================
// SCENARIO 1: Local Development (SQLite)
// ============================================

/**
 * .env.local
 * DATABASE_TYPE=sqlite
 * DATABASE_PATH=db.sqlite
 */

// server/index.js automatically uses SQLite
// No code changes needed!
// All queries work exactly the same

/**
 * Example: Create a user
 * Same code works for both SQLite and Supabase
 */
app.post('/api/signup', async (req, res) => {
  const { email, password, full_name } = req.body;
  const hashed = await bcrypt.hash(password, 10);
  const id = uuidv4();

  // This works with BOTH SQLite and Supabase
  db.run(
    'INSERT INTO users (id, email, password, full_name) VALUES (?, ?, ?, ?)',
    [id, email, hashed, full_name || null],
    function(err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ success: true, id });
    }
  );
});

// ============================================
// SCENARIO 2: Production on Supabase
// ============================================

/**
 * .env.production
 * DATABASE_TYPE=supabase
 * SUPABASE_URL=https://your-project.supabase.co
 * SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 * SUPABASE_SERVICE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 * SUPABASE_DB_URL=postgresql://postgres:password@db.yourproject.supabase.co:5432/postgres
 */

// Same code automatically uses PostgreSQL via Supabase!
// All queries work without modification

// ============================================
// HOW IT WORKS: Database Abstraction
// ============================================

/**
 * File: server/index.js
 * 
 * At startup:
 * 1. Check process.env.DATABASE_TYPE
 * 2. If 'sqlite' → Use sqlite3 module
 * 3. If 'supabase' → Use pg module with Supabase credentials
 * 4. Set up 'db' object with same interface for both
 */

// Example from server/index.js
const DATABASE_TYPE = process.env.DATABASE_TYPE || 'sqlite';
const DB_PATH = path.join(__dirname, process.env.DATABASE_PATH || 'db.sqlite');

if (DATABASE_TYPE === 'supabase') {
  // Use PostgreSQL via Supabase
  db = initializeSupabase();
} else {
  // Use SQLite (default)
  db = new sqlite3.Database(DB_PATH);
}

// ============================================
// ADVANCED: Direct Database Access
// ============================================

/**
 * If you need direct database access:
 * 
 * For SQLite: db.client is the sqlite3 Database instance
 * For Supabase: db.client is the pg Pool instance
 */

// Get current database type
const { DATABASE_TYPE } = require('./db');
console.log(`Using: ${DATABASE_TYPE}`);

// Example: Advanced query with Supabase
if (DATABASE_TYPE === 'supabase') {
  // You can use advanced PostgreSQL features
  const { data, error } = await supabaseDb.query(`
    SELECT u.*, COUNT(d.id) as document_count
    FROM users u
    LEFT JOIN documents d ON u.id = d.user_id
    GROUP BY u.id
  `);
}

// ============================================
// MIGRATION PATH
// ============================================

/**
 * Path 1: Start with SQLite (default)
 * 
 * .env.local
 * DATABASE_TYPE=sqlite
 * 
 * → Develop and test locally
 * → Data in db.sqlite
 */

/**
 * Path 2: Switch to Supabase
 * 
 * Step 1: Create Supabase project
 * Step 2: Run schema SQL in Supabase SQL Editor
 * Step 3: Run migration: npm run migrate:supabase
 * Step 4: Update .env.local: DATABASE_TYPE=supabase
 * Step 5: Restart server
 */

/**
 * Path 3: Deploy to Production
 * 
 * On Vercel:
 *   Settings → Environment Variables
 *   Add VITE_API_URL=https://your-backend-domain
 * 
 * On Railway/Render:
 *   Add all SUPABASE_* variables
 *   Redeploy
 * 
 * Server auto-detects and uses correct database
 */

// ============================================
// SAMPLE QUERIES (Work with Both)
// ============================================

// Create
db.run(
  'INSERT INTO users (id, email, password) VALUES (?, ?, ?)',
  [id, email, hashed],
  (err) => { /* handle */ }
);

// Read One
db.get(
  'SELECT * FROM users WHERE id = ?',
  [id],
  (err, user) => { /* handle */ }
);

// Read Many
db.all(
  'SELECT * FROM users WHERE is_admin = ? ORDER BY created_at DESC',
  [1],
  (err, users) => { /* handle */ }
);

// Update
db.run(
  'UPDATE users SET full_name = ? WHERE id = ?',
  [fullName, id],
  (err) => { /* handle */ }
);

// Delete
db.run(
  'DELETE FROM users WHERE id = ?',
  [id],
  (err) => { /* handle */ }
);

// ============================================
// DEPLOYMENT CHECKLIST
// ============================================

/**
 * ✅ Local Development
 *    - DATABASE_TYPE=sqlite
 *    - Everything works
 * 
 * ✅ Create Supabase Project
 *    - Sign up at supabase.com
 *    - Copy credentials
 * 
 * ✅ Set Environment Variables
 *    - SUPABASE_URL
 *    - SUPABASE_ANON_KEY
 *    - SUPABASE_SERVICE_KEY
 *    - SUPABASE_DB_URL
 * 
 * ✅ Create Database Schema
 *    - Copy server/supabase-schema.sql
 *    - Paste in Supabase SQL Editor
 *    - Run
 * 
 * ✅ Migrate Data (Optional)
 *    - npm run migrate:supabase
 *    - Verify data in Supabase
 * 
 * ✅ Switch Configuration
 *    - Update DATABASE_TYPE=supabase
 *    - Restart server
 * 
 * ✅ Test Production
 *    - Verify all endpoints work
 *    - Check Supabase logs
 * 
 * ✅ Deploy Frontend
 *    - Vercel with VITE_API_URL
 * 
 * ✅ Deploy Backend
 *    - Railway/Render with all env vars
 */

// ============================================
// MONITORING
// ============================================

/**
 * SQLite:
 * - Check db.sqlite file size
 * - Monitor with: sqlite3 db.sqlite
 * - Backup: Copy db.sqlite
 */

/**
 * Supabase:
 * - Dashboard → Database
 * - Real-time activity
 * - Logs section
 * - Auto-backups
 */

// ============================================
// SUPPORT & DOCS
// ============================================

/**
 * Documentation Files:
 * 
 * - SUPABASE_SETUP.md → Complete setup guide
 * - SUPABASE_QUICKSTART.md → Quick reference
 * - server/supabase-schema.sql → Database schema
 * - server/migrate-to-supabase.js → Migration tool
 * 
 * Resources:
 * - https://supabase.com/docs
 * - https://supabase.com/community
 * - https://www.postgresql.org/docs/
 */

module.exports = {
  // This is a reference/example file
  // It shows how the Supabase system works
};
