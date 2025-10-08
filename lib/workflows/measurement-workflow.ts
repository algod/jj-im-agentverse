export interface WorkflowStep {
  agent: string;
  action: string;
  status: 'pending' | 'active' | 'completed' | 'review' | 'approved';
  data?: any;
  module?: string;
  reasoning?: string[];
  userInput?: any;
  output?: any;
}

export interface Workflow {
  id: string;
  name: string;
  description: string;
  trigger: string;
  steps: WorkflowStep[];
  currentStep: number;
  brandContext?: {
    therapeutic_area?: string;
    brand_name?: string;
    objectives?: string[];
  };
}

export const measurementWorkflow: Workflow = {
  id: 'measurement',
  name: 'Performance Measurement Workflow',
  description: 'Analyze customer funnel effectiveness and customer progression',
  trigger: 'Analyze marketing funnel performance',
  currentStep: 0,
  steps: [
    {
      agent: 'measurement',
      action: 'Analyzing customer funnel overview',
      status: 'pending',
      module: 'funnel',
      reasoning: [
        'Loading quarterly performance data',
        'Calculating funnel drop-off rates',
        'Comparing with historical benchmarks',
        'Generating ROI and effectiveness metrics'
      ]
    },
    {
      agent: 'measurement',
      action: 'Analyzing planning to execution transition',
      status: 'pending',
      module: 'planningExecution',
      reasoning: [
        'Identifying dropped HCPs at execution stage',
        'Analyzing execution rates by channel',
        'Performing driver analysis for execution gaps',
        'Generating HCP-level action plans'
      ]
    },
    {
      agent: 'measurement',
      action: 'Analyzing execution to engagement transition',
      status: 'pending',
      module: 'executionEngagement',
      reasoning: [
        'Calculating Customer Engagement Index (CEI)',
        'Analyzing engagement rates by channel and content',
        'Identifying engagement barriers',
        'Creating targeted engagement strategies'
      ]
    },
    {
      agent: 'measurement',
      action: 'Analyzing engagement to conversion transition',
      status: 'pending',
      module: 'engagementConversion',
      reasoning: [
        'Tracking NBRx, TRx, and claims metrics',
        'Analyzing conversion rates by segment',
        'Identifying conversion barriers',
        'Developing conversion optimization plans'
      ]
    },
    {
      agent: 'measurement',
      action: 'Analyzing campaign performance',
      status: 'pending',
      module: 'campaignAnalytics',
      reasoning: [
        'Loading live campaign data',
        'Calculating Rx lift metrics by campaign',
        'Analyzing engagement rates across channels',
        'Generating comprehensive performance reports'
      ]
    },
    {
      agent: 'measurement',
      action: 'Generating integration plans',
      status: 'pending',
      module: 'integration',
      reasoning: [
        'Consolidating insights from all stages',
        'Creating action plans for downstream agents',
        'Preparing HCP lists for activation',
        'Calculating expected impact metrics'
      ]
    }
  ]
};

export function executeWorkflowStep(workflow: Workflow, stepIndex: number): Workflow {
  const updatedWorkflow = { ...workflow };
  
  if (stepIndex >= 0 && stepIndex < updatedWorkflow.steps.length) {
    updatedWorkflow.steps[stepIndex].status = 'active';
    updatedWorkflow.currentStep = stepIndex;
    
    // Mark previous steps as completed
    for (let i = 0; i < stepIndex; i++) {
      updatedWorkflow.steps[i].status = 'completed';
    }
  }
  
  return updatedWorkflow;
}

// Realistic quarterly data generation
export function generateFunnelMetrics(quarter?: string) {
  // Q4 2024 is the current quarter with improvements
  const quarterlyData: Record<string, any> = {
    'Q1 2024': {
      planning: { count: 2650, rate: 100 },
      execution: { count: 2067, rate: 78.0, dropOffRate: 22.0 },
      engagement: { count: 1550, rate: 75.0, dropOffRate: 25.0, cei: 2.8 },
      conversion: { nbrx: 318, trx: 1089, claims: 756, rate: 20.5, dropOffRate: 79.5 }
    },
    'Q2 2024': {
      planning: { count: 2720, rate: 100 },
      execution: { count: 2176, rate: 80.0, dropOffRate: 20.0 },
      engagement: { count: 1688, rate: 77.6, dropOffRate: 22.4, cei: 2.9 },
      conversion: { nbrx: 362, trx: 1156, claims: 823, rate: 21.5, dropOffRate: 78.5 }
    },
    'Q3 2024': {
      planning: { count: 2785, rate: 100 },
      execution: { count: 2285, rate: 82.0, dropOffRate: 18.0 },
      engagement: { count: 1828, rate: 80.0, dropOffRate: 20.0, cei: 3.1 },
      conversion: { nbrx: 393, trx: 1203, claims: 856, rate: 21.5, dropOffRate: 78.5 }
    },
    'Q4 2024': {
      planning: { count: 2847, rate: 100 },
      execution: { count: 2405, rate: 84.5, dropOffRate: 15.5 },
      engagement: { count: 1924, rate: 80.0, dropOffRate: 20.0, cei: 3.2 },
      conversion: { nbrx: 423, trx: 1256, claims: 892, rate: 22.0, dropOffRate: 78.0 }
    }
  };
  
  return quarterlyData[quarter || 'Q4 2024'];
}

// Generate microsegment flow data
export function generateMicrosegmentFlow() {
  return [
    {
      name: 'Champions',
      color: '#10B981',
      stages: {
        planning: 423,
        execution: 389,
        engagement: 350,
        conversion: 126
      }
    },
    {
      name: 'Growers',
      color: '#3B82F6',
      stages: {
        planning: 856,
        execution: 735,
        engagement: 612,
        conversion: 156
      }
    },
    {
      name: 'Converters',
      color: '#8B5CF6',
      stages: {
        planning: 698,
        execution: 572,
        engagement: 445,
        conversion: 78
      }
    },
    {
      name: 'Maintainers',
      color: '#F59E0B',
      stages: {
        planning: 534,
        execution: 427,
        engagement: 334,
        conversion: 45
      }
    },
    {
      name: 'Defenders',
      color: '#EF4444',
      stages: {
        planning: 336,
        execution: 282,
        engagement: 183,
        conversion: 18
      }
    }
  ];
}

export function generatePersonaFlow() {
  return [
    {
      name: 'No Barriers',
      color: '#10B981',  // Green for success
      stages: {
        planning: 1139,  // 40% of 2847 total HCPs
        execution: 1025,  // 90% make it to execution (high engagement)
        engagement: 923,   // 90% engagement rate
        conversion: 323    // 35% conversion - highest rate
      }
    },
    {
      name: 'B001: Referral Pathways',
      color: '#EF4444',  // Red for critical barrier
      stages: {
        planning: 427,    // 15% of HCPs
        execution: 342,    // 80% execution (hard to reach)
        engagement: 239,   // 70% engagement (complex pathway)
        conversion: 19     // 8% conversion - structural healthcare issue
      }
    },
    {
      name: 'B002: Side Effects',
      color: '#FBBF24',  // Yellow for manageable
      stages: {
        planning: 570,    // 20% of HCPs
        execution: 484,    // 85% execution (reachable)
        engagement: 387,   // 80% engagement (education helps)
        conversion: 70     // 18% conversion - manageable with support
      }
    },
    {
      name: 'B003: Insurance Denials',
      color: '#FB923C',  // Orange for administrative
      stages: {
        planning: 285,    // 10% of HCPs
        execution: 228,    // 80% execution
        engagement: 160,   // 70% engagement (admin burden)
        conversion: 14     // 9% conversion - administrative complexity
      }
    },
    {
      name: 'B004: Formulary',
      color: '#8B5CF6',  // Purple for institutional
      stages: {
        planning: 285,    // 10% of HCPs
        execution: 228,    // 80% execution
        engagement: 137,   // 60% engagement (institutional barrier)
        conversion: 10     // 7% conversion - very hard to change
      }
    },
    {
      name: 'B005: Diagnostic Tools',
      color: '#EC4899',  // Pink for infrastructure
      stages: {
        planning: 141,    // 5% of HCPs
        execution: 99,     // 70% execution (limited access)
        engagement: 59,    // 60% engagement (infrastructure gap)
        conversion: 3      // 5% conversion - lowest due to infrastructure
      }
    }
  ];
}

// Generate waterfall data for quarter comparison
export function generateWaterfallData(previousQuarter: string, currentQuarter: string) {
  const prev = generateFunnelMetrics(previousQuarter);
  const curr = generateFunnelMetrics(currentQuarter);
  
  return {
    startValue: prev.planning.count,
    stages: [
      {
        name: 'Planning→Execution',
        change: (curr.execution.count - prev.execution.count),
        percentage: curr.execution.dropOffRate - prev.execution.dropOffRate,
        improved: curr.execution.dropOffRate < prev.execution.dropOffRate
      },
      {
        name: 'Execution→Engagement',
        change: (curr.engagement.count - prev.engagement.count),
        percentage: curr.engagement.dropOffRate - prev.engagement.dropOffRate,
        improved: curr.engagement.dropOffRate < prev.engagement.dropOffRate
      },
      {
        name: 'Engagement→Conversion',
        change: (curr.conversion.nbrx - prev.conversion.nbrx),
        percentage: curr.conversion.dropOffRate - prev.conversion.dropOffRate,
        improved: curr.conversion.dropOffRate < prev.conversion.dropOffRate
      }
    ],
    endValue: curr.planning.count
  };
}

export function generateDriverAnalysis(stage: string) {
  const drivers: Record<string, any[]> = {
    'planning-execution': [
      {
        factor: 'Vendor match list issues',
        impact: 'high' as const,
        affected_hcps: 234,
        confidence: 0.85,
        recommendation: 'Update vendor data integration process'
      },
      {
        factor: 'Low field adherence',
        impact: 'medium' as const,
        affected_hcps: 156,
        confidence: 0.72,
        recommendation: 'Implement field coaching program'
      },
      {
        factor: 'Contractual limitations',
        impact: 'low' as const,
        affected_hcps: 52,
        confidence: 0.68,
        recommendation: 'Review and renegotiate contracts'
      }
    ],
    'execution-engagement': [
      {
        factor: 'Content-channel mismatch',
        impact: 'high' as const,
        affected_hcps: 287,
        confidence: 0.88,
        recommendation: 'Align content delivery with HCP channel preferences'
      },
      {
        factor: 'Low email deliverability',
        impact: 'medium' as const,
        affected_hcps: 124,
        confidence: 0.75,
        recommendation: 'Improve email list hygiene and sender reputation'
      }
    ],
    'engagement-conversion': [
      {
        factor: 'Formulary barriers unresolved',
        impact: 'high' as const,
        affected_hcps: 542,
        confidence: 0.91,
        recommendation: 'Accelerate formulary approval process'
      },
      {
        factor: 'Clinical confidence gaps',
        impact: 'medium' as const,
        affected_hcps: 285,
        confidence: 0.78,
        recommendation: 'Increase clinical education programs'
      }
    ]
  };
  
  return drivers[stage] || [];
}

export function generateIntegrationRecommendations() {
  return {
    engagement: {
      title: 'Optimize Budget Allocation',
      description: 'Shift $500K from conferences to digital channels',
      impact: '+12% ROI',
      status: 'pending'
    },
    content: {
      title: 'Address Content Gaps',
      description: 'Create 15 new assets for Champions segment',
      impact: '+8% engagement',
      status: 'pending'
    },
    field: {
      title: 'Activate New Triggers',
      description: 'Enable speaker program follow-up trigger',
      impact: '+5% conversion',
      status: 'pending'
    },
    orchestration: {
      title: 'Optimize Customer Journeys',
      description: 'Refine journey for Growers segment',
      impact: '+15% NBRx',
      status: 'pending'
    }
  };
}