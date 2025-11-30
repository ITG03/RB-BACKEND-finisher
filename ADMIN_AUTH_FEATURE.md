# Admin Authentication Feature

## Overview
The DocVault application now supports dual-mode authentication, allowing both regular users and administrators to access the system with separate dashboards and capabilities.

## How It Works

### User Authentication Flow
1. User navigates to `/login` or `/signup`
2. User tab is selected by default
3. User enters credentials and signs in
4. After successful authentication, user is routed to `/dashboard`
5. User has access to document management features

### Admin Authentication Flow
1. Admin navigates to `/login?mode=admin` or `/signup?mode=admin`
2. Admin tab appears with special admin mode styling
3. **For Login:**
   - Admin enters email and password
   - After successful authentication, admin is routed to `/admin`
   - Admin has access to user management and document administration

4. **For Signup:**
   - Admin enters name, email, password
   - Admin must enter the authorization code: `ADMIN2025`
   - After account creation, admin is redirected to `/login?mode=admin`
   - Admin can then log in with their credentials

## UI Components

### LoginPage (`src/pages/LoginPage.tsx`)
- **Mode Toggle**: Tabs for "User Login" and "Admin Login"
- **URL Parameter Support**: Detects `?mode=admin` parameter
- **Conditional Routing**: Routes to `/dashboard` (user) or `/admin` (admin)
- **Visual Styling**: 
  - User mode: Blue accent color
  - Admin mode: Purple accent color with "🔐 Admin Access" banner
- **Navigation**: Clicking admin tab adds `?mode=admin` to URL

### SignupPage (`src/pages/SignupPage.tsx`)
- **Mode Toggle**: Tabs for "User Signup" and "Admin Signup"
- **URL Parameter Support**: Detects `?mode=admin` parameter
- **Admin Code Field**: Only appears in admin signup mode
- **Code Validation**: Validates admin code is "ADMIN2025"
- **Conditional Routing**: Routes to `/login` (user) or `/login?mode=admin` (admin)
- **Visual Styling**:
  - User mode: Blue accent color
  - Admin mode: Purple accent color with "🔐 Admin Registration" banner

## Key Features

### Mode Switching
- Users can switch between modes via tab buttons
- Each tab click updates the URL with appropriate parameter
- URL parameter changes automatically sync the UI state
- Seamless switching without page reload

### Admin Authorization
- Admin code field appears only in admin signup mode
- Authorization code: `ADMIN2025`
- Invalid codes trigger error toast notification
- Admin code is required field in admin signup

### Routing Logic
```
User Authentication:
  /signup → /login → /dashboard

Admin Authentication:
  /signup?mode=admin → /login?mode=admin → /admin
```

### Visual Hierarchy
- Clear distinction between user and admin modes
- Admin mode shows security warnings/indicators
- Icons help identify mode type:
  - FileText icon for user mode
  - Settings icon for admin mode

## Admin Dashboard Access

After successful admin login, admins are routed to `/admin` which includes:
- **AdminDashboard**: Main admin interface
- **AdminUsers**: User management page with CRUD operations
  - View all users with metadata
  - Create new user accounts
  - Edit user information
  - Delete users
  - View and manage documents per user

## Security Notes

⚠️ **Production Considerations:**
- The admin code `ADMIN2025` is currently hardcoded for demonstration
- In production, implement backend validation for admin codes
- Consider using email patterns, database checks, or invite codes
- Implement proper admin verification flow
- Add admin role management through Supabase

## Testing

### Test User Login/Signup
1. Navigate to http://localhost:5174/login
2. Enter email and password
3. Click "Sign In"
4. Should be routed to `/dashboard`

### Test Admin Login/Signup
1. Navigate to http://localhost:5174/login?mode=admin
2. Click "Admin Login" tab or navigate directly
3. Enter admin email and password
4. Should be routed to `/admin`

### Test Admin Signup
1. Navigate to http://localhost:5174/signup?mode=admin
2. Click "Admin Signup" tab
3. Fill out form with admin code "ADMIN2025"
4. After successful signup, redirected to `/login?mode=admin`
5. Login with admin credentials to access `/admin` dashboard

### Test Mode Switching
1. Go to `/login` - User tab selected
2. Click "Admin Login" tab - URL changes to `/login?mode=admin`
3. Click "User Login" tab - URL changes back to `/login`
4. Same behavior on signup pages

## Components Updated

### Files Modified
- `src/pages/LoginPage.tsx` - Added admin mode support with toggle
- `src/pages/SignupPage.tsx` - Added admin mode support with authorization code

### Related Components
- `src/contexts/AdminContext.tsx` - Admin state and API functions
- `src/components/AdminProtectedRoute.tsx` - Route protection for admin pages
- `src/pages/AdminDashboard.tsx` - Main admin interface
- `src/pages/AdminUsers.tsx` - User management interface

## Related Documentation
- See `ADMIN_GUIDE.md` for admin user guide
- See `ADMIN_IMPLEMENTATION.md` for implementation details
- See `ADMIN_SYSTEM_COMPLETE.md` for complete admin system overview
