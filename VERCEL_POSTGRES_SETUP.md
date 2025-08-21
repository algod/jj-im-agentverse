# Vercel Postgres Setup Guide

## ✅ Completed Setup Steps

1. **Database Configuration Files Created**
   - `/lib/db.ts` - Centralized Prisma client configuration
   - `/prisma/schema.prisma` - Complete database schema with 20 tables
   - `/prisma/seed-minimal.ts` - Minimal seed script for quick setup

2. **Database Schema Deployed**
   - All 20 tables created successfully
   - Includes HCP, Barrier, PersonaAnalysis, WorkflowSession, and more
   - Schema synced with Prisma client

3. **Local Database Seeded**
   - 100 sample HCPs
   - 5 barriers (B001-B005)
   - 10 territories
   - 3 channels
   - 300 performance metrics

## 🚀 Production Deployment Steps

### 1. Connect Vercel Postgres to Your Project

1. Go to your [Vercel Dashboard](https://vercel.com/dashboard)
2. Select your project: `dce-omniverse`
3. Navigate to the "Storage" tab
4. Click "Create Database" → Select "Postgres"
5. Choose a database name (e.g., `dce-omniverse-db`)
6. Select your preferred region
7. Click "Create"

### 2. Environment Variables

After creating the database, Vercel will automatically add these environment variables to your project:

- `POSTGRES_URL` - The database connection URL
- `POSTGRES_PRISMA_URL` - Connection URL for Prisma (with connection pooling)
- `POSTGRES_URL_NON_POOLING` - Direct connection URL (without pooling)
- `POSTGRES_USER` - Database username
- `POSTGRES_HOST` - Database host
- `POSTGRES_PASSWORD` - Database password
- `POSTGRES_DATABASE` - Database name

### 3. Deploy Database Schema to Production

```bash
# Pull the production environment variables locally
vercel env pull .env.production.local

# Deploy the schema to production database
npx prisma db push --skip-generate

# Optional: Seed with minimal data
npx ts-node --compiler-options '{"module":"CommonJS"}' prisma/seed-minimal.ts
```

### 4. Verify Production Setup

Test the database health endpoint:
```bash
curl https://dce-omniverse.vercel.app/api/health/db
```

Expected response:
```json
{
  "status": "healthy",
  "database": "connected",
  "counts": {
    "hcps": 100,
    "barriers": 5,
    "sessions": 0,
    "analyses": 0
  },
  "dbVersion": "PostgreSQL 15.x",
  "timestamp": "2025-08-20T...",
  "environment": "production",
  "message": "Database connected and populated."
}
```

## 📝 Available Scripts

- `npm run db:check` - Check database connection status
- `npm run db:generate` - Generate Prisma client
- `npm run db:push` - Push schema to database (without migrations)
- `npx ts-node prisma/seed-minimal.ts` - Seed with minimal data (100 HCPs)
- `npm run db:seed` - Full seed (2,847 HCPs - takes longer)

## 🔧 Troubleshooting

### Connection Issues
1. Ensure Vercel Postgres is connected in your project dashboard
2. Check that environment variables are set in Vercel project settings
3. Redeploy after adding the database connection

### Schema Issues
1. Run `npx prisma db push --accept-data-loss` to force schema updates
2. Use `npx prisma generate` to regenerate the client after schema changes

### Performance Issues
- Use the minimal seed (`seed-minimal.ts`) for faster setup
- The full seed creates 2,847 HCPs with comprehensive data and may take 5-10 minutes

## 📊 Database Structure

The database includes:
- **HCP Management**: Healthcare provider profiles, territories, segments
- **Customer Planning**: Persona analysis, performance metrics, potential predictions
- **Engagement Tracking**: Interactions, prescribing data, patient mix
- **Workflow Management**: Sessions, module executions, chat interactions
- **Content & Channels**: Assets, MLR compliance, budget allocation
- **AI Features**: Next best actions, customer journeys, field suggestions

## 🎉 Success Indicators

Your database is properly connected when:
- `/api/health/db` returns status: "healthy"
- The application can read/write HCP data
- Customer Planning workflow can access barrier definitions
- Agent interactions are being logged to the database