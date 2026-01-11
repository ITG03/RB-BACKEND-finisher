# Beaotodus - GitHub & Vercel Setup Guide

## Quick Start - Push to GitHub

### Prerequisites
- GitHub account created
- Git installed on your system
- Repository already initialized locally ✅

### Step 1: Create Repository on GitHub

1. Go to [github.com/new](https://github.com/new)
2. Fill in the form:
   - **Repository name:** `Beaotodus`
   - **Description:** "Secure document management system with Supabase backend"
   - **Visibility:** Public (or Private if preferred)
   - **Initialize this repository with:**
     - ❌ Do NOT check "Add a README file"
     - ❌ Do NOT check "Add .gitignore"
     - ❌ Do NOT check "Choose a license"
3. Click **Create repository**

### Step 2: Add Remote and Push

Copy the repository URL (HTTPS or SSH) from GitHub and run:

```bash
cd c:\Users\Mulenga Mwila\Downloads\project-bolt-sb1-tnaknqrk\project

# Add remote repository (replace with your GitHub URL)
git remote add origin https://github.com/YOUR_USERNAME/Beaotodus.git

# Rename branch to main if needed
git branch -M main

# Push to GitHub
git push -u origin main
```

### Step 3: Verify on GitHub

- Go to your repository on GitHub
- Confirm all files are present
- Check that branches are set correctly

---

## Vercel Deployment Setup

### Prerequisites
- Vercel account created at [vercel.com](https://vercel.com)
- GitHub repository created above ✅
- Environment variables ready

### Step 1: Connect GitHub to Vercel

1. Log in to [vercel.com](https://vercel.com)
2. Click **Add New...** → **Project**
3. Click **Import Git Repository**
4. Search for and select `Beaotodus` repository
5. Click **Import**

### Step 2: Configure Build Settings

Vercel should auto-detect settings from `vercel.json`, but verify:

- **Framework Preset:** Vite
- **Build Command:** `git remote add origin`
- **Output Directory:** `dist`
- **Install Command:** `npm install`

### Step 3: Add Environment Variables

In the Vercel project settings, add these environment variables:

```
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

**Where to find these values:**
1. Go to your Supabase project dashboard
2. Click **Settings** → **API**
3. Copy:
   - **Project URL** → `VITE_SUPABASE_URL`
   - **Project API Keys** (anon/public) → `VITE_SUPABASE_ANON_KEY`

### Step 4: Deploy

1. Click **Deploy** button
2. Vercel will:
   - Clone your repository
   - Install dependencies
   - Run build command
   - Deploy to production
3. You'll get a live URL immediately after deployment

### Step 5: Domain Setup (Optional)

To use a custom domain:

1. In Vercel project → **Settings** → **Domains**
2. Enter your domain name
3. Follow DNS configuration instructions
4. Wait for verification (usually 5-30 minutes)

---

## Environment Variables Reference

Create a `.env.local` file in the project root for local development:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

**Important:** Never commit `.env.local` to git (it's already in `.gitignore`)

---

## Post-Deployment Checklist

After deploying to Vercel:

- ✅ Test login/signup flow
- ✅ Test document upload/download
- ✅ Verify Supabase connection
- ✅ Check console for errors (F12)
- ✅ Test on mobile devices
- ✅ Verify all routes work
- ✅ Test SSL certificate (should be automatic)

---

## Continuous Deployment

Once connected to GitHub:

1. **Automatic Deployments:**
   - Every push to `main` branch triggers a new build
   - Vercel will automatically deploy when build succeeds
   - Preview URLs for pull requests (if enabled)

2. **Manual Deployments:**
   - In Vercel dashboard, click **Redeploy** to rebuild current commit

3. **Rollback:**
   - In Vercel **Deployments** tab, click **Rollback** to previous version

---

## Troubleshooting

### Build Fails
- Check build logs in Vercel dashboard
- Ensure all environment variables are set
- Verify `npm run build` works locally: `npm run build`

### Routes Not Working
- Verify `vite.config.ts` has correct configuration
- Check `vercel.json` rewrites for SPA routing
- Test locally: `npm run preview`

### Environment Variables Not Loading
- Double-check variable names match `VITE_` prefix
- Redeploy after adding/updating variables
- Clear browser cache (Ctrl+Shift+Delete)

### Supabase Connection Issues
- Verify URL and key are correct
- Check Supabase project is active
- Review CORS settings in Supabase dashboard
- Check browser console for CORS errors

---

## Repository Structure for GitHub

```
Beaotodus/
├── src/
│   ├── components/        # React components
│   ├── contexts/          # React contexts (Auth, etc.)
│   ├── lib/              # Utilities (Supabase client)
│   ├── pages/            # Page components
│   ├── App.tsx           # Main app component
│   ├── main.tsx          # Entry point
│   └── index.css         # Global styles
├── supabase/
│   └── migrations/       # Database migrations
├── public/               # Static assets
├── .github/
│   └── workflows/        # GitHub Actions (optional)
├── index.html            # HTML template
├── package.json          # Dependencies
├── tsconfig.json         # TypeScript config
├── vite.config.ts        # Vite config
├── vercel.json           # Vercel config
├── tailwind.config.js    # Tailwind CSS config
└── README.md             # Project documentation
```

---

## Git Workflow

### Making Changes Locally

```bash
# Create a new feature branch
git checkout -b feature/feature-name

# Make your changes and commit
git add .
git commit -m "Description of changes"

# Push to GitHub
git push origin feature/feature-name

# Create a Pull Request on GitHub for review
```

### Merging to Main

After code review:

```bash
# Switch to main and pull latest
git checkout main
git pull origin main

# Merge feature branch
git merge feature/feature-name

# Push to trigger automatic Vercel deployment
git push origin main
```

---

## Performance Tips for Vercel

1. **Use Vercel Edge Middleware** for request optimization
2. **Enable Image Optimization** for faster load times
3. **Monitor Analytics** in Vercel dashboard
4. **Enable Serverless Function Caching** for API calls
5. **Use Incremental Static Regeneration (ISR)** if applicable

---

## Support & Resources

- **Vercel Docs:** https://vercel.com/docs
- **Supabase Docs:** https://supabase.com/docs
- **React Docs:** https://react.dev
- **Vite Docs:** https://vitejs.dev

---

## Security Best Practices

✅ Environment variables stored securely in Vercel
✅ No secrets in git repository
✅ HTTPS enabled by default
✅ Regular dependency updates
✅ Code review before merging
✅ Monitor Vercel Analytics for suspicious activity

---

**Last Updated:** November 30, 2025
**Project:** Beaotodus
**Status:** Ready for production
