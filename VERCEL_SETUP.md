# Vercel Setup & Deployment Checklist

This document provides a quick checklist for deploying to Vercel.

## ✅ What's Already Optimized

### Build Optimizations
- [x] **Code Splitting**: Pages lazy-loaded (reduces initial bundle)
- [x] **Chunk Strategy**: React, Supabase, and main code split separately
- [x] **Minification**: Terser with dead code elimination
- [x] **No Source Maps**: Smaller production builds
- [x] **CSS Code Splitting**: Tailwind split per chunk

### Runtime Optimizations
- [x] **Context Memoization**: AuthContext uses useCallback and useMemo
- [x] **Lazy Routes**: Components load on demand with Suspense
- [x] **Loading Fallback**: Smooth UX while chunks load

### Asset Optimization
- [x] **Caching Headers**: 1-year cache for chunked assets
- [x] **HTML Caching**: Must-revalidate for HTML
- [x] **Preconnect**: DNS prefetch to Supabase
- [x] **SPA Routing**: Proper rewrite rules for React Router

### CI/CD
- [x] **GitHub Actions**: Automated linting, typecheck, and build

## 🚀 Deployment Steps

### 1. Set Environment Variables

In your Vercel project settings, add:
```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

### 2. Configure Supabase CORS

In Supabase project settings:
```
API Settings → API Configuration → CORS
Add your Vercel domain: https://your-project.vercel.app
```

### 3. Deploy via GitHub Integration

1. Go to vercel.com → New Project
2. Select your GitHub repository
3. Vercel auto-detects Vite configuration
4. Set environment variables
5. Click Deploy

### 4. Verify Deployment

- [ ] App loads without errors
- [ ] Supabase connectivity works (check browser console)
- [ ] Authentication flows work (signup, login, logout)
- [ ] Protected routes redirect correctly
- [ ] Check Vercel Analytics for Web Vitals

## 📊 Performance Baseline

Expected metrics after optimization:
- **First Contentful Paint (FCP)**: 0.8 - 1.5 seconds
- **Largest Contentful Paint (LCP)**: 1.5 - 2.5 seconds
- **Cumulative Layout Shift (CLS)**: < 0.1
- **Bundle Size**: ~200KB gzipped

Monitor in Vercel Analytics → Web Vitals

## 🔧 Configuration Files

### Key Files for Vercel
- `vercel.json` - Deployment config, caching headers, SPA routing
- `package.json` - Build scripts and dependencies
- `.env.example` - Template for environment variables
- `.github/workflows/ci.yml` - Automated testing on push/PR

### Environment
- `.env` - ⚠️ Never commit, add variables in Vercel settings
- `.env.example` - Safe template to commit

## 🛠 Local Testing Before Deploy

```bash
npm install
npm run build
npm run preview
```

Visit `http://localhost:5173` and test:
1. Signup flow
2. Login flow
3. Dashboard access
4. Logout

## 📝 Important Notes

### Do NOT
- ❌ Commit `.env` file to Git
- ❌ Hardcode API keys in code
- ❌ Deploy with `sourcemap: true` in production

### Do
- ✅ Use `.env.example` for reference
- ✅ Set all variables in Vercel dashboard
- ✅ Test locally before pushing to main

## 🆘 Troubleshooting

### "Module not found" errors after deployment
- Ensure all environment variables are set in Vercel
- Redeploy after adding variables

### Authentication fails on live site
- Check Supabase CORS settings
- Verify URL in `.env` matches Supabase project
- Check browser console for specific errors

### Blank page on page reload
- This is fixed by `vercel.json` routing rules
- If still occurring, check Vercel function logs

### Build takes too long
- Check Dependencies are not duplicate
- Verify no large files committed
- Use Vercel Analytics to identify bottlenecks

## 🎯 Next Steps

1. Connect GitHub repo to Vercel
2. Set environment variables
3. Deploy
4. Monitor performance
5. Iterate based on analytics

For detailed info, see:
- `DEPLOYMENT.md` - Full deployment guide
- `PERFORMANCE.md` - Performance details
- `vite.config.ts` - Build configuration
- `vercel.json` - Vercel deployment config
