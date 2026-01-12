#!/usr/bin/env node

/**
 * Migration script to move data from SQLite to Supabase
 * Usage: node server/migrate-to-supabase.js
 */

require('dotenv').config();
const sqlite3 = require('sqlite3').verbose();
const { Pool } = require('pg');
const path = require('path');

const SQLITE_PATH = path.join(__dirname, 'db.sqlite');
const SUPABASE_DB_URL = process.env.SUPABASE_DB_URL;

if (!SUPABASE_DB_URL) {
  console.error('❌ SUPABASE_DB_URL not configured. Set it in .env.local');
  process.exit(1);
}

// Initialize connections
const sqliteDb = new sqlite3.Database(SQLITE_PATH, (err) => {
  if (err) {
    console.error('❌ Failed to open SQLite:', err);
    process.exit(1);
  }
  console.log('✅ SQLite connected');
});

const pgPool = new Pool({
  connectionString: SUPABASE_DB_URL,
  ssl: { rejectUnauthorized: false }
});

pgPool.on('error', (err) => {
  console.error('❌ PostgreSQL pool error:', err);
});

pgPool.on('connect', () => {
  console.log('✅ Supabase PostgreSQL connected');
});

const tables = [
  'users',
  'documents',
  'investment_services',
  'mutual_funds',
  'loans',
  'savings_plans',
  'user_investments',
  'user_mutual_funds',
  'user_loans',
  'user_savings_plans',
  'learning_courses',
  'learning_materials',
  'user_progress',
  'transactions',
  'audit_logs'
];

async function migrateTable(tableName) {
  return new Promise((resolve, reject) => {
    // Get all data from SQLite
    sqliteDb.all(`SELECT * FROM ${tableName}`, async (err, rows) => {
      if (err) {
        console.warn(`⚠️  Warning reading ${tableName}:`, err.message);
        resolve();
        return;
      }

      if (!rows || rows.length === 0) {
        console.log(`⏭️  ${tableName}: 0 rows`);
        resolve();
        return;
      }

      try {
        const columns = Object.keys(rows[0]);
        let inserted = 0;

        for (const row of rows) {
          const placeholders = columns.map((_, i) => `$${i + 1}`).join(',');
          const values = columns.map(col => row[col]);
          
          const query = `
            INSERT INTO ${tableName} (${columns.join(',')})
            VALUES (${placeholders})
            ON CONFLICT DO NOTHING
          `;

          try {
            await pgPool.query(query, values);
            inserted++;
          } catch (err) {
            console.warn(`  ⚠️  Row insert error:`, err.message.slice(0, 100));
          }
        }

        console.log(`✅ ${tableName}: ${inserted}/${rows.length} rows migrated`);
        resolve();
      } catch (err) {
        console.error(`❌ Error migrating ${tableName}:`, err);
        reject(err);
      }
    });
  });
}

async function runMigration() {
  console.log('\n🚀 Starting migration from SQLite to Supabase...\n');

  try {
    for (const table of tables) {
      await migrateTable(table);
    }

    console.log('\n✅ Migration complete!\n');
    console.log('📊 Summary:');
    console.log('  - All tables migrated');
    console.log('  - Verify data in Supabase dashboard');
    console.log('  - Update .env.local: DATABASE_TYPE=supabase');
    console.log('  - Restart server\n');

    sqliteDb.close();
    await pgPool.end();
    process.exit(0);
  } catch (err) {
    console.error('❌ Migration failed:', err);
    sqliteDb.close();
    await pgPool.end();
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n⏸️  Migration interrupted');
  sqliteDb.close();
  pgPool.end();
  process.exit(1);
});

// Start migration
runMigration();
