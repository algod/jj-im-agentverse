import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { getGeminiClient } from '@/lib/ai/gemini-client';

// Debug endpoint to test Gemini API configuration
export async function GET(request: NextRequest) {
  const debugInfo: any = {
    timestamp: new Date().toISOString(),
    status: 'unknown',
    checks: {
      environmentVariableExists: false,
      apiKeyValid: false,
      apiKeyFormat: 'unknown',
      geminiClientInit: false,
      modelCreation: false,
      basicPromptTest: false
    },
    errors: [],
    warnings: [],
    details: {
      nodeEnv: process.env.NODE_ENV,
      platform: process.platform,
      runtime: 'nodejs'
    }
  };

  try {
    // Step 1: Check if environment variable exists
    const apiKey = process.env.GEMINI_API_KEY;
    debugInfo.checks.environmentVariableExists = !!apiKey;
    
    if (!apiKey) {
      debugInfo.errors.push('GEMINI_API_KEY environment variable not found');
      debugInfo.details.availableEnvVars = Object.keys(process.env)
        .filter(key => key.includes('GEMINI') || key.includes('API'))
        .map(key => ({ key, hasValue: !!process.env[key] }));
    } else {
      // Step 2: Validate API key format
      if (apiKey === 'your_gemini_api_key_here' || apiKey === 'demo-key-please-add-real-key') {
        debugInfo.errors.push('API key is set to placeholder value');
        debugInfo.checks.apiKeyFormat = 'placeholder';
      } else if (apiKey.length < 10) {
        debugInfo.warnings.push('API key seems too short');
        debugInfo.checks.apiKeyFormat = 'too_short';
      } else if (!apiKey.startsWith('AI')) {
        debugInfo.warnings.push('API key does not start with expected prefix');
        debugInfo.checks.apiKeyFormat = 'unexpected_format';
      } else {
        debugInfo.checks.apiKeyFormat = 'valid';
        debugInfo.checks.apiKeyValid = true;
      }
      
      debugInfo.details.apiKeyLength = apiKey.length;
      debugInfo.details.apiKeyPrefix = apiKey.substring(0, 8) + '...';
    }

    // Step 3: Test Gemini client initialization using shared logic
    if (debugInfo.checks.apiKeyValid) {
      try {
        const genAI = getGeminiClient();
        if (genAI) {
          debugInfo.checks.geminiClientInit = true;
          
          // Step 4: Test model creation
          try {
            const model = genAI.getGenerativeModel({ model: 'gemini-2.5-pro' });
            debugInfo.checks.modelCreation = true;
          
          // Step 5: Test basic prompt
          try {
            const result = await model.generateContent('Hello, can you respond with just "API test successful"?');
            const response = await result.response;
            const text = response.text();
            
            debugInfo.checks.basicPromptTest = true;
            debugInfo.details.testResponse = text;
            debugInfo.status = 'success';
          } catch (promptError: any) {
            debugInfo.errors.push(`Prompt test failed: ${promptError.message}`);
            debugInfo.details.promptError = {
              name: promptError.name,
              message: promptError.message,
              status: promptError.status,
              details: promptError.details
            };
          }
        } catch (modelError: any) {
          debugInfo.errors.push(`Model creation failed: ${modelError.message}`);
          debugInfo.details.modelError = {
            name: modelError.name,
            message: modelError.message
          };
        }
        } else {
          debugInfo.errors.push('Client initialization returned null - API key issues detected');
        }
      } catch (clientError: any) {
        debugInfo.errors.push(`Client initialization failed: ${clientError.message}`);
        debugInfo.details.clientError = {
          name: clientError.name,
          message: clientError.message
        };
      }
    }

    // Determine overall status
    if (debugInfo.checks.basicPromptTest) {
      debugInfo.status = 'success';
    } else if (debugInfo.checks.environmentVariableExists) {
      debugInfo.status = 'partial';
    } else {
      debugInfo.status = 'failed';
    }

    // Add suggestions
    const suggestions = [];
    if (!debugInfo.checks.environmentVariableExists) {
      suggestions.push('Add GEMINI_API_KEY to your Vercel environment variables');
      suggestions.push('Ensure you redeploy after adding environment variables');
    }
    if (debugInfo.checks.apiKeyFormat === 'placeholder') {
      suggestions.push('Replace placeholder API key with actual Gemini API key from Google AI Studio');
    }
    if (debugInfo.errors.length > 0) {
      suggestions.push('Check Vercel function logs for detailed error messages');
    }
    
    debugInfo.suggestions = suggestions;

    return NextResponse.json(debugInfo, { 
      status: 200,
      headers: {
        'Cache-Control': 'no-cache',
        'Content-Type': 'application/json'
      }
    });
    
  } catch (error: any) {
    debugInfo.status = 'error';
    debugInfo.errors.push(`Debug endpoint error: ${error.message}`);
    debugInfo.details.debugError = {
      name: error.name,
      message: error.message,
      stack: error.stack
    };
    
    return NextResponse.json(debugInfo, { 
      status: 200, // Return 200 so we can see the debug info
      headers: {
        'Cache-Control': 'no-cache',
        'Content-Type': 'application/json'
      }
    });
  }
}

// Allow CORS for testing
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