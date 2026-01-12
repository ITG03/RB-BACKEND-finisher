/**
 * Supabase database helper with PostgreSQL direct connection
 * This uses the pg library for native SQL support with Supabase
 */

const { Pool } = require('pg');

let pool = null;

/**
 * Initialize Supabase PostgreSQL connection pool
 */
async function initializeSupabaseSQL() {
  const SUPABASE_DB_URL = process.env.SUPABASE_DB_URL;
  
  if (!SUPABASE_DB_URL) {
    throw new Error('Missing SUPABASE_DB_URL environment variable');
  }

  pool = new Pool({
    connectionString: SUPABASE_DB_URL,
    ssl: { rejectUnauthorized: false },
    max: 20,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
  });

  pool.on('error', (err) => {
    console.error('Unexpected error on idle client', err);
  });

  console.log('✅ Supabase PostgreSQL connection pool initialized');
  return pool;
}

/**
 * Promisified query execution
 */
async function query(sql, params = []) {
  if (!pool) {
    throw new Error('Database pool not initialized');
  }
  
  try {
    const result = await pool.query(sql, params);
    return result;
  } catch (err) {
    console.error('Database query error:', err);
    throw err;
  }
}

/**
 * Get single row
 */
async function getOne(sql, params = []) {
  const result = await query(sql, params);
  return result.rows[0] || null;
}

/**
 * Get all rows
 */
async function getAll(sql, params = []) {
  const result = await query(sql, params);
  return result.rows || [];
}

/**
 * Execute insert/update/delete
 */
async function execute(sql, params = []) {
  const result = await query(sql, params);
  return result;
}

/**
 * Close pool
 */
async function closePool() {
  if (pool) {
    await pool.end();
    console.log('Database connection pool closed');
  }
}

module.exports = {
  initializeSupabaseSQL,
  query,
  getOne,
  getAll,
  execute,
  closePool,
  getPool: () => pool
};
