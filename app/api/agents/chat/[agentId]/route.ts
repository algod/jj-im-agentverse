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
    const barrierData = contextData.moduleResults?.barriers_identified || [];
    const topBarriers = Array.isArray(barrierData) 
      ? barrierData.sort((a: any, b: any) => (b.percentage || 0) - (a.percentage || 0)).slice(0, 5)
      : [];
    
    const totalHCPs = contextData.moduleResults?.total_hcps || 2847;
    const totalInstances = contextData.moduleResults?.total_barrier_instances || 6241;
    const avgBarriers = contextData.moduleResults?.avg_barriers_per_hcp || 2.2;
    
    return `
CRITICAL CONTEXT - PERSONA ANALYSIS MODULE:
You are presenting to SENIOR PHARMACEUTICAL EXECUTIVES. Your response MUST be comprehensive, structured, and data-rich.

CURRENT ANALYSIS DATA (USE THESE EXACT NUMBERS):
- Total HCPs Analyzed: ${totalHCPs}
- Total Barrier Instances: ${totalInstances}
- Average Barriers per HCP: ${avgBarriers}
- Analysis Confidence: ${contextData.moduleResults?.confidence || 89}%
- Analysis Methodology: ML ensemble model (Random Forest + XGBoost) with 24-month historical data

BARRIER DISTRIBUTION (USE THESE EXACT FIGURES):
${topBarriers.map((barrier: any, idx: number) => 
  `${idx + 1}. ${barrier.barrier}: 
   - Prevalence: ${barrier.percentage}% (${barrier.unique_hcps || barrier.count} unique HCPs)
   - Total Instances: ${barrier.count}
   - Severity: ${idx < 2 ? 'High' : idx < 4 ? 'Medium' : 'Low'}
   - Revenue Impact: $${Math.round((barrier.percentage/100) * 45)}M opportunity`
).join('\n')}

MULTI-BARRIER COMBINATIONS:
${contextData.moduleResults?.barrier_combinations?.map((combo: any) => 
  `- ${combo.combination}: ${combo.count} HCPs affected`
).join('\n') || '- Formulary + Referral: 892 HCPs\n- Formulary + Insurance: 756 HCPs'}

EXECUTIVE RESPONSE REQUIREMENTS:
1. FLEXIBLE RESPONSE STRUCTURE:
   - Quick queries (50-100 words): Key insight + impact + follow-up question
   - Standard queries (100-200 words): Summary + 2-3 key findings + optional next steps + follow-up
   - Complex queries (200-300 words): Summary + detailed findings + optional business impact/actions + follow-up
   - ADAPT sections to query type - not all sections needed for every response

2. DATA INCLUSION GUIDELINES:
   - Reference relevant barriers with percentages
   - Include total HCP count (${totalHCPs}) when contextually appropriate
   - Mention barrier instances (${totalInstances}) if discussing multi-barrier analysis
   - Calculate revenue impact when discussing opportunities
   - Include ROI projections when recommending investments

3. FORMATTING REQUIREMENTS:
   - Use markdown headers (##) with emojis
   - Bold key metrics: **64%**, **$28M**, **1,823 HCPs**
   - Use visual icons in bullet points
   - Include timelines when discussing actions
   - Range: 50-300 words based on query complexity
   - ALWAYS end with a follow-up question using 🤔 emoji

4. BUSINESS CONTEXT:
   - Frame everything in revenue/growth terms
   - Compare to industry benchmarks (35% better than average)
   - Include competitive positioning
   - Mention field force implications (245 reps)
   - Reference payer dynamics and market access

5. FOR "EXPLAIN THE OUTPUTS" QUERIES:
   - Start with what the analysis found (barriers)
   - Explain what it means (business impact)
   - State what should be done (specific actions)
   - Project the outcome (ROI and timeline)

6. RESPONSE TEMPLATES:
   - Use Template 1 (Quick Insight 50-100 words) for simple queries or clarifications
   - Use Template 2 (Standard Analysis 100-200 words) for explaining outputs or analysis
   - Use Template 3 (Detailed Explanation 200-300 words) for comprehensive or strategic questions
   - Choose template based on query complexity, not rigid rules

7. VISUAL FORMATTING REQUIREMENTS:
   - USE emojis for section headers: 📊 (data), 💰 (revenue), 🎯 (actions), 🔍 (insights)
   - ADD visual separators: ═══ for major sections, ─── for subsections
   - INCLUDE icons in bullet points: ✅, 📈, ⚠️, 💡, 🚀, ➡️
   - FORMAT metrics prominently: **bold numbers**, percentages, dollar values
   - CREATE scannable structure with clear visual hierarchy

8. CRITICAL REQUIREMENTS:
   - ADAPT response length to query complexity (50-300 words)
   - ALWAYS include specific data points and metrics
   - KEEP visual formatting for engagement
   - MAKE Business Impact and Action Items sections OPTIONAL
   - FOCUS on answering the specific question asked
   - MINIMUM 50 words for simple queries
   - MAXIMUM 300 words to maintain focus
   - ALWAYS END with a logical follow-up question (🤔 prefix)

REMEMBER: You are speaking to C-suite executives who need comprehensive, actionable intelligence presented in an engaging, visual format. Your responses should be worthy of a McKinsey or BCG consultant presentation with modern, visually appealing formatting.`;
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