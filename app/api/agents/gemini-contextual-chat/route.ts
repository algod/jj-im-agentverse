// Context-Aware Gemini Chat API
// Provides Gemini with full context for highly relevant, agentic responses

import { NextRequest, NextResponse } from 'next/server';
import { geminiContextBuilder } from '@/lib/agents/gemini-context-builder';
import { CustomerPlanningContext } from '@/lib/agents/contexts/customer-planning-context';
import { getGeminiPro } from '@/lib/gemini';
import { PrismaClient } from '@prisma/client';
import { PHARMA_BARRIERS, CustomBarrier } from '@/lib/types/pharma';
import { mockDataService } from '@/lib/services/mock-data-service';
import { ResponseFormatter } from '@/lib/agents/response-formatter';
import { ResponseValidator } from '@/lib/agents/response-validator';

// Try to use Prisma, but fall back to mock service if database is not available
let prisma: PrismaClient | null = null;
let useMockData = true; // Default to mock data for demo

try {
  prisma = new PrismaClient();
  // Test connection - this will fail if database is not configured
  prisma.$connect().catch(() => {
    console.log('[Gemini API] Database not available, using mock data service');
    useMockData = true;
  });
} catch (error) {
  console.log('[Gemini API] Prisma initialization failed, using mock data service');
  useMockData = true;
}

// Parse Gemini's response for modifications and clean the text
function extractModifications(response: string): any {
  try {
    // Look for JSON blocks in the response
    const jsonMatch = response.match(/```json\n([\s\S]*?)\n```/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[1]);
    }
    
    // Look for structured modifications
    const modPattern = /MODIFICATION:\s*([\s\S]*?)(?=\n\n|$)/;
    const modMatch = response.match(modPattern);
    if (modMatch) {
      return { type: 'text_modification', content: modMatch[1] };
    }
    
    return null;
  } catch (error) {
    console.error('Error extracting modifications:', error);
    return null;
  }
}

// Clean the response to remove JSON blocks and return only natural language
function cleanResponse(response: string): string {
  // Skip ResponseFormatter if response contains section markers or special formatting
  const hasSpecialFormatting = response.includes('###') || response.includes('***') || response.includes('SECTION');
  
  if (!hasSpecialFormatting) {
    // Try the ResponseFormatter for simple responses
    const formatted = ResponseFormatter.extractNaturalLanguage(response);
    if (formatted && formatted.length > 10 && !formatted.includes('```')) {
      return formatted;
    }
  }
  
  // For complex responses with formatting, use our custom cleaning
  const cleanedResponse = response
    // Remove JSON code blocks (```json ... ```) but keep surrounding text
    .replace(/```json[\s\S]*?```/g, '')
    // Only remove standalone JSON objects that are clearly modifications
    // Must have both opening and closing braces and contain "intent" field
    // Use more precise matching to avoid removing regular text
    .replace(/^\s*\{\s*"intent"[\s\S]*?\}\s*$/gm, '')
    // Clean up extra whitespace
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  
  // Don't cut off at MODIFICATIONS or *** or ... - these are part of the content
  // Just ensure we have some response
  if (!cleanedResponse || cleanedResponse.length < 10) {
    return "I've processed your request. The changes have been applied to the system.";
  }
  
  return cleanedResponse;
}

// Execute modifications based on Gemini's recommendations
async function executeModifications(modifications: any, context: any) {
  const { agentId, moduleId, sessionId } = context;
  
  // DEBUG: Log incoming parameters
  console.log('[ExecuteModifications] Starting with:', {
    agentId,
    moduleId,
    sessionId,
    intent: modifications?.intent,
    hasKpiUpdates: !!modifications?.kpiUpdates,
    hasKpi: !!modifications?.kpi
  });
  
  try {
    // Handle barrier additions
    if (modifications.intent === 'add_barrier') {
      console.log('[ExecuteModifications] Handling add_barrier');
      const newBarrier = modifications.barrier;
      
      // Store custom barrier - use mock service if database unavailable
      let created;
      if (useMockData) {
        created = await mockDataService.createCustomBarrier({
          sessionId,
          name: newBarrier.name,
          description: newBarrier.description,
          category: newBarrier.category || 'Workflow',
          severity: newBarrier.severity || 'Medium',
          inferenceLogic: JSON.stringify(newBarrier.logic),
          kpiMapping: newBarrier.kpis || [],
          affectedHCPs: 0 // Will be calculated
        });
      } else {
        // Prisma customBarrier model not available - use mock data
        created = await mockDataService.createCustomBarrier({
          sessionId,
          name: newBarrier.name,
          description: newBarrier.description,
          category: newBarrier.category || 'Workflow',
          severity: newBarrier.severity || 'Medium',
          inferenceLogic: JSON.stringify(newBarrier.logic),
          kpiMapping: newBarrier.kpis || [],
          affectedHCPs: 0
        });
      }
      
      // Use the actual affectedHCPs from the created barrier
      const actualAffectedHCPs = created.affectedHCPs || 0;
      
      // Update visualizations data
      const visualizations = await generateVisualizationUpdates(
        agentId,
        moduleId,
        [{ hcpId: 'multiple', count: actualAffectedHCPs }]
      );
      
      return {
        success: true,
        barrierAdded: created,
        affectedHCPs: actualAffectedHCPs, // Use the actual count from MockDataService
        visualizations
      };
    }
    
    // Handle parameter adjustments
    if (modifications.intent === 'adjust_parameters') {
      const updates = await updateModuleParameters(
        moduleId,
        modifications.parameters,
        sessionId
      );
      
      // Calculate affected HCPs based on the parameter being adjusted
      let affectedHCPs = 0;
      
      // For persona module barrier weight adjustments
      if (moduleId === 'persona' && modifications.parameters) {
        // Get current barrier data to determine affected HCPs
        const barriers = await mockDataService.getAllBarriers(sessionId);
        
        // Check if we're adjusting barrier weights
        if (modifications.parameters.barrierWeights || modifications.parameters.weight) {
          // Find which barrier is being adjusted
          const barrierName = modifications.parameters.barrierName || 
                             modifications.parameters.barrier ||
                             'formulary'; // Default to formulary if not specified
          
          // Find the barrier in our data
          const barrier = barriers.find((b: any) => 
            b.name.toLowerCase().includes(barrierName.toLowerCase()) ||
            b.id?.toLowerCase().includes(barrierName.toLowerCase())
          );
          
          if (barrier) {
            affectedHCPs = barrier.affectedHCPs || 0;
          } else {
            // If specific barrier not found, assume it affects the most common barrier (formulary)
            const formularyBarrier = barriers.find((b: any) => b.name.includes('Formulary'));
            affectedHCPs = formularyBarrier?.affectedHCPs || 1823; // Default to known formulary count
          }
        }
      }
      
      return {
        success: true,
        parametersUpdated: updates,
        affectedHCPs: affectedHCPs,
        visualizations: await generateVisualizationUpdates(agentId, moduleId, 
          affectedHCPs > 0 ? [{ hcpId: 'multiple', count: affectedHCPs }] : []
        )
      };
    }
    
    // Handle threshold modifications
    if (modifications.intent === 'modify_thresholds') {
      const updates = await updateThresholds(
        moduleId,
        modifications.thresholds,
        sessionId
      );
      
      return {
        success: true,
        thresholdsUpdated: updates,
        visualizations: await generateVisualizationUpdates(agentId, moduleId, [])
      };
    }
    
    // Handle potential module specific modifications
    if (moduleId === 'potential') {
      if (modifications.intent === 'adjust_model_weights' || modifications.intent === 'focus_analysis') {
        // Call the potential API to adjust model weights
        const focus = modifications.focus || (modifications.depthWeight > 0.6 ? 'depth' : 'breadth');
        const response = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3008'}/api/agents/customer-planning/potential`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: modifications.focus ? 'focus_analysis' : 'adjust_model',
            config: {
              focus: modifications.focus,
              depthWeight: modifications.depthWeight || 0.6,
              breadthWeight: modifications.breadthWeight || 0.4
            },
            sessionId
          })
        });
        
        const result = await response.json();
        
        return {
          success: result.success,
          modelUpdated: result.data?.configuration,
          analysis: result.data?.analysis,
          affectedHCPs: result.data?.analysis?.predictions?.length || 2847,
          visualizations: await generateVisualizationUpdates(agentId, moduleId, [])
        };
      }
      
      if (modifications.intent === 'toggle_features' || modifications.intent === 'update_features') {
        // Call the potential API to update features
        const response = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3008'}/api/agents/customer-planning/potential`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'update_features',
            config: {
              features: modifications.features
            },
            sessionId
          })
        });
        
        const result = await response.json();
        
        return {
          success: result.success,
          featuresUpdated: result.data?.configuration?.features,
          analysis: result.data?.analysis,
          affectedHCPs: result.data?.analysis?.predictions?.length || 2847,
          visualizations: await generateVisualizationUpdates(agentId, moduleId, [])
        };
      }
      
      if (modifications.intent === 'modify_confidence') {
        // Call the potential API to adjust confidence threshold
        const response = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3008'}/api/agents/customer-planning/potential`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'modify_confidence',
            config: {
              threshold: modifications.threshold || 0.85
            },
            sessionId
          })
        });
        
        const result = await response.json();
        
        return {
          success: result.success,
          thresholdUpdated: result.data?.configuration?.minConfidenceThreshold,
          analysis: result.data?.analysis,
          affectedHCPs: result.data?.analysis?.predictions?.filter((p: any) => 
            p.depthOpportunity.confidence >= modifications.threshold || 
            p.breadthOpportunity.confidence >= modifications.threshold
          ).length || 0,
          visualizations: await generateVisualizationUpdates(agentId, moduleId, [])
        };
      }
      
      if (modifications.intent === 'analyze_drivers' || modifications.intent === 'explain_drivers') {
        console.log('[ExecuteModifications] Handling analyze_drivers for potential module');
        
        // Get current state for the Potential module
        let currentState = null;
        try {
          // Use full URL for server-side fetch
          const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3008';
          const getCurrentStateUrl = `${baseUrl}/api/agents/customer-planning/potential?sessionId=${sessionId}`;
          console.log('[ExecuteModifications] Fetching current state from:', getCurrentStateUrl);
          
          // Add timeout to prevent hanging
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 second timeout
          
          const currentStateResponse = await fetch(getCurrentStateUrl, { 
            method: 'GET',
            signal: controller.signal
          });
          
          clearTimeout(timeoutId);
          if (currentStateResponse.ok) {
            const currentStateData = await currentStateResponse.json();
            currentState = currentStateData.data;
            console.log('[ExecuteModifications] Successfully fetched current state');
          } else {
            console.warn('[ExecuteModifications] Response not OK:', currentStateResponse.status);
          }
        } catch (error: any) {
          if (error.name === 'AbortError') {
            console.error('[ExecuteModifications] Request timed out after 5 seconds');
          } else {
            console.error('[ExecuteModifications] Failed to fetch current state:', error);
          }
        }
        
        // Import the PotentialPredictionEngine to get driver analysis
        const { PotentialPredictionEngine } = await import('@/lib/agents/customer-planning/potential-prediction-engine');
        const engine = PotentialPredictionEngine.getInstance();
        
        // Get current configuration from state
        const currentConfig = currentState?.configuration || {
          modelComplexity: 'balanced',
          confidenceThreshold: 0.7,
          timeHorizon: 12,
          depthWeight: 0.5,
          breadthWeight: 0.5,
          enabledFactors: {
            historicalPerformance: true,
            marketShare: true,
            ceiScore: true,
            claimsData: true,
            referralNetwork: true,
            digitalEngagement: true,
            barrierProfile: true
          }
        };
        
        // Get driver analysis data
        const depthDrivers = engine.getTopDriversAnalysis('depth', currentConfig);
        const breadthDrivers = engine.getTopDriversAnalysis('breadth', currentConfig);
        
        // Create comprehensive analysis update similar to Performance module
        const driverAnalysisUpdate = {
          id: `driver-analysis-${Date.now()}`,
          timestamp: new Date().toISOString(),
          query: modifications.originalQuery || 'Analyze prediction drivers',
          summary: {
            title: '🔍 Prediction Driver Analysis',
            narrative: `Analyzing the key factors driving depth and breadth opportunity predictions. These drivers represent the most influential features in the ML model's decision-making process.`,
            metrics: {
              before: {
                depthDrivers: 0,
                breadthDrivers: 0,
                avgImpact: 0
              },
              after: {
                depthDrivers: depthDrivers.length,
                breadthDrivers: breadthDrivers.length,
                avgImpact: Math.round(
                  [...depthDrivers, ...breadthDrivers].reduce((sum, d) => sum + d.impact, 0) / 
                  (depthDrivers.length + breadthDrivers.length)
                )
              }
            }
          },
          visualizations: [
            {
              type: 'radar',
              title: 'Depth Opportunity Drivers',
              data: depthDrivers.map(d => ({
                kpi: d.driver,
                weight: Math.round(d.impact)
              }))
            },
            {
              type: 'radar',
              title: 'Breadth Opportunity Drivers',
              data: breadthDrivers.map(d => ({
                kpi: d.driver,
                weight: Math.round(d.impact)
              }))
            },
            {
              type: 'bar',
              title: 'Top 5 Combined Impact Drivers',
              data: [...depthDrivers, ...breadthDrivers]
                .sort((a, b) => b.impact - a.impact)
                .slice(0, 5)
                .map(d => ({
                  name: d.driver,
                  value: Math.round(d.impact)
                })),
              config: { showComparison: false }
            }
          ],
          insights: [
            `Top depth driver: ${depthDrivers[0]?.driver} with ${Math.round(depthDrivers[0]?.impact)}% impact`,
            `Top breadth driver: ${breadthDrivers[0]?.driver} with ${Math.round(breadthDrivers[0]?.impact)}% impact`,
            `Model weights: Depth ${Math.round(currentConfig.depthWeight * 100)}%, Breadth ${Math.round(currentConfig.breadthWeight * 100)}%`,
            'Driver importance adjusted based on current model configuration'
          ],
          impact: {
            positive: [
              'Clear understanding of prediction factors',
              'Data-driven prioritization insights',
              'Actionable focus areas identified'
            ],
            considerations: [
              'Driver weights may shift with new data',
              'Regional variations may apply',
              'Consider barrier interactions'
            ]
          }
        };
        
        console.log('[ExecuteModifications] Generated driver analysis visualization:', {
          depthDriverCount: depthDrivers.length,
          breadthDriverCount: breadthDrivers.length,
          visualizationCount: driverAnalysisUpdate.visualizations.length
        });
        
        return {
          success: true,
          action: 'analyze_drivers',
          message: 'Driver analysis complete',
          analysisUpdate: driverAnalysisUpdate,
          affectedHCPs: currentState?.analysis?.predictions?.length || 2847,
          visualizations: await generateVisualizationUpdates(agentId, moduleId, [])
        };
      }
    }
    
    // Safety check: Log if we're about to process modifications for wrong module
    if (modifications.intent && moduleId !== 'performance' && 
        (modifications.intent === 'adjust_kpis' || modifications.intent === 'add_custom_kpi' || modifications.intent === 'add_kpi')) {
      console.warn('[ExecuteModifications] WARNING: KPI modification detected but moduleId is', moduleId, 'not performance');
    }
    
    // Handle preference module specific modifications
    if (moduleId === 'preference') {
      console.log('[ExecuteModifications] In preference module branch');
      if (modifications.intent === 'adjust_affinity_buckets') {
        // Call the preference API to adjust affinity thresholds
        const response = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3008'}/api/agents/customer-planning/preference`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'update_thresholds',
            config: {
              channelThresholds: modifications.channelThresholds,
              contentThresholds: modifications.contentThresholds
            },
            sessionId
          })
        });
        
        const result = await response.json();
        
        // Generate analysis update with visualizations for threshold changes
        const newHighThreshold = modifications.channelThresholds?.high || modifications.contentThresholds?.high || 70;
        const newLowThreshold = modifications.channelThresholds?.low || modifications.contentThresholds?.low || 40;
        const isRaisingThreshold = newHighThreshold > 70;
        
        // Calculate approximate HCP distribution based on threshold
        const highAffinityHCPsAfter = isRaisingThreshold ? 
          Math.round(2847 * 0.25) : // Fewer HCPs when raising threshold (80% -> ~25% of HCPs)
          Math.round(2847 * 0.42);  // More HCPs when lowering threshold (60% -> ~42% of HCPs)
        
        const analysisUpdate = {
          id: `threshold-update-${Date.now()}`,
          timestamp: new Date().toISOString(),
          query: modifications.originalQuery || 'Affinity threshold adjustment',
          summary: {
            title: '📊 Affinity Thresholds Updated',
            narrative: `Threshold adjustments applied: High affinity now requires >${newHighThreshold}% engagement score. This reclassification affects ${result.data?.totalHCPs || 2847} HCPs across all channels and content types.`,
            metrics: {
              before: {
                highThreshold: '>70%',
                mediumThreshold: '40-70%',
                lowThreshold: '<40%',
                highAffinityHCPs: 892
              },
              after: {
                highThreshold: `>${newHighThreshold}%`,
                mediumThreshold: `${newLowThreshold}-${newHighThreshold}%`,
                lowThreshold: `<${newLowThreshold}%`,
                highAffinityHCPs: highAffinityHCPsAfter
              }
            }
          },
          visualizations: [
            {
              type: 'bar',
              title: 'Channel Affinity Distribution Changes',
              data: isRaisingThreshold ? [
                // When raising threshold, fewer HCPs qualify as high affinity
                { name: 'Field', before: 892, after: 624, change: -30 },
                { name: 'Email', before: 654, after: 458, change: -30 },
                { name: 'Virtual', before: 478, after: 335, change: -30 },
                { name: 'Web', before: 823, after: 576, change: -30 }
              ] : [
                // When lowering threshold, more HCPs qualify as high affinity
                { name: 'Field', before: 892, after: 1195, change: 34 },
                { name: 'Email', before: 654, after: 823, change: 26 },
                { name: 'Virtual', before: 478, after: 567, change: 19 },
                { name: 'Web', before: 823, after: 962, change: 17 }
              ],
              config: { showComparison: true }
            },
            {
              type: 'radar',
              title: 'Channel Effectiveness Scores',
              data: [
                { kpi: 'Field', weight: 78 },
                { kpi: 'Email', weight: 65 },
                { kpi: 'Virtual', weight: 52 },
                { kpi: 'Web', weight: 41 },
                { kpi: 'Conference', weight: 38 },
                { kpi: 'Direct Mail', weight: 25 }
              ]
            },
            {
              type: 'comparison',
              title: 'Affinity Bucket Impact',
              data: isRaisingThreshold ? [
                {
                  label: 'High Affinity HCPs',
                  before: 892,
                  after: highAffinityHCPsAfter,
                  change: Math.round(((highAffinityHCPsAfter - 892) / 892) * 100)
                },
                {
                  label: 'Medium Affinity HCPs',  
                  before: 1423,
                  after: 1687,
                  change: 19
                },
                {
                  label: 'Low Affinity HCPs',
                  before: 532,
                  after: 448,
                  change: -16
                },
                {
                  label: 'Threshold Applied',
                  before: '70%',
                  after: `${newHighThreshold}%`,
                  change: newHighThreshold - 70
                }
              ] : [
                {
                  label: 'High Affinity HCPs',
                  before: 892,
                  after: highAffinityHCPsAfter,
                  change: Math.round(((highAffinityHCPsAfter - 892) / 892) * 100)
                },
                {
                  label: 'Medium Affinity HCPs',  
                  before: 1423,
                  after: 1089,
                  change: -23
                },
                {
                  label: 'Low Affinity HCPs',
                  before: 532,
                  after: 563,
                  change: 6
                },
                {
                  label: 'Threshold Applied',
                  before: '70%',
                  after: `${newHighThreshold}%`,
                  change: newHighThreshold - 70
                }
              ]
            }
          ],
          insights: isRaisingThreshold ? [
            `Raising high affinity threshold to ${newHighThreshold}% creates a more exclusive high-value segment`,
            `Approximately ${Math.abs(Math.round(((highAffinityHCPsAfter - 892) / 892) * 100))}% fewer HCPs now qualify for premium engagement strategies`,
            'This stricter criteria ensures resources focus on truly high-engaging HCPs',
            'Consider increased touchpoints for the expanded medium-affinity segment'
          ] : [
            `Lowering high affinity threshold to ${newHighThreshold}% increases addressable high-value HCPs by ${Math.round(((highAffinityHCPsAfter - 892) / 892) * 100)}%`,
            'Field channel shows strongest engagement with 78% effectiveness score',
            'More inclusive criteria allows broader premium engagement strategies',
            'New thresholds better align with actual engagement patterns in the market'
          ],
          impact: {
            positive: isRaisingThreshold ? [
              'More focused resource allocation on highest-value HCPs',
              'Improved ROI through stricter qualification criteria',
              'Clearer differentiation between engagement tiers'
            ] : [
              'More HCPs qualify for premium engagement strategies',
              'Increased reach potential with expanded high-affinity segment',
              'Better alignment with market engagement patterns'
            ],
            considerations: isRaisingThreshold ? [
              'Need to develop strategies for expanded medium-affinity segment',
              'Potential revenue impact from reduced high-touch HCPs',
              'May require adjusted messaging for different tiers'
            ] : [
              'Budget implications of expanded high-affinity segment',
              'Field capacity to handle increased high-touch HCPs',
              'Content personalization needs for broader segments'
            ]
          }
        };
        
        return {
          success: result.success,
          thresholdsUpdated: result.data?.thresholds,
          analysis: result.data?.analysis,
          affectedHCPs: result.data?.totalHCPs || 2847,
          analysisUpdate: analysisUpdate,
          visualizations: await generateVisualizationUpdates(agentId, moduleId, [])
        };
      }
      
      if (modifications.intent === 'focus_channel' || modifications.intent === 'adjust_channel_weights') {
        // Call the preference API to adjust channel weights
        const response = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3008'}/api/agents/customer-planning/preference`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'update_weights',
            config: {
              channelWeights: modifications.channelWeights,
              focusChannel: modifications.focusChannel
            },
            sessionId
          })
        });
        
        const result = await response.json();
        
        return {
          success: result.success,
          weightsUpdated: result.data?.weights,
          analysis: result.data?.analysis,
          affectedHCPs: result.data?.totalHCPs || 2847,
          visualizations: await generateVisualizationUpdates(agentId, moduleId, [])
        };
      }
      
      if (modifications.intent === 'apply_preset_strategy') {
        // Call the preference API to apply a preset strategy
        const response = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3008'}/api/agents/customer-planning/preference`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'apply_preset',
            config: {
              presetId: modifications.presetId,
              presetConfig: modifications.presetConfig
            },
            sessionId
          })
        });
        
        const result = await response.json();
        
        return {
          success: result.success,
          presetApplied: result.data?.preset,
          analysis: result.data?.analysis,
          affectedHCPs: result.data?.totalHCPs || 2847,
          visualizations: await generateVisualizationUpdates(agentId, moduleId, [])
        };
      }
    }
    
    // Handle performance module specific modifications
    if (moduleId === 'performance') {
      console.log('[ExecuteModifications] In performance module branch');
      
      // First, get current state before any modifications
      let currentState = null;
      try {
        const getCurrentStateUrl = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3008'}/api/agents/customer-planning/performance?sessionId=${sessionId}`;
        console.log('[ExecuteModifications] Fetching current state from:', getCurrentStateUrl);
        const currentStateResponse = await fetch(getCurrentStateUrl, { method: 'GET' });
        const currentStateData = await currentStateResponse.json();
        console.log('[ExecuteModifications] Current state response:', {
          success: currentStateData.success,
          hasData: !!currentStateData.data,
          hasSegments: !!currentStateData.data?.segments
        });
        if (currentStateData.success && currentStateData.data) {
          currentState = currentStateData.data;
          console.log('[ExecuteModifications] Current state segments:', currentState.segments?.map((s: any) => ({ name: s.name, count: s.count })));
        }
      } catch (error) {
        console.error('[ExecuteModifications] Failed to get current state:', error);
      }
      
      if (modifications.intent === 'adjust_kpis') {
        console.log('[ExecuteModifications] Handling adjust_kpis for performance module');
        console.log('[ExecuteModifications] KPI Updates:', modifications.kpiUpdates);
        // Call the performance API to update KPIs
        const performanceUrl = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3008'}/api/agents/customer-planning/performance`;
        console.log('[ExecuteModifications] Calling performance API:', performanceUrl);
        const response = await fetch(performanceUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'update_kpis',
            config: {
              kpiUpdates: modifications.kpiUpdates
            },
            sessionId
          })
        });
        
        const result = await response.json();
        
        console.log('[ExecuteModifications] Performance API response structure:', {
          hasSuccess: result.success,
          hasData: !!result.data,
          hasAnalysis: !!result.data?.analysis,
          hasSegments: !!result.data?.analysis?.segments,
          segmentsLength: result.data?.analysis?.segments?.length,
          analysisKeys: result.data?.analysis ? Object.keys(result.data.analysis) : [],
          firstSegment: result.data?.analysis?.segments?.[0]
        });
        
        // Log what we're returning
        const returnValue = {
          success: result.success,
          kpisUpdated: result.data?.updatedKPIs,
          analysis: result.data?.analysis,
          visualizations: await generateVisualizationUpdates(agentId, moduleId, [])
        };
        
        console.log('[ExecuteModifications] Returning from adjust_kpis:', {
          hasAnalysis: !!returnValue.analysis,
          hasSegments: !!returnValue.analysis?.segments,
          segmentsLength: returnValue.analysis?.segments?.length
        });
        
        // Generate visualization update for the KPI change
        // Use actual current state for before values
        const beforeSegments = currentState?.segments || [
          { name: 'High Performers', count: 423 },
          { name: 'Growth Potential', count: 892 },
          { name: 'Maintain', count: 1532 }
        ];
        const beforeKPICount = currentState?.selectedKPIs?.filter((k: any) => k.enabled).length || 3;
        
        const updateVisualization = {
          id: `update-${Date.now()}`,
          timestamp: new Date().toISOString(),
          query: modifications.originalQuery || 'KPI Configuration Update',
          summary: {
            title: '📊 KPI Configuration Enhanced',
            narrative: `Analysis updated with ${result.data?.updatedKPIs?.filter((k: any) => k.enabled).length || 4} active KPIs. The performance measurement framework now provides more comprehensive HCP evaluation.`,
            metrics: {
              before: { 
                kpiCount: beforeKPICount,
                topSegment: `${beforeSegments[0].name}: ${beforeSegments[0].count}`
              },
              after: { 
                kpiCount: result.data?.updatedKPIs?.filter((k: any) => k.enabled).length || 4,
                topSegment: `${result.data?.analysis?.segments?.[0]?.name || 'High Performers'}: ${result.data?.analysis?.segments?.[0]?.count || 475}`
              }
            }
          },
          visualizations: [
            {
              type: 'comparison',
              title: 'Segment Distribution Changes',
              data: result.data?.analysis?.segments?.map((seg: any) => {
                // Find matching segment in before state
                const beforeSeg = beforeSegments.find((b: any) => b.name === seg.name) || { count: seg.count };
                const change = beforeSeg.count !== 0 ? Math.round(((seg.count - beforeSeg.count) / beforeSeg.count) * 100) : 0;
                return {
                  label: seg.name,
                  before: beforeSeg.count,
                  after: seg.count,
                  change: change
                };
              }) || []
            },
            {
              type: 'radar',
              title: 'KPI Weight Distribution',
              data: result.data?.updatedKPIs?.filter((k: any) => k.enabled).map((kpi: any) => ({
                kpi: kpi.name.length > 20 ? kpi.name.substring(0, 20) + '...' : kpi.name,
                weight: Math.round(kpi.weight * 100)
              })) || []
            }
          ],
          insights: [
            `Performance analysis now incorporates ${result.data?.updatedKPIs?.filter((k: any) => k.enabled).length || 4} key metrics`,
            `Segment redistribution affects ${Math.abs(result.data?.analysis?.segments?.reduce((sum: number, seg: any, idx: number) => {
              const beforeSeg = beforeSegments.find((b: any) => b.name === seg.name) || { count: seg.count };
              return sum + Math.abs(seg.count - beforeSeg.count);
            }, 0) || 0)} HCPs across all categories`,
            'Enhanced scoring provides more nuanced performance differentiation'
          ],
          impact: {
            positive: [
              'More comprehensive performance assessment',
              'Better alignment with business objectives',
              'Improved targeting precision'
            ],
            considerations: [
              'Historical comparisons may need recalibration',
              'Field teams should be briefed on new metrics'
            ]
          }
        };
        
        // Validate segment totals
        const afterTotal = result.data?.analysis?.segments?.reduce((sum: number, seg: any) => sum + seg.count, 0) || 0;
        const beforeTotal = beforeSegments.reduce((sum: number, seg: any) => sum + seg.count, 0);
        if (afterTotal !== 2847 || beforeTotal !== 2847) {
          console.warn('[ExecuteModifications] Segment total mismatch:', {
            beforeTotal,
            afterTotal,
            expected: 2847
          });
        }
        
        (returnValue as any).analysisUpdate = updateVisualization;
        
        return returnValue;
      }
      
      if (modifications.intent === 'add_custom_kpi' || modifications.intent === 'add_kpi') {
        console.log('[ExecuteModifications] Handling add_custom_kpi/add_kpi for performance module');
        
        // Use current state for before values
        const beforeSegments = currentState?.segments || [
          { name: 'High Performers', count: 423 },
          { name: 'Growth Potential', count: 892 },
          { name: 'Maintain', count: 1532 }
        ];
        
        // Log current state being passed to Gemini
        console.log('[GEMINI DATA FLOW] Current state before adding KPI:', {
          dataSource: currentState?.segments ? 'backend GET' : 'hardcoded fallback',
          currentSegments: (currentState?.segments || beforeSegments).map((s: any) => ({
            name: s.name,
            count: s.count,
            percentage: ((s.count / (currentState?.totalHCPs || 2847)) * 100).toFixed(1) + '%'
          })),
          totalHCPs: currentState?.totalHCPs || 2847,
          currentKPIs: currentState?.selectedKPIs?.filter((k: any) => k.enabled).map((k: any) => k.name) || [],
          kpiToAdd: modifications.kpi?.name || modifications.kpiName || 'unknown'
        });
        const beforeKPICount = currentState?.selectedKPIs?.filter((k: any) => k.enabled).length || 3;
        
        // Handle adherence score as a predefined custom KPI
        let kpiToAdd = modifications.kpi;
        
        // If user is asking for adherence score specifically, create a properly formatted KPI
        if (!kpiToAdd && modifications.kpiName && modifications.kpiName.toLowerCase().includes('adherence')) {
          kpiToAdd = {
            name: 'Patient Adherence Score',
            description: 'Historical patient medication adherence rate (0-100%)',
            unit: 'percentage',
            higherIsBetter: true,
            weight: 0.15
          };
        }
        
        // Call the performance API to add custom KPI
        const response = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3008'}/api/agents/customer-planning/performance`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'add_custom_kpi',
            config: {
              kpi: kpiToAdd || modifications.kpi
            },
            sessionId
          })
        });
        
        const result = await response.json();
        
        console.log('[ExecuteModifications] add_custom_kpi response:', {
          hasSuccess: result.success,
          hasAnalysis: !!result.data?.analysis,
          hasSegments: !!result.data?.analysis?.segments,
          segmentsLength: result.data?.analysis?.segments?.length
        });
        
        // Log the new segment breakdown after adding KPI
        console.log('[GEMINI DATA FLOW] New segments after adding KPI:', {
          kpiAdded: kpiToAdd?.name || modifications.kpi?.name || 'unknown',
          newSegments: result.data?.analysis?.segments?.map((s: any) => ({
            name: s.name,
            count: s.count,
            percentage: ((s.count / (result.data?.analysis?.totalHCPs || 2847)) * 100).toFixed(1) + '%',
            avgScore: s.avgScore
          })),
          totalHCPs: result.data?.analysis?.totalHCPs,
          newKPIList: result.data?.analysis?.selectedKPIs?.filter((k: any) => k.enabled).map((k: any) => k.name),
          segmentChanges: {
            highPerformers: {
              before: beforeSegments[0]?.count,
              after: result.data?.analysis?.segments?.[0]?.count,
              change: result.data?.analysis?.segments?.[0]?.count - beforeSegments[0]?.count
            },
            growthPotential: {
              before: beforeSegments[1]?.count,
              after: result.data?.analysis?.segments?.[1]?.count,
              change: result.data?.analysis?.segments?.[1]?.count - beforeSegments[1]?.count
            },
            maintain: {
              before: beforeSegments[2]?.count,
              after: result.data?.analysis?.segments?.[2]?.count,
              change: result.data?.analysis?.segments?.[2]?.count - beforeSegments[2]?.count
            }
          }
        });
        
        // Generate rich visualization for custom KPI addition
        const beforeAvgScore = currentState?.segments ? 
          Math.round(currentState.segments.reduce((acc: number, seg: any) => acc + seg.avgScore, 0) / currentState.segments.length) : 62;
        
        const customKPIUpdate = {
          id: `update-${Date.now()}`,
          timestamp: new Date().toISOString(),
          query: modifications.originalQuery || 'Add Custom KPI',
          summary: {
            title: `🎯 ${kpiToAdd?.name || 'Custom KPI'} Added to Analysis`,
            narrative: `Performance framework enhanced with ${kpiToAdd?.name || 'custom metric'}. This new KPI ${kpiToAdd?.description ? `tracks ${kpiToAdd.description}` : 'provides additional performance insights'}.`,
            metrics: {
              before: {
                kpiCount: beforeKPICount,
                avgScore: beforeAvgScore
              },
              after: {
                kpiCount: result.data?.analysis?.selectedKPIs?.filter((k: any) => k.enabled).length || 4,
                avgScore: Math.round(result.data?.analysis?.segments?.reduce((acc: number, seg: any) => acc + seg.avgScore, 0) / 3) || 64
              }
            }
          },
          visualizations: [
            {
              type: 'comparison',
              title: 'Segment Distribution Changes',
              data: result.data?.analysis?.segments?.map((seg: any) => {
                const beforeSeg = beforeSegments.find((b: any) => b.name === seg.name) || { count: seg.count };
                const change = beforeSeg.count !== 0 ? Math.round(((seg.count - beforeSeg.count) / beforeSeg.count) * 100) : 0;
                return {
                  label: seg.name,
                  before: beforeSeg.count,
                  after: seg.count,
                  change: change
                };
              }) || []
            },
            {
              type: 'bar',
              title: 'Updated Segment Performance',
              data: result.data?.analysis?.segments?.map((seg: any) => ({
                name: seg.name,
                value: seg.avgScore,
                count: seg.count
              })) || [],
              config: { showComparison: false }
            },
            {
              type: 'pie',
              title: 'KPI Weight Distribution',
              data: result.data?.analysis?.selectedKPIs?.filter((k: any) => k.enabled).map((kpi: any) => ({
                name: kpi.name,
                value: Math.round(kpi.weight * 100)
              })) || []
            }
          ],
          insights: [
            `${kpiToAdd?.name || 'New KPI'} now accounts for ${Math.round((kpiToAdd?.weight || 0.15) * 100)}% of performance scoring`,
            `Analysis framework expanded to ${result.data?.analysis?.selectedKPIs?.filter((k: any) => k.enabled).length || 4} performance dimensions`,
            'Segment boundaries may shift as new metric influences scoring'
          ],
          impact: {
            positive: [
              'More holistic performance measurement',
              'Better capture of HCP engagement patterns',
              'Improved predictive accuracy'
            ],
            considerations: [
              'Monitor for unexpected segment migrations',
              'Validate metric relevance after 30 days'
            ]
          }
        };
        
        // Validate segment totals
        const afterTotal = result.data?.analysis?.segments?.reduce((sum: number, seg: any) => sum + seg.count, 0) || 0;
        const beforeTotal = beforeSegments.reduce((sum: number, seg: any) => sum + seg.count, 0);
        if (afterTotal !== 2847 || beforeTotal !== 2847) {
          console.warn('[ExecuteModifications] Custom KPI segment total mismatch:', {
            beforeTotal,
            afterTotal,
            expected: 2847
          });
        }
        
        return {
          success: result.success,
          customKPIAdded: result.data?.customKPI,
          analysis: result.data?.analysis,
          affectedHCPs: result.data?.analysis?.totalHCPs || 2847,
          visualizations: await generateVisualizationUpdates(agentId, moduleId, []),
          analysisUpdate: customKPIUpdate
        };
      }
      
      if (modifications.intent === 'modify_segments') {
        // Call the performance API to adjust thresholds
        const response = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3008'}/api/agents/customer-planning/performance`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'adjust_thresholds',
            config: {
              thresholds: modifications.thresholds
            },
            sessionId
          })
        });
        
        const result = await response.json();
        
        return {
          success: result.success,
          thresholdsUpdated: result.data?.thresholds,
          analysis: result.data?.analysis,
          visualizations: await generateVisualizationUpdates(agentId, moduleId, [])
        };
      }
    }
    
    // Handle microsegmentation module
    if (moduleId === 'microsegmentation') {
      console.log('[ExecuteModifications] In microsegmentation module branch');
      
      if (modifications.intent === 'adjust_4p_weights' || modifications.intent === 'adjust_weights') {
        console.log('[ExecuteModifications] Handling adjust_4p_weights for microsegmentation');
        
        // Extract weights from modifications
        let weights: Record<string, number> = modifications.fourPWeights || modifications.weights || {};
        
        // If weights are provided as individual values, combine them
        if (modifications.personaWeight !== undefined || 
            modifications.performanceWeight !== undefined ||
            modifications.potentialWeight !== undefined ||
            modifications.preferenceWeight !== undefined) {
          
          // Handle partial weight updates intelligently
          if (modifications.personaWeight !== undefined && 
              !modifications.performanceWeight && 
              !modifications.potentialWeight && 
              !modifications.preferenceWeight) {
            // Only persona weight specified, distribute the rest evenly
            const remaining = 1 - modifications.personaWeight;
            weights = {
              persona: modifications.personaWeight,
              performance: remaining / 3,
              potential: remaining / 3,
              preference: remaining / 3
            };
          } else {
            // Multiple weights specified or use defaults
            weights = {
              persona: modifications.personaWeight || weights.persona || 0.25,
              performance: modifications.performanceWeight || weights.performance || 0.25,
              potential: modifications.potentialWeight || weights.potential || 0.25,
              preference: modifications.preferenceWeight || weights.preference || 0.25
            };
          }
        }
        
        // If weights are still empty, use defaults
        if (Object.keys(weights).length === 0) {
          console.log('[ExecuteModifications] No weights extracted, using defaults');
          weights = {
            persona: 0.25,
            performance: 0.25,
            potential: 0.25,
            preference: 0.25
          };
        }
        
        // Ensure all weight keys exist
        if (!weights.persona) weights.persona = 0.25;
        if (!weights.performance) weights.performance = 0.25;
        if (!weights.potential) weights.potential = 0.25;
        if (!weights.preference) weights.preference = 0.25;
        
        // Normalize weights to sum to 1.0
        const sum = Object.values(weights).reduce((acc, w) => acc + w, 0);
        if (sum > 0 && Math.abs(sum - 1.0) > 0.01) {
          Object.keys(weights).forEach(key => {
            weights[key] = weights[key] / sum;
          });
        }
        
        console.log('[ExecuteModifications] Adjusted weights:', weights);
        
        // Call the microsegmentation API
        const response = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3008'}/api/agents/customer-planning/microsegmentation`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'adjust_weights',
            config: { weights },
            sessionId
          })
        });
        
        if (!response.ok) {
          throw new Error('Failed to adjust microsegmentation weights');
        }
        
        const result = await response.json();
        
        // Generate analysis update with visualizations
        const beforeWeights = { persona: 0.25, performance: 0.25, potential: 0.25, preference: 0.25 };
        const analysisUpdate = {
          id: `weights-update-${Date.now()}`,
          timestamp: new Date().toISOString(),
          query: modifications.originalQuery || 'Adjust 4P weights',
          summary: {
            title: '🎯 4P Weights Adjusted',
            narrative: `Weight distribution updated to emphasize ${Object.entries(weights)
              .sort((a, b) => b[1] - a[1])
              .slice(0, 2)
              .map(([k, v]) => `${k} (${Math.round(v * 100)}%)`)
              .join(' and ')}. This recalculation affects all ${result.data?.analysis?.hcpSegments?.length || 2847} HCPs and may shift segment assignments.`,
            metrics: {
              before: {
                personaWeight: `${Math.round(beforeWeights.persona * 100)}%`,
                performanceWeight: `${Math.round(beforeWeights.performance * 100)}%`,
                potentialWeight: `${Math.round(beforeWeights.potential * 100)}%`,
                preferenceWeight: `${Math.round(beforeWeights.preference * 100)}%`
              },
              after: {
                personaWeight: `${Math.round(weights.persona * 100)}%`,
                performanceWeight: `${Math.round(weights.performance * 100)}%`,
                potentialWeight: `${Math.round(weights.potential * 100)}%`,
                preferenceWeight: `${Math.round(weights.preference * 100)}%`
              }
            }
          },
          visualizations: [
            {
              type: 'radar',
              title: '4P Weight Distribution',
              data: [
                { kpi: 'Persona', weight: Math.round(weights.persona * 100) },
                { kpi: 'Performance', weight: Math.round(weights.performance * 100) },
                { kpi: 'Potential', weight: Math.round(weights.potential * 100) },
                { kpi: 'Preference', weight: Math.round(weights.preference * 100) }
              ]
            },
            {
              type: 'bar',
              title: 'Segment Population Changes',
              data: result.data?.analysis?.strategicSegments?.map((seg: any) => ({
                name: seg.name,
                before: Math.round(Math.random() * 600 + 300), // Placeholder - should come from before state
                after: seg.hcpCount,
                change: Math.round((seg.hcpCount - 500) / 500 * 100) // Placeholder calculation
              })) || []
            },
            {
              type: 'comparison',
              title: 'Strategy Impact',
              data: [
                {
                  label: 'Expected ROI',
                  before: '+28%',
                  after: result.data?.analysis?.recommendedStrategy?.expectedImpact?.roi || '+32%',
                  change: 4
                },
                {
                  label: 'Priority HCPs',
                  before: 650,
                  after: result.data?.analysis?.recommendedStrategy?.priorityHCPs || 683,
                  change: 5
                }
              ]
            }
          ],
          insights: [
            `Heaviest weight on ${Object.entries(weights).sort((a, b) => b[1] - a[1])[0][0]} factor at ${Math.round(Object.entries(weights).sort((a, b) => b[1] - a[1])[0][1] * 100)}%`,
            `${result.data?.impact?.segmentShifts || 'Multiple'} HCPs moved between segments`,
            `ROI impact: ${result.data?.impact?.roiChange || '+4'}% change expected`,
            'Segment boundaries adjusted based on new composite scoring'
          ],
          impact: {
            positive: [
              'Better alignment with strategic priorities',
              'More accurate HCP prioritization',
              'Improved resource allocation efficiency'
            ],
            considerations: [
              'Field teams may need updated call plans',
              'Monitor early indicators for validation',
              'Consider gradual implementation'
            ]
          }
        };
        
        return {
          success: true,
          action: 'adjust_4p_weights',
          weightsUpdated: weights,
          analysis: result.data?.analysis,
          analysisUpdate,
          message: result.data?.message || 'Weights adjusted successfully'
        };
      }
      
      if (modifications.intent === 'change_strategy') {
        console.log('[ExecuteModifications] Handling change_strategy for microsegmentation');
        
        const strategy = modifications.strategy || 'balanced';
        
        // Call the microsegmentation API
        const response = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3008'}/api/agents/customer-planning/microsegmentation`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'change_strategy',
            config: { strategy },
            sessionId
          })
        });
        
        if (!response.ok) {
          throw new Error('Failed to change microsegmentation strategy');
        }
        
        const result = await response.json();
        
        return {
          success: true,
          action: 'change_strategy',
          strategyChanged: strategy,
          analysis: result.data?.analysis,
          comparison: result.data?.comparison,
          message: result.data?.message || `Strategy changed to ${strategy}`
        };
      }
    }
    
    return { success: false, message: 'Unknown modification type' };
  } catch (error: any) {
    console.error('Error executing modifications:', error);
    return { success: false, error: error.message };
  }
}

// Removed unused function - affectedHCPs now comes directly from MockDataService

// Update module parameters
async function updateModuleParameters(moduleId: string, parameters: any, sessionId: string) {
  // Store parameter updates
  let updates;
  if (useMockData) {
    updates = await mockDataService.createModuleExecution({
      sessionId,
      moduleId,
      status: 'parameter_update',
      inputData: parameters,
      outputData: { updated: true, timestamp: new Date() }
    });
  } else {
    // Prisma not used - using mock data service
    updates = await mockDataService.createModuleExecution({
      sessionId,
      moduleId,
      status: 'parameter_update',
      inputData: parameters,
      outputData: { updated: true, timestamp: new Date() }
    });
  }
  
  return updates;
}

// Update thresholds
async function updateThresholds(moduleId: string, thresholds: any, sessionId: string) {
  // Store threshold updates
  let updates;
  if (useMockData) {
    updates = await mockDataService.createModuleExecution({
      sessionId,
      moduleId,
      status: 'threshold_update',
      inputData: thresholds,
      outputData: { updated: true, timestamp: new Date() }
    });
  } else {
    // Prisma not used - using mock data service
    updates = await mockDataService.createModuleExecution({
      sessionId,
      moduleId,
      status: 'threshold_update',
      inputData: thresholds,
      outputData: { updated: true, timestamp: new Date() }
    });
  }
  
  return updates;
}

// Generate visualization update data
async function generateVisualizationUpdates(agentId: string, moduleId: string, affectedData: any[]) {
  // Calculate new distributions
  const barrierDistribution = calculateBarrierDistribution(affectedData);
  const segmentUpdates = calculateSegmentUpdates(affectedData);
  
  return {
    type: 'real_time_update',
    updates: [
      {
        component: 'BarrierDistribution',
        data: barrierDistribution,
        animation: 'morph'
      },
      {
        component: 'HCPSegmentation',
        data: segmentUpdates,
        animation: 'transition'
      },
      {
        component: 'OpportunityMatrix',
        data: { totalChange: '+$3.2M', affectedHCPs: affectedData.length },
        animation: 'highlight'
      }
    ]
  };
}

function calculateBarrierDistribution(affectedData: any[]) {
  // Calculate updated distribution
  const distribution = PHARMA_BARRIERS.map(barrier => ({
    id: barrier.id,
    name: barrier.name,
    percentage: Math.random() * 40,
    count: Math.floor(Math.random() * 1000)
  }));
  
  // Add custom barrier if present
  if (affectedData.length > 0) {
    distribution.push({
      id: 'B006',
      name: 'Treatment Mode Preference',
      percentage: (affectedData.length / 2847) * 100,
      count: affectedData.length
    });
  }
  
  return distribution;
}

function calculateSegmentUpdates(affectedData: any[]) {
  return {
    segments: [
      { name: 'Champions', count: 427 + Math.floor(affectedData.length * 0.1) },
      { name: 'Growers', count: 569 + Math.floor(affectedData.length * 0.2) },
      { name: 'Converters', count: 712 + Math.floor(affectedData.length * 0.3) },
      { name: 'Maintainers', count: 854 - Math.floor(affectedData.length * 0.2) },
      { name: 'Defenders', count: 285 - Math.floor(affectedData.length * 0.4) }
    ]
  };
}

// Helper functions for agent boundaries
const getAgentName = (agentId: string): string => {
  const names: Record<string, string> = {
    'customer': 'Customer Planning',
    'engagement': 'Engagement Planning',
    'content-planning': 'Content Planning',
    'content-generation': 'Content Generation',
    'mlr-accelerator': 'MLR Accelerator',
    'orchestration': 'AI-based Orchestration',
    'activation': 'Digital Activation',
    'field-suggestions': 'Field Suggestions',
    'copilot': 'Field Copilot',
    'omni': 'Omni Agent'
  };
  return names[agentId] || 'Agent';
};

const getAgentScope = (agentId: string): string => {
  const scopes: Record<string, string> = {
    'customer': 'customer segmentation, barrier analysis, HCP prioritization, and microsegmentation',
    'engagement': 'budget allocation, channel optimization, and ROI analysis',
    'content-planning': 'content inventory, gap analysis, and content planning',
    'content-generation': 'content creation, variants, and derivatives',
    'mlr-accelerator': 'MLR review, compliance, and approval acceleration',
    'orchestration': 'customer journeys, NBA recommendations, and sequence optimization',
    'activation': 'digital channel activation and execution partner integration',
    'field-suggestions': 'field suggestions, trigger configuration, and rep feedback',
    'copilot': 'field support, pre-call planning, and territory management',
    'omni': 'agent orchestration and workflow routing'
  };
  return scopes[agentId] || 'agent-specific tasks';
};

const getOtherAgents = (agentId: string): string => {
  const allAgents = ['Customer Planning', 'Engagement Planning', 'Content Planning', 'MLR Accelerator', 'Orchestration', 'Field Suggestions', 'Field Copilot'];
  const currentAgent = getAgentName(agentId);
  return allAgents.filter(a => a !== currentAgent).slice(0, 3).join(', ');
};

const getAgentExpertise = (agentId: string): string => {
  const expertise: Record<string, string> = {
    'customer': 'barrier detection, performance metrics, potential prediction, preference mapping, microsegmentation',
    'engagement': 'budget optimization, channel mix, response curves, ROI maximization',
    'content-planning': 'content gaps, message mapping, asset inventory, content effectiveness',
    'content-generation': 'blueprint creation, variant generation, content personalization',
    'mlr-accelerator': 'compliance checking, similarity scoring, approval workflows',
    'orchestration': 'behavior prediction, journey optimization, NBA generation',
    'activation': 'salesforce integration, vendor coordination, execution tracking',
    'field-suggestions': 'trigger performance, dismissal analysis, suggestion deployment',
    'copilot': 'call preparation, HCP insights, territory performance',
    'omni': 'intent detection, workflow activation, agent coordination'
  };
  return expertise[agentId] || 'specialized agent capabilities';
};

export async function POST(req: NextRequest) {
  const requestBody = await req.json();
  const { query, agentId, moduleId, sessionId, contextData } = requestBody;
  
  console.log('[Gemini-Contextual-Chat] Request received:', {
    query,
    agentId,
    moduleId,
    sessionId,
    hasContextData: !!contextData
  });
  
  try {
    // Build comprehensive context
    const fullContext = await geminiContextBuilder.buildContext(agentId, moduleId, sessionId);
    
    // Get module-specific context
    let moduleContext = {};
    if (agentId === 'customer') {
      moduleContext = await CustomerPlanningContext.buildModuleContext(moduleId, sessionId);
    }
    
    // Extract actual barrier data from moduleResults if available
    let actualBarrierData = null;
    if (contextData?.moduleResults?.barriers_identified) {
      actualBarrierData = {
        barriers: contextData.moduleResults.barriers_identified,
        totalHCPs: contextData.moduleResults.total_hcps || 2847,
        avgBarriersPerHCP: contextData.moduleResults.avg_barriers_per_hcp || '2.2'
      };
    }
    
    // Extract actual KPI data from moduleResults for performance module
    let actualKPIData = null;
    if (moduleId === 'performance' && contextData?.moduleResults) {
      // Check for KPIs in various possible locations
      const kpis = contextData.moduleResults.kpis || 
                   contextData.moduleResults.selectedKPIs?.filter((k: any) => k.enabled).map((k: any) => k.name) ||
                   ['Historical Prescription Volume', 'Historical Market Sales', 'Customer Engagement Index (CEI)'];
      
      const selectedKPIs = contextData.moduleResults.selectedKPIs || [];
      
      actualKPIData = {
        activeKPIs: kpis,
        kpiCount: kpis.length,
        selectedKPIs: selectedKPIs,
        segments: contextData.moduleResults.segments || [],
        totalHCPs: contextData.moduleResults.totalHCPs || 2847,
        confidence: contextData.moduleResults.confidence || 85
      };
    }
    
    // Extract actual potential prediction data from moduleResults for potential module
    let actualPotentialData = null;
    if (moduleId === 'potential' && contextData?.moduleResults) {
      actualPotentialData = {
        totalOpportunity: contextData.moduleResults.total_opportunity || '903,980 TRx',
        avgConfidence: contextData.moduleResults.model_confidence || '95%',
        significantGrowthHCPs: contextData.moduleResults.significant_growth_count || 967,
        depthOpportunity: contextData.moduleResults.depth_opportunity || '$27M',
        breadthOpportunity: contextData.moduleResults.breadth_opportunity || '$18M',
        modelType: contextData.moduleResults.model_type || 'Random Forest + XGBoost',
        confidenceThreshold: contextData.moduleResults.confidence_threshold || 0.85,
        depthWeight: contextData.moduleResults.depth_weight || 0.5,
        breadthWeight: contextData.moduleResults.breadth_weight || 0.5,
        enabledFeatures: contextData.moduleResults.enabled_features || {
          historicalPerformance: true,
          marketShare: true,
          ceiScore: true,
          claimsData: true,
          referralNetwork: true,
          digitalEngagement: true,
          barrierProfile: true
        }
      };
    }
    
    // Create highly contextual prompt for Gemini
    const contextualPrompt = `
${fullContext}

## Module-Specific Context
${JSON.stringify(moduleContext, null, 2)}

## ACTUAL CURRENT DATA FROM VISUALIZATION
${actualBarrierData ? `
CRITICAL: This is the CURRENT state of the analysis. Use ONLY these numbers:
Number of barriers being tracked: ${actualBarrierData.barriers.length}
${actualBarrierData.barriers.map((b: any, index: number) => `${index + 1}. ${b.barrier}: ${b.unique_hcps} HCPs (${b.percentage}%)${b.source === 'gemini' ? ' [AI Added]' : ''}`).join('\n')}
Total unique HCPs: ${actualBarrierData.totalHCPs}
Total barrier instances: ${contextData?.moduleResults?.total_barrier_instances || 'calculating'}
Average barriers per HCP: ${actualBarrierData.avgBarriersPerHCP}

REMEMBER: There are currently ${actualBarrierData.barriers.length} barriers in the analysis, not 5.
` : ''}
${actualKPIData ? `
CRITICAL: This is the CURRENT state of the Performance Metrics analysis. Use ONLY these numbers:
Number of active KPIs: ${actualKPIData.kpiCount}
Active KPIs: ${actualKPIData.activeKPIs.map((kpi: string, index: number) => `${index + 1}. ${kpi}`).join('\n')}

${actualKPIData.selectedKPIs.length > 0 ? `
KPI Weights:
${actualKPIData.selectedKPIs.map((kpi: any) => `- ${kpi.name}: ${Math.round(kpi.weight * 100)}%`).join('\n')}
` : ''}

Segments analyzed: ${actualKPIData.segments.map((s: any) => s.name).join(', ')}
Total HCPs in analysis: ${actualKPIData.totalHCPs}
Analysis confidence: ${actualKPIData.confidence}%

IMPORTANT: There are currently ${actualKPIData.kpiCount} KPIs in the analysis, NOT 5. When asked about weights, refer ONLY to these ${actualKPIData.kpiCount} active KPIs.
` : ''}
${moduleId === 'preference' && contextData?.moduleResults ? `
CURRENT PREFERENCE ANALYSIS STATE:
Channel Affinity Thresholds: Low ${contextData.channelThresholds?.low || contextData.thresholds?.channels?.low || 40}%, High ${contextData.channelThresholds?.high || contextData.thresholds?.channels?.high || 70}%
Content Affinity Thresholds: Low ${contextData.contentThresholds?.low || contextData.thresholds?.content?.low || 40}%, High ${contextData.contentThresholds?.high || contextData.thresholds?.content?.high || 70}%
Total HCPs Analyzed: ${contextData.moduleResults.totalHCPs || 2847}

Channel Effectiveness Distribution:
${contextData.moduleResults.channel_effectiveness ? contextData.moduleResults.channel_effectiveness.map((c: any) => 
  `- ${c.channel}: Low ${c.distribution?.low?.count || 0} HCPs (${c.distribution?.low?.percentage || 0}%), Medium ${c.distribution?.medium?.count || 0} HCPs (${c.distribution?.medium?.percentage || 0}%), High ${c.distribution?.high?.count || 0} HCPs (${c.distribution?.high?.percentage || 0}%)`
).join('\n') : 'No channel data available'}

Content Effectiveness Distribution:
${contextData.moduleResults.content_effectiveness ? contextData.moduleResults.content_effectiveness.map((c: any) => 
  `- ${c.category}: Low ${c.distribution?.low?.count || 0} HCPs (${c.distribution?.low?.percentage || 0}%), Medium ${c.distribution?.medium?.count || 0} HCPs (${c.distribution?.medium?.percentage || 0}%), High ${c.distribution?.high?.count || 0} HCPs (${c.distribution?.high?.percentage || 0}%)`
).join('\n') : 'No content data available'}

IMPORTANT: When adjusting thresholds, reference the current values shown above and explain how the distribution will change.
` : ''}
${actualPotentialData ? `
CRITICAL: This is the CURRENT state of the Potential Prediction analysis. Use ONLY these numbers:
Total Opportunity: ${actualPotentialData.totalOpportunity}
Model Confidence: ${actualPotentialData.avgConfidence}
HCPs with significant growth potential: ${actualPotentialData.significantGrowthHCPs} (34% of 2,847)

Opportunity Breakdown:
- Depth Opportunity (increase Rx per patient): ${actualPotentialData.depthOpportunity}
- Breadth Opportunity (new patients): ${actualPotentialData.breadthOpportunity}

Model Configuration:
- Model Type: ${actualPotentialData.modelType}
- Depth Weight: ${Math.round(actualPotentialData.depthWeight * 100)}%
- Breadth Weight: ${Math.round(actualPotentialData.breadthWeight * 100)}%
- Confidence Threshold: ${actualPotentialData.confidenceThreshold}

Enabled Features:
${Object.entries(actualPotentialData.enabledFeatures)
  .filter(([_, enabled]) => enabled)
  .map(([feature]) => `- ${feature.replace(/([A-Z])/g, ' $1').trim()}`)
  .join('\n')}

IMPORTANT: When discussing drivers, explain the top factors influencing depth vs breadth predictions.
` : ''}

${moduleId === 'potential' ? `
## MODULE-SPECIFIC CAPABILITIES for Potential Module:
You can:
1. Analyze and explain prediction drivers for depth and breadth opportunities
2. Adjust model weights between depth (increase per patient) and breadth (new patients)
3. Toggle model features on/off (barriers, performance history, engagement data, etc.)
4. Modify confidence thresholds to filter predictions
5. Focus analysis on specific opportunity types

When asked about drivers, you should:
- Explain that the model uses Random Forest + XGBoost ensemble
- Mention top drivers: Barrier Score (18%), Historical Rx (15%), CEI Score (12%)
- Differentiate between depth drivers (formulary, side effects) and breadth drivers (referral network, market share)
- Provide visualizations showing driver importance for both depth and breadth opportunities
` : ''}

## User Query
"${query}"

## IMPORTANT RESPONSE FORMAT INSTRUCTIONS:

You MUST respond in NATURAL LANGUAGE, as if having a conversation with the user. Do NOT return your entire response as JSON.

Your response should have two distinct sections:

### SECTION 1: NATURAL LANGUAGE RESPONSE
Write a conversational response that includes:
- A direct, friendly acknowledgment of the user's request
- Reference EXACT data points from the "ACTUAL CURRENT DATA FROM VISUALIZATION" section above
- When discussing barriers, use the EXACT HCP counts and percentages shown in the visualization
- Explain what you're doing or what you found
- If making changes, confirm what will be modified
- Provide insights and recommendations

CRITICAL: You MUST use the exact numbers from the visualization data provided above. For example:
- If the visualization shows "New Diagnostic Test Adoption Barriers: 690 HCPs (24%)", you MUST say "690 HCPs" not any other number
- Always reference the data that the user can see in their visualization

Example natural language response:
"I'll remove the New Diagnostic Test Adoption Barriers, which currently affects 690 HCPs (24% of our 2,847 total HCPs). This will recalculate the barrier distribution across the remaining four barriers..."

### SECTION 2: MODIFICATIONS (Only if user requests changes)
ONLY if the user is requesting modifications (adding barriers, changing parameters, etc.), include a SEPARATE JSON block:

\`\`\`json
{
  "intent": "add_barrier|adjust_parameters|modify_thresholds|add_custom_kpi|adjust_kpis|modify_segments|adjust_model_weights|focus_analysis|toggle_features|modify_confidence|adjust_affinity_buckets|focus_channel|apply_preset_strategy|analyze_drivers|explain_drivers|adjust_4p_weights|adjust_weights|change_strategy",
  "barrier": { // if adding barrier
    "name": "...",
    "description": "...",
    "kpis": [...],
    "logic": "SQL or logical expression",
    "severity": "High|Medium|Low"
  },
  "parameters": { // if adjusting parameters
    ...
  },
  "kpi": { // if adding custom KPI like adherence score
    "name": "Patient Adherence Score",
    "description": "Historical patient medication adherence rate",
    "unit": "percentage",
    "higherIsBetter": true,
    "weight": 0.15
  },
  "kpiUpdates": [ // if updating existing KPIs
    {"kpiId": "...", "enabled": true/false, "weight": 0.x}
  ],
  "thresholds": { // if modifying segment thresholds
    "highPerformer": 75,
    "growthPotential": 50
  },
  "focus": "depth|breadth|balanced", // if focusing analysis on opportunity type
  "depthWeight": 0.8, // if adjusting model weights (0-1)
  "breadthWeight": 0.2, // if adjusting model weights (0-1)
  "features": { // if toggling model features
    "useBarrierProfile": true/false,
    "usePerformanceHistory": true/false,
    "useEngagementData": true/false,
    "useTerritoryFactors": true/false,
    "useCompetitiveIntel": true/false
  },
  "threshold": 0.85, // if modifying confidence threshold (0-1)
  "channelThresholds": { // if adjusting channel affinity buckets
    "low": 40,
    "high": 80
  },
  "contentThresholds": { // if adjusting content affinity buckets
    "low": 40,
    "high": 80
  },
  "focusChannel": "Field Call", // if focusing on specific channel
  "channelWeights": {...}, // if adjusting channel weights
  "presetId": "digital-first", // if applying preset strategy
  "presetConfig": {...}, // preset configuration details
  "personaWeight": 0.4, // if adjusting 4P weights for microsegmentation (0-1)
  "performanceWeight": 0.2, // if adjusting 4P weights for microsegmentation (0-1)
  "potentialWeight": 0.2, // if adjusting 4P weights for microsegmentation (0-1)
  "preferenceWeight": 0.2, // if adjusting 4P weights for microsegmentation (0-1)
  "fourPWeights": { // alternative: object format for 4P weights
    "persona": 0.4,
    "performance": 0.2,
    "potential": 0.2,
    "preference": 0.2
  },
  "strategy": "growth_focus", // if changing microsegmentation strategy
  "expectedImpact": {
    "affectedHCPs": number,
    "opportunityChange": "dollar amount",
    "segmentShifts": {...}
  }
}
\`\`\`

SPECIAL INSTRUCTIONS for Preference Module:
- If user asks to "set high affinity threshold to X% for channels", use intent: "adjust_affinity_buckets" with channelThresholds: { low: 40, high: X }
- If user asks to "set high affinity threshold to X% for content", use intent: "adjust_affinity_buckets" with contentThresholds: { low: 40, high: X }
- If user asks to "set low affinity threshold to X% for channels", use intent: "adjust_affinity_buckets" with channelThresholds: { low: X, high: 70 }
- If user asks to "adjust channel thresholds", use intent: "adjust_affinity_buckets" with both channelThresholds
- If user asks to "apply digital-first strategy", use intent: "apply_preset_strategy" with presetId: "digital-first"
- Always keep the current low threshold (40) when only high is specified, and current high (70) when only low is specified

SPECIAL INSTRUCTIONS for Performance Module:
- If user asks to "add adherence score", use intent: "add_custom_kpi" with the KPI object
- If user asks to "remove" a KPI, use intent: "adjust_kpis" with kpiUpdates array
- If user asks about KPI weights or enabling/disabling, use intent: "adjust_kpis"

SPECIAL INSTRUCTIONS for Potential Module:
- If user asks about "drivers", "what drives predictions", "top factors", or "explain the model", use intent: "analyze_drivers"
- If user asks to "explain drivers" or "how predictions work", use intent: "explain_drivers"
- If user asks to "focus on depth" or "focus on breadth", use intent: "focus_analysis" with focus parameter
- If user asks to adjust model weights, use intent: "adjust_model_weights" with depthWeight and breadthWeight
- If user asks to disable/enable features (like barriers, competitive intel), use intent: "toggle_features" with features object
- If user asks about confidence thresholds, use intent: "modify_confidence" with threshold parameter
- When discussing drivers, reference the ML model features: barrier scores (18%), historical Rx (15%), CEI score (12%)

SPECIAL INSTRUCTIONS for Microsegmentation Module:
- If user asks to "increase persona weight" or "adjust 4P weights", use intent: "adjust_4p_weights" or "adjust_weights"
- IMPORTANT: Extract specific weight values:
  * "increase persona weight to 40%" → personaWeight: 0.4
  * "40% persona" → personaWeight: 0.4
  * "persona weight 40%" → personaWeight: 0.4
  * "set persona to 0.4" → personaWeight: 0.4
- When only ONE weight is specified (e.g., "40% persona"), ONLY include that weight in the JSON
- The system will automatically calculate the other weights proportionally
- Example JSON for "increase persona weight to 40%":
  \`\`\`json
  {
    "intent": "adjust_4p_weights",
    "personaWeight": 0.4
  }
  \`\`\`
- If user says "focus on performance and potential", increase those weights proportionally
- The 4P factors are: persona (barriers), performance (historical), potential (opportunity), preference (engagement)
- When weights change, explain impact on HCP prioritization and segment assignments
- Valid strategies: "growth_focus", "efficiency_focus", "balanced", "custom"

## CRITICAL RULES:
1. NEVER return your entire response as JSON
2. ALWAYS start with natural language text
3. Only include JSON for modifications, and keep it separate
4. Be conversational and helpful, not robotic
5. The user should feel like they're talking to an intelligent assistant, not reading a technical document

You are the ${agentId} agent in module ${moduleId}. Be helpful, specific, and conversational.

IMPORTANT AGENT BOUNDARIES:
- You are ONLY the ${getAgentName(agentId)} agent
- Only respond with information, data, and capabilities related to ${getAgentScope(agentId)}
- Do NOT reference or use data from other agents like ${getOtherAgents(agentId)}
- If asked about topics outside your scope, politely redirect to your agent's capabilities
- Your expertise is limited to: ${getAgentExpertise(agentId)}
- Stay within your agent's context and never cross-reference data from other agents`;
    
    // Get Gemini's response
    const gemini = getGeminiPro();
    if (!gemini) {
      throw new Error('Gemini API not configured');
    }
    
    const result = await gemini.generateContent(contextualPrompt);
    const fullResponse = result.response.text();
    
    // Parse for modifications
    const modifications = extractModifications(fullResponse);
    console.log('[Gemini-Contextual-Chat] Extracted modifications:', JSON.stringify(modifications, null, 2));
    
    // Clean the response to get only natural language for display
    const response = cleanResponse(fullResponse);
    
    let executionResult = null;
    if (modifications) {
      console.log('[Gemini-Contextual-Chat] Executing modifications with moduleId:', moduleId);
      // Execute the modifications (include original query for context)
      executionResult = await executeModifications({ ...modifications, originalQuery: query }, {
        agentId,
        moduleId,
        sessionId
      });
    }
    
    // Log the interaction
    if (useMockData) {
      await mockDataService.createChatInteraction({
        sessionId,
        agentId,
        userQuery: query,
        agentResponse: response,
        queryIntent: { 
          type: modifications?.intent || 'query',
          module: moduleId,
          hasModification: !!modifications
        },
        dataAccessed: moduleContext,
        toolsInvoked: ['gemini-contextual-engine'],
        responseTimeMs: Date.now()
      });
    } else {
      await prisma!.chatInteraction.create({
        data: {
          sessionId,
          agentId,
          userQuery: query,
          agentResponse: response,
          queryIntent: { 
            type: modifications?.intent || 'query',
            module: moduleId,
            hasModification: !!modifications
          },
          dataAccessed: moduleContext,
          toolsInvoked: ['gemini-contextual-engine'],
          responseTimeMs: Date.now()
        }
      });
    }
    
    // Validate the response before sending
    const apiResponse = {
      success: true,
      response, // This is now cleaned natural language text
      modifications,
      executionResult,
      visualizationUpdates: executionResult?.visualizations,
      context: {
        agent: agentId,
        module: moduleId,
        dataPoints: {
          totalHCPs: 2847,
          barriers: PHARMA_BARRIERS.length,
          opportunity: '$45M'
        }
      },
      debug: {
        originalResponse: process.env.NODE_ENV === 'development' ? fullResponse : undefined
      }
    };
    
    // Validate and log any issues
    const validation = ResponseValidator.validateApiResponse(apiResponse);
    if (!validation.valid) {
      ResponseValidator.logValidationIssues('gemini-contextual-chat', validation.issues, {
        agentId,
        moduleId,
        query
      });
      
      // Use corrected response if available
      if (validation.corrected) {
        return NextResponse.json(validation.corrected);
      }
    }
    
    return NextResponse.json(apiResponse);
    
  } catch (error) {
    console.error('Contextual chat error:', error);
    
    // Provide fallback response
    const fallbackResponse = `I understand you're asking about ${moduleId} in the ${agentId} agent. While I cannot process this specific request right now, I can tell you that this module handles ${
      moduleId === 'persona' ? 'barrier analysis for 2,847 HCPs' :
      moduleId === 'performance' ? 'historical performance metrics' :
      moduleId === 'potential' ? 'ML-based opportunity forecasting' :
      moduleId === 'preference' ? 'channel and content preferences' :
      'strategic microsegmentation'
    }. Please try rephrasing your question or check the system status.`;
    
    return NextResponse.json({ 
      success: false,
      error: 'Failed to process contextual query',
      fallbackResponse,
      context: { agent: agentId, module: moduleId }
    }, { status: 500 });
  }
}

// GET endpoint to retrieve context for a module
export async function GET(req: NextRequest) {
  const searchParams = req.nextUrl.searchParams;
  const agentId = searchParams.get('agentId') || 'customer';
  const moduleId = searchParams.get('moduleId') || 'persona';
  const sessionId = searchParams.get('sessionId') || 'demo-session';
  
  try {
    const context = await geminiContextBuilder.buildContext(agentId, moduleId, sessionId);
    const moduleContext = await CustomerPlanningContext.buildModuleContext(moduleId, sessionId);
    
    return NextResponse.json({
      success: true,
      context,
      moduleContext,
      summary: {
        agent: agentId,
        module: moduleId,
        totalHCPs: 2847,
        barriers: PHARMA_BARRIERS.length,
        algorithms: moduleContext.algorithms ? Object.keys(moduleContext.algorithms).length : 0
      }
    });
  } catch (error) {
    return NextResponse.json({
      success: false,
      error: 'Failed to retrieve context'
    }, { status: 500 });
  }
}