# DocVault Admin Panel - User Guide

## Overview

The DocVault Admin Panel provides comprehensive system administration capabilities, allowing admins to manage users, view documents, and perform CRUD operations on user accounts.

## Accessing the Admin Panel

### Prerequisites
1. You must be marked as an admin in the system
2. By default, admins are identified by:
   - Email ending with `@admin.local`
   - Email exactly `admin@docvault.com`
   - OR having an `admin` role in the `admin_roles` database table

### URL
Navigate to: `http://localhost:5174/admin` or the deployed admin URL

## Admin Panel Features

### 1. Users Management

**Access**: Click the "Users Management" tab in the admin dashboard

#### View All Users
- See a table of all registered users in the system
- Information displayed includes:
  - **Email**: User's email address
  - **Full Name**: User's full name
  - **Documents**: Number of documents uploaded by the user
  - **Joined**: Account creation date
  - **Last Sign In**: Last login timestamp (or "Never" if not logged in)

#### Search Users
- Use the search bar to filter users by:
  - Email address
  - Full name
- Real-time search updates as you type

#### Create New User
- Click the "Create User" button to add a new user manually
- Required fields:
  - **Email**: User's email address
  - **Full Name**: User's full name
  - **Password**: Initial password (minimum 6 characters)
  - **Confirm Password**: Must match the password field
- New users are immediately activated and can log in

#### Edit User
- Click the pencil/edit icon next to any user
- Update the user's full name
- Note: Email cannot be changed after user creation

#### View User Documents
- Click the eye/view icon next to any user
- Opens a modal showing all documents uploaded by that user
- For each document, you can:
  - **Download**: Download the document file to your computer
  - **Delete**: Remove the document from storage (confirmation required)

#### Delete User
- Click the trash/delete icon next to any user
- Confirmation dialog appears before deletion
- **Important**: Deletes the user AND all associated documents permanently
- Cannot be undone

### 2. Analytics (Coming Soon)
- Dashboard statistics will include:
  - Total users
  - Total documents
  - Storage usage
  - Activity timeline
  - System health metrics

## Database Schema

### admin_roles Table
```sql
- id (UUID): Primary key
- user_id (UUID): References auth.users
- role (TEXT): User role ('admin', 'user', etc.)
- created_at (TIMESTAMP): Creation date
```

Users without an entry in this table default to the 'user' role.

## Security Considerations

### Row Level Security (RLS)
- Only admins can view the admin panel
- Admins can access all users and documents
- Regular users cannot access admin features
- All actions are logged at the Supabase level

### Best Practices
1. **Password Management**: Ensure new user passwords are strong and unique
2. **User Verification**: Verify user emails before creating accounts
3. **Backup**: Regularly backup user data before performing bulk operations
4. **Audit**: Monitor admin actions for compliance

## API Endpoints & Functions

The admin system uses the following context methods:

```typescript
// List all users in the system
listAllUsers(): Promise<UserProfile[]>

// Get all documents for a specific user
getUserDocuments(userId: string): Promise<Document[]>

// Create a new user account
createUser(email: string, password: string, fullName: string): Promise<void>

// Update user profile information
updateUserProfile(userId: string, data: Partial<UserProfile>): Promise<void>

// Delete a user and all associated documents
deleteUser(userId: string): Promise<void>

// Delete a specific document
deleteUserDocument(documentId: string, filePath: string): Promise<void>

// Download a document
downloadUserDocument(filePath: string, filename: string): Promise<void>
```

## Making Your First Account an Admin

### Option 1: Using Email Pattern (Easiest)
1. Sign up with email: `admin@docvault.com`
2. Access the admin panel immediately

### Option 2: Using Database (Recommended for Production)
1. Create your user account normally
2. In Supabase:
   - Navigate to the `admin_roles` table
   - Insert a new row:
     ```
     - user_id: [your_user_id]
     - role: 'admin'
     ```
3. Refresh the app and access `/admin`

### Option 3: Through Admin Panel (Requires Existing Admin)
1. Have an existing admin create your account
2. That admin can then promote you through the database

## Troubleshooting

### Can't Access Admin Panel
**Problem**: Getting redirected to dashboard
**Solution**:
1. Verify your email is in the admin list or check `admin_roles` table
2. Try logging out and back in
3. Clear browser cache
4. Check browser console for errors

### User Creation Failed
**Problem**: Error creating new user
**Solution**:
1. Ensure email isn't already registered
2. Check password meets minimum requirements (6+ characters)
3. Verify network connection to Supabase
4. Check Supabase auth settings allow manual user creation

### Documents Not Showing
**Problem**: No documents appear for a user
**Solution**:
1. The user may not have uploaded any documents
2. Documents may have been deleted
3. Check storage bucket permissions in Supabase
4. Verify RLS policies allow document access

### Deletion Actions Slow
**Problem**: Delete operations take a long time
**Solution**:
1. Normal for users with many documents
2. Ensure stable internet connection
3. Don't close browser tab during deletion
4. Check Supabase network status

## Performance Tips

1. **Search Efficiently**: Use email search (more indexed) rather than name searches for large user bases
2. **Batch Operations**: If deleting multiple users, do it during low-traffic periods
3. **Document Management**: Regularly delete old documents to manage storage
4. **Monitor Usage**: Check analytics tab regularly to plan capacity

## Advanced Configuration

### Adding Additional Admin Roles
You can create additional admin-like roles by:
1. Adding new role types to the migration
2. Updating the AdminContext to check for additional roles
3. Creating custom permission levels

### Custom Admin Email Domains
To use custom admin email domains:
1. Edit `src/contexts/AdminContext.tsx`
2. Update the email check:
   ```typescript
   if (user.email?.endsWith('@yourdomain.com') || user.email?.endsWith('@admin.local'))
   ```
3. Redeploy the application

## Support & Issues

For issues or feature requests:
1. Check the troubleshooting section above
2. Review browser console for error messages
3. Check Supabase logs for backend errors
4. Contact system administrator

---

**Last Updated**: November 30, 2025
**Version**: 1.0
