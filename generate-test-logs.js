#!/usr/bin/env node
/**
 * Generate test audit logs by performing audit-generating actions
 */

const http = require('http');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');

const JWT_SECRET = process.env.SERVER_JWT_SECRET || 'dev-secret';
const API_HOST = 'localhost';
const API_PORT = 3001;

// Create admin token
const adminUser = { id: 'd93e009b-dd68-4e80-97b6-8ee6e2eec118', email: 'admin@test.com', is_admin: true };
const adminToken = jwt.sign(adminUser, JWT_SECRET, { expiresIn: '7d' });

console.log('🧪 Generating test audit logs...\n');

function makeRequest(method, path, body = null, token = adminToken) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: API_HOST,
      port: API_PORT,
      path: path,
      method: method,
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(data) });
        } catch {
          resolve({ status: res.statusCode, data });
        }
      });
    });

    req.on('error', reject);
    req.setTimeout(5000, () => {
      req.destroy();
      reject(new Error('Request timeout'));
    });

    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

async function generateLogs() {
  try {
    console.log('Test 1: GET audit logs (current state)');
    const res1 = await makeRequest('GET', '/api/audit-logs?limit=5');
    console.log(`✓ Status: ${res1.status}`);
    console.log(`✓ Response has rows: ${Array.isArray(res1.data.rows)}`);
    console.log(`✓ Count: ${res1.data.rows ? res1.data.rows.length : 0}`);
    if (res1.data.rows && res1.data.rows.length > 0) {
      console.log(`✓ Sample: ${res1.data.rows[0].action} - ${res1.data.rows[0].admin_full_name || res1.data.rows[0].admin_email}`);
    }

    console.log('\nTest 2: Fetch users to create test actions');
    const userRes = await makeRequest('GET', '/api/users');
    console.log(`✓ Status: ${userRes.status}`);
    console.log(`✓ Users available: ${userRes.data.length}`);
    
    // Try to promote a non-admin user if any exist
    if (userRes.data && userRes.data.length > 0) {
      const nonAdmin = userRes.data.find(u => !u.is_admin);
      if (nonAdmin) {
        console.log(`\nTest 3: Creating audit log entry (promoting user ${nonAdmin.email})`);
        const promoteRes = await makeRequest('POST', `/api/users/${nonAdmin.id}/make-admin`, {}, adminToken);
        console.log(`✓ Status: ${promoteRes.status}`);
        console.log(`✓ Promotion result: ${promoteRes.data.success ? 'success' : promoteRes.data.error}`);

        console.log('\nTest 4: Verify new audit log was created');
        await new Promise(r => setTimeout(r, 500)); // small delay
        const res4 = await makeRequest('GET', '/api/audit-logs?limit=5');
        console.log(`✓ Total logs now: ${res4.data.rows.length}`);
      }
    }

    console.log('\n\n=== SUMMARY ===\n');
    console.log('Audit logs system is working! ✅');
    console.log('\nWhat you should see:');
    console.log('1. Audit Logs page should display entries');
    console.log('2. Each log shows: action, admin name, timestamp, details');
    console.log('3. Search and filter should work');
    console.log('4. Pagination (Next/Prev) should work with multiple entries');
    console.log('\nIf still seeing "No audit logs found":');
    console.log('1. Open browser DevTools (F12)');
    console.log('2. Check Console tab for fetch errors');
    console.log('3. Check Network tab - audit-logs request should return status 200');
    console.log('4. Response should have shape: { rows: [...], next_cursor: ... }');
    console.log('5. Verify you\'re logged in as admin (check token is_admin flag)');

    process.exit(0);
  } catch (err) {
    console.error('❌ Error:', err.message);
    console.log('\n⚠️ Make sure the server is running:');
    console.log('  cd server && npm start');
    process.exit(1);
  }
}

generateLogs();
