---
description: Repository Information Overview
alwaysApply: true
---

# DocVultVibe Information

## Summary
DocVultVibe is a React-based authentication application built with TypeScript and Vite. It features a modern UI with Tailwind CSS, user authentication via Supabase, and protected routing for dashboard access. The project includes login, signup, and dashboard pages with authentication context management.

## Structure
```
src/
├── main.tsx                 # Application entry point
├── App.tsx                  # Root component with routing
├── index.css                # Global styles with Tailwind
├── pages/
│   ├── LoginPage.tsx        # Login page component
│   ├── SignupPage.tsx       # Signup page component
│   └── DashboardPage.tsx    # Protected dashboard page
├── components/
│   ├── ProtectedRoute.tsx   # Route protection component
│   └── Toast.tsx            # Toast notification component
├── contexts/
│   └── AuthContext.tsx      # Authentication context provider
└── lib/
    └── supabase.ts          # Supabase client initialization
```

Root configuration files include `vite.config.ts`, `tailwind.config.js`, `tsconfig.json`, `eslint.config.js`, and `postcss.config.js`.

## Language & Runtime
**Language**: TypeScript  
**TypeScript Version**: 5.5.3  
**Node.js Package Manager**: npm  
**Build System**: Vite 6.4.1  
**React Version**: 18.3.1

## Dependencies
**Main Dependencies**:
- `react@18.3.1` - UI library
- `react-dom@18.3.1` - React DOM rendering
- `react-router-dom@6.20.0` - Client-side routing
- `@supabase/supabase-js@2.57.4` - Backend authentication and database
- `lucide-react@0.344.0` - Icon library

**Development Dependencies**:
- `vite@6.4.1` - Build tool and dev server
- `typescript@5.5.3` - Language
- `typescript-eslint@8.3.0` - TypeScript linting
- `eslint@9.9.1` - Code quality
- `@vitejs/plugin-react@4.3.1` - Vite React plugin
- `tailwindcss@3.4.1` - Utility-first CSS framework
- `autoprefixer@10.4.18` - CSS vendor prefixes
- `postcss@8.4.35` - CSS processing
- `@types/react@18.3.5` - React type definitions
- `@types/react-dom@18.3.0` - React DOM type definitions

## Build & Installation
```bash
npm install
npm run dev
npm run build
npm run preview
npm run lint
npm run typecheck
```

**Installation**: Install dependencies with `npm install`

**Development Server**: Run `npm run dev` for hot module reloading on `http://localhost:5173`

**Production Build**: `npm run build` creates optimized bundle in dist folder

**Type Checking**: `npm run typecheck` validates TypeScript without emitting files

**Code Quality**: `npm run lint` runs ESLint on the entire project

## Main Files & Resources

**Entry Point**: `src/main.tsx` - Renders React app into DOM with StrictMode and CSS imports

**Application Root**: `src/App.tsx` - Sets up routing with React Router, AuthProvider wrapper, and ToastProvider for notifications

**Authentication**: `src/lib/supabase.ts` - Supabase client configured with environment variables `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`

**Environment Configuration**: `.env` file contains Supabase connection credentials (VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY)

**Styling**: `src/index.css` - Tailwind CSS directives and global styles

## Configuration Files

**Vite Configuration** (`vite.config.ts`):
- React plugin enabled
- Lucide React excluded from dependency optimization

**TypeScript Configuration** (`tsconfig.json`):
- References separate configs: `tsconfig.app.json` and `tsconfig.node.json`

**Tailwind CSS** (`tailwind.config.js`):
- Scans `index.html` and `src/**/*.{js,ts,jsx,tsx}` for class names
- Standard theme without extensions

**ESLint** (`eslint.config.js`):
- Configured with TypeScript and React refresh support

**PostCSS** (`postcss.config.js`):
- Configured with Tailwind CSS and Autoprefixer
