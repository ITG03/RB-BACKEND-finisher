---
description: Repository Information Overview
alwaysApply: true
---

# Beaotodus Repository Information

## Repository Summary
Beaotodus is a secure document management platform featuring a React-based frontend and a dual-backend architecture. It supports cloud deployment via **Supabase** and local development or alternative hosting using a **Node.js/Express** server with **SQLite**. Key features include multi-role authentication (User/Admin), document lifecycle management, real-time commodity market intelligence, and comprehensive audit logging.

## Repository Structure
- **src/**: Main React frontend application using Vite and TypeScript.
- **server/**: Local Node.js/Express backend implementation with SQLite.
- **supabase/**: Database migrations and configuration for Supabase.
- **public/**: Static assets for the frontend application.
- **scripts/**: Automation scripts for migrations and deployment.
- **.github/workflows/**: CI/CD configuration for Vercel and GitHub.

### Main Repository Components
- **Frontend (Beaotodus App)**: User interface for document management, market intelligence, and admin administration.
- **Backend (Beaotodus Server)**: Express server handling local authentication, file storage, and audit log generation.
- **Intelligence Module**: Integrated components for fetching and analyzing real-time commodity data and news.

---

## Projects

### Frontend (Beaotodus App)
**Configuration File**: `package.json`, `vite.config.ts`, `tsconfig.json`, `vercel.json`

#### Language & Runtime
**Language**: TypeScript (^5.5.3) / React (^18.3.1)
**Build System**: Vite (^6.4.1)
**Package Manager**: npm/pnpm

#### Dependencies
**Main Dependencies**:
- `react`, `react-router-dom`: Core framework and routing.
- `antd`: Ant Design UI component library.
- `@supabase/supabase-js`: Supabase integration.
- `recharts`: Data visualization for market intelligence.
- `lucide-react`: Icon set.
- `tailwindcss`: Utility-first CSS framework.

#### Build & Installation
```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

#### Entry Point
- `src/main.tsx`

#### Deployment
- **Vercel**: Configured for SPA routing and security headers in `vercel.json`.
- **Environment**: Requires `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.

---

### Backend (Beaotodus Server)
**Configuration File**: `server/package.json`, `server/fly.toml`, `server/railway.json`

#### Language & Runtime
**Language**: JavaScript (Node.js)
**Runtime**: Node.js LTS
**Package Manager**: npm

#### Dependencies
**Main Dependencies**:
- `express`, `cors`: Web framework and CORS management.
- `sqlite3`: Local SQL database.
- `bcrypt`, `jsonwebtoken`: Password hashing and JWT authentication.
- `multer`: File upload handling.
- `axios`, `rss-parser`, `cheerio`: Data fetching and news integration.
- `uuid`: Unique identifier generation.

#### Build & Installation
```bash
# Navigate to server directory
cd server

# Install dependencies
npm install

# Initialize the SQLite database
npm run init-db

# Start the server
npm start
```

#### Main Files & Resources
- **Entry Point**: `server/index.js`
- **Database**: `server/db.sqlite`
- **Storage**: `server/storage/documents/`
- **Admin Tools**: `server/make_admin.js`, `server/clear_users.js`, `server/list_users.js`, `server/demote_clients.js`

#### Key API Endpoints
- **Auth**: `/api/signup`, `/api/login`, `/api/admin-signup`, `/api/profile`
- **Documents**: `/api/upload`, `/api/documents`, `/api/documents/:id`
- **Intelligence**: `/api/intelligence/search`, `/api/commodities/*`, `/api/news`
- **Audit Logs**: `/api/audit-logs` (Admin-only)

---

### Database (Supabase / SQLite)
**Migrations Location**: `supabase/migrations/`

#### Core Tables
- `users`: Authentication and profile information.
- `documents`: Metadata for uploaded files (filename, size, path).
- `audit_logs`: Detailed tracking of administrative and user actions.
- `admin_roles`: Role-based access control definitions.

---

## Testing & Validation

**Framework**: Manual verification scripts and toolsets.
**Code Quality Tools**:
- **Linting**: ESLint (`npm run lint`)
- **Type Checking**: TypeScript compiler (`npm run typecheck`)
**Manual Validation Scripts**: 
- `test-audit-api.js`: Verification for audit log API endpoints.
- `generate-test-logs.js`: Script for populating test data.
- `diagnose-audit.js`: Troubleshooting tool for audit log issues.
- `debug-audit.js`: Deep inspection of audit log state.

**Run Command**:
```bash
# Lint frontend
npm run lint

# Check types
npm run typecheck

# Test audit API (Server)
node test-audit-api.js
```
