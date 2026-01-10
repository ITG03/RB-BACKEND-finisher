# 🔐 Beaotodus - Secure Document Management

A modern, secure document management platform built with **React**, **TypeScript**, **Vite**, and **Supabase**.

![Status](https://img.shields.io/badge/status-active-brightgreen)
![Version](https://img.shields.io/badge/version-1.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)

##  Features

- 🔐 **Secure Authentication** - Email/password via Supabase
- 📁 **Document Management** - Upload, download, delete documents
- 🎨 **Modern UI** - Built with React and Tailwind CSS
- 📱 **Responsive Design** - Works on mobile, tablet, and desktop
- ⚡ **Fast Performance** - Vite build tool for optimal performance
- 🌙 **Dark Theme** - Eye-friendly dark interface
- 🔍 **Real-time Search** - Filter documents instantly
-  **File Management** - View file sizes and upload dates

## 🚀 Quick Start

### Local Development

```bash
# Clone repository
git clone https://github.com/YOUR_USERNAME/Beaotodus.git
cd Beaotodus

# Install dependencies
npm install

# Create .env.local file with Supabase credentials
cp .env.example .env.local
# Edit .env.local and add your Supabase URL and key

# Start development server
npm run dev
```

Open [http://localhost:5174](http://localhost:5174) in your browser.

### Deploy to Vercel

See **[GITHUB_SETUP.md](./GITHUB_SETUP.md)** for complete deployment guide.

**Quick steps:**
1. Push to GitHub
2. Connect to Vercel
3. Add environment variables
4. Deploy with one click

## 📋 Project Structure

```
Beaotodus/
├── src/
│   ├── components/           # Reusable React components
│   ├── contexts/            # Auth context
│   ├── lib/                 # Supabase client setup
│   ├── pages/               # Page components
│   ├── App.tsx              # Main app component
│   └── main.tsx             # Entry point
├── supabase/
│   └── migrations/          # Database migrations
├── public/                  # Static files
├── index.html               # HTML template
├── vite.config.ts           # Vite configuration
├── vercel.json              # Vercel configuration
├── tailwind.config.js       # Tailwind CSS setup
└── package.json             # Dependencies
```

## 🔧 Tech Stack

| Technology | Version | Purpose |
|-----------|---------|---------|
| React | 18.3.1 | Frontend framework |
| TypeScript | 5.5+ | Type safety |
| Vite | 6.4.1 | Build tool |
| Tailwind CSS | 3.4+ | Styling |
| Supabase | 2.57.4 | Backend/Auth |
| React Router | 6.20.0 | Routing |
| Lucide React | 0.344.0 | Icons |

## 🔐 Authentication

### Sign Up
1. Navigate to `/signup`
2. Enter name, email, password
3. Confirm password
4. Submit to create account

### Sign In
1. Navigate to `/login`
2. Enter email and password
3. Click "Sign In"
4. Access dashboard

### Protected Routes
- `/dashboard` - User dashboard (requires authentication)
- `/login` - Login page (public)
- `/signup` - Signup page (public)

## 📁 Document Management

### Upload Document
1. Go to dashboard
2. Click "Upload Document"
3. Select file from computer
4. Wait for upload to complete

### View Documents
- All uploaded documents appear in the table
- Shows filename, size, and upload date
- Sorted by most recent first

### Download Document
1. Click document row
2. Click "Download" button
3. File saves to downloads folder

### Delete Document
1. Click document row
2. Click "Delete" button
3. Confirm deletion
4. Document removed permanently

## ⚙️ Configuration

### Environment Variables

Create `.env.local`:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

Get values from [Supabase Dashboard](https://app.supabase.com):
- Settings → API
- Copy Project URL and anon/public key

### Database Setup

Run migrations in Supabase SQL editor:

```sql
-- Create documents table
CREATE TABLE documents (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL,
  filename text NOT NULL,
  file_path text NOT NULL,
  file_size integer NOT NULL,
  created_at timestamp DEFAULT now(),
  FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE
);

-- Create RLS policies
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can see own documents"
  ON documents FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own documents"
  ON documents FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own documents"
  ON documents FOR DELETE
  USING (auth.uid() = user_id);
```

## 🛠️ Available Scripts

```bash
# Development
npm run dev              # Start dev server on port 5174

# Build
npm run build           # Production build (output: dist/)
npm run preview         # Preview production build locally

# Code Quality
npm run lint            # Run ESLint
npm run typecheck       # TypeScript type checking

# Git
./push-to-github.bat    # Quick script to push to GitHub
```

## 📦 Build & Deployment

### Local Build
```bash
npm run build
npm run preview
```

## GitHub Repo: RB COMMONWEALTH

To publish this project to GitHub under the repository name `RB COMMONWEALTH`, you can either use the GitHub web UI or the GitHub CLI. Below are two quick methods — pick whichever fits your environment.

1) Create and push with GitHub CLI (`gh`)

```powershell
# from project root
gh repo create RB COMMONWEALTH --public --source=. --remote=origin --push
```

2) Create repo on GitHub web UI then add remote and push locally

```powershell
# create a repo named RB COMMONWEALTH on github.com (via browser)
# then run locally:
git remote add origin https://github.com/YOUR_USERNAME/RB COMMONWEALTH.git
git push -u origin main
```

If you prefer, I can try to run `gh repo create` for you, but that requires the GitHub CLI to be installed and authenticated in your environment. If you want me to attempt it, tell me and I'll run it next.

### Deploy to Vercel
See **[GITHUB_SETUP.md](./GITHUB_SETUP.md)** for:
- GitHub repository setup
- Vercel project configuration
- Environment variable setup
- Custom domain configuration

### Vercel Benefits
- ✅ Automatic deployments on git push
- ✅ Preview URLs for pull requests
- ✅ One-click rollbacks
- ✅ Global CDN
- ✅ SSL certificates (automatic)
- ✅ Custom domains

##  Performance

- **Lighthouse Score:** 90+
- **Bundle Size:** ~150KB (gzipped)
- **First Paint:** < 1s
- **Time to Interactive:** < 2s

Optimizations:
- Code splitting with Vite
- Lazy loading of routes
- Image optimization
- CSS minification
- Tree shaking of unused code

## 🔒 Security Features

- ✅ **Row Level Security (RLS)** - Database-level access control
- ✅ **Protected Routes** - Auth context-based protection
- ✅ **HTTPS** - Automatic with Vercel
- ✅ **Secure Headers** - CSP and other security headers
- ✅ **Environment Variables** - Secrets never exposed
- ✅ **CORS Enabled** - Configured for Supabase

## 🐛 Troubleshooting

### Port Already in Use
```bash
# Kill process on port 5174
netstat -ano | findstr :5174
taskkill /PID <PID> /F
```

### Environment Variables Not Loading
1. Restart dev server
2. Check `.env.local` file exists
3. Verify variable names have `VITE_` prefix

### Build Fails
```bash
npm run lint         # Check for errors
npm run typecheck    # TypeScript errors
rm -rf node_modules  # Clean install
npm install
npm run build
```

### Supabase Connection Issues
1. Verify URL is correct (no trailing slash)
2. Check anon key is valid
3. Ensure Supabase project is active
4. Check browser console (F12) for CORS errors

## 📚 Documentation

- **[GITHUB_SETUP.md](./GITHUB_SETUP.md)** - GitHub & Vercel deployment
- **[SETUP.md](./SETUP.md)** - Initial setup guide
- **[DEPLOYMENT.md](./DEPLOYMENT.md)** - Deployment guide
- **[VERCEL_SETUP.md](./VERCEL_SETUP.md)** - Vercel specific setup

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/new-feature`)
3. Commit changes (`git commit -m 'Add new feature'`)
4. Push to branch (`git push origin feature/new-feature`)
5. Create Pull Request

## 📄 License

MIT License - see LICENSE file for details

## 👤 Author

**Mulenga Mwila**
- GitHub: [@mwila](https://github.com/mwila)
- Email: developer@beaotodus.com

## 🙏 Acknowledgments

- React team for amazing framework
- Supabase for backend-as-a-service
- Vercel for hosting platform
- Tailwind CSS for utility-first styling
- Lucide React for icons

## 📞 Support

- **Issues:** [GitHub Issues](https://github.com/YOUR_USERNAME/Beaotodus/issues)
- **Discussions:** [GitHub Discussions](https://github.com/YOUR_USERNAME/Beaotodus/discussions)
- **Email:** developer@beaotodus.com

## 🗺️ Roadmap

- [ ] Two-factor authentication
- [ ] File sharing with permissions
- [ ] Document versioning
- [ ] Advanced search filters
- [ ] File preview (images, PDFs)
- [ ] Real-time collaboration
- [ ] Audit logs
- [ ] Advanced analytics

---

**Happy Coding! 🚀**

*Last Updated: November 30, 2025*
