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
        resolve(db);
      }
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
