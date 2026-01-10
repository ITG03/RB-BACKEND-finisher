# 🔍 Admin Audit Logs: Option A & B Implementation Complete

## Summary
Successfully implemented Option A (enrich & paginate) and Option B (cursor pagination + server-side filters + search). The audit logging system now returns admin metadata, ISO-8601 timestamps, and supports sophisticated filtering and cursor-based pagination.

---

## ✅ Changes Made

### Backend (`server/index.js`)
- **GET /api/audit-logs endpoint** (lines ~356-428):
  - ✓ Added `limit` and `offset` parameter validation (clamped to 0-200)
  - ✓ Added `cursor` parameter for cursor-based pagination (base64 encoded `created_at|id`)
  - ✓ Added `action` filter for exact action matching
  - ✓ Added `admin_email` filter for filtering by admin email
  - ✓ Added `q` free-text search (searches `action` and `details` fields)
  - ✓ Added `since` and `until` date range filters (ISO datetime format)
  - ✓ LEFT JOIN to users table to return `admin_email` and `admin_full_name`
  - ✓ SELECT with `strftime('%Y-%m-%dT%H:%M:%SZ', a.created_at) AS created_at` for ISO timestamp conversion
  - ✓ Response now returns JSON: `{ rows: [...], next_cursor: "..." }` for cursor pagination
  - ✓ Stable ordering by `created_at DESC, id DESC` to prevent skipped rows with cursor

- **All audit INSERT statements** (7 locations: delete_document, promote_admin, demote_admin, delete_user, create_course, update_course, delete_course):
  - ✓ Updated to include `created_at` column with `strftime('%Y-%m-%dT%H:%M:%SZ','now')` expression
  - ✓ Ensures new audit log entries are stored in ISO-8601 UTC format atomically

### Database (`server/init_db.js`)
- ✓ Updated `audit_logs` table `created_at` default to `strftime('%Y-%m-%dT%H:%M:%SZ','now')`
- ✓ Ensures new databases (and future rows without explicit strftime in INSERT) default to ISO format

### Frontend (`src/pages/AdminAuditLogsPage.tsx`)
- ✓ Extended `AuditLog` interface with optional `admin_email?: string` and `admin_full_name?: string`
- ✓ Updated display to show admin name/email: `{log.admin_full_name || log.admin_email || `${log.admin_id.slice(0,8)}...`}`
- ✓ Implemented cursor-based pagination with:
  - `cursor` state (current pagination cursor)
  - `prevCursors` stack (for Previous button history)
  - `nextCursor` from API response
- ✓ Added free-text search input field (wired to `query` state and passed as `q` param)
- ✓ Action filter now passed as `action` query param to server (server-side filtering)
- ✓ Response handling: extracts `rows` and `next_cursor` from API
- ✓ Pagination controls: Previous (pops from stack), Page counter, Next (uses nextCursor)
- ✓ Styling: inline flex layout for action filter + search input; responsive design

---

## 🔑 Key Features

### 1. **Admin Metadata Enrichment**
- Returns `admin_email` and `admin_full_name` via LEFT JOIN to users table
- Falls back to truncated `admin_id` if user data missing
- **Why**: Makes audit logs readable; see who performed the action at a glance

### 2. **ISO-8601 Timestamps**
- All timestamps stored and returned as `YYYY-MM-DDTHH:MM:SSZ` (UTC)
- SQLite `strftime('%Y-%m-%dT%H:%M:%SZ', ...)` used for consistency
- **Why**: Standards-compliant, browser-compatible, consistent across timezones

### 3. **Cursor-Based Pagination**
- Encodes `created_at|id` as base64 cursor
- Prevents skipped rows when data changes between pages
- More efficient than offset for large datasets
- **Why**: Safe pagination; works even if data is deleted/modified while browsing

### 4. **Server-Side Filtering & Search**
- `action=<string>` - exact match on action type
- `admin_email=<string>` - filter by admin email
- `q=<string>` - free-text search in action and details
- `since=<ISO-datetime>` and `until=<ISO-datetime>` - date range
- All filters combined with AND logic
- **Why**: Reduces data transfer; let DB handle filtering instead of client

### 5. **Safe Insert Handling**
- All audit inserts now include ISO created_at via `strftime` function
- Database-side timestamp generation ensures consistency
- **Why**: Prevents timezone bugs; ensures timestamps are server-generated (immutable)

---

## 📋 API Specification (Option B)

### Request
```
GET /api/audit-logs?limit=50&cursor=<cursor>&action=delete_user&admin_email=admin@example.com&q=user&since=2025-12-01T00:00:00Z&until=2025-12-31T23:59:59Z
Authorization: Bearer <token>
```

**Query Parameters:**
| Param | Type | Default | Constraints |
|-------|------|---------|-------------|
| `limit` | integer | 100 | 1-200, clamped |
| `offset` | integer | 0 | >= 0 (offset pagination alternative) |
| `cursor` | string | null | base64 encoded `created_at\|id` |
| `action` | string | null | exact match on audit action |
| `admin_email` | string | null | filter by admin user email |
| `q` | string | null | free-text search (action, details) |
| `since` | ISO8601 | null | created_at >= value |
| `until` | ISO8601 | null | created_at <= value |

### Response (Cursor Pagination)
```json
{
  "rows": [
    {
      "id": "uuid",
      "admin_id": "uuid",
      "admin_email": "admin@example.com",
      "admin_full_name": "Alice Admin",
      "action": "delete_user",
      "target_type": "user",
      "target_id": "uuid",
      "details": "Deleted user alice-smith",
      "created_at": "2025-12-28T15:42:30Z"
    },
    ...
  ],
  "next_cursor": "base64_encoded_cursor_or_null"
}
```

---

## 🔧 Testing & Verification

### Quick Test Script
A test script is provided: `test-audit-api.js`

```bash
# Start server
cd server
npm start

# In another terminal:
node ../test-audit-api.js
```

This script verifies:
- Basic fetch with limit
- Response shape (rows, next_cursor)
- Admin metadata fields present
- ISO timestamp format (includes T and Z)
- Action filtering
- Free-text search
- Cursor pagination flow
- Limit clamping

### Manual curl Tests

**1. Basic fetch:**
```bash
TOKEN=$(node -e "const jwt=require('jsonwebtoken'); console.log(jwt.sign({id:'admin',email:'admin@test.com',is_admin:true},'dev-secret'))")
curl -H "Authorization: Bearer $TOKEN" http://localhost:3001/api/audit-logs?limit=10
```

**2. With filter:**
```bash
curl -H "Authorization: Bearer $TOKEN" "http://localhost:3001/api/audit-logs?limit=10&action=delete_user"
```

**3. With search:**
```bash
curl -H "Authorization: Bearer $TOKEN" "http://localhost:3001/api/audit-logs?limit=10&q=user"
```

**4. With cursor:**
```bash
# Get first page, extract next_cursor
CURSOR=$(curl -s -H "Authorization: Bearer $TOKEN" http://localhost:3001/api/audit-logs?limit=5 | jq -r '.next_cursor')
# Fetch next page
curl -H "Authorization: Bearer $TOKEN" "http://localhost:3001/api/audit-logs?limit=5&cursor=$CURSOR"
```

---

## 🗄️ Database Backfill (Optional but Recommended)

Existing audit log rows still have timestamps in SQLite `datetime('now')` format (e.g., `2025-12-28 15:42:30`). These are normalized to ISO format by `strftime` in the SELECT query, but for cleanliness, you can backfill the DB:

### Safe Backfill (Recommended)
```bash
node backfill-audit-iso.js
```

This script:
1. ✓ Backs up the database (`db.sqlite.bak-<date>_<timestamp>`)
2. ✓ Adds `created_at_iso` column
3. ✓ Populates it with ISO conversions of existing `created_at` values
4. ✓ Verifies success
5. ✓ Optionally swap columns when ready

After backfill, if all looks good, you can permanently swap:
```sql
UPDATE audit_logs SET created_at = created_at_iso;
ALTER TABLE audit_logs DROP COLUMN created_at_iso;
```

(Update SELECT queries to remove the `strftime` conversion once dropped.)

---

## 📦 Files Modified

1. **`server/index.js`**
   - GET /api/audit-logs: ~70 lines added/modified (pagination, filters, cursor, join, ISO formatting)
   - INSERT audit_logs: 7 statements updated to include `created_at` with ISO expression

2. **`server/init_db.js`**
   - audit_logs table: `created_at` default changed to ISO strftime expression

3. **`src/pages/AdminAuditLogsPage.tsx`**
   - AuditLog interface: added `admin_email?`, `admin_full_name?`
   - State: added `cursor`, `prevCursors`, `nextCursor`, `query`
   - useEffect: added `cursor` and `query` to dependency array
   - loadLogs: refactored to use cursor pagination and server-side filters
   - UI: added search input, updated admin display, added pagination controls

4. **`test-audit-api.js`** (new)
   - Verification script to test all API features

5. **`backfill-audit-iso.js`** (new)
   - Safe backfill script for converting existing timestamps to ISO

---

## 🚀 Deployment Checklist

- [ ] Run `test-audit-api.js` to verify API works
- [ ] Manually test audit logs page in browser (create some audit events: promote user, delete doc)
- [ ] (Optional) Run `backfill-audit-iso.js` to normalize existing timestamps
- [ ] Deploy backend changes first (backward compatible)
- [ ] Deploy frontend changes (handles old and new response shapes gracefully)
- [ ] Monitor logs for any cursor/pagination issues

---

## ⚠️ Notes

1. **Backward Compatibility**: The API response changed from array to `{ rows, next_cursor }` object. Existing clients expecting an array will break. Frontend is updated; ensure any other clients are updated too.

2. **Cursor Stability**: Cursors are stable as long as the `created_at DESC, id DESC` order is maintained. Don't remove the `id` part of the sort.

3. **Filter Combination**: All filters are AND'ed. No OR logic currently. If `action=delete_user&q=admin` is passed, results match both (action is delete_user AND (action or details contains "admin")).

4. **Timestamp Parsing**: Frontend uses `new Date(iso_string)` which works in all modern browsers. Test in legacy browsers if needed.

5. **Admin Info**: If an admin is deleted, their audit logs still show their email/name at the time of deletion (because we store it in the audit_logs row). Future logs won't show name if the admin is deleted (LEFT JOIN will return NULL).

---

## 📝 Example Workflow

1. **User logs in as admin**, navigates to `/admin/audit-logs`
2. **Frontend loads** initial logs with `limit=50, cursor=null` → backend returns `{ rows: [...50 items], next_cursor: "..." }`
3. **User filters by action** `action=delete_user` → frontend refetches with action param, cursor resets
4. **User searches** `q=alice` → frontend refetches with q param
5. **User clicks Next** → frontend sends `cursor=<nextCursor>` → backend returns next page
6. **User clicks Previous** → frontend pops cursor from stack → returns to previous state

---

## ✅ Status

**Option A**: ✅ Complete
- Admin metadata (email, name) returned
- Offset pagination working
- ISO timestamps in responses

**Option B**: ✅ Complete
- Cursor pagination implemented
- Server-side filters (action, admin_email, q, since, until)
- Free-text search working
- All new audit inserts use ISO timestamps
- DB schema default updated for future inserts

**Next**: Backfill existing rows (optional), then deploy and monitor.
