# DocVault - Secure Document Management System

A modern, secure document management platform built with React, TypeScript, and Supabase.

## Features

### User Features ✨
- 🔐 Secure user authentication via Supabase
- 📁 Upload and manage documents
- 📥 Download documents anytime
- 🗑️ Delete documents safely
- 🔍 Real-time document filtering
- 📱 Responsive design (mobile, tablet, desktop)

### Admin Features 🎯 (NEW!)
- 👥 Manage all user accounts
- 📊 View user statistics and documents
- ➕ Create new user accounts
- ✏️ Edit user profiles
- 🗑️ Delete users and documents
- 🔍 Search and filter users
- 📥 Download user documents
- 🔐 Secure admin-only access

## Quick Start

### For Users
1. Open: `http://localhost:5174/`
2. Sign up with email and password
3. Upload documents to get started

### For Admins ⚙️
1. Sign up with email: **`admin@docvault.com`**
2. Go to: **`http://localhost:5174/admin`**
3. Start managing users and documents

**Alternative**: Create admin via Supabase `admin_roles` table

## Admin Panel Guide

### Getting Started
- See **`ADMIN_QUICKSTART.md`** for 30-second setup

### Complete Documentation
- See **`ADMIN_GUIDE.md`** for full feature guide

### Technical Details
- See **`ADMIN_IMPLEMENTATION.md`** for architecture
- See **`ADMIN_SYSTEM_COMPLETE.md`** for full summary
- See **`ADMIN_DELIVERY_SUMMARY.md`** for what was delivered

## Tech Stack

### Frontend
- **React 18.3** - UI framework
- **TypeScript 5.5** - Type safety
- **Tailwind CSS 3.4** - Styling
- **React Router v6** - Navigation
- **Vite 6** - Build tool
- **Lucide React** - Icons

### Backend
- **Supabase** - Authentication & Database
- **PostgreSQL** - Database
- **Row Level Security** - Data protection

### Development
- **ESLint** - Code quality
- **PostCSS** - CSS processing
- **Autoprefixer** - Browser compatibility

## Project Structure

```
src/
├── contexts/
│   ├── AuthContext.tsx       - User authentication state
│   └── AdminContext.tsx      - Admin operations & state
├── components/
│   ├── ProtectedRoute.tsx    - User route protection
│   ├── AdminProtectedRoute.tsx - Admin route protection
│   ├── AdminUserModal.tsx    - Create/edit users
│   ├── AdminDocumentsModal.tsx - View documents
│   ├── Toast.tsx             - Notifications
│   └── ...other components
├── pages/
│   ├── LoginPage.tsx         - User login
│   ├── SignupPage.tsx        - User registration
│   ├── DashboardPage.tsx     - User dashboard
│   ├── AdminDashboard.tsx    - Admin main page
│   └── AdminUsers.tsx        - Admin user management
└── lib/
    └── supabase.ts           - Supabase client
```

## Installation

1. **Clone repository**
   ```bash
   git clone <repository-url>
   cd project
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment**
   ```bash
   # Copy .env.example to .env
   cp .env.example .env
   
   # Update with your Supabase credentials
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_supabase_key
   ```

4. **Run development server**
   ```bash
   npm run dev
   ```

5. **Access the app**
   - User: `http://localhost:5174/`
   - Admin: `http://localhost:5174/admin`

## Available Scripts

```bash
npm run dev        # Start development server
npm run build      # Build for production
npm run preview    # Preview production build
npm run lint       # Run ESLint
npm run typecheck  # Check TypeScript
```

## Database Schema

### documents Table
- `id` (UUID) - Primary key
- `user_id` (UUID) - User reference
- `filename` - Original filename
- `file_path` - Storage path
- `file_size` - Size in bytes
- `file_type` - MIME type
- `uploaded_at` - Upload timestamp
- `created_at` - Creation timestamp

### admin_roles Table (NEW!)
- `id` (UUID) - Primary key
- `user_id` (UUID) - User reference
- `role` - Role type (admin, user, etc.)
- `created_at` - Creation timestamp

## Security Features

✅ **Authentication**
- Supabase Auth with email/password
- Secure session management
- Password validation

✅ **Authorization**
- Row-level security on database
- Admin role verification
- Protected routes with authentication checks

✅ **Data Protection**
- Encrypted storage
- Secure file uploads
- Input validation
- CSRF protection

✅ **Admin Security**
- Admin-only access to `/admin`
- Database-backed admin roles
- Destructive action confirmation
- Email pattern verification (fallback)

## Deployment

### Vercel (Recommended)
1. Push to GitHub
2. Connect to Vercel
3. Set environment variables
4. Deploy

### Other Platforms
See `DEPLOYMENT.md` for detailed instructions

## Performance Optimizations

- ⚡ Vite for fast builds
- 📦 Code splitting & lazy loading
- 🎨 Tailwind CSS for efficient styling
- 🔍 ESLint for code quality
- 📊 Optimized images

See `PERFORMANCE.md` for details

## Browser Support

- ✅ Chrome (latest)
- ✅ Firefox (latest)
- ✅ Safari (latest)
- ✅ Edge (latest)
- ✅ Mobile browsers

## Troubleshooting

### Blank Page on Load
- Check browser console for errors
- Verify environment variables are set
- Clear browser cache
- Restart dev server

### Can't Access Admin Panel
- Verify you're logged in as admin
- Check email is `admin@docvault.com` or in admin_roles table
- Try logging out and back in
- Check browser console for errors

### Documents Not Showing
- Verify Supabase connection
- Check storage bucket permissions
- Verify RLS policies are configured
- Check browser console for errors

See `ADMIN_GUIDE.md` for more troubleshooting

## Contributing

1. Create a feature branch
2. Make your changes
3. Run lint & typecheck
4. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

- 📖 Documentation: See markdown files in root
- 🐛 Issues: Check browser console and Supabase logs
- 💬 Questions: See troubleshooting sections

## What's New (v1.0) 🎉

✨ **Complete Admin Panel Implementation**
- User management (CRUD)
- Document viewing and management
- Admin-only access with authentication
- Professional dark theme
- Responsive design
- Comprehensive documentation

See `ADMIN_DELIVERY_SUMMARY.md` for full details

---

**DocVault** - Secure Document Management Made Simple  
Built with ❤️ using React, TypeScript, and Supabase
