# Admin Panel Quick Start

## 30-Second Setup

### 1. Create Admin Account
Sign up with email: **`admin@docvault.com`**  
Password: Any password you want

### 2. Access Admin Panel
Go to: **`http://localhost:5174/admin`**  
(or your deployed URL: `/admin`)

### 3. You're In!
Welcome to the admin dashboard 🎉

---

## Common Tasks

### Create a New User
1. Click "Users Management"
2. Click "Create User" button
3. Fill in: Email, Full Name, Password
4. Click "Create"

### View User Documents
1. Find user in table
2. Click **eye icon** (View)
3. See all their documents
4. Download or delete as needed

### Edit a User
1. Find user in table
2. Click **pencil icon** (Edit)
3. Update full name
4. Click "Update"

### Delete a User (and all documents)
1. Find user in table
2. Click **trash icon** (Delete)
3. Confirm deletion
4. Done - user and documents are permanently removed

### Search Users
Use the search bar to find users by:
- Email address
- Full name

---

## Keyboard Shortcuts

While in a modal:
- `Escape` = Close modal / Cancel
- `Enter` = Submit form (when in a text field)

---

## Important Notes

⚠️ **Deletion is Permanent**
- Deleting a user also deletes all their documents
- This action cannot be undone
- Always confirm before deleting

📋 **User List Shows**
- Email address
- Full name
- Number of documents
- Account creation date
- Last login date

🔒 **Security**
- Only admins can access `/admin`
- All actions require authentication
- Use strong passwords for new accounts

---

## Troubleshooting

**Can't see admin panel?**
- Make sure you're logged in as admin
- Email must be `admin@docvault.com` or in admin role

**Can't create users?**
- Check email isn't already used
- Password must be 6+ characters

**Documents not showing?**
- User may not have uploaded any yet
- Check browser console for errors

---

## Advanced: Set Admin via Database

If you can't use `admin@docvault.com`:

1. Create a regular account
2. In Supabase, go to `admin_roles` table
3. Click "Insert Row"
4. Set:
   - `user_id`: Your user ID (from auth.users)
   - `role`: `admin`
5. Log out and back in
6. Access `/admin`

---

## File Downloads

The admin can download any user's documents:
1. Click eye icon on user row
2. Click download icon on document
3. File downloads to your computer

---

## Contact & Help

See `ADMIN_GUIDE.md` for detailed documentation  
See `ADMIN_IMPLEMENTATION.md` for technical details

**Happy administrating! 👨‍💼**
