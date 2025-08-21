import { NextRequest, NextResponse } from 'next/server';
import { mockDataService } from '@/lib/services/mock-data-service';
import { PHARMA_BARRIERS } from '@/lib/types/pharma';

export async function GET(req: NextRequest) {
  try {
    // Get current state from mock service
    const customBarriers = await mockDataService.getCustomBarriers();
    const sessions = await mockDataService.getWorkflowSession('default');
    
    // Calculate current segment distribution
    const hcpSegments = {
      'Champions': 427,
      'Growers': 569,
      'Converters': 712,
      'Maintainers': 854,
      'Defenders': 285
    };
    
    // Adjust based on custom barriers
    if (customBarriers.length > 0) {
      const totalAffected = customBarriers.reduce((sum, b) => sum + (b.affectedHCPs || 0), 0);
      hcpSegments['Converters'] += Math.floor(totalAffected * 0.4);
      hcpSegments['Growers'] += Math.floor(totalAffected * 0.3);
      hcpSegments['Maintainers'] -= Math.floor(totalAffected * 0.5);
      hcpSegments['Defenders'] -= Math.floor(totalAffected * 0.2);
    }
    
    // Calculate opportunity
    const baseOpportunity = 45;
    const additionalOpportunity = customBarriers.length * 3.2;
    const totalOpportunity = `$${(baseOpportunity + additionalOpportunity).toFixed(1)}M`;
    
    return NextResponse.json({
      barriers: PHARMA_BARRIERS,
      customBarriers,
      totalHCPs: 2847,
      hcpSegments,
      totalOpportunity,
      opportunityBreakdown: {
        depth: `$${(28 + additionalOpportunity * 0.6).toFixed(1)}M`,
        breadth: `$${(17 + additionalOpportunity * 0.4).toFixed(1)}M`
      },
      moduleData: {},
      timestamp: new Date()
    });
  } catch (error) {
    console.error('Failed to get current state:', error);
    return NextResponse.json({
      error: 'Failed to retrieve current state',
      barriers: PHARMA_BARRIERS,
      customBarriers: [],
      totalHCPs: 2847,
      hcpSegments: {
        'Champions': 427,
        'Growers': 569,
        'Converters': 712,
        'Maintainers': 854,
        'Defenders': 285
      },
      totalOpportunity: '$45M',
      opportunityBreakdown: {
        depth: '$28M',
        breadth: '$17M'
      }
    }, { status: 500 });
  }
}