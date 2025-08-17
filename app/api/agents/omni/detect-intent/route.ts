import { NextRequest, NextResponse } from 'next/server';
import { detectIntentWithAI, getIntentSuggestions } from '@/lib/agents/omni-intent-detector';

export async function POST(request: NextRequest) {
  try {
    const { query, useAI = true } = await request.json();

    if (!query) {
      return NextResponse.json({ error: 'Query is required' }, { status: 400 });
    }

    const result = await detectIntentWithAI(query);

    return NextResponse.json({
      success: true,
      ...result,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Intent detection error:', error);
    return NextResponse.json(
      { 
        success: false,
        error: 'Failed to detect intent',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const partialQuery = searchParams.get('q') || '';

    if (!partialQuery) {
      return NextResponse.json({ 
        suggestions: [],
        message: 'Provide a query parameter "q" to get suggestions'
      });
    }

    const suggestions = await getIntentSuggestions(partialQuery);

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