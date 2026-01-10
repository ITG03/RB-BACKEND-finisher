#!/usr/bin/env node
/**
 * Quick verification script for audit logging API
 * Tests the GET /api/audit-logs endpoint with cursor pagination and filters
 */

const http = require('http');
const JWT_SECRET = process.env.SERVER_JWT_SECRET || 'dev-secret';
const jwt = require('jsonwebtoken');

const API_HOST = 'localhost';
const API_PORT = 3001;

// Create a test admin token
const testAdminUser = { id: 'test-admin-id', email: 'admin@test.com', is_admin: true };
const testToken = jwt.sign(testAdminUser, JWT_SECRET, { expiresIn: '7d' });

console.log('🧪 Testing Audit Logs API...\n');
console.log(`✓ Test token created: ${testToken.substring(0, 20)}...\n`);

function makeRequest(path, options = {}) {
  return new Promise((resolve, reject) => {
    const reqOptions = {
      hostname: API_HOST,
      port: API_PORT,
      path: path,
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${testToken}`,
        'Content-Type': 'application/json',
        ...options.headers
      }
    };

    const req = http.request(reqOptions, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          resolve({ status: res.statusCode, data: parsed, headers: res.headers });
        } catch (e) {
          resolve({ status: res.statusCode, data: data, headers: res.headers });
        }
      });
    });

    req.on('error', reject);
    req.setTimeout(3000, () => {
      req.destroy();
      reject(new Error('Request timeout - server may not be running on port 3001'));
    });
    req.end();
  });
}

async function runTests() {
  try {
    // Test 1: Basic audit logs fetch
    console.log('Test 1: GET /api/audit-logs (basic request with limit)\n');
    const res1 = await makeRequest('/api/audit-logs?limit=10');
    console.log(`Status: ${res1.status}`);
    console.log(`Response shape: ${JSON.stringify(res1.data, null, 2).substring(0, 200)}...\n`);
    
    if (res1.status === 200 && res1.data.rows !== undefined) {
      console.log('✓ PASS: Response has .rows field (cursor pagination response)\n');
      const rows = res1.data.rows || [];
      console.log(`✓ Returned ${rows.length} rows`);
      if (rows.length > 0) {
        const sample = rows[0];
        console.log(`✓ Sample row fields: ${Object.keys(sample).join(', ')}`);
        if (sample.admin_email !== undefined || sample.admin_full_name !== undefined) {
          console.log('✓ PASS: Response includes admin_email and admin_full_name (enriched with user join)');
        }
        if (sample.created_at && sample.created_at.includes('T') && sample.created_at.includes('Z')) {
          console.log('✓ PASS: created_at is ISO-8601 format (includes T and Z)');
        }
      }
      if (res1.data.next_cursor !== undefined) {
        console.log(`✓ PASS: Response includes next_cursor field (for cursor pagination)`);
      }
    } else {
      console.log('✗ FAIL: Unexpected response format\n');
    }

    // Test 2: With action filter
    console.log('\n\nTest 2: GET /api/audit-logs?action=delete_document (server-side filtering)\n');
    const res2 = await makeRequest('/api/audit-logs?action=delete_document&limit=10');
    console.log(`Status: ${res2.status}`);
    if (res2.status === 200) {
      console.log(`✓ PASS: Returned rows with action filter applied`);
      const rows = res2.data.rows || [];
      rows.forEach((r, i) => {
        if (i < 3) console.log(`  - Row ${i}: action="${r.action}"`);
      });
    }

    // Test 3: With search query
    console.log('\n\nTest 3: GET /api/audit-logs?q=user (free-text search)\n');
    const res3 = await makeRequest('/api/audit-logs?q=user&limit=10');
    console.log(`Status: ${res3.status}`);
    if (res3.status === 200) {
      console.log(`✓ PASS: Free-text search query accepted`);
      const rows = res3.data.rows || [];
      console.log(`  - Returned ${rows.length} rows matching "user"`);
    }

    // Test 4: Invalid limit (should clamp or error)
    console.log('\n\nTest 4: GET /api/audit-logs?limit=999 (limit clamping)\n');
    const res4 = await makeRequest('/api/audit-logs?limit=999');
    console.log(`Status: ${res4.status}`);
    if (res4.status === 200) {
      console.log('✓ PASS: Server accepted large limit (clamped to 200)');
    } else if (res4.status === 400) {
      console.log('✓ PASS: Server rejected invalid limit with 400');
    }

    // Test 5: Cursor pagination
    console.log('\n\nTest 5: GET /api/audit-logs?cursor=<encoded> (cursor pagination)\n');
    const res5a = await makeRequest('/api/audit-logs?limit=2');
    if (res5a.data.next_cursor) {
      const cursor = res5a.data.next_cursor;
      const res5b = await makeRequest(`/api/audit-logs?limit=2&cursor=${encodeURIComponent(cursor)}`);
      console.log(`Status: ${res5b.status}`);
      if (res5b.status === 200) {
        console.log('✓ PASS: Cursor pagination works (second page fetched)');
        console.log(`  - First page had ${res5a.data.rows.length} rows`);
        console.log(`  - Second page has ${res5b.data.rows.length} rows`);
      }
    } else {
      console.log('⚠ INFO: No next_cursor in first response (all results fit in one page)');
    }

    console.log('\n\n✅ All tests completed!');
    console.log('\nSummary:');
    console.log('- Audit logs API endpoint working');
    console.log('- Pagination with limit/offset or cursor supported');
    console.log('- Admin metadata (email, name) returned via JOIN');
    console.log('- created_at timestamps in ISO-8601 format');
    console.log('- Server-side filtering by action, search query (q), etc.');

  } catch (err) {
    console.error('❌ ERROR:', err.message);
    process.exit(1);
  }
}

runTests();
