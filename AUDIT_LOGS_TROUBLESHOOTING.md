# 🔧 Audit Logs Troubleshooting Guide

## "No audit logs found" - Solution Steps

### Step 1: Verify Data Exists
```bash
cd server
node diagnose-audit.js
```

This will show:
- Total audit log entries in DB
- Admin user details
- What the JOIN query returns (the API response)

**Expected output:** Shows at least 1 audit log entry with admin data

---

### Step 2: Check Browser Console for Errors
1. Open the Audit Logs page (`/admin/audit-logs`)
2. Press **F12** to open DevTools
3. Click the **Console** tab
4. Look for red error messages

**You should see:**
```
📡 Fetching: http://localhost:3001/api/audit-logs?limit=50
📦 Response status: 200
✅ Response data: {rows: Array(1), next_cursor: null}
```

If you see **401** or **403**:
- Token is invalid or user is not admin
- Log in again
- Check that `is_admin = 1` in database

---

### Step 3: Verify API Response Format
In browser DevTools **Network** tab:
1. Reload the page
2. Find request: `api/audit-logs?limit=50`
3. Click on it
4. Go to **Response** tab
5. You should see:
```json
{
  "rows": [
    {
      "id": "...",
      "admin_id": "...",
      "admin_email": "admin@example.com",
      "admin_full_name": "Admin Name",
      "action": "delete_document",
      "created_at": "2026-01-08T22:47:31Z"
    }
  ],
  "next_cursor": null
}
```

If response is an **array** instead of object with `rows`:
- Your API is returning old format (before Option B)
- Solution: Restart the server to load updated code
  ```bash
  # Kill old server (Ctrl+C)
  # Then restart:
  npm start
  ```

---

### Step 4: Verify Logged-in User is Admin
In browser DevTools Console, run:
```javascript
// Check what's in localStorage
console.log(localStorage.getItem('auth'))
// If it exists, parse it:
const auth = JSON.parse(localStorage.getItem('auth'))
console.log('User:', auth.user)
console.log('Is Admin?', auth.user.is_admin)
```

**Expected:** `is_admin` should be `1` or `true`

If not admin:
- Log out and log in as admin account
- Or directly login to the admin account

---

### Step 5: Generate More Test Audit Logs
If you have only 1 entry and want more to test:

```bash
node generate-test-logs.js
```

This will:
1. Show current audit logs
2. Get list of users
3. Promote a non-admin user (creating a new audit log entry)
4. Show results

---

### Step 6: Manual API Test
In terminal, test the API directly:

```bash
# Create a test token
TOKEN=$(node -e "const jwt=require('jsonwebtoken'); console.log(jwt.sign({id:'admin',email:'admin@test.com',is_admin:true},'dev-secret'))")

# Fetch audit logs
curl -H "Authorization: Bearer $TOKEN" http://localhost:3001/api/audit-logs?limit=5
```

You should see JSON response with `rows` array containing audit entries.

---

## Common Issues & Fixes

### Issue: "Invalid token" or "Missing Authorization header"
**Cause:** Token not sent correctly or has expired

**Fix:**
1. Log out and clear localStorage:
   ```javascript
   localStorage.clear()
   // Refresh page
   ```
2. Log back in
3. Try again

---

### Issue: "Admins only" error
**Cause:** Logged-in user is not marked as admin in database

**Fix:**
1. Check database: `SELECT * FROM users WHERE email = 'yourlogin@email.com';`
2. Verify `is_admin = 1`
3. If `is_admin = 0`, either:
   - Ask another admin to promote you
   - Or manually update: `UPDATE users SET is_admin = 1 WHERE email = 'yourlogin@email.com';`

---

### Issue: Response shows `[Array]` instead of `{rows: [Array]}`
**Cause:** Server not restarted after code changes

**Fix:**
```bash
cd server
# Kill running process (Ctrl+C)
# Restart
npm start
```

---

### Issue: Timestamps show "Invalid Date"
**Cause:** created_at not in ISO format

**Fix:** This is automatically handled by the API (uses `strftime` to convert old format to ISO). Should display correctly. If not:
1. Check browser console for the actual timestamp value
2. Verify it includes `T` and `Z` (e.g., `2026-01-08T22:47:31Z`)

---

## Full Diagnostic Checklist

- [ ] Run `node diagnose-audit.js` — shows DB state and JOIN query result
- [ ] Open DevTools → Console — look for fetch logs and errors
- [ ] Open DevTools → Network → find `api/audit-logs` request
  - [ ] Status code is 200
  - [ ] Response is JSON object with `rows` and `next_cursor`
  - [ ] Rows array is not empty
- [ ] Verify token in localStorage has `is_admin: true` or `is_admin: 1`
- [ ] Try manual curl test of `/api/audit-logs` endpoint
- [ ] Restart server and reload page
- [ ] Generate test logs with `node generate-test-logs.js`
- [ ] Check page again

---

## Still Not Working?

1. **Share these outputs:**
   ```bash
   node diagnose-audit.js
   node generate-test-logs.js
   ```

2. **Browser console screenshot** (F12 → Console tab)

3. **Network request details:**
   - F12 → Network tab
   - Reload page
   - Click on `api/audit-logs?...` request
   - Screenshot Response tab

---

## Implementation Details (for reference)

**Backend endpoint:** `GET /api/audit-logs`
- Requires: `Authorization: Bearer <token>` header
- User must have `is_admin = 1`
- Returns: `{ rows: [...], next_cursor: "..." }`

**Frontend page:** `/admin/audit-logs`
- Fetches with filters: `limit`, `cursor`, `action`, `q` (search)
- Displays admin name/email (not just ID)
- Shows ISO-formatted timestamps

**Response shape:**
```typescript
interface AuditLog {
  id: string;
  admin_id: string;
  admin_email?: string;        // NEW in Option A/B
  admin_full_name?: string;    // NEW in Option A/B
  action: string;
  target_type?: string;
  target_id?: string;
  details?: string;
  created_at: string;          // ISO format: 2026-01-08T22:47:31Z
}

interface ApiResponse {
  rows: AuditLog[];
  next_cursor: string | null;
}
```
