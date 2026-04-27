# GitHub Upload Guide

## Files to Upload (Include in Git)

### Essential Project Files
- ✅ `package.json` - Project dependencies and scripts
- ✅ `pnpm-lock.yaml` - Locked dependency versions (for reproducible builds)
- ✅ `tsconfig.json` - TypeScript configuration
- ✅ `vite.config.ts` - Vite build configuration
- ✅ `tailwind.config.ts` - Tailwind CSS configuration
- ✅ `drizzle.config.ts` - Drizzle ORM configuration
- ✅ `vitest.config.ts` - Vitest testing configuration

### Source Code
- ✅ `server/` - All backend code
  - `routers.ts` - tRPC API procedures
  - `db.ts` - Database queries
  - `rateLimit.ts` - Rate limiting logic
  - `sanitize.ts` - XSS protection utilities
  - `security.ts` - Security headers middleware
  - `*.test.ts` - Test files
  - `_core/` - Framework core files

- ✅ `client/` - All frontend code
  - `src/pages/` - Page components
  - `src/components/` - Reusable components
  - `src/lib/` - Utility functions
  - `src/contexts/` - React contexts
  - `src/types/` - TypeScript types
  - `src/App.tsx` - Main app component
  - `src/main.tsx` - Entry point
  - `src/index.css` - Global styles
  - `public/` - Static assets (favicon, robots.txt, etc.)

### Database
- ✅ `drizzle/` - Database schema and migrations
  - `schema.ts` - Table definitions
  - `*.sql` - Migration files

### Configuration & Documentation
- ✅ `.gitignore` - Git ignore rules
- ✅ `README.md` - Project overview and setup instructions
- ✅ `DEPLOYMENT.md` - Deployment guide
- ✅ `todo.md` - Feature checklist
- ✅ `.env.example` - Environment variables template (NO SECRETS!)

### Build Configuration
- ✅ `shared/` - Shared constants and types
- ✅ `storage/` - S3 storage helpers

---

## Files to EXCLUDE (Do Not Upload)

### Environment & Secrets
- ❌ `.env` - Local environment variables with secrets
- ❌ `.env.local` - Local development environment
- ❌ `.env.*.local` - Any local environment files
- ❌ Any file containing API keys, tokens, or passwords

### Dependencies
- ❌ `node_modules/` - Installed packages (use pnpm-lock.yaml instead)
- ❌ `.pnpm-store/` - pnpm cache

### Build Artifacts
- ❌ `dist/` - Built production files
- ❌ `build/` - Build output
- ❌ `.next/` - Next.js build cache
- ❌ `.nuxt/` - Nuxt build cache

### IDE & Editor Files
- ❌ `.vscode/` - VS Code settings
- ❌ `.idea/` - IntelliJ IDEA settings
- ❌ `*.swp`, `*.swo` - Vim swap files
- ❌ `*~` - Backup files

### OS Files
- ❌ `.DS_Store` - macOS system files
- ❌ `Thumbs.db` - Windows thumbnail cache
- ❌ `.Spotlight-V100` - macOS search index

### Logs & Temp Files
- ❌ `logs/` - Application logs
- ❌ `*.log` - Log files
- ❌ `tmp/`, `temp/` - Temporary directories
- ❌ `.manus-logs/` - Manus framework logs

### Testing & Coverage
- ❌ `coverage/` - Test coverage reports
- ❌ `.nyc_output/` - Coverage data

### Cache Files
- ❌ `.cache/` - Build cache
- ❌ `.parcel-cache/` - Parcel bundler cache
- ❌ `.eslintcache` - ESLint cache
- ❌ `*.tsbuildinfo` - TypeScript build info

### Database Files
- ❌ `*.db` - SQLite database files
- ❌ `*.sqlite`, `*.sqlite3` - SQLite files

### Webdev Artifacts
- ❌ `.webdev/` - Manus webdev framework artifacts
- ❌ `client/public/__manus__/` - Auto-generated Manus files

---

## Steps to Upload to GitHub

### 1. Create `.env.example` (Template Only)
```bash
# Copy your .env but REMOVE all secret values
cp .env .env.example
# Edit .env.example and replace all values with placeholders
```

Example `.env.example`:
```env
DATABASE_URL=mysql://user:password@localhost:3306/database
JWT_SECRET=your-jwt-secret-here
VITE_APP_ID=your-app-id
OAUTH_SERVER_URL=https://api.manus.im
# ... etc
```

### 2. Verify .gitignore is Correct
```bash
# Check what will be committed
git status

# Verify sensitive files are ignored
git check-ignore .env
git check-ignore node_modules/
```

### 3. Initialize Git Repository
```bash
cd /home/ubuntu/anonymous-discussion-platform
git init
git add .
git commit -m "Initial commit: Anonymous discussion platform"
```

### 4. Create GitHub Repository
1. Go to https://github.com/new
2. Create new repository (e.g., `anonymous-discussion-platform`)
3. Choose **Private** if you want to restrict access
4. Do NOT initialize with README (you already have one)

### 5. Push to GitHub
```bash
git remote add origin https://github.com/YOUR_USERNAME/anonymous-discussion-platform.git
git branch -M main
git push -u origin main
```

### 6. Verify Upload
```bash
# Check files on GitHub
git ls-files | head -20

# Verify sensitive files are NOT included
git ls-files | grep -E "\.env|node_modules|dist"
```

---

## Important Security Notes

⚠️ **NEVER commit:**
- `.env` files with real credentials
- API keys or tokens
- Database passwords
- Private keys

✅ **ALWAYS commit:**
- `.env.example` with placeholder values
- `pnpm-lock.yaml` for reproducible installs
- Source code and tests
- Documentation and configuration

---

## Cloning & Setup for Others

When someone clones your repository:

```bash
git clone https://github.com/YOUR_USERNAME/anonymous-discussion-platform.git
cd anonymous-discussion-platform

# Install dependencies
pnpm install

# Create local environment file
cp .env.example .env.local

# Edit .env.local with actual values
nano .env.local

# Run development server
pnpm dev
```

---

## GitHub Repository Settings

After pushing, configure these in GitHub repository settings:

1. **Branch Protection** (Settings → Branches)
   - Require pull request reviews before merging
   - Require status checks to pass

2. **Secrets** (Settings → Secrets and variables)
   - Add `DATABASE_URL`, `JWT_SECRET`, etc. for CI/CD

3. **Actions** (Settings → Actions)
   - Enable GitHub Actions for automated testing

4. **Description**
   - Add: "Secure, invite-only anonymous discussion platform with nested comments and voting"

---

## Recommended .gitignore Additions (Already Included)

The project already has a comprehensive `.gitignore`. Key exclusions:
- `node_modules/` - Dependencies
- `.env*` - Environment files
- `dist/` - Build output
- `.vscode/`, `.idea/` - IDE files
- `logs/`, `*.log` - Log files
- `.DS_Store`, `Thumbs.db` - OS files
