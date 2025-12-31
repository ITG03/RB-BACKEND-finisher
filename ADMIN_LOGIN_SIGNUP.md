# How to Login or Signup as an Admin

## Option 1: First User Becomes Admin Automatically ✅ (Easiest)

When you sign up as the **very first user** on the system, you automatically become an admin.

### Steps:
1. Go to the signup page: `http://localhost:5174/signup`
2. Create an account with any email and password
3. This first user will automatically have admin privileges
4. After signup, you'll be logged in and can access `/admin`

---

## Option 2: Use the Bootstrap Admin Endpoint

If you've already created regular users and want to create an admin account, use the bootstrap endpoint:

### Using cURL:
```bash
curl -X POST http://localhost:3001/api/bootstrap-admin \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "your-password",
    "full_name": "Admin User"
  }'
```

### Using Postman:
1. **Method**: `POST`
2. **URL**: `http://localhost:3001/api/bootstrap-admin`
3. **Body** (JSON):
```json
{
  "email": "admin@example.com",
  "password": "your-password",
  "full_name": "Admin User"
}
```

### Using JavaScript/Fetch:
```javascript
fetch('http://localhost:3001/api/bootstrap-admin', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'admin@example.com',
    password: 'your-password',
    full_name: 'Admin User'
  })
})
.then(res => res.json())
.then(data => console.log(data))
```

### Response:
```json
{
  "user": {
    "id": "user-uuid",
    "email": "admin@example.com",
    "full_name": "Admin User",
    "is_admin": 1
  },
  "token": "jwt-token",
  "message": "Admin account created successfully!"
}
```

---

## Option 3: Promote an Existing User to Admin

If you already have an admin account, you can promote other users through the admin dashboard:

1. Sign in as an admin
2. Go to `/admin/users`
3. Find the user you want to promote
4. Click the **"Promote to Admin"** button
5. That user is now an admin

---

## What You Get as an Admin

Once logged in as an admin, you have access to:

### 📄 Documents Dashboard (`/admin`)
- View **all documents** uploaded by any user
- Search documents by filename or uploader email
- Download any document
- Delete any document
- View/edit document details

### 👥 Users Management (`/admin/users`)
- List all registered users
- Search users by email or name
- **Promote** users to admin status
- **Demote** admins back to regular users
- **Delete** user accounts (cascades to delete their documents)
- Bulk delete multiple users

### 📋 Audit Logs (`/admin/audit-logs`)
- View all admin actions (who did what and when)
- Filter by action type
- See timestamps and action details

---

## Quick Start Example

### Fresh Installation:
```bash
# 1. Start the backend server
cd server
node init_db.js
node index.js
# Server runs on http://localhost:3001

# 2. In another terminal, start the frontend
npm run dev
# App runs on http://localhost:5174
```

### Create Your Admin Account:
1. Visit `http://localhost:5174/signup`
2. Fill in email, password, and name
3. Click "Sign Up"
4. You're now an admin! ✅

### Access Admin Dashboard:
- Navigate to `http://localhost:5174/admin`
- Manage documents, users, and audit logs

---

## API Reference

### Signup (Anyone can signup)
```
POST /api/signup
{
  "email": "user@example.com",
  "password": "password",
  "full_name": "User Name"
}
```
**Note**: The first user gets `is_admin: 1`, others get `is_admin: 0`

### Login (Anyone can login)
```
POST /api/login
{
  "email": "user@example.com",
  "password": "password"
}
```

### Bootstrap Admin (Only if no admin exists)
```
POST /api/bootstrap-admin
{
  "email": "admin@example.com",
  "password": "password",
  "full_name": "Admin Name"
}
```
**Note**: Only works if no admin accounts exist yet

---

## Important Notes

✅ The first signup automatically becomes an admin
✅ Regular signups are created as non-admin users
✅ Admins can promote/demote other users
✅ All admin actions are logged in the audit trail
✅ Deleting a user also deletes all their documents

---

## Troubleshooting

**Q: I signed up but I'm not an admin?**
- A: Make sure you were the first user to sign up. Delete the `server/db.sqlite` file and start fresh if needed.

**Q: I want to reset everything?**
- A: Delete `server/db.sqlite`, restart the server, and sign up again as the first user.

**Q: How do I make another user an admin?**
- A: Either use `/api/bootstrap-admin` endpoint, or promote them through the admin dashboard at `/admin/users`.
