#!/usr/bin/env node
/**
 * Comprehensive audit logs diagnostic
 */

const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const DB_PATH = path.join(__dirname, 'db.sqlite');
const db = new sqlite3.Database(DB_PATH);

console.log('🔍 COMPREHENSIVE AUDIT LOGS DIAGNOSIS\n');

db.serialize(() => {
  console.log('=== 1. AUDIT LOGS DATA ===\n');
  db.all('SELECT * FROM audit_logs', [], (err, rows) => {
    if (err) {
      console.error('❌ Error:', err);
    } else {
      console.log(`Total entries: ${rows.length}`);
      rows.forEach((r, i) => {
        console.log(`\n[${i + 1}] ${r.action}`);
        console.log(`    ID: ${r.id}`);
        console.log(`    Admin ID: ${r.admin_id}`);
        console.log(`    Target: ${r.target_type} ${r.target_id}`);
        console.log(`    Details: ${r.details}`);
        console.log(`    Created: ${r.created_at}`);
      });
    }

    console.log('\n\n=== 2. USERS TABLE (Admins) ===\n');
    db.all('SELECT id, email, full_name, is_admin FROM users WHERE is_admin = 1', [], (err, rows) => {
      if (err) {
        console.error('❌ Error:', err);
      } else {
        console.log(`Total admins: ${rows.length}`);
        rows.forEach((u, i) => {
          console.log(`\n[${i + 1}] ${u.email}`);
          console.log(`    ID: ${u.id}`);
          console.log(`    Name: ${u.full_name}`);
        });
      }

      console.log('\n\n=== 3. AUDIT LOGS JOIN TEST (what API returns) ===\n');
      const testSQL = `SELECT a.id, a.admin_id, u.email AS admin_email, u.full_name AS admin_full_name, a.action, a.target_type, a.target_id, a.details, strftime('%Y-%m-%dT%H:%M:%SZ', a.created_at) AS created_at FROM audit_logs a LEFT JOIN users u ON a.admin_id = u.id ORDER BY a.created_at DESC LIMIT 5`;
      
      db.all(testSQL, [], (err, rows) => {
        if (err) {
          console.error('❌ Error:', err);
        } else {
          console.log(`Rows returned by JOIN query: ${rows.length}\n`);
          rows.forEach((r, i) => {
            console.log(`[${i + 1}] ${r.action}`);
            console.log(`    Admin: ${r.admin_full_name || r.admin_email || '(no user)'}`);
            console.log(`    Created: ${r.created_at}`);
          });
        }

        console.log('\n\n=== 4. EXPECTED RESPONSE (cursor pagination) ===\n');
        console.log('When API returns rows, frontend expects:');
        console.log(`{
  "rows": [
    {
      "id": "...",
      "admin_id": "...",
      "admin_email": "..." or null,
      "admin_full_name": "..." or null,
      "action": "delete_document",
      "target_type": "document",
      "target_id": "...",
      "details": "...",
      "created_at": "2026-01-08T22:47:31Z"  // ISO format
    }
  ],
  "next_cursor": null or "base64string"
}`);

        console.log('\n\n=== 5. TROUBLESHOOTING ===\n');
        console.log('If "No audit logs found" still appears:');
        console.log('1. Check browser console for fetch errors');
        console.log('2. Ensure token is valid (JWT decoded correctly)');
        console.log('3. Verify logged-in user is an admin (is_admin = 1)');
        console.log('4. Check that cursor/filterAction state changes trigger refetch');
        console.log('5. Verify API response format is { rows: [...], next_cursor: ... }');
        console.log('\nTo test API directly:');
        console.log('  curl -H "Authorization: Bearer <token>" http://localhost:3001/api/audit-logs');
        
        db.close();
        process.exit(0);
      });
    });
  });
});
