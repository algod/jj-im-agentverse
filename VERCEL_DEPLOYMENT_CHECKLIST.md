# Vercel Deployment Checklist for DCE OmniVerse

## ✅ Pre-Deployment Verification

### 1. Build Testing
- [x] Run `npm run build` locally - **PASSED**
- [x] Fix any TypeScript errors - **NO ERRORS FOUND**
- [x] Verify all pages render correctly
- [x] Check build output size (all routes under 340KB First Load JS)

### 2. Environment Variables
Required environment variables for Vercel deployment:

```env
# Required - Add these in Vercel Dashboard
GEMINI_API_KEY=your_actual_api_key_here

# Postgres Database (Auto-configured by Vercel when you connect database)
POSTGRES_PRISMA_URL=
POSTGRES_URL_NON_POOLING=
POSTGRES_URL=
POSTGRES_USER=
POSTGRES_HOST=
POSTGRES_PASSWORD=
POSTGRES_DATABASE=

# Optional - Vercel KV (Redis)
KV_URL=

# Update for production
NEXT_PUBLIC_APP_URL=https://your-app.vercel.app
```

### 3. File Organization
- [x] Moved all image files from root to `/public/images/`
- [x] Removed unused screenshot files
- [x] Verified no hardcoded localhost references

### 4. Database Setup
```bash
# After deployment, run these commands in Vercel:
npx prisma migrate deploy
npx prisma db seed
```

## 🚀 Deployment Steps

### Step 1: Push to GitHub
```bash
git add .
git commit -m "Prepare for Vercel deployment"
git push origin main
```

### Step 2: Import to Vercel
1. Go to [vercel.com](https://vercel.com)
2. Click "New Project"
3. Import your GitHub repository
4. Select the framework preset: **Next.js**

### Step 3: Configure Environment Variables
In Vercel Dashboard > Settings > Environment Variables, add:
- `GEMINI_API_KEY` - Your Google AI Studio API key
- Database will be auto-configured when you add Vercel Postgres

### Step 4: Configure Build Settings
Vercel should auto-detect these, but verify:
- Framework Preset: `Next.js`
- Build Command: `npx prisma generate && npm run build`
- Output Directory: `.next`
- Install Command: `npm install`

### Step 5: Add Vercel Postgres
1. Go to Storage tab in Vercel Dashboard
2. Create new Postgres database
3. Connect to your project (auto-configures env vars)

### Step 6: Deploy
1. Click "Deploy"
2. Wait for build to complete
3. Run database migrations via Vercel CLI or dashboard

## 📋 Post-Deployment Verification

### API Health Checks
Test these endpoints after deployment:
- `/api/health/gemini` - Verify Gemini API connection
- `/api/health/db` - Verify database connection

### Critical Pages to Test
1. Homepage (`/`) - Agent flow visualization
2. Customer Planning (`/agents/customer`)
3. Omni Agent (`/agents/omni`)
4. API Routes for agent interactions

### Performance Metrics
- [ ] Page load time < 2 seconds
- [ ] API response time < 3 seconds
- [ ] All visualizations render correctly

## 🔧 Troubleshooting

### Common Issues and Solutions

#### 1. Build Fails
- Check TypeScript errors: `npm run build` locally
- Verify all dependencies are in `package.json`
- Check for missing environment variables

#### 2. Database Connection Issues
- Ensure Vercel Postgres is connected
- Run migrations: `npx prisma migrate deploy`
- Check connection string format

#### 3. API Routes Timeout
- Verify serverless function timeouts in `vercel.json`
- Current max duration: 60 seconds for Gemini routes
- Optimize long-running operations

#### 4. Gemini API Errors
- Verify API key is correctly set
- Check quota limits in Google AI Studio
- Implement proper error handling

## 📝 Configuration Files

### vercel.json (Already Configured)
```json
{
  "framework": "nextjs",
  "buildCommand": "npx prisma generate && npm run build",
  "outputDirectory": ".next",
  "installCommand": "npm install",
  "functions": {
    "app/api/gemini/route.ts": {
      "maxDuration": 60
    },
    "app/api/agents/*/route.ts": {
      "maxDuration": 60
    }
  }
}
```

### Next.js Configuration
- Using Next.js 15.4.6 with App Router
- TypeScript strict mode enabled
- Tailwind CSS v4 configured

## ✨ Final Notes

### What's Working
- ✅ Build process completes successfully
- ✅ All TypeScript checks pass
- ✅ Image files organized properly
- ✅ Environment variables configured
- ✅ API routes properly configured
- ✅ Prisma schema ready for deployment

### Deployment Ready Status: **YES** ✅

The application is ready for Vercel deployment. Follow the steps above for a smooth deployment process.

### Support Resources
- [Vercel Documentation](https://vercel.com/docs)
- [Next.js Deployment Guide](https://nextjs.org/docs/deployment)
- [Prisma with Vercel](https://www.prisma.io/docs/guides/deployment/deployment-guides/deploying-to-vercel)

---
Last tested: August 19, 2025
Build status: **PASSING**