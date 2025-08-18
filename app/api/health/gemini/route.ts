import { NextRequest, NextResponse } from 'next/server';
import { getGeminiClient } from '@/lib/ai/gemini-client';

// Health check endpoint for Gemini API status
export async function GET(request: NextRequest) {
  const healthStatus = {
    timestamp: new Date().toISOString(),
    status: 'unknown' as 'healthy' | 'degraded' | 'unhealthy' | 'unknown',
    checks: {
      apiKeyConfigured: false,
      clientInitialized: false,
      modelAvailable: false,
      apiConnectivity: false
    },
    details: {
      environment: process.env.NODE_ENV,
      runtime: 'vercel-serverless',
      region: process.env.VERCEL_REGION || 'unknown',
      deployment: process.env.VERCEL_GIT_COMMIT_SHA?.substring(0, 8) || 'local'
    },
    performance: {
      responseTime: 0,
      lastSuccessfulCall: null as string | null,
      lastError: null as string | null
    },
    suggestions: [] as string[]
  };

  const startTime = Date.now();

  try {
    // Check 1: API Key Configuration
    const apiKey = process.env.GEMINI_API_KEY;
    healthStatus.checks.apiKeyConfigured = !!(
      apiKey && 
      apiKey !== 'your_gemini_api_key_here' && 
      apiKey !== 'demo-key-please-add-real-key' &&
      apiKey.length > 10
    );

    if (!healthStatus.checks.apiKeyConfigured) {
      healthStatus.suggestions.push('Configure valid GEMINI_API_KEY in environment variables');
    }

    // Check 2: Client Initialization
    const genAI = getGeminiClient();
    healthStatus.checks.clientInitialized = !!genAI;
    if (!healthStatus.checks.clientInitialized) {
      healthStatus.suggestions.push('Gemini client failed to initialize - check API key');
    }

    // Check 3: Model Availability
    if (genAI) {
      try {
        const model = genAI.getGenerativeModel({ model: 'gemini-2.5-pro' });
        healthStatus.checks.modelAvailable = !!model;
      } catch (error: any) {
        healthStatus.performance.lastError = `Model creation failed: ${error.message}`;
        healthStatus.suggestions.push('Model creation failed - check API permissions');
      }
    }

    // Check 4: API Connectivity (quick test)
    if (healthStatus.checks.modelAvailable && genAI) {
      try {
        const model = genAI.getGenerativeModel({ 
          model: 'gemini-2.5-pro',
          generationConfig: {
            temperature: 0.1,
            // FIXED: Removed maxOutputTokens as it was causing empty responses
          }
        });
        
        const result = await model.generateContent('Respond with just: OK');
        const response = await result.response;
        const text = response.text().trim();
        
        healthStatus.checks.apiConnectivity = text.toLowerCase().includes('ok');
        healthStatus.performance.lastSuccessfulCall = new Date().toISOString();
        
        if (!healthStatus.checks.apiConnectivity) {
          healthStatus.performance.lastError = `Unexpected response: ${text}`;
        }
      } catch (error: any) {
        healthStatus.performance.lastError = `API test failed: ${error.message}`;
        healthStatus.suggestions.push('API connectivity failed - check network and quotas');
        
        // Parse specific error types
        if (error.message.includes('API_KEY_INVALID')) {
          healthStatus.suggestions.push('API key is invalid - generate new key from Google AI Studio');
        }
        if (error.message.includes('quotaExceeded')) {
          healthStatus.suggestions.push('API quota exceeded - check usage limits');
        }
        if (error.message.includes('PERMISSION_DENIED')) {
          healthStatus.suggestions.push('Permission denied - verify API key permissions');
        }
      }
    }

    // Calculate performance metrics
    healthStatus.performance.responseTime = Date.now() - startTime;

    // Determine overall status
    const checksPassed = Object.values(healthStatus.checks).filter(Boolean).length;
    const totalChecks = Object.keys(healthStatus.checks).length;
    
    if (checksPassed === totalChecks) {
      healthStatus.status = 'healthy';
    } else if (checksPassed >= totalChecks - 1) {
      healthStatus.status = 'degraded';
    } else {
      healthStatus.status = 'unhealthy';
    }

    // Add status-specific suggestions
    if (healthStatus.status === 'healthy') {
      healthStatus.suggestions = ['All systems operational'];
    } else if (healthStatus.status === 'degraded') {
      healthStatus.suggestions.unshift('System partially operational - some features may be limited');
    } else {
      healthStatus.suggestions.unshift('System unavailable - please resolve configuration issues');
    }

    return NextResponse.json(healthStatus, {
      status: 200,
      headers: {
        'Cache-Control': 'no-cache',
        'Content-Type': 'application/json',
        'X-Health-Status': healthStatus.status,
        'X-Response-Time': healthStatus.performance.responseTime.toString()
      }
    });

  } catch (error: any) {
    healthStatus.status = 'unhealthy';
    healthStatus.performance.lastError = `Health check failed: ${error.message}`;
    healthStatus.performance.responseTime = Date.now() - startTime;
    healthStatus.suggestions = [
      'Critical error in health check',
      'Check server logs for detailed error information',
      'Verify all environment variables are properly set'
    ];

    return NextResponse.json(healthStatus, {
      status: 500,
      headers: {
        'Cache-Control': 'no-cache',
        'Content-Type': 'application/json',
        'X-Health-Status': 'unhealthy'
      }
    });
  }
}

// OPTIONS for CORS
export async function OPTIONS(request: NextRequest) {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}