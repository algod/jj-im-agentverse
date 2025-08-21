// Customer Planning Chat API - Real-time intelligent Q&A with database
import { NextRequest, NextResponse } from 'next/server';
import { CustomerPlanningAgent } from '@/lib/agents/customer-planning/agent';
import { customerDataService } from '@/lib/services/customer-planning-data-service';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
let agent: CustomerPlanningAgent | null = null;

function getAgent() {
  if (!agent) {
    agent = new CustomerPlanningAgent();
  }
  return agent;
}

// Dynamic sample questions based on module and current data
async function generateSampleQuestions(moduleId: string, sessionId?: string): Promise<string[]> {
  const questions: Record<string, string[]> = {
    persona: [
      "What percentage of HCPs face formulary barriers in my territory?",
      "Show me the correlation between referral barriers and prescription volume",
      "Which specialties have the highest side effect management challenges?",
      "Predict how barrier distribution will change next quarter",
      "Why did formulary barriers spike 38% in oncology?",
      "Which territories deviate from expected barrier patterns?"
    ],
    performance: [
      "Which HCPs showed the biggest growth last quarter?",
      "What's driving the decline in Territory T-15?",
      "Compare my territory's performance to regional average",
      "Identify HCPs at risk of switching to competitors",
      "Show me performance trends for top-tier HCPs",
      "What factors predict high performers?"
    ],
    potential: [
      "Break down the $45M opportunity by territory",
      "Which HCPs have untapped potential despite low current volume?",
      "How accurate were last quarter's predictions?",
      "What's the ROI if we focus on top 100 opportunities?",
      "Show depth vs breadth opportunities by segment",
      "Which barriers limit potential the most?"
    ],
    preference: [
      "What's the optimal channel mix for oncology HCPs?",
      "How many touches per month for high-value targets?",
      "Which content types resonate with formulary-blocked HCPs?",
      "Show channel saturation analysis by segment",
      "What drives preference changes over time?",
      "Compare digital vs field effectiveness"
    ],
    microsegmentation: [
      "Compare ROI across all three segmentation strategies",
      "What if we exclude HCPs with >3 barriers?",
      "How many HCPs move between segments quarterly?",
      "Create a custom segment for rapid growth markets",
      "Which segment has highest untapped potential?",
      "Show segment migration patterns"
    ]
  };

  // Get context-aware questions based on recent discoveries
  if (sessionId) {
    try {
      const recentFindings = await prisma.moduleExecution.findFirst({
        where: { 
          sessionId,
          moduleId
        },
        orderBy: { createdAt: 'desc' }
      });

      if (recentFindings?.outputData) {
        const data = recentFindings.outputData as any;
        
        // Add contextual questions based on findings
        if (moduleId === 'persona' && data.barrierAnalysis) {
          const topBarrier = data.barrierAnalysis[0];
          if (topBarrier) {
            questions.persona.push(`Why is ${topBarrier.name} affecting ${topBarrier.affected_hcps} HCPs?`);
          }
        }
        
        if (moduleId === 'performance' && data.atRiskHCPs) {
          questions.performance.push(`How can we prevent the ${data.atRiskHCPs.length} at-risk HCPs from declining further?`);
        }
      }
    } catch (error) {
      console.error('Error getting contextual questions:', error);
    }
  }

  return questions[moduleId] || questions.persona;
}

export async function POST(req: NextRequest) {
  const startTime = Date.now();
  
  try {
    const body = await req.json();
    const { query, moduleId, sessionId, context, stream = false } = body;
    
    if (!query) {
      return NextResponse.json({
        success: false,
        error: 'Query is required'
      }, { status: 400 });
    }

    // Get or create session
    let session;
    if (sessionId) {
      session = await prisma.workflowSession.findUnique({
        where: { id: sessionId }
      });
    }
    
    if (!session) {
      session = await prisma.workflowSession.create({
        data: {
          workflowId: 'customer-planning-chat',
          brandContext: context?.brandContext || {},
          state: { currentModule: moduleId || 'general' }
        }
      });
    }

    const agent = getAgent();
    const agentContext = {
      sessionId: session.id,
      workflowId: session.workflowId,
      brandContext: context?.brandContext,
      currentModule: moduleId
    };

    // Process query with real data
    const result = await agent.processQuery(query, agentContext);
    
    // If visualization update needed, prepare the data
    let visualizationUpdate = null;
    if (result.visualizations) {
      visualizationUpdate = {
        type: result.visualizations.type,
        data: result.data,
        config: result.visualizations
      };
    }

    // Get sample questions for follow-up
    const sampleQuestions = await generateSampleQuestions(moduleId, session.id);
    
    // Log interaction
    await prisma.chatInteraction.create({
      data: {
        sessionId: session.id,
        agentId: 'customer-planning',
        userQuery: query,
        agentResponse: result.response,
        queryIntent: { type: result.intent || 'general', module: moduleId },
        dataAccessed: result.data ? JSON.parse(JSON.stringify(result.data)) : null,
        toolsInvoked: result.toolsUsed || [],
        responseTimeMs: Date.now() - startTime
      }
    });

    // Return response
    return NextResponse.json({
      success: true,
      response: result.response,
      data: result.data,
      thinking: result.thinking,
      visualizationUpdate,
      sampleQuestions,
      sessionId: session.id,
      responseTime: Date.now() - startTime
    });

  } catch (error) {
    console.error('Chat API error:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Internal server error',
      fallbackResponse: 'I encountered an error processing your request. Please try rephrasing your question.'
    }, { status: 500 });
  }
}

// GET endpoint for retrieving sample questions
export async function GET(req: NextRequest) {
  const searchParams = req.nextUrl.searchParams;
  const moduleId = searchParams.get('moduleId') || 'persona';
  const sessionId = searchParams.get('sessionId');
  
  const sampleQuestions = await generateSampleQuestions(moduleId, sessionId || undefined);
  
  return NextResponse.json({
    success: true,
    moduleId,
    sampleQuestions,
    description: `Intelligent questions for ${moduleId} module based on current data and findings`
  });
}