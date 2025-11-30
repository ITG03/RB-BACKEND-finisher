# Project Setup Guide

## Prerequisites

- Node.js 18+ or 20+
- npm or pnpm

## Installation

### Using pnpm (Recommended - 2-3x faster)

```bash
npm install -g pnpm
pnpm install
```

### Using npm

```bash
npm install
```

## Available Commands

```bash
# Development
npm run dev          # Start dev server on http://localhost:5173

# Production
npm run build        # Build for production
npm run preview      # Preview production build locally

# Quality
npm run lint         # Run ESLint
npm run typecheck    # Validate TypeScript

# Install all dependencies (required after cloning)
npm install
```

## Important Dependencies

### Critical Dev Dependencies
These must be installed for the build to work:

- **terser** - Minification for production builds
- **vite** - Build tool and dev server
- **typescript** - Language support
- **tailwindcss** - CSS framework
- **autoprefixer** - CSS vendor prefixes

If any build fails, ensure all dev dependencies are installed:

```bash
pnpm install  # or npm install
```

## Environment Setup

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

2. Fill in your Supabase credentials:
   ```
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key-here
   ```

3. **Never commit `.env` file** - it contains secrets!

## Troubleshooting

### "terser not found" Error

**Solution**: Install all dev dependencies

```bash
pnpm install
# or
npm install
```

This installs all packages listed in `package.json`, including optional `terser`.

### "Module not found" Errors

```bash
# Clear cache and reinstall
pnpm install
# or
npm cache clean --force && npm install
```

### Slow Installation

Use pnpm (faster registry):
```bash
npm install -g pnpm
pnpm install
```

Or use npm registry mirror:
```bash
npm config set registry https://registry.npmmirror.com
npm install
```

### Dev Server Won't Start

```bash
# Kill any existing processes
# Then restart
npm run dev
```

Visit `http://localhost:5173`

## Project Structure

```
src/
├── main.tsx           # Entry point
├── App.tsx            # Root component
├── index.css          # Global styles
├── pages/             # Page components
├── components/        # Reusable components
├── contexts/          # React context
└── lib/               # Utilities
```

## Next Steps

1. **Install dependencies**: `pnpm install`
2. **Set up environment**: Copy `.env.example` to `.env` and add credentials
3. **Start dev server**: `npm run dev`
4. **Test authentication**: Try signup/login/logout flows
5. **Deploy**: See `DEPLOYMENT.md` for Vercel setup

## Documentation

- `DEPLOYMENT.md` - Deploy to Vercel
- `PERFORMANCE.md` - Performance optimizations
- `VERCEL_SETUP.md` - Quick Vercel checklist
- `OPTIMIZATION_SUMMARY.md` - What was optimized
