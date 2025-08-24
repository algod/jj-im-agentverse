import { NextRequest, NextResponse } from 'next/server';
import { mockDataService } from '@/lib/services/mock-data-service';

export async function GET(req: NextRequest) {
  const searchParams = req.nextUrl.searchParams;
  const sessionId = searchParams.get('sessionId') || 'demo-session';
  
  try {
    // Get all barriers including custom ones for this session
    const allBarriers = await mockDataService.getAllBarriers(sessionId);
    
    // Calculate persona analysis with current barriers
    const totalHCPs = 2847;
    
    // Create barrier distribution
    const barriersIdentified = allBarriers.map((barrier: any, index: number) => {
      // Use predefined percentages for standard barriers
      const standardPercentages = [54, 31, 45, 64, 24];
      const standardCounts = [1542, 897, 1289, 1823, 690];
      
      let affectedHCPs: number;
      let percentage: number;
      
      if (index < 5) {
        // Standard barrier
        affectedHCPs = standardCounts[index];
        percentage = standardPercentages[index];
      } else {
        // Custom barrier added by Gemini
        affectedHCPs = barrier.affectedHCPs || Math.floor(Math.random() * 800) + 200;
        percentage = Math.round((affectedHCPs / totalHCPs) * 100);
      }
      
      return {
        barrier: barrier.name,
        count: affectedHCPs,
        unique_hcps: affectedHCPs,
        percentage: percentage,
        source: barrier.source || (index >= 5 ? 'gemini' : 'standard')
      };
    }).sort((a: any, b: any) => b.unique_hcps - a.unique_hcps);
    
    // Generate combinations
    const combinations = [];
    if (allBarriers.length >= 2) {
      combinations.push({
        combination: `${allBarriers[0].name} + ${allBarriers[1].name}`,
        count: 892
      });
      if (allBarriers.length >= 3) {
        combinations.push({
          combination: `${allBarriers[0].name} + ${allBarriers[2].name}`,
          count: 743
        });
      }
      // Add combinations with custom barriers if any
      if (allBarriers.length > 5) {
        combinations.push({
          combination: `${allBarriers[5].name} + ${allBarriers[0].name}`,
          count: Math.floor(Math.random() * 400) + 100
        });
      }
    }
    
    const personaAnalysis = {
      total_hcps: totalHCPs,
      total_barrier_instances: barriersIdentified.reduce((sum: number, b: any) => sum + b.count, 0),
      avg_barriers_per_hcp: (barriersIdentified.reduce((sum: number, b: any) => sum + b.count, 0) / totalHCPs).toFixed(1),
      barriers_identified: barriersIdentified,
      barrier_combinations: combinations,
      confidence: 85 + (allBarriers.length - 5) * 2 // Increase confidence with custom barriers
    };
    
    return NextResponse.json({
      success: true,
      sessionId,
      allBarriers,
      personaAnalysis,
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('Barrier analytics error:', error);
    return NextResponse.json({
      success: false,
      error: 'Failed to fetch barrier analytics'
    }, { status: 500 });
  }
}

// POST endpoint to add/remove barriers
export async function POST(req: NextRequest) {
  const { sessionId, action, barrier } = await req.json();
  
  try {
    if (action === 'add_barrier') {
      // Add custom barrier using MockDataService
      const created = await mockDataService.createCustomBarrier({
        sessionId,
        name: barrier.name,
        description: barrier.description || 'Custom barrier',
        category: barrier.category || 'Workflow',
        severity: barrier.severity || 'Medium',
        inferenceLogic: {},
        kpiMapping: []
      });
      
      return NextResponse.json({
        success: true,
        barrier: created,
        message: `Added barrier: ${barrier.name}`
      });
    }
    
    return NextResponse.json({
      success: false,
      error: 'Invalid action'
    }, { status: 400 });
    
  } catch (error) {
    console.error('Barrier modification error:', error);
    return NextResponse.json({
      success: false,
      error: 'Failed to modify barriers'
    }, { status: 500 });
  }
}