# Local Server for Beaotodus (SQLite + Filesystem)

This project contains an optional local server you can run to avoid using Supabase for local development or when you prefer a simple file-based backend.

Quick start
1. Install server dependencies

```powershell
cd server
npm install
```

2. Initialize database

```powershell
npm run init-db
```

3. Start server

```powershell
npm start
```

Server defaults
- Runs on `http://localhost:3001` (use `SERVER_PORT` env var to change)
- JWT secret: `SERVER_JWT_SECRET` env var (default `dev-secret`)
- Database: `server/db.sqlite`
- Files: stored in `server/storage/documents/<userId>/...`

Notes
- This is a simple development server. For production use a proper database and hardened authentication.
- The frontend expects auth token in `localStorage.token` after login/signup.
- Admin users are stored in `users.is_admin` (1 = admin). Use `/api/users/:id/make-admin` to promote a user (only admins can call this).

API endpoints
- POST `/api/signup` { email, password, full_name } → { user, token }
- POST `/api/login` { email, password } → { user, token }
- POST `/api/upload` (multipart/form-data file field `file`) → document record
- GET `/api/documents` → list (admin sees all)
- GET `/api/documents/:id` → document record
- GET `/api/documents/:id/download` → file download
- PUT `/api/documents/:id` { filename } → update filename
- DELETE `/api/documents/:id` → delete

