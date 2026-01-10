# 🔄 Audit Logs System Architecture

## Data Flow Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                       USER ACTION (ADMIN)                        │
│              (Delete user, promote admin, etc.)                  │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                    INSERT AUDIT LOG (Backend)                    │
│                                                                   │
│  INSERT INTO audit_logs (id, admin_id, action, ..., created_at) │
│  VALUES (uuid, user_id, 'delete_user', ..., strftime(...))      │
│                                                                   │
│  ✓ created_at set to ISO-8601 UTC via strftime                  │
│  ✓ All fields captured (admin_id, action, target, details)      │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│              DATABASE: audit_logs TABLE                          │
│                                                                   │
│  id          │ admin_id │ action │ created_at (ISO format)      │
│  ──────────────────────────────────────────────────────────────  │
│  uuid1       │ d93e009b │ delete │ 2026-01-08T22:47:31Z        │
│  uuid2       │ d93e009b │ promote│ 2026-01-09T10:15:45Z        │
│  ...         │ ...      │ ...    │ ...                          │
│                                                                   │
│  Indexes:                                                        │
│  - created_at DESC (for sorting by timestamp)                   │
│  - admin_id (for filtering by admin)                            │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│          API LAYER: GET /api/audit-logs (Backend)               │
│                                                                   │
│  SELECT a.*, u.email, u.full_name                              │
│  FROM audit_logs a                                               │
│  LEFT JOIN users u ON a.admin_id = u.id                        │
│  WHERE [filters: action, admin_email, q, since, until]         │
│  ORDER BY a.created_at DESC, a.id DESC                         │
│  LIMIT ? OFFSET ? or CURSOR-BASED                              │
│                                                                   │
│  strftime('%Y-%m-%dT%H:%M:%SZ', a.created_at) AS created_at    │
│                                                                   │
│  Response:                                                       │
│  {                                                               │
│    "rows": [                                                     │
│      {                                                           │
│        "id": "...",                                              │
│        "admin_id": "...",                                        │
│        "admin_email": "admin@example.com",  ← enriched          │
│        "admin_full_name": "Admin Name",     ← enriched          │
│        "action": "delete_user",                                  │
│        "created_at": "2026-01-08T22:47:31Z" ← ISO format        │
│      }                                                           │
│    ],                                                            │
│    "next_cursor": "base64..." or null                           │
│  }                                                               │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│              FRONTEND: AdminAuditLogsPage.tsx                    │
│                                                                   │
│  Receives:                                                       │
│  1. rows array (with admin_email, admin_full_name, ISO created) │
│  2. next_cursor (for pagination)                                │
│                                                                   │
│  Processing:                                                     │
│  - Parse created_at with new Date() (ISO safe)                  │
│  - Format with toLocaleDateString() (readable)                  │
│  - Extract admin_full_name (if available)                       │
│  - Build pagination history (prev cursors stack)                │
│                                                                   │
│  User Interactions:                                              │
│  ┌────────────────────────────────────────────────┐             │
│  │ [Action ▼] [Search logs...]                    │             │
│  │ ────────────────────────────────────────────── │             │
│  │ Delete Document  │ Admin: RB Admin             │             │
│  │ Jan 8, 2026      │ Details: deleted cert.pdf  │             │
│  │ ────────────────────────────────────────────── │             │
│  │ [Previous]  Page 1  [Next]                     │             │
│  └────────────────────────────────────────────────┘             │
│                                                                   │
│  State:                                                          │
│  - logs: AuditLog[]          (current page rows)                │
│  - cursor: string | null     (current pagination cursor)        │
│  - prevCursors: string[]     (history for back button)          │
│  - nextCursor: string | null (for forward button)               │
│  - filterAction: string      (selected action filter)           │
│  - query: string             (search query)                     │
└─────────────────────────────────────────────────────────────────┘
```

---

## Request/Response Cycle

### 1️⃣ User Navigates to Audit Logs Page

```
Browser: GET /admin/audit-logs
         ↓
React: useEffect([token, cursor, filterAction, query])
         ↓
Frontend calls: fetch('/api/audit-logs?limit=50&cursor=null&action=&q=')
         ↓
Backend receives: GET /api/audit-logs?limit=50
                  Authorization: Bearer <token>
```

### 2️⃣ Backend Processes Request

```
Backend:
1. Validate token → decode JWT, check is_admin
2. Parse query params → limit, cursor, action, q, etc.
3. Build SQL:
   SELECT ... FROM audit_logs a
   LEFT JOIN users u ON a.admin_id = u.id
   WHERE [filters applied]
   ORDER BY a.created_at DESC, a.id DESC
   LIMIT 50

4. For each row, convert created_at to ISO:
   strftime('%Y-%m-%dT%H:%M:%SZ', a.created_at)

5. Check if cursor needed (rows.length === limit)
   If yes: encode(last_row.created_at + '|' + last_row.id)

6. Return JSON:
   {
     rows: [...],
     next_cursor: "Mj..." or null
   }
```

### 3️⃣ Frontend Processes Response

```
Frontend:
1. await fetch() returns response
2. Parse as JSON: { rows, next_cursor }
3. setLogs(rows)
4. setNextCursor(next_cursor)
5. setHasMore(Boolean(next_cursor))

React re-render:
- Map logs[] → render each audit entry
- Show admin_full_name or admin_email
- Format created_at with new Date()
- Disable/enable Next button based on hasMore
```

### 4️⃣ User Sees Audit Log Entries

```
┌─────────────────────────────────────────┐
│ Delete Document                         │
│ Admin: RB Admin  • Jan 8, 2026, 10:47PM│
│ Details: Deleted document certificate  │
└─────────────────────────────────────────┘
```

---

## Pagination Flow (Cursor-Based)

```
Page 1                          Page 2
────────                        ──────
Query: limit=5                  Query: limit=5 + cursor=ABC123
       (no cursor)              
                
Response:                       Response:
{                              {
  rows: [                        rows: [
    {id:1, created:T1},           {id:6, created:T6},
    {id:2, created:T2},           {id:7, created:T7},
    {id:3, created:T3},           {id:8, created:T8},
    {id:4, created:T4},           {id:9, created:T9},
    {id:5, created:T5}            {id:10,created:T10}
  ],                            ],
  next_cursor: "T5|5"           next_cursor: "T10|10"
                 ↓                        ↓
              [base64]                [base64]
                 ↓                        ↓
          "VDV8NQ=="            "VDEwfDEw"
}                              }

User clicks Next               User clicks Next
    ↓                              ↓
cursor = "VDV8NQ=="           cursor = "VDEwfDEw"
prevCursors = []              prevCursors = ["VDV8NQ=="]

                              User clicks Previous
                                   ↓
                              cursor = null
                              prevCursors = []
                              → back to Page 1
```

---

## Filter & Search Flow

```
User selects: action = "delete_document"
    ↓
Frontend: setCursor(null), setPrevCursors([])
    ↓
useEffect triggered (filterAction changed)
    ↓
Frontend fetches: /api/audit-logs?limit=50&action=delete_document
    ↓
Backend WHERE clause: a.action = 'delete_document'
    ↓
Only rows with delete_document action returned
    ↓
Display filtered results

User searches: q = "admin"
    ↓
Frontend: setCursor(null), setPrevCursors([])
    ↓
useEffect triggered (query changed)
    ↓
Frontend fetches: /api/audit-logs?limit=50&q=admin
    ↓
Backend WHERE clause: (a.action LIKE '%admin%' OR a.details LIKE '%admin%')
    ↓
Display search results
```

---

## Timestamp Format Conversion

```
Raw in DB (old format):
"2026-01-08 22:47:31"

API SELECT strftime:
strftime('%Y-%m-%dT%H:%M:%SZ', created_at)

Returns to Frontend:
"2026-01-08T22:47:31Z"  (ISO-8601 UTC)

Frontend new Date():
new Date("2026-01-08T22:47:31Z")

Frontend toLocaleDateString():
"Jan 8, 2026, 10:47:31 PM"  (user-friendly)
```

---

## Error Handling Flow

```
Frontend calls API
    ↓
Possible Responses:
    ├─ 401 Unauthorized
    │   └─ Invalid/expired token
    │      → Show toast: "Invalid credentials"
    │      → User prompted to log in again
    │
    ├─ 403 Forbidden
    │   └─ User is not admin
    │      → Show toast: "Admins only"
    │      → Redirect to /login or dashboard
    │
    ├─ 400 Bad Request
    │   └─ Invalid query params
    │      → Show toast: "Invalid filter/limit"
    │      → Fix and retry
    │
    ├─ 500 Internal Server Error
    │   └─ Database error
    │      → Show toast: "Failed to load logs"
    │      → Check server logs
    │
    └─ 200 OK
        └─ Success! Display logs
```

---

## Admin Metadata Enrichment

```
Before (without JOIN):
{
  "id": "uuid",
  "admin_id": "d93e009b-dd68-4e80-97b6-8ee6e2eec118",
  "action": "delete_document"
}
Problems: Can't display admin name, need separate API call

After (with LEFT JOIN):
{
  "id": "uuid",
  "admin_id": "d93e009b-dd68-4e80-97b6-8ee6e2eec118",
  "admin_email": "RBAdmin@mwilasoftworks.com",    ← enriched
  "admin_full_name": "RB Admin",                   ← enriched
  "action": "delete_document"
}
✓ Can display human-readable admin info
✓ No separate API call needed
✓ Single query is more efficient
```

---

## System Status Check

```
✅ Database
   ├─ audit_logs table exists
   ├─ Indexes present (created_at, admin_id)
   └─ Sample data present (1 entry)

✅ API Endpoint
   ├─ GET /api/audit-logs implemented
   ├─ Filters working (action, q, admin_email, since, until)
   ├─ Cursor pagination ready
   ├─ Admin JOIN returns email & name
   └─ ISO timestamps in response

✅ Frontend Page
   ├─ AdminAuditLogsPage.tsx updated
   ├─ Cursor pagination UI ready
   ├─ Search input functional
   ├─ Action filter dropdown ready
   └─ Admin display shows name/email

✅ Response Format
   ├─ Shape: { rows: [...], next_cursor: ... }
   ├─ Each row has all required fields
   ├─ created_at in ISO-8601 format
   └─ admin_email & admin_full_name populated

✅ Security
   ├─ Token validation enforced
   ├─ Admin-only access checked
   ├─ Input validation in place
   └─ SQL injection prevented (prepared statements)
```

---

## Summary

The audit logs system uses a **cursor-based pagination pattern** with **server-side filtering** for efficiency and security. 

**Key points:**
-  Data stored in ISO-8601 UTC (consistent, browser-safe)
- 🔒 Admin-only access enforced at backend
- 🔍 Filtering done server-side (not client)
- 📱 Efficient pagination with stable ordering
- 💾 Admin metadata enriched via single JOIN
-  One response contains everything needed to display logs

**Result:** Fast, secure, user-friendly audit logging system ready for production.
