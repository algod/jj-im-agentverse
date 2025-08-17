import { NextRequest, NextResponse } from 'next/server';
import { detectIntentEnhanced, getSmartSuggestions } from '@/lib/agents/enhanced-intent-detector';
import { detectIntentWithAI } from '@/lib/agents/omni-intent-detector';
import { isGeminiConfigured, testGeminiConnection } from '@/lib/gemini-config';

export async function POST(request: NextRequest) {
  try {
    const { query, useEnhanced = true } = await request.json();

    if (!query) {
      return NextResponse.json({ error: 'Query is required' }, { status: 400 });
    }

    console.log('🔍 Processing query:', query);
    console.log('📊 Gemini configured:', isGeminiConfigured());
    
    // Check Gemini configuration status
    const geminiStatus = {
      configured: isGeminiConfigured(),
      connected: false
    };
    
    if (geminiStatus.configured) {
      geminiStatus.connected = await testGeminiConnection();
      console.log('🌐 Gemini connection test:', geminiStatus.connected ? 'SUCCESS' : 'FAILED');
    }

    let result;
    
    // Use enhanced detection by default
    if (useEnhanced) {
      console.log('🚀 Using enhanced multi-layer detection');
      result = await detectIntentEnhanced(query);
    } else {
      console.log('📌 Using legacy detection');
      result = await detectIntentWithAI(query);
    }
    
    console.log('✅ Detection result:', {
      agent: result.agent?.name,
      module: result.module?.name,
      confidence: result.confidence,
      method: (result as any).detectionMethod || 'unknown'
    });

    return NextResponse.json({
      success: true,
      ...result,
      geminiStatus,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('❌ Intent detection error:', error);
    
    // Return a helpful error response
    return NextResponse.json(
      { 
        success: false,
        error: 'Intent detection failed',
        details: error instanceof Error ? error.message : 'Unknown error',
        fallbackMessage: 'Please try rephrasing your query or select an agent from the list.',
        geminiStatus: {
          configured: isGeminiConfigured(),
          connected: false
        }
      },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const partialQuery = searchParams.get('q') || '';
    const checkStatus = searchParams.get('status') === 'true';

    // If status check requested
    if (checkStatus) {
      const configured = isGeminiConfigured();
      const connected = configured ? await testGeminiConnection() : false;
      
      return NextResponse.json({
        geminiStatus: {
          configured,
          connected,
          message: !configured 
            ? 'Gemini API key not configured. Using fallback detection.'
            : !connected 
            ? 'Gemini API configured but connection failed. Check your API key.'
            : 'Gemini API fully operational.'
        },
        timestamp: new Date().toISOString()
      });
    }

    // Get smart suggestions
    if (!partialQuery) {
      return NextResponse.json({ 
        suggestions: [
          "Help me identify the top customers for my brand",
          "Show barrier analysis for high-value HCPs",
          "What's the optimal budget allocation?",
          "Review content approval summary",
          "Generate next best actions",
          "Prepare pre-call plan for Dr. Smith"
        ],
        message: 'Popular queries to get you started'
      });
    }

    const suggestions = await getSmartSuggestions(partialQuery);

    return NextResponse.json({
      suggestions,
      query: partialQuery,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Suggestion error:', error);
    return NextResponse.json(
      { 
        suggestions: [],
        error: 'Failed to get suggestions'
      },
      { status: 500 }
    );
  }
}