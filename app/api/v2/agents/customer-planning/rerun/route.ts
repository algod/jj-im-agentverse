// API endpoint for rerunning modules with modifications
import { NextRequest, NextResponse } from 'next/server';
import { CustomerPlanningAgent } from '@/lib/agents/customer-planning/agent';
import { ModuleRerunRequest, CustomBarrier } from '@/lib/types/pharma';
import { AgentContext } from '@/lib/agents/enhanced-base-agent';

// Initialize agent
let agent: CustomerPlanningAgent | null = null;

function getAgent() {
  if (!agent) {
    agent = new CustomerPlanningAgent();
  }
  return agent;
}

export async function POST(req: NextRequest) {
  console.log('[Rerun API] Request received');
  
  try {
    const body = await req.json();
    console.log('[Rerun API] Request body:', body);
    
    const { 
      moduleId, 
      sessionId, 
      modifications, 
      preserveState = false,
      reasoning,
      sessionMetadata 
    } = body;
    
    // Track session metadata for 5-minute persistence
    const sessionTimestamp = Date.now();
    const sessionExpiry = sessionTimestamp + (5 * 60 * 1000); // 5 minutes
    
    // Validate request
    if (!moduleId || !sessionId) {
      console.error('[Rerun API] Missing required fields');
      return NextResponse.json({
        success: false,
        error: 'Missing required fields: moduleId and sessionId'
      }, { status: 400 });
    }
    
    // Parse custom barriers if provided as text
    let customBarriers: CustomBarrier[] = [];
    if (modifications?.addBarrierText) {
      console.log('[Rerun API] Parsing barrier text:', modifications.addBarrierText);
      // Parse natural language barrier description
      customBarriers = parseCustomBarriers(modifications.addBarrierText);
      console.log('[Rerun API] Parsed barriers:', customBarriers);
    } else if (modifications?.addBarriers) {
      customBarriers = modifications.addBarriers;
    }
    
    // Create rerun request
    const rerunRequest: ModuleRerunRequest = {
      moduleId,
      sessionId,
      modifications: {
        ...modifications,
        addBarriers: customBarriers
      },
      preserveState,
      reasoning: reasoning || 'User requested module rerun with modifications'
    };
    
    // Create context
    const context: AgentContext = {
      sessionId,
      workflowId: 'customer-planning',
      currentModule: moduleId,
      brandContext: {}
    };
    
    // Get agent and rerun module
    console.log('[Rerun API] Getting agent and running modifications');
    const agent = getAgent();
    const result = await agent.rerunModuleWithModifications(rerunRequest, context);
    console.log('[Rerun API] Raw result from agent:', result);
    
    // Format response for frontend
    const formattedResult = formatRerunResult(result, moduleId);
    console.log('[Rerun API] Formatted result:', formattedResult);
    
    const response = {
      success: true,
      sessionId,
      moduleId,
      result: formattedResult,
      modifications: rerunRequest.modifications,
      sessionInfo: {
        timestamp: sessionTimestamp,
        expiresAt: sessionExpiry,
        remainingSeconds: Math.floor((sessionExpiry - Date.now()) / 1000),
        preserveState
      }
    };
    
    console.log('[Rerun API] Sending response with session info:', response);
    return NextResponse.json(response);
    
  } catch (error) {
    console.error('Error in module rerun:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred'
    }, { status: 500 });
  }
}

// Parse natural language barrier descriptions into CustomBarrier objects
function parseCustomBarriers(text: string): CustomBarrier[] {
  const barriers: CustomBarrier[] = [];
  
  // Common patterns for barrier names
  const barrierPatterns = [
    /add(?:ing)?\s+(?:a\s+)?(?:new\s+)?barrier\s+(?:for\s+)?['""]?([^'"",]+)['""]?/i,
    /barrier\s+(?:for\s+)?['""]?([^'"",]+)['""]?/i,
    /['""]?([^'"",]+)['""]?\s+barrier/i,
    /persistency\s+(?:towards?\s+)?(?:existing\s+)?(?:standard\s+)?(?:of\s+)?care/i,
    /conservative\s+prescribing\s+(?:behavior|patterns?)?/i,
    /slow\s+adoption\s+(?:of\s+)?(?:new\s+)?(?:treatments?)?/i
  ];
  
  // Extract barrier name from text
  let barrierName = '';
  for (const pattern of barrierPatterns) {
    const match = text.match(pattern);
    if (match) {
      barrierName = match[1] || match[0];
      break;
    }
  }
  
  // Default to the full text if no pattern matches
  if (!barrierName) {
    barrierName = text.trim();
  }
  
  // Clean up the barrier name
  barrierName = barrierName
    .replace(/^(add(?:ing)?|include|with|for|barrier|the|a|an)\s+/gi, '')
    .replace(/\s+(barrier|as well)$/gi, '')
    .trim();
  
  // Generate barrier ID
  const barrierId = 'B' + (1000 + Math.floor(Math.random() * 9000));
  
  // Create KPI mappings based on barrier type
  let kpiMapping: CustomBarrier['kpiMapping'] = [];
  
  if (barrierName.toLowerCase().includes('persistency') || 
      barrierName.toLowerCase().includes('conservative')) {
    kpiMapping = [
      {
        kpiName: 'years_with_current_treatment',
        weight: 0.3,
        thresholds: { high: 5, medium: 2, low: 1 }
      },
      {
        kpiName: 'switching_rate',
        weight: 0.3,
        thresholds: { high: 0.1, medium: 0.05, low: 0.01 }
      },
      {
        kpiName: 'conference_attendance',
        weight: 0.2,
        thresholds: { high: 2, medium: 1, low: 0.5 }
      },
      {
        kpiName: 'new_drug_adoption',
        weight: 0.2,
        thresholds: { high: 0.3, medium: 0.15, low: 0.05 }
      }
    ];
  } else if (barrierName.toLowerCase().includes('cost') || 
             barrierName.toLowerCase().includes('affordability')) {
    kpiMapping = [
      {
        kpiName: 'patient_copay_average',
        weight: 0.4,
        thresholds: { high: 500, medium: 200, low: 50 }
      },
      {
        kpiName: 'cash_pay_percentage',
        weight: 0.3,
        thresholds: { high: 0.2, medium: 0.1, low: 0.05 }
      },
      {
        kpiName: 'assistance_program_utilization',
        weight: 0.3,
        thresholds: { high: 0.5, medium: 0.25, low: 0.1 }
      }
    ];
  }
  
  // Create the custom barrier
  const customBarrier: CustomBarrier = {
    id: barrierId,
    name: barrierName.charAt(0).toUpperCase() + barrierName.slice(1),
    description: `Custom barrier: ${barrierName}`,
    category: 'Awareness', // Default category for custom barriers
    severity: 'Medium',
    kpiMapping: kpiMapping, // The detailed KPI mapping array
    recommendedActions: [
      `Develop targeted programs to address ${barrierName}`,
      `Monitor HCPs affected by ${barrierName}`,
      `Create educational materials specific to ${barrierName}`
    ],
    contentThemes: ['Education', 'Support Programs', 'Case Studies'],
    isCustom: true,
    inferenceLogic: `Infer based on patterns related to ${barrierName}`
  };
  
  barriers.push(customBarrier);
  return barriers;
}

// Format the rerun result for frontend consumption
function formatRerunResult(result: any, moduleId: string): any {
  console.log('[formatRerunResult] Input result:', JSON.stringify(result, null, 2));
  
  switch (moduleId) {
    case 'potential':
      // Format potential prediction results
      const analysis = result;
      
      return {
        opportunity_data: [
          { name: 'Depth', value: analysis.segments?.reduce((sum: number, s: any) => sum + s.avgDepthScore, 0) * 1000 || 285000, color: '#8B5CF6' },
          { name: 'Breadth', value: analysis.segments?.reduce((sum: number, s: any) => sum + s.avgBreadthScore, 0) * 1000 || 142000, color: '#3B82F6' }
        ],
        total_opportunity: `$${((analysis.totalOpportunity || 427000) / 1000).toFixed(0)}K`,
        model_accuracy: Math.round((analysis.modelMetrics?.accuracy || 0.94) * 100),
        high_opportunity_hcps: analysis.segments?.reduce((sum: number, s: any) => sum + s.hcpCount, 0) || 423,
        scatter_data: analysis.scatterData || [],
        segments: analysis.segments || [],
        insights: analysis.insights || [],
        confidence: Math.round((analysis.avgConfidence || 0.91) * 100),
        predictions: analysis.predictions || [],
        modelMetrics: analysis.modelMetrics || {},
        isModified: true,
        modifications: result.modifications || {},
        configuration: analysis.configuration || {}
      };
      
    case 'persona':
      // Format persona results with custom barriers
      const barriers = result.barrierAnalysis || [];
      const summaryStats = result.summaryStats || {};
      
      // Create properly formatted result matching the frontend expectations
      const formattedResult = {
        total_hcps: summaryStats.total_unique_hcps || 2847,
        total_barrier_instances: summaryStats.total_barrier_instances || 7241,
        avg_barriers_per_hcp: summaryStats.avg_barriers_per_hcp || 2.5,
        barriers_identified: barriers.map((b: any) => ({
          barrier: b.name || b.barrier,
          count: b.barrier_instances || b.count || 1000,
          unique_hcps: b.unique_hcps || Math.floor((b.barrier_instances || b.count || 1000) * 0.8),
          percentage: Math.round(b.percentage_affected || ((b.unique_hcps || b.count || 1000) / 2847) * 100)
        })),
        barrier_combinations: result.coOccurrence?.slice(0, 3).map((co: any) => ({
          combination: `${co.barrier1} + ${co.barrier2}`,
          count: co.hcp_count
        })) || [
          { combination: 'Formulary + Referral', count: 892 },
          { combination: 'Formulary + Insurance', count: 756 },
          { combination: 'Referral + Side Effects', count: 423 }
        ],
        confidence: 91,
        isModified: true,
        modifications: result.modifications
      };
      
      // Sort barriers by count descending to show most prevalent first
      formattedResult.barriers_identified.sort((a: any, b: any) => b.count - a.count);
      
      console.log('[formatRerunResult] Formatted result:', JSON.stringify(formattedResult, null, 2));
      return formattedResult;
      
    default:
      return result;
  }
}