# Vercel Deployment Guide

## Prerequisites
- Vercel account (https://vercel.com)
- GitHub repository connected to Vercel
- Supabase project with credentials

## Environment Variables

Set these environment variables in your Vercel project settings:

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

**To add environment variables in Vercel:**
1. Go to your project settings on Vercel
2. Navigate to "Environment Variables"
3. Add each variable with its corresponding value
4. Redeploy for changes to take effect

## Deployment Steps

### Option 1: Deploy from GitHub (Recommended)

1. Push your code to GitHub
2. Go to Vercel (https://vercel.com)
3. Click "New Project"
4. Select your GitHub repository
5. Vercel will auto-detect it's a Vite project
6. Configure environment variables (see above)
7. Click "Deploy"

### Option 2: Deploy using Vercel CLI

```bash
npm i -g vercel
vercel
```

Follow the prompts to connect your account and deploy.

## Performance Features

### Already Optimized For You:

- **Code Splitting**: Pages are lazy-loaded on demand
- **Caching Headers**: Assets cached for 1 year, HTML cached with validation
- **Minification**: Production code is minified with dead code elimination
- **SPA Routing**: All routes rewrite to index.html for proper SPA handling
- **Context Optimization**: Auth context uses memoization for performance

### Build Output

- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Install Command**: `npm install`

## Vercel Configuration

The `vercel.json` file includes:
- Proper caching headers for static assets
- SPA rewrite rules for React Router
- Build and install commands

## Post-Deployment

### Test Your Deployment

1. Visit your Vercel deployment URL
2. Test authentication (sign up, login, logout)
3. Verify protected routes
4. Check browser console for errors

### Monitor Performance

Use Vercel Analytics:
1. Go to your project → Analytics
2. Monitor Web Vitals (FCP, LCP, CLS)
3. Optimize if needed

### Enable Edge Middleware (Optional)

For enhanced security and performance:
1. Create `middleware.ts` in project root
2. Add custom edge functions if needed
3. Redeploy

## Troubleshooting

### Environment Variables Not Loading
- Ensure variables are set in Vercel project settings
- Redeploy after adding/changing variables
- Check that variables are prefixed with `VITE_`

### Auth Not Working
- Verify Supabase credentials are correct
- Check Supabase project settings for CORS
- Confirm URL matches Vercel deployment domain

### 404 on Page Reload
- This is fixed by the rewrite rules in `vercel.json`
- If still occurring, check Vercel dashboard for errors

### Build Failures
- Run `npm run build` locally first to test
- Check build logs in Vercel dashboard
- Ensure all dependencies are installed

## Performance Tips

1. **Monitor Bundle Size**: Use `npm run build` and check the output
2. **Enable Compression**: Vercel automatically gzips responses
3. **Use CDN**: Vercel globally distributes your app
4. **Optimize Images**: Consider using Vercel Image Optimization
5. **Enable Analytics**: Track real user metrics

## Custom Domain

1. Go to project settings → Domains
2. Add your domain
3. Follow DNS configuration steps
4. SSL certificate auto-generated

## Security

- Never commit `.env` files to Git
- Use `.env.example` for reference
- Rotate Supabase keys if compromised
- Enable Vercel's Web Security features

## Additional Resources

- [Vercel Documentation](https://vercel.com/docs)
- [Vite Deployment Guide](https://vitejs.dev/guide/static-deploy.html)
- [Supabase Hosting](https://supabase.com/docs)
