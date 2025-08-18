import { NextRequest, NextResponse } from 'next/server';
import { AgentChatSession, checkRateLimit, withRetry } from '@/lib/ai/gemini-client';
import { getAgentSystemPrompt, AGENT_CONTEXTS } from '@/lib/ai/system-prompts';
import { PHARMA_BARRIERS } from '@/lib/types/pharma';

// Agent endpoint for intelligent Q&A with streaming support
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ agentId: string }> }
) {
  const { agentId } = await params;
  
  try {
    // Validate agent ID
    if (!AGENT_CONTEXTS[agentId as keyof typeof AGENT_CONTEXTS]) {
      return NextResponse.json(
        { error: 'Invalid agent ID' },
        { status: 400 }
      );
    }

    // Check rate limiting
    const rateLimitCheck = checkRateLimit(agentId);
    if (!rateLimitCheck.allowed) {
      return NextResponse.json(
        { 
          error: 'Rate limit exceeded',
          retryAfter: rateLimitCheck.retryAfter 
        },
        { 
          status: 429,
          headers: rateLimitCheck.retryAfter 
            ? { 'Retry-After': Math.ceil(rateLimitCheck.retryAfter / 1000).toString() }
            : {}
        }
      );
    }

    const body = await request.json();
    const { 
      message, 
      conversationHistory = [], 
      stream = false,
      contextData = null 
    } = body;

    if (!message?.trim()) {
      return NextResponse.json(
        { error: 'Message is required' },
        { status: 400 }
      );
    }

    // Get agent-specific system prompt
    let systemPrompt = getAgentSystemPrompt(agentId);
    
    // Enhance system prompt with module-specific context
    if (contextData?.moduleId && agentId === 'customer') {
      const moduleEnhancements = getModuleContextEnhancement(contextData);
      systemPrompt += `\n\n${moduleEnhancements}`;
    }
    
    // Create enhanced prompt with context
    let enhancedMessage = message;
    if (contextData) {
      // Format context data more intelligently
      const formattedContext = formatContextForPrompt(contextData);
      enhancedMessage = `${formattedContext}\n\nUser question: ${message}`;
    }

    // Initialize agent chat session
    console.log(`[API][${agentId}] Initializing chat session with Gemini...`);
    const chatSession = new AgentChatSession({
      systemPrompt,
      agentId,
      conversationHistory,
      temperature: 0.7
    });

    if (stream) {
      // Return streaming response
      const encoder = new TextEncoder();
      const stream = new ReadableStream({
        async start(controller) {
          try {
            console.log(`[API][${agentId}] Starting streaming response...`);
            let chunkCount = 0;
            for await (const chunk of chatSession.sendMessageStream(enhancedMessage)) {
              chunkCount++;
              const data = JSON.stringify({ 
                chunk, 
                agentId,
                timestamp: new Date().toISOString()
              }) + '\n';
              controller.enqueue(encoder.encode(data));
            }
            console.log(`[API][${agentId}] Streaming complete, sent ${chunkCount} chunks`);
          } catch (error) {
            console.error(`Streaming error for agent ${agentId}:`, error);
            const errorData = JSON.stringify({ 
              error: 'Streaming failed',
              fallbackMessage: getFallbackResponse(agentId, message)
            }) + '\n';
            controller.enqueue(encoder.encode(errorData));
          } finally {
            controller.close();
          }
        }
      });

      return new Response(stream, {
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          'Cache-Control': 'no-cache',
          'Connection': 'keep-alive',
          'X-Agent-ID': agentId,
        },
      });
    } else {
      // Return standard JSON response with retry logic
      const response = await withRetry(
        () => chatSession.sendMessage(enhancedMessage),
        3,
        1000
      );

      return NextResponse.json({
        response,
        agentId,
        conversationHistory: chatSession.getConversationHistory(),
        timestamp: new Date().toISOString(),
        model: 'gemini-2.5-pro',
        quickActions: AGENT_CONTEXTS[agentId as keyof typeof AGENT_CONTEXTS].quickActions
      });
    }
  } catch (error) {
    console.error(`Agent ${agentId} API error:`, error);
    
    // Return fallback response for graceful degradation
    return NextResponse.json({
      response: getFallbackResponse(agentId, 'fallback'),
      agentId,
      fallback: true,
      error: 'AI service temporarily unavailable',
      timestamp: new Date().toISOString()
    }, { status: 200 }); // Return 200 to avoid UI errors
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ agentId: string }> }
) {
  const { agentId } = await params;
  
  if (!AGENT_CONTEXTS[agentId as keyof typeof AGENT_CONTEXTS]) {
    return NextResponse.json(
      { error: 'Invalid agent ID' },
      { status: 400 }
    );
  }

  return NextResponse.json({
    agentId,
    status: 'ready',
    capabilities: [
      'Natural language Q&A',
      'Streaming responses',
      'Context-aware analysis',
      'Pharmaceutical expertise',
      'Visual context integration'
    ],
    quickActions: AGENT_CONTEXTS[agentId as keyof typeof AGENT_CONTEXTS].quickActions,
    sampleQuestions: AGENT_CONTEXTS[agentId as keyof typeof AGENT_CONTEXTS].sampleQuestions,
    model: 'gemini-2.5-pro',
    timestamp: new Date().toISOString()
  });
}

// Helper function to format context data for the prompt
function formatContextForPrompt(contextData: any): string {
  let formattedContext = '';
  
  if (contextData.moduleId) {
    formattedContext += `Current Module: ${contextData.moduleName || contextData.moduleId}\n`;
  }
  
  if (contextData.moduleResults) {
    if (contextData.moduleId === 'persona' && contextData.moduleResults.barriers_identified) {
      formattedContext += `\nCurrent Barrier Analysis:\n`;
      // Handle both array and object formats
      if (Array.isArray(contextData.moduleResults.barriers_identified)) {
        contextData.moduleResults.barriers_identified.forEach((barrier: any) => {
          formattedContext += `- ${barrier.barrier}: ${barrier.percentage}% (${barrier.count} HCPs)\n`;
        });
      } else {
        // Handle object format
        Object.entries(contextData.moduleResults.barriers_identified).forEach(([name, data]: [string, any]) => {
          formattedContext += `- ${name}: ${data.percentage}% (${data.count} HCPs)\n`;
        });
      }
      formattedContext += `Total HCPs Analyzed: ${contextData.moduleResults.total_hcps || 2847}\n`;
      formattedContext += `Analysis Confidence: ${contextData.moduleResults.confidence || 89}%\n`;
    }
  }
  
  return formattedContext || 'Context from current analysis';
}

// Helper function to get module-specific context enhancements
function getModuleContextEnhancement(contextData: any): string {
  if (contextData.moduleId === 'persona') {
    const barrierData = contextData.moduleResults?.barriers_identified || {};
    const topBarriers = Object.entries(barrierData)
      .sort((a: any, b: any) => (b[1]?.percentage || 0) - (a[1]?.percentage || 0))
      .slice(0, 3);
    
    return `
CURRENT MODULE CONTEXT - Persona Analysis:
You are currently helping with the Persona Analysis module which focuses on barrier detection and analysis for pharmaceutical HCP engagement.

CURRENT ANALYSIS RESULTS:
- Total HCPs Analyzed: ${contextData.moduleResults?.total_hcps || 2847}
- Analysis Confidence: ${contextData.moduleResults?.confidence || 89}%
- Top Barriers Identified:
${topBarriers.map(([barrier, data]: [string, any], idx) => 
  `  ${idx + 1}. ${barrier}: ${data?.percentage || 0}% prevalence (${data?.count || 0} HCPs)`
).join('\n')}

BARRIER DEFINITIONS AND KPI MAPPINGS:
${PHARMA_BARRIERS.map(barrier => `
${barrier.id} - ${barrier.name}:
- Description: ${barrier.description}
- KPIs: ${barrier.kpiMapping.join(', ')}
- Severity: ${barrier.severity}
- Recommended Actions: ${barrier.recommendedActions.slice(0, 2).join(', ')}
`).join('')}

KEY INSIGHTS FOR YOUR RESPONSES:
- Multi-barrier analysis: Average 2.3 barriers per HCP
- Field feedback is weighted 2x higher than algorithmic inference
- Current analysis covers ${contextData.moduleResults?.total_hcps || 2847} HCPs
- Barrier prevalence varies by specialty and territory

When answering questions:
1. Use the ACTUAL percentages and counts from the current analysis above
2. Reference specific barrier names (e.g., "Challenges in Finding Specialty Referral Pathways")
3. Provide actionable insights based on the barrier severity and prevalence
4. If asked about KPIs, mention the specific KPIs mapped to each barrier
5. Be specific with numbers from the actual data, not generic responses

FORMATTING REQUIREMENTS FOR THIS RESPONSE:
- Start with a brief executive summary
- Use bullet points (•) for all lists
- Bold (**text**) key metrics and findings
- Include relevant emojis: 📊 for data, 🎯 for targets, 💡 for insights
- Format numbers with commas (2,847 HCPs, $45M opportunity)
- Structure response with clear sections
- Write for senior pharmaceutical executives
- Quantify business impact wherever possible`;
  }
  
  if (contextData.moduleId === 'performance') {
    return `
CURRENT MODULE CONTEXT - Performance Metrics:
You are helping with historical performance analysis including market share, growth rates, and prescription volumes.`;
  }
  
  if (contextData.moduleId === 'potential') {
    return `
CURRENT MODULE CONTEXT - Potential Prediction:
You are assisting with ML-based opportunity forecasting for depth and breadth expansion.`;
  }
  
  return '';
}

// Fallback responses for graceful degradation
function getFallbackResponse(agentId: string, message: string): string {
  const fallbackResponses: Record<string, string> = {
    'customer': `As the Customer Planning Agent, I'm currently experiencing connectivity issues with my AI system. However, I can tell you that we're managing 2,847 HCPs with a focus on barrier analysis across 5 primary categories. For immediate assistance with HCP prioritization or barrier analysis, please check the visualization panel or try again in a moment.`,
    
    'budget': `As the Budget Planning Agent, I'm temporarily unable to access my full AI capabilities. I normally manage $47M in promotional budget with 3.2x average ROI across all channels. For urgent budget optimization questions, please refer to the current allocation shown in the visualization or retry your request.`,
    
    'content': `As the Content Review Agent, my AI-powered MLR compliance system is momentarily unavailable. I typically maintain a 96% first-pass approval rate across 1,247 promotional materials. For immediate content guidance, please check the compliance dashboard or try again shortly.`,
    
    'orchestration': `As the AI Orchestration Agent, I'm experiencing temporary connectivity issues with my ML models. I usually optimize customer journeys for 2,847 HCPs with 87% NBA accuracy. Please check the journey visualization for current recommendations or retry your question.`,
    
    'suggestions': `As the Field Suggestion Design Agent, my trigger system is temporarily offline. I normally provide suggestions to 245 reps with 73% effectiveness rates. For immediate field guidance, please refer to the current suggestions panel or try again soon.`,
    
    'copilot': `As the Field Copilot Agent, I'm currently unable to access my full coaching database. I typically support 245 reps with call preparation and territory insights. For immediate field support, please check the territory analytics or retry your request.`
  };

  return fallbackResponses[agentId] || "I apologize, but I'm temporarily unavailable. Please try again in a moment.";
}