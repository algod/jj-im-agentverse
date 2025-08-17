// Database Health Check Endpoint
import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET() {
  try {
    // Test database connection
    await prisma.$connect();
    
    // Get table counts
    const [
      hcpCount,
      barrierCount,
      sessionCount,
      analysisCount
    ] = await Promise.all([
      prisma.hCP.count(),
      prisma.barrier.count(),
      prisma.workflowSession.count(),
      prisma.personaAnalysis.count()
    ]);
    
    // Get database version
    const version = await prisma.$queryRaw<Array<{ version: string }>>`SELECT version()`;
    
    return NextResponse.json({
      status: 'healthy',
      database: 'connected',
      counts: {
        hcps: hcpCount,
        barriers: barrierCount,
        sessions: sessionCount,
        analyses: analysisCount
      },
      dbVersion: version[0]?.version || 'Unknown',
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV,
      message: hcpCount === 0 ? 'Database connected but no data. Run migrations and seed.' : 'Database connected and populated.'
    });
  } catch (error) {
    console.error('Database health check failed:', error);
    
    return NextResponse.json({
      status: 'unhealthy',
      database: 'disconnected',
      error: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV,
      troubleshooting: [
        'Ensure Vercel Postgres is connected to your project',
        'Check environment variables are set correctly',
        'Run "vercel env pull" to sync local environment',
        'Verify database migrations have been run'
      ]
    }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}