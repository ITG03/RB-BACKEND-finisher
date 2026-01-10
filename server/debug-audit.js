#!/usr/bin/env node
/**
 * Debug script: Check audit logs in DB and test the API endpoint
 */

const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');
const jwt = require('jsonwebtoken');
const http = require('http');

const DB_PATH = path.join(__dirname, 'db.sqlite');
const JWT_SECRET = process.env.SERVER_JWT_SECRET || 'dev-secret';

console.log('🔍 Audit Logs Debug Report\n');
console.log(`Database: ${DB_PATH}`);
console.log(`Exists: ${fs.existsSync(DB_PATH) ? '✓' : '✗'}\n`);

const db = new sqlite3.Database(DB_PATH, (err) => {
  if (err) {
    console.error('❌ Failed to open database:', err);
    process.exit(1);
  }

  db.serialize(() => {
    // Check 1: Count audit logs
    console.log('=== Database Check ===\n');
    db.get('SELECT COUNT(*) as total FROM audit_logs', [], (err, row) => {
      if (err) {
        console.error('❌ Error querying audit_logs:', err);
      } else {
        console.log(`Total audit log entries: ${row.total}`);
      }

      // Check 2: Sample data
      if (row.total > 0) {
        console.log('\nSample entries:');
        db.all('SELECT id, admin_id, action, created_at FROM audit_logs ORDER BY created_at DESC LIMIT 3', [], (err, rows) => {
          if (err) {
            console.error('❌ Error fetching samples:', err);
          } else {
            rows.forEach((r, i) => {
              console.log(`  ${i + 1}. action="${r.action}" | created_at="${r.created_at}"`);
            });
          }

          // Check 3: Table schema
          console.log('\n=== Table Schema ===\n');
          db.all("PRAGMA table_info(audit_logs);", [], (err, rows) => {
            if (err) {
              console.error('❌ Error checking schema:', err);
            } else {
              console.log('Columns:');
              rows.forEach(r => console.log(`  - ${r.name} (${r.type})`));
            }

            // Check 4: Test API response shape
            console.log('\n=== API Response Test ===\n');
            const testAdminUser = { id: 'test-admin-id', email: 'admin@test.com', is_admin: true };
            const testToken = jwt.sign(testAdminUser, JWT_SECRET, { expiresIn: '7d' });

            function testAPI() {
              const options = {
                hostname: 'localhost',
                port: 3001,
                path: '/api/audit-logs?limit=5',
                method: 'GET',
                headers: {
                  'Authorization': `Bearer ${testToken}`
                }
              };

              const req = http.request(options, (res) => {
                let data = '';
                res.on('data', chunk => data += chunk);
                res.on('end', () => {
                  console.log(`HTTP Status: ${res.statusCode}`);
                  try {
                    const parsed = JSON.parse(data);
                    console.log(`Response type: ${typeof parsed}`);
                    console.log(`Response keys: ${Object.keys(parsed).join(', ')}`);
                    
                    if (parsed.rows) {
                      console.log(`Rows returned: ${parsed.rows.length}`);
                      if (parsed.rows.length > 0) {
                        console.log(`Sample row keys: ${Object.keys(parsed.rows[0]).join(', ')}`);
                      }
                    } else if (Array.isArray(parsed)) {
                      console.log(`Array returned: ${parsed.length} items`);
                      if (parsed.length > 0) {
                        console.log(`Sample row keys: ${Object.keys(parsed[0]).join(', ')}`);
                      }
                    }
                    console.log(`\nFull response:\n${JSON.stringify(parsed, null, 2)}`);
                  } catch (e) {
                    console.log(`Response (not JSON): ${data.substring(0, 200)}`);
                  }
                  db.close();
                  process.exit(0);
                });
              });

              req.on('error', (err) => {
                console.error('❌ API test failed:', err.message);
                console.log('\n⚠️  Server may not be running on port 3001');
                console.log('    Start it with: cd server && npm start');
                db.close();
                process.exit(1);
              });

              req.setTimeout(3000, () => {
                req.destroy();
                console.error('❌ API test timeout - server not responding');
                db.close();
                process.exit(1);
              });

              req.end();
            }

            testAPI();
          });
        });
      } else {
        console.log('⚠️  No audit logs found in database.');
        console.log('\nTo generate test audit logs:');
        console.log('1. Create a user (via /api/signup)');
        console.log('2. Promote them to admin (via /api/users/<id>/make-admin)');
        console.log('3. Perform admin actions: delete documents, users, etc.');
        console.log('\nOr manually insert test data:');
        console.log('  INSERT INTO audit_logs (id, admin_id, action, created_at)');
        console.log("  VALUES (uuid(), 'test-id', 'test_action', datetime('now'));");
        
        db.close();
        process.exit(0);
      }
    });
  });
});
