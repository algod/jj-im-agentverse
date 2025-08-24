import { NextRequest, NextResponse } from 'next/server';
import { MockDataService } from '@/lib/services/mock-data-service';
import { PHARMA_BARRIERS } from '@/lib/types/pharma';

export async function POST(request: NextRequest) {
  try {
    const { sessionId } = await request.json();
    const mockDataService = MockDataService.getInstance();
    
    // Get all barriers including custom ones for this session
    const allBarriers = await mockDataService.getAllBarriers(sessionId);
    
    // Get all HCPs
    const hcps = await mockDataService.getHCPs({ limit: 2847 });
    const totalHCPs = hcps.length;
    
    // Calculate barrier distributions
    const barrierAnalysis = analyzeBarrierDistribution(hcps, allBarriers);
    
    // Format response in the same structure as the hardcoded data
    const result = {
      success: true,
      data: {
        total_hcps: totalHCPs,
        total_barrier_instances: barrierAnalysis.totalInstances,
        avg_barriers_per_hcp: barrierAnalysis.avgPerHCP,
        barriers_identified: barrierAnalysis.barriers,
        barrier_combinations: barrierAnalysis.combinations,
        confidence: 85,
        insights: barrierAnalysis.insights
      }
    };
    
    return NextResponse.json(result);
  } catch (error) {
    console.error('Persona Analysis API error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to analyze persona data',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const sessionId = searchParams.get('sessionId') || undefined;
    
    const mockDataService = MockDataService.getInstance();
    const allBarriers = await mockDataService.getAllBarriers(sessionId);
    const customBarriersData = await mockDataService.getCustomBarriers(sessionId);
    
    return NextResponse.json({
      success: true,
      data: {
        availableBarriers: allBarriers,
        totalBarriers: allBarriers.length,
        customBarriers: allBarriers.filter(b => !PHARMA_BARRIERS.some(pb => pb.id === b.id)),
        customBarriersRaw: customBarriersData,
        sessionId: sessionId || 'none'
      }
    });
  } catch (error) {
    console.error('Get barriers error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch barriers' },
      { status: 500 }
    );
  }
}

function analyzeBarrierDistribution(hcps: any[], barriers: any[]) {
  // Initialize barrier counts
  const barrierCounts: Record<string, { count: number; unique_hcps: number; hcpIds: Set<string> }> = {};
  
  barriers.forEach(barrier => {
    barrierCounts[barrier.id] = { count: 0, unique_hcps: 0, hcpIds: new Set() };
  });
  
  // Track barrier combinations
  const combinationMap: Record<string, number> = {};
  let totalBarrierInstances = 0;
  
  // Analyze each HCP
  hcps.forEach(hcp => {
    const hcpBarriers: string[] = [];
    
    // Assign barriers based on various factors
    barriers.forEach(barrier => {
      // Use a deterministic but varied distribution
      const hash = hashCode(hcp.id + barrier.id);
      const probability = getBarrierProbability(barrier, hash);
      
      if (Math.abs(hash % 100) < probability * 100) {
        barrierCounts[barrier.id].count++;
        barrierCounts[barrier.id].hcpIds.add(hcp.id);
        hcpBarriers.push(barrier.id);
        totalBarrierInstances++;
      }
    });
    
    // Track combinations (for HCPs with multiple barriers)
    if (hcpBarriers.length > 1) {
      hcpBarriers.sort();
      for (let i = 0; i < hcpBarriers.length - 1; i++) {
        for (let j = i + 1; j < hcpBarriers.length; j++) {
          const combo = `${getBarrierName(hcpBarriers[i], barriers)} + ${getBarrierName(hcpBarriers[j], barriers)}`;
          combinationMap[combo] = (combinationMap[combo] || 0) + 1;
        }
      }
    }
  });
  
  // Calculate unique HCPs per barrier
  Object.keys(barrierCounts).forEach(barrierId => {
    barrierCounts[barrierId].unique_hcps = barrierCounts[barrierId].hcpIds.size;
  });
  
  // Format barriers for response
  const barriersIdentified = barriers
    .map(barrier => ({
      barrier: barrier.name,
      count: barrierCounts[barrier.id].count,
      unique_hcps: barrierCounts[barrier.id].unique_hcps,
      percentage: Math.round((barrierCounts[barrier.id].unique_hcps / hcps.length) * 100)
    }))
    .filter(b => b.unique_hcps > 0)
    .sort((a, b) => b.unique_hcps - a.unique_hcps);
  
  // Get top barrier combinations
  const barrierCombinations = Object.entries(combinationMap)
    .map(([combination, count]) => ({ combination, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);
  
  // Generate insights
  const insights = generateInsights(barriersIdentified, barrierCombinations, barriers);
  
  return {
    totalInstances: totalBarrierInstances,
    avgPerHCP: Math.round((totalBarrierInstances / hcps.length) * 10) / 10,
    barriers: barriersIdentified,
    combinations: barrierCombinations,
    insights
  };
}

function hashCode(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return hash;
}

function getBarrierProbability(barrier: any, hash: number): number {
  // Default probabilities based on barrier type
  const defaultProbabilities: Record<string, number> = {
    'B001': 0.54, // Referral pathways
    'B002': 0.31, // Side effects
    'B003': 0.45, // Insurance
    'B004': 0.64, // Formulary (highest)
    'B005': 0.24  // Diagnostic
  };
  
  // For custom barriers, use a moderate probability
  const baseProbability = defaultProbabilities[barrier.id] || 0.35;
  
  // Add some variation based on hash
  const variation = (Math.abs(hash % 20) - 10) / 100;
  return Math.max(0.1, Math.min(0.9, baseProbability + variation));
}

function getBarrierName(barrierId: string, barriers: any[]): string {
  const barrier = barriers.find(b => b.id === barrierId);
  return barrier ? barrier.name : barrierId;
}

function generateInsights(barriers: any[], combinations: any[], allBarriers: any[]): string[] {
  const insights: string[] = [];
  
  // Top barrier insight
  if (barriers.length > 0) {
    insights.push(
      `${barriers[0].barrier} affects ${barriers[0].percentage}% of HCPs, making it the primary barrier to address`
    );
  }
  
  // Custom barrier insight
  const customBarriers = allBarriers.filter(b => !PHARMA_BARRIERS.some(pb => pb.id === b.id));
  if (customBarriers.length > 0) {
    const customBarrierData = barriers.find(b => 
      customBarriers.some(cb => cb.name === b.barrier)
    );
    if (customBarrierData) {
      insights.push(
        `Custom barrier "${customBarrierData.barrier}" impacts ${customBarrierData.unique_hcps} HCPs (${customBarrierData.percentage}%)`
      );
    }
  }
  
  // Combination insight
  if (combinations.length > 0) {
    insights.push(
      `${combinations[0].count} HCPs face both ${combinations[0].combination.toLowerCase()}`
    );
  }
  
  // Multi-barrier insight
  const avgBarriersPerHCP = barriers.reduce((sum, b) => sum + b.count, 0) / 2847;
  if (avgBarriersPerHCP > 2) {
    insights.push(
      `HCPs face an average of ${avgBarriersPerHCP.toFixed(1)} barriers, indicating complex adoption challenges`
    );
  }
  
  return insights;
}