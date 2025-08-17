// Vercel Database Setup Script
// This script checks if the database is properly connected and initialized

const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function checkDatabaseConnection() {
  try {
    // Test database connection
    await prisma.$connect();
    console.log('✅ Database connection successful');
    
    // Check if tables exist
    const tableCount = await prisma.$queryRaw`
      SELECT COUNT(*) 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
    `;
    
    console.log(`📊 Found ${tableCount[0].count} tables in database`);
    
    // Check for essential tables
    const essentialTables = ['HCP', 'Barrier', 'PersonaAnalysis', 'WorkflowSession'];
    
    for (const tableName of essentialTables) {
      const tableExists = await prisma.$queryRaw`
        SELECT EXISTS (
          SELECT FROM information_schema.tables 
          WHERE table_schema = 'public' 
          AND table_name = ${tableName}
        )
      `;
      
      if (tableExists[0].exists) {
        console.log(`✅ Table ${tableName} exists`);
      } else {
        console.log(`❌ Table ${tableName} is missing - run migrations`);
      }
    }
    
    // Check data count
    const hcpCount = await prisma.hCP.count();
    const barrierCount = await prisma.barrier.count();
    
    console.log(`\n📈 Data Status:`);
    console.log(`   - HCPs: ${hcpCount}`);
    console.log(`   - Barriers: ${barrierCount}`);
    
    if (hcpCount === 0) {
      console.log('\n⚠️  No data found. Run "npm run db:seed" to populate the database.');
    }
    
    console.log('\n✅ Vercel Postgres setup check complete!');
    
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    console.error('\nPlease ensure:');
    console.error('1. You have connected Vercel Postgres to your project');
    console.error('2. Environment variables are properly set');
    console.error('3. Run "vercel env pull .env.local" to get the latest variables');
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

checkDatabaseConnection();