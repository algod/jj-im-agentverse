# Vercel Postgres Setup Guide for DCE OmniVerse

## Prerequisites
- Vercel account with the project deployed
- Vercel CLI installed locally (`npm i -g vercel`)

## Step 1: Connect Vercel Postgres to Your Project

### Via Vercel Dashboard:
1. Go to your project dashboard at https://vercel.com/ayushs-projects-6151b41f/dce-omniverse-v3
2. Navigate to the **Storage** tab
3. Click **Create Database** → Select **Postgres**
4. Choose a database name (e.g., `dce-omniverse-db`)
5. Select your region (preferably same as your deployment)
6. Click **Create**

### Automatic Environment Variables:
Vercel will automatically add these environment variables to your project:
- `POSTGRES_PRISMA_URL` - Connection string with pooling (for Prisma)
- `POSTGRES_URL_NON_POOLING` - Direct connection string
- `POSTGRES_URL` - Standard connection string
- `POSTGRES_USER` - Database username
- `POSTGRES_HOST` - Database host
- `POSTGRES_PASSWORD` - Database password
- `POSTGRES_DATABASE` - Database name

## Step 2: Pull Environment Variables Locally

```bash
# Pull the latest environment variables from Vercel
vercel env pull .env.local
```

This will update your `.env.local` file with the database connection strings.

## Step 3: Run Database Migrations

### Option A: From Local Machine
```bash
# Generate Prisma Client
npm run db:generate

# Create and run migrations
npx prisma migrate dev --name init

# Or deploy existing migrations
npm run db:migrate:deploy
```

### Option B: Using Vercel CLI
```bash
# Run migrations on production database
vercel env pull .env.production.local
npx prisma migrate deploy
```

## Step 4: Seed the Database

### For Development/Testing:
```bash
# Seed with sample data
npm run db:seed
```

### For Production:
```bash
# Connect to production and seed
vercel env pull .env.production.local
NODE_ENV=production npm run db:seed
```

## Step 5: Verify Setup

### Check Database Health:
1. **Via API Endpoint:**
   ```bash
   # Local
   curl http://localhost:3000/api/health/db
   
   # Production
   curl https://dce-omniverse-v3.vercel.app/api/health/db
   ```

2. **Via Script:**
   ```bash
   npm run db:check
   ```

3. **Via Prisma Studio:**
   ```bash
   npm run db:studio
   ```

## Step 6: Test the Integration

### Test Customer Planning API:
```bash
# Test query endpoint
curl -X POST https://dce-omniverse-v3.vercel.app/api/v2/agents/customer-planning \
  -H "Content-Type: application/json" \
  -d '{
    "action": "query",
    "params": {
      "query": "How many HCPs are in the database?",
      "moduleId": "persona"
    }
  }'
```

### Test Sample Question:
```bash
curl -X POST https://dce-omniverse-v3.vercel.app/api/v2/agents/customer-planning \
  -H "Content-Type: application/json" \
  -d '{
    "action": "sample_question",
    "params": {
      "question": "What are the top 3 barriers for oncology HCPs in my territory?",
      "moduleId": "persona"
    }
  }'
```

## Troubleshooting

### Issue: "Database connection failed"
**Solution:**
1. Ensure Vercel Postgres is connected to your project
2. Run `vercel env pull .env.local`
3. Check that all POSTGRES_* variables are set

### Issue: "relation does not exist"
**Solution:**
1. Run migrations: `npm run db:migrate:deploy`
2. Check migration status: `npx prisma migrate status`

### Issue: "No data found"
**Solution:**
1. Run seed script: `npm run db:seed`
2. Verify with: `npm run db:check`

### Issue: "POSTGRES_PRISMA_URL not found"
**Solution:**
1. The variable name changed from `POSTGRES_URL` to `POSTGRES_PRISMA_URL`
2. Update your `.env.local` file
3. Pull latest env: `vercel env pull .env.local`

## Database Management Commands

```bash
# View current schema
npx prisma db pull

# Reset database (CAUTION: Deletes all data)
npx prisma migrate reset

# Create a new migration
npx prisma migrate dev --name your_migration_name

# Deploy migrations to production
npx prisma migrate deploy

# Open Prisma Studio (GUI for database)
npm run db:studio
```

## Monitoring

### Check Database Metrics:
1. Go to Vercel Dashboard → Storage → Your Database
2. View metrics for:
   - Storage usage
   - Connection count
   - Query performance
   - Error logs

### Query Logs:
Access query logs in Vercel Dashboard under Storage → Logs

## Security Best Practices

1. **Never commit `.env.local` or `.env.production.local`**
2. **Use connection pooling** (POSTGRES_PRISMA_URL) for API routes
3. **Set appropriate function timeouts** in vercel.json
4. **Implement rate limiting** for API endpoints
5. **Use Prisma's built-in SQL injection protection**

## Production Checklist

- [ ] Vercel Postgres connected to project
- [ ] Environment variables synced
- [ ] Migrations deployed
- [ ] Database seeded with initial data
- [ ] Health check endpoint working
- [ ] API endpoints tested
- [ ] Prisma Client generated in build
- [ ] Function timeouts configured
- [ ] Error handling implemented
- [ ] Monitoring enabled

## Support

For issues specific to:
- **Vercel Postgres**: https://vercel.com/docs/storage/vercel-postgres
- **Prisma**: https://www.prisma.io/docs
- **Project-specific**: Check BACKEND_README.md