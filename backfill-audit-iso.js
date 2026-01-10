#!/usr/bin/env node
/**
 * Backfill script: Convert existing audit_logs.created_at from SQLite datetime('now') format to ISO-8601 UTC
 * Safe approach: adds a new created_at_iso column, populates it, then can be swapped if desired
 * 
 * Usage:
 *   node backfill-audit-iso.js
 * 
 * This script:
 * 1. Backs up the current DB to db.sqlite.bak-TIMESTAMP
 * 2. Adds a new created_at_iso column if it doesn't exist
 * 3. Populates created_at_iso with ISO format values converted from created_at
 * 4. Verifies a sample of rows
 * 5. Optionally can swap: UPDATE audit_logs SET created_at = created_at_iso; ALTER TABLE DROP COLUMN created_at_iso
 */

const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');
const { exec } = require('child_process');

const DB_PATH = path.join(__dirname, 'server', 'db.sqlite');

// Ensure DB exists
if (!fs.existsSync(DB_PATH)) {
  console.log('❌ Database not found at', DB_PATH);
  process.exit(1);
}

// Backup DB
const backupPath = `${DB_PATH}.bak-${new Date().toISOString().split('T')[0]}_${Date.now()}`;
console.log('📦 Backing up database...');
fs.copyFileSync(DB_PATH, backupPath);
console.log(`✓ Backup created: ${backupPath}\n`);

const db = new sqlite3.Database(DB_PATH, (err) => {
  if (err) {
    console.error('❌ Failed to open DB:', err);
    process.exit(1);
  }
  console.log('✓ Connected to database');
  console.log(`  Path: ${DB_PATH}\n`);

  // Run backfill steps
  db.serialize(() => {
    // Step 1: Check existing data
    console.log('Step 1: Inspecting existing audit_logs...');
    db.all('SELECT created_at FROM audit_logs LIMIT 5', [], (err, rows) => {
      if (err) {
        console.error('❌ Error fetching sample:', err);
        process.exit(1);
      }
      console.log(`✓ Sample of current created_at values:`);
      rows.forEach(r => console.log(`  - ${r.created_at}`));
      console.log('');
    });

    // Step 2: Add new ISO column if missing
    console.log('Step 2: Adding created_at_iso column (if missing)...');
    db.run('ALTER TABLE audit_logs ADD COLUMN created_at_iso TEXT', (err) => {
      if (err && !err.message.includes('duplicate column')) {
        console.error('❌ Error adding column:', err);
        process.exit(1);
      }
      if (err && err.message.includes('duplicate column')) {
        console.log('⚠ Column already exists, skipping');
      } else {
        console.log('✓ Column added');
      }
      
      // Step 3: Populate ISO column
      console.log('\nStep 3: Populating created_at_iso with ISO-8601 timestamps...');
      const backfillSQL = `UPDATE audit_logs 
        SET created_at_iso = CASE 
          WHEN created_at LIKE '%T%' THEN created_at
          ELSE substr(created_at,1,10) || 'T' || substr(created_at,12) || 'Z'
        END
        WHERE created_at_iso IS NULL`;
      
      db.run(backfillSQL, function(err) {
        if (err) {
          console.error('❌ Backfill error:', err);
          process.exit(1);
        }
        console.log(`✓ Updated ${this.changes} rows to ISO format\n`);

        // Step 4: Verify
        console.log('Step 4: Verifying results...');
        db.all('SELECT id, created_at, created_at_iso FROM audit_logs LIMIT 5', [], (err, rows) => {
          if (err) {
            console.error('❌ Verification error:', err);
            process.exit(1);
          }
          console.log('✓ Sample of converted values:');
          rows.forEach(r => {
            console.log(`  - OLD: ${r.created_at}`);
            console.log(`    NEW: ${r.created_at_iso}`);
          });

          // Step 5: Check for any NULL values
          console.log('\nStep 5: Checking for incomplete conversions...');
          db.get('SELECT COUNT(*) as count FROM audit_logs WHERE created_at_iso IS NULL', [], (err, row) => {
            if (err) {
              console.error('❌ Check error:', err);
              process.exit(1);
            }
            if (row.count > 0) {
              console.warn(`⚠ Warning: ${row.count} rows still have NULL created_at_iso`);
            } else {
              console.log('✓ All rows have been converted successfully');
            }

            console.log('\n✅ Backfill complete!');
            console.log('\nNext steps:');
            console.log('1. Test the application to ensure timestamps display correctly');
            console.log('2. If satisfied, you can run a swap (but keep backup first):');
            console.log('   - UPDATE audit_logs SET created_at = created_at_iso;');
            console.log('   - ALTER TABLE audit_logs DROP COLUMN created_at_iso;');
            console.log('3. Update SELECT queries to use created_at (no longer need strftime conversion)');
            console.log('\nBackup location (in case of rollback):');
            console.log(`  ${backupPath}`);

            db.close();
            process.exit(0);
          });
        });
      });
    });
  });
});
