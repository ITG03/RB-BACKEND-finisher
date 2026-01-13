/**
 * Database abstraction layer supporting both SQLite and Supabase (PostgreSQL)
 */

const sqlite3 = require('sqlite3').verbose();
const { createClient } = require('@supabase/supabase-js');
const path = require('path');

const DATABASE_TYPE = process.env.DATABASE_TYPE || 'sqlite';
const DB_PATH = process.env.DATABASE_PATH || path.join(__dirname, 'db.sqlite');

let db = null;

/**
 * Initialize database connection based on DATABASE_TYPE
 */
function initializeDatabase() {
  if (DATABASE_TYPE === 'supabase') {
    return initializeSupabase();
  } else {
    return initializeSQLite();
  }
}

/**
 * Initialize SQLite database
 */
function initializeSQLite() {
  return new Promise((resolve, reject) => {
    const sqlite = new sqlite3.Database(DB_PATH, (err) => {
      if (err) {
        console.error('❌ Error opening SQLite database:', err);
        reject(err);
      } else {
        console.log('✅ SQLite database connected');
        db = {
          type: 'sqlite',
          client: sqlite,
          run: (sql, params, callback) => {
            sqlite.run(sql, params, function(err) {
              if (callback) callback(err);
            });
          },
          get: (sql, params, callback) => {
            sqlite.get(sql, params, (err, row) => {
              if (callback) callback(err, row);
            });
          },
          all: (sql, params, callback) => {
            sqlite.all(sql, params, (err, rows) => {
              if (callback) callback(err, rows);
            });
          },
          exec: (sql, callback) => {
            sqlite.exec(sql, callback);
          }
        };
        
        // Initialize database schema
        initializeDatabaseSchema(sqlite).then(() => {
          resolve(db);
        }).catch((err) => {
          console.error('❌ Error initializing database schema:', err);
          reject(err);
        });
      }
    });
  });
}

/**
 * Initialize database schema (create tables if they don't exist)
 */
function initializeDatabaseSchema(sqlite) {
  return new Promise((resolve, reject) => {
    sqlite.serialize(() => {
      // Users table
      sqlite.run(`CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        full_name TEXT,
        address TEXT,
        photo_url TEXT,
        is_admin INTEGER DEFAULT 0,
        created_at TEXT DEFAULT (datetime('now'))
      )`, (err) => {
        if (err && !err.message.includes('already exists')) {
          console.error('Error creating users table:', err);
        }
      });

      // Documents table
      sqlite.run(`CREATE TABLE IF NOT EXISTS documents (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        filename TEXT NOT NULL,
        file_path TEXT NOT NULL,
        file_size INTEGER NOT NULL,
        file_type TEXT NOT NULL,
        uploaded_at TEXT DEFAULT (datetime('now')),
        created_at TEXT DEFAULT (datetime('now'))
      )`, (err) => {
        if (err && !err.message.includes('already exists')) {
          console.error('Error creating documents table:', err);
        }
      });

      // Audit logs table
      sqlite.run(`CREATE TABLE IF NOT EXISTS audit_logs (
        id TEXT PRIMARY KEY,
        admin_id TEXT NOT NULL,
        action TEXT NOT NULL,
        target_type TEXT,
        target_id TEXT,
        details TEXT,
        created_at TEXT DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ','now'))
      )`, (err) => {
        if (err && !err.message.includes('already exists')) {
          console.error('Error creating audit_logs table:', err);
        }
      });

      // Learning courses table
      sqlite.run(`CREATE TABLE IF NOT EXISTS learning_courses (
        id TEXT PRIMARY KEY,
        admin_id TEXT NOT NULL,
        title TEXT NOT NULL,
        description TEXT,
        category TEXT,
        thumbnail_url TEXT,
        created_at TEXT DEFAULT (datetime('now')),
        updated_at TEXT DEFAULT (datetime('now'))
      )`, (err) => {
        if (err && !err.message.includes('already exists')) {
          console.error('Error creating learning_courses table:', err);
        }
      });

      // Learning materials table
      sqlite.run(`CREATE TABLE IF NOT EXISTS learning_materials (
        id TEXT PRIMARY KEY,
        course_id TEXT NOT NULL,
        type TEXT NOT NULL,
        title TEXT NOT NULL,
        content TEXT,
        file_url TEXT,
        order_index INTEGER DEFAULT 0,
        created_at TEXT DEFAULT (datetime('now')),
        FOREIGN KEY (course_id) REFERENCES learning_courses(id)
      )`, (err) => {
        if (err && !err.message.includes('already exists')) {
          console.error('Error creating learning_materials table:', err);
        }
      });

      // User progress table
      sqlite.run(`CREATE TABLE IF NOT EXISTS user_progress (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        course_id TEXT NOT NULL,
        completed_materials TEXT,
        progress_percent INTEGER DEFAULT 0,
        completed_at TEXT,
        created_at TEXT DEFAULT (datetime('now')),
        updated_at TEXT DEFAULT (datetime('now')),
        FOREIGN KEY (user_id) REFERENCES users(id),
        FOREIGN KEY (course_id) REFERENCES learning_courses(id)
      )`, (err) => {
        if (err && !err.message.includes('already exists')) {
          console.error('Error creating user_progress table:', err);
        }
      });

      // Financial transactions table
      sqlite.run(`CREATE TABLE IF NOT EXISTS financial_transactions (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        transaction_type TEXT NOT NULL,
        service_name TEXT NOT NULL,
        amount REAL NOT NULL,
        currency TEXT DEFAULT 'USD',
        status TEXT DEFAULT 'pending',
        notes TEXT,
        created_at TEXT DEFAULT (datetime('now')),
        updated_at TEXT DEFAULT (datetime('now')),
        FOREIGN KEY (user_id) REFERENCES users(id)
      )`, (err) => {
        if (err && !err.message.includes('already exists')) {
          console.error('Error creating financial_transactions table:', err);
        }
      });

      // Transaction payouts table
      sqlite.run(`CREATE TABLE IF NOT EXISTS transaction_payouts (
        id TEXT PRIMARY KEY,
        transaction_id TEXT NOT NULL,
        payout_type TEXT NOT NULL,
        amount REAL NOT NULL,
        receipt_photo_url TEXT,
        transaction_code TEXT NOT NULL,
        marked_by TEXT NOT NULL,
        marked_at TEXT DEFAULT (datetime('now')),
        notes TEXT,
        FOREIGN KEY (transaction_id) REFERENCES financial_transactions(id),
        FOREIGN KEY (marked_by) REFERENCES users(id)
      )`, (err) => {
        if (err && !err.message.includes('already exists')) {
          console.error('Error creating transaction_payouts table:', err);
        }
      });

      // Loan repayments table
      sqlite.run(`CREATE TABLE IF NOT EXISTS loan_repayments (
        id TEXT PRIMARY KEY,
        transaction_id TEXT NOT NULL,
        amount REAL NOT NULL,
        submitted_by TEXT NOT NULL,
        receipt_photo_url TEXT,
        transaction_code TEXT NOT NULL,
        status TEXT DEFAULT 'submitted',
        confirmed_by TEXT,
        confirmed_at TEXT,
        submitted_at TEXT DEFAULT (datetime('now')),
        notes TEXT,
        FOREIGN KEY (transaction_id) REFERENCES financial_transactions(id),
        FOREIGN KEY (submitted_by) REFERENCES users(id),
        FOREIGN KEY (confirmed_by) REFERENCES users(id)
      )`, (err) => {
        if (err && !err.message.includes('already exists')) {
          console.error('Error creating loan_repayments table:', err);
        }
      });

      // Financial products table (templates for loans, mutual funds, savings, investments)
      sqlite.run(`CREATE TABLE IF NOT EXISTS financial_products (
        id TEXT PRIMARY KEY,
        admin_id TEXT NOT NULL,
        product_type TEXT NOT NULL,
        name TEXT NOT NULL,
        description TEXT,
        status TEXT DEFAULT 'active',
        min_amount REAL,
        max_amount REAL,
        base_rate REAL,
        duration_months INTEGER,
        calculation_params TEXT,
        created_at TEXT DEFAULT (datetime('now')),
        updated_at TEXT DEFAULT (datetime('now')),
        FOREIGN KEY (admin_id) REFERENCES users(id)
      )`, (err) => {
        if (err && !err.message.includes('already exists')) {
          console.error('Error creating financial_products table:', err);
        }
      });

      // Create indexes
      sqlite.run(`CREATE INDEX IF NOT EXISTS idx_documents_user_id ON documents(user_id)`);
      sqlite.run(`CREATE INDEX IF NOT EXISTS idx_audit_logs_admin_id ON audit_logs(admin_id)`);
      sqlite.run(`CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON audit_logs(created_at DESC)`);
      sqlite.run(`CREATE INDEX IF NOT EXISTS idx_learning_courses_admin ON learning_courses(admin_id)`);
      sqlite.run(`CREATE INDEX IF NOT EXISTS idx_learning_materials_course ON learning_materials(course_id)`);
      sqlite.run(`CREATE INDEX IF NOT EXISTS idx_user_progress_user ON user_progress(user_id)`);
      sqlite.run(`CREATE INDEX IF NOT EXISTS idx_user_progress_course ON user_progress(course_id)`);
      sqlite.run(`CREATE INDEX IF NOT EXISTS idx_financial_transactions_user ON financial_transactions(user_id)`);
      sqlite.run(`CREATE INDEX IF NOT EXISTS idx_financial_transactions_status ON financial_transactions(status)`);
      sqlite.run(`CREATE INDEX IF NOT EXISTS idx_financial_transactions_type ON financial_transactions(transaction_type)`);
      sqlite.run(`CREATE INDEX IF NOT EXISTS idx_transaction_payouts_transaction ON transaction_payouts(transaction_id)`);
      sqlite.run(`CREATE INDEX IF NOT EXISTS idx_loan_repayments_transaction ON loan_repayments(transaction_id)`);
      sqlite.run(`CREATE INDEX IF NOT EXISTS idx_loan_repayments_status ON loan_repayments(status)`);
      sqlite.run(`CREATE INDEX IF NOT EXISTS idx_financial_products_admin ON financial_products(admin_id)`);
      sqlite.run(`CREATE INDEX IF NOT EXISTS idx_financial_products_type ON financial_products(product_type)`);
      sqlite.run(`CREATE INDEX IF NOT EXISTS idx_financial_products_status ON financial_products(status)`, () => {
        // All schema creation complete
        console.log('✅ Database schema initialized');
        resolve();
      });
    });
  });
}

/**
 * Initialize Supabase (PostgreSQL) database
 */
function initializeSupabase() {
  return new Promise((resolve, reject) => {
    const SUPABASE_URL = process.env.SUPABASE_URL;
    const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY;
    const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY;

    if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
      console.error('❌ Missing Supabase credentials. Set SUPABASE_URL and SUPABASE_SERVICE_KEY.');
      reject(new Error('Missing Supabase configuration'));
      return;
    }

    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

    db = {
      type: 'supabase',
      client: supabase,
      run: async (sql, params, callback) => {
        try {
          // Parse SQL to determine operation type
          const operation = sql.trim().toUpperCase().split(/\s+/)[0];
          
          if (operation === 'INSERT' || operation === 'UPDATE' || operation === 'DELETE') {
            // Parse and execute
            const result = await executeQuery(supabase, sql, params);
            if (callback) callback(null);
          } else {
            if (callback) callback(null);
          }
        } catch (err) {
          console.error('Supabase run error:', err);
          if (callback) callback(err);
        }
      },
      get: async (sql, params, callback) => {
        try {
          const result = await executeQuery(supabase, sql, params);
          if (callback) callback(null, result && result[0] ? result[0] : null);
        } catch (err) {
          if (callback) callback(err);
        }
      },
      all: async (sql, params, callback) => {
        try {
          const result = await executeQuery(supabase, sql, params);
          if (callback) callback(null, result || []);
        } catch (err) {
          if (callback) callback(err);
        }
      },
      exec: async (sql, callback) => {
        try {
          // For Supabase, exec multiple statements
          const statements = sql.split(';').filter(s => s.trim());
          for (const statement of statements) {
            if (statement.trim()) {
              await supabase.rpc('exec_sql', { sql: statement.trim() });
            }
          }
          if (callback) callback(null);
        } catch (err) {
          if (callback) callback(err);
        }
      }
    };

    console.log('✅ Supabase (PostgreSQL) database connected');
    resolve(db);
  });
}

/**
 * Execute SQL query on Supabase using direct SQL or table operations
 */
async function executeQuery(supabase, sql, params = []) {
  // For now, use a simple mapping approach
  // For production, consider using pg library with connection pooling

  const statement = sql.trim().toUpperCase();

  if (statement.includes('SELECT')) {
    // Extract table name and parse SELECT
    const tableMatch = sql.match(/FROM\s+(\w+)/i);
    if (tableMatch) {
      const table = tableMatch[1];
      const { data, error } = await supabase.from(table).select('*');
      if (error) throw error;
      return data;
    }
  }

  if (statement.includes('INSERT')) {
    const tableMatch = sql.match(/INTO\s+(\w+)/i);
    if (tableMatch) {
      const table = tableMatch[1];
      // Parse INSERT statement
      const result = await supabase.from(table).insert([params[0]]);
      return result;
    }
  }

  if (statement.includes('UPDATE')) {
    const tableMatch = sql.match(/UPDATE\s+(\w+)/i);
    if (tableMatch) {
      const table = tableMatch[1];
      const result = await supabase.from(table).update(params[0]);
      return result;
    }
  }

  if (statement.includes('DELETE')) {
    const tableMatch = sql.match(/FROM\s+(\w+)/i);
    if (tableMatch) {
      const table = tableMatch[1];
      const result = await supabase.from(table).delete();
      return result;
    }
  }

  throw new Error('Unsupported SQL operation');
}

/**
 * Get database instance
 */
function getDatabase() {
  if (!db) {
    throw new Error('Database not initialized. Call initializeDatabase() first.');
  }
  return db;
}

module.exports = {
  initializeDatabase,
  getDatabase,
  DATABASE_TYPE
};
