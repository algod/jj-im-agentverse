export interface AgentModule {
  id: string;
  name: string;
  description: string;
  keywords: string[];
  examples: string[];
  route?: string;
  queryParams?: Record<string, string>;
}

export interface AgentMapping {
  id: string;
  name: string;
  description: string;
  route: string;
  modules: AgentModule[];
  keywords: string[];
  color: {
    primary: string;
    light: string;
  };
}

export const agentMappings: AgentMapping[] = [
  {
    id: 'customer',
    name: 'Customer Planning Agent',
    description: 'Prioritizes high opportunity customers using barrier analysis and 5-module workflow',
    route: '/agents/customer',
    color: { primary: '#007AFF', light: '#34A1FE' },
    keywords: ['customer', 'hcp', 'priority', 'barrier', 'segment', 'persona', 'microsegment'],
    modules: [
      {
        id: 'persona-analysis',
        name: 'Persona Analysis',
        description: 'Barrier inferencing and HCP classification',
        keywords: ['barrier', 'persona', 'classification', 'prevalence', 'inferencing'],
        examples: [
          'Show me barrier analysis for my HCPs',
          'Which barriers are most prevalent?',
          'Analyze referral pathway barriers',
          'Show barrier distribution across territories'
        ],
        queryParams: { module: 'persona', section: 'analysis' }
      },
      {
        id: 'performance-metrics',
        name: 'Performance Metrics',
        description: 'KPI selection and historical analysis',
        keywords: ['kpi', 'performance', 'metrics', 'historical', 'trends', 'quintiles'],
        examples: [
          'Show performance metrics for my customers',
          'Analyze 24-month historical trends',
          'Review KPI performance by segment',
          'Compare performance across territories'
        ],
        queryParams: { module: 'performance', section: 'metrics' }
      },
      {
        id: 'potential-prediction',
        name: 'Potential Prediction',
        description: 'ML-based opportunity forecasting',
        keywords: ['potential', 'prediction', 'opportunity', 'forecast', 'depth', 'breadth', 'ml', 'machine learning'],
        examples: [
          'Predict customer potential',
          'Show depth and breadth opportunities',
          'Forecast HCP growth potential',
          'Identify high-opportunity targets'
        ],
        queryParams: { module: 'potential', section: 'prediction' }
      },
      {
        id: 'preference-mapping',
        name: 'Preference Mapping',
        description: 'Channel and content affinity analysis',
        keywords: ['preference', 'channel', 'content', 'affinity', 'engagement', 'touchpoint'],
        examples: [
          'Map channel preferences for HCPs',
          'Show content affinity analysis',
          'Optimal engagement frequency',
          'Channel preference by segment'
        ],
        queryParams: { module: 'preference', section: 'mapping' }
      },
      {
        id: 'microsegmentation',
        name: 'Microsegmentation',
        description: 'Strategic prioritization using 4P framework',
        keywords: ['microsegment', 'prioritization', '4P', 'strategy', 'growth', 'efficiency', 'balanced'],
        examples: [
          'Create microsegments for my customers',
          'Show prioritization strategies',
          'Compare growth vs efficiency focus',
          'Generate balanced segmentation approach'
        ],
        queryParams: { module: 'microsegmentation', section: 'strategy' }
      }
    ]
  },
  {
    id: 'engagement',
    name: 'Engagement Planning Agent',
    description: 'Optimal budget allocation with ROI maximization',
    route: '/agents/engagement',
    color: { primary: '#00A3E0', light: '#33B5E8' },
    keywords: ['budget', 'engagement', 'allocation', 'roi', 'mroi', 'spend', 'investment'],
    modules: [
      {
        id: 'budget-allocation',
        name: 'Budget Allocation',
        description: 'Channel-wise budget optimization',
        keywords: ['budget', 'allocation', 'channel', 'optimization', 'constraints'],
        examples: [
          'Optimize budget allocation across channels',
          'How should I allocate $15M budget?',
          'Show optimal channel mix',
          'Maximize ROI with budget constraints'
        ],
        queryParams: { module: 'budget', section: 'allocation' }
      },
      {
        id: 'response-curves',
        name: 'Response Curves',
        description: 'Historical response and saturation analysis',
        keywords: ['response', 'curve', 'saturation', 'diminishing', 'returns', 'historical'],
        examples: [
          'Show response curves by channel',
          'Which channels are saturating?',
          'Analyze diminishing returns',
          'Historical response patterns'
        ],
        queryParams: { module: 'response', section: 'curves' }
      },
      {
        id: 'roi-analysis',
        name: 'ROI Analysis',
        description: 'Return on investment calculations',
        keywords: ['roi', 'mroi', 'return', 'investment', 'efficiency', 'impact'],
        examples: [
          'Calculate ROI by channel',
          'Show marginal ROI analysis',
          'Compare ROI across segments',
          'Project ROI for next quarter'
        ],
        queryParams: { module: 'roi', section: 'analysis' }
      },
      {
        id: 'quarterly-planning',
        name: 'Quarterly Planning',
        description: 'HCP-level engagement frequency',
        keywords: ['quarterly', 'planning', 'frequency', 'hcp', 'engagement', 'schedule'],
        examples: [
          'Create quarterly engagement plan',
          'HCP-level touch frequency',
          'Q2 engagement schedule',
          'Quarterly budget breakdown'
        ],
        queryParams: { module: 'quarterly', section: 'planning' }
      },
      {
        id: 'attribution-analysis',
        name: 'Attribution Analysis',
        description: 'Impact attribution and contribution analysis',
        keywords: ['attribution', 'impact', 'contribution', 'effectiveness', 'measurement'],
        examples: [
          'Show attribution analysis',
          'Channel impact attribution',
          'Marketing contribution analysis',
          'Attribution model results'
        ],
        queryParams: { module: 'attribution', section: 'analysis' }
      }
    ]
  },
  {
    id: 'content-planning',
    name: 'Content Planning Agent',
    description: 'Content inventory assessment and gap analysis',
    route: '/agents/content-planning',
    color: { primary: '#8B5CF6', light: '#A78BFA' },
    keywords: ['content', 'planning', 'inventory', 'gap', 'assessment', 'mapping'],
    modules: [
      {
        id: 'inventory-assessment',
        name: 'Inventory Assessment',
        description: 'Current content asset evaluation',
        keywords: ['inventory', 'assets', 'evaluation', 'current', 'existing', 'library'],
        examples: [
          'Assess current content inventory',
          'Show existing content assets',
          'Evaluate content quality',
          'Content library overview'
        ],
        queryParams: { module: 'inventory', section: 'assessment' }
      },
      {
        id: 'gap-analysis',
        name: 'Gap Analysis',
        description: 'Identify missing content by segment and channel',
        keywords: ['gap', 'missing', 'needed', 'required', 'deficit', 'shortage'],
        examples: [
          'Identify content gaps',
          'What content is missing for email channel?',
          'Gap analysis by microsegment',
          'Content needs assessment'
        ],
        queryParams: { module: 'gap', section: 'analysis' }
      },
      {
        id: 'message-mapping',
        name: 'Message Mapping',
        description: 'Map messages to barriers and segments',
        keywords: ['message', 'mapping', 'theme', 'objective', 'communication', 'alignment'],
        examples: [
          'Map messages to customer barriers',
          'Content theme alignment',
          'Message objectives by segment',
          'Communication strategy mapping'
        ],
        queryParams: { module: 'message', section: 'mapping' }
      },
      {
        id: 'content-strategy',
        name: 'Content Strategy',
        description: 'Strategic content planning and roadmap',
        keywords: ['strategy', 'roadmap', 'planning', 'framework', 'objectives', 'goals'],
        examples: [
          'Define content strategy',
          'Content roadmap planning',
          'Strategic framework development',
          'Content objectives alignment'
        ],
        queryParams: { module: 'strategy', section: 'planning' }
      },
      {
        id: 'timeline-planning',
        name: 'Timeline Planning',
        description: 'Content development and approval timeline',
        keywords: ['timeline', 'schedule', 'deadline', 'milestone', 'calendar', 'timing'],
        examples: [
          'Create content timeline',
          'Development schedule planning',
          'Approval milestone tracking',
          'Content calendar overview'
        ],
        queryParams: { module: 'timeline', section: 'planning' }
      }
    ]
  },
  {
    id: 'content-generation',
    name: 'Content Generation Agent',
    description: 'Create new content assets from blueprints',
    route: '/agents/content-generation',
    color: { primary: '#6366F1', light: '#818CF8' },
    keywords: ['generate', 'create', 'develop', 'asset', 'blueprint', 'variant'],
    modules: [
      {
        id: 'blueprint-creation',
        name: 'Blueprint Creation',
        description: 'Develop content blueprints',
        keywords: ['blueprint', 'template', 'foundation', 'base', 'master'],
        examples: [
          'Create content blueprint',
          'Develop master template',
          'Generate foundation content',
          'Blueprint for email campaign'
        ],
        queryParams: { module: 'blueprint', section: 'creation' }
      },
      {
        id: 'variant-generation',
        name: 'Variant Generation',
        description: 'Create content derivatives',
        keywords: ['variant', 'derivative', 'version', 'adaptation', 'personalization'],
        examples: [
          'Generate content variants',
          'Create personalized versions',
          'Develop channel-specific adaptations',
          'Generate derivatives from blueprint'
        ],
        queryParams: { module: 'variant', section: 'generation' }
      },
      {
        id: 'quality-assurance',
        name: 'Quality Assurance',
        description: 'Content quality checks and validation',
        keywords: ['quality', 'qa', 'validation', 'check', 'verification', 'testing'],
        examples: [
          'Run quality assurance checks',
          'Content quality validation',
          'QA testing results',
          'Quality verification status'
        ],
        queryParams: { module: 'qa', section: 'validation' }
      },
      {
        id: 'personalization-engine',
        name: 'Personalization Engine',
        description: 'Dynamic content personalization',
        keywords: ['personalization', 'dynamic', 'customization', 'targeting', 'tailoring'],
        examples: [
          'Personalize content for segments',
          'Dynamic content generation',
          'Targeted messaging creation',
          'Personalization engine results'
        ],
        queryParams: { module: 'personalization', section: 'engine' }
      },
      {
        id: 'distribution-planning',
        name: 'Distribution Planning',
        description: 'Content distribution and deployment strategy',
        keywords: ['distribution', 'deployment', 'rollout', 'dissemination', 'delivery'],
        examples: [
          'Plan content distribution',
          'Distribution strategy overview',
          'Deployment timeline',
          'Content rollout planning'
        ],
        queryParams: { module: 'distribution', section: 'planning' }
      }
    ]
  },
  {
    id: 'mlr-accelerator',
    name: 'MLR Accelerator',
    description: 'Advanced MLR review engine with accelerated approval capabilities',
    route: '/agents/mlr-accelerator',
    color: { primary: '#10B981', light: '#34D399' },
    keywords: ['mlr', 'accelerator', 'approval', 'review', 'compliance', 'veeva', 'asset', 'library', 'guidelines', 'similarity', 'promotional', 'regulatory', 'medical', 'legal', 'content approval', 'promotional review', 'regulatory submission', 'fair balance', 'isi', 'claims review', 'labeling'],
    modules: [
      {
        id: 'approval-guidelines',
        name: 'Approval Guidelines',
        description: 'Configure MLR approval standards and similarity criteria',
        keywords: ['guidelines', 'standards', 'criteria', 'similarity', 'scoring', 'configuration', 'fda', 'compliance standards', 'regulatory requirements'],
        examples: [
          'Configure content review guidelines',
          'Set similarity scoring criteria',
          'Modify approval thresholds',
          'Add custom MLR guidelines',
          'Set up FDA compliance standards',
          'Configure fair balance requirements',
          'Define ISI placement rules'
        ],
        queryParams: { module: 'guidelines', section: 'configuration' }
      },
      {
        id: 'mlr-engine',
        name: 'MLR Engine Recommendations',
        description: 'Bulk asset review and classification',
        keywords: ['engine', 'review', 'compliance', 'similarity', 'accelerated', 'manual', 'classification', 'promotional materials', 'claims validation', 'risk assessment'],
        examples: [
          'Run MLR review engine',
          'Show accelerated vs manual review breakdown',
          'Analyze compliance scores',
          'Review improvement themes',
          'Review promotional materials for compliance',
          'Check content for regulatory approval',
          'Validate marketing claims against labeling',
          'Assess regulatory risk for new content'
        ],
        queryParams: { module: 'engine', section: 'recommendations' }
      },
      {
        id: 'asset-review',
        name: 'Asset Level Recommendations',
        description: 'Detailed asset review with annotations',
        keywords: ['asset', 'review', 'detail', 'annotation', 'pdf', 'override', 'resubmit', 'content piece', 'creative', 'collateral', 'marketing material'],
        examples: [
          'Review specific asset details',
          'Download annotated PDF',
          'Override approval decision',
          'Resubmit after changes',
          'Review email campaign for compliance',
          'Check detail aid for fair balance',
          'Validate journal ad claims',
          'Review speaker slide deck'
        ],
        queryParams: { module: 'asset-review', section: 'details' }
      },
      {
        id: 'deployment-library',
        name: 'Asset Library for Deployment',
        description: 'Manage approved assets and deployment',
        keywords: ['library', 'deployment', 'veeva', 'promomats', 'aimd', 'expiry', 'tagging', 'vault', 'content management', 'distribution', 'dams', 'asset management'],
        examples: [
          'Show asset library',
          'Check deployment status',
          'View expiring assets',
          'Sync with Veeva PromoMats',
          'Deploy approved content to field',
          'Update content metadata tags',
          'Manage AIMD compliance dates',
          'Push assets to Veeva Vault'
        ],
        queryParams: { module: 'deployment', section: 'library' }
      }
    ]
  },
  {
    id: 'orchestration',
    name: 'AI Orchestration Agent',
    description: 'Customer journey optimization and NBA',
    route: '/agents/orchestration',
    color: { primary: '#EC4899', light: '#F472B6' },
    keywords: ['journey', 'orchestration', 'nba', 'next best', 'sequence', 'path'],
    modules: [
      {
        id: 'journey-builder',
        name: 'Journey Builder',
        description: 'Design customer journeys',
        keywords: ['journey', 'builder', 'design', 'flow', 'path', 'sequence'],
        examples: [
          'Build customer journey',
          'Design engagement sequence',
          'Create journey flow',
          'Optimize customer path'
        ],
        queryParams: { module: 'journey', section: 'builder' }
      },
      {
        id: 'nba-engine',
        name: 'NBA Engine',
        description: 'Next Best Action recommendations',
        keywords: ['nba', 'next best', 'action', 'recommendation', 'suggestion'],
        examples: [
          'Generate next best actions',
          'NBA recommendations for HCPs',
          'What should be the next action?',
          'Real-time NBA suggestions'
        ],
        queryParams: { module: 'nba', section: 'engine' }
      },
      {
        id: 'model-performance',
        name: 'Model Performance',
        description: 'AI model metrics and explainability',
        keywords: ['model', 'performance', 'metrics', 'explainability', 'accuracy', 'bert'],
        examples: [
          'Show model performance metrics',
          'Explain AI recommendations',
          'Model accuracy analysis',
          'BERT model insights'
        ],
        queryParams: { module: 'model', section: 'performance' }
      }
    ]
  },
  {
    id: 'activation',
    name: 'Digital Activation Agent',
    description: 'Campaign execution and vendor integration',
    route: '/agents/activation',
    color: { primary: '#14B8A6', light: '#5EEAD4' },
    keywords: ['activation', 'execute', 'campaign', 'vendor', 'launch', 'deploy'],
    modules: [
      {
        id: 'campaign-setup',
        name: 'Campaign Setup',
        description: 'Configure campaign parameters',
        keywords: ['campaign', 'setup', 'configuration', 'parameters', 'settings'],
        examples: [
          'Set up digital campaign',
          'Configure campaign parameters',
          'Campaign launch settings',
          'Activation configuration'
        ],
        queryParams: { module: 'campaign', section: 'setup' }
      },
      {
        id: 'vendor-integration',
        name: 'Vendor Integration',
        description: 'Connect with execution partners',
        keywords: ['vendor', 'partner', 'integration', 'salesforce', 'connection'],
        examples: [
          'Integrate with Salesforce',
          'Connect to execution vendors',
          'Partner system integration',
          'Third-party connections'
        ],
        queryParams: { module: 'vendor', section: 'integration' }
      },
      {
        id: 'execution-status',
        name: 'Execution Status',
        description: 'Monitor campaign execution',
        keywords: ['execution', 'status', 'monitoring', 'progress', 'tracking'],
        examples: [
          'Check execution status',
          'Monitor campaign progress',
          'Activation tracking',
          'Execution dashboard'
        ],
        queryParams: { module: 'execution', section: 'status' }
      }
    ]
  },
  {
    id: 'suggestions',
    name: 'Field Suggestions Agent',
    description: 'HQ-designed field recommendations',
    route: '/agents/suggestions',
    color: { primary: '#F59E0B', light: '#FBBf24' },
    keywords: ['field', 'suggestion', 'trigger', 'recommendation', 'hq', 'priority'],
    modules: [
      {
        id: 'trigger-config',
        name: 'Trigger Configuration',
        description: 'Set up suggestion triggers',
        keywords: ['trigger', 'configuration', 'threshold', 'sensitivity', 'rules'],
        examples: [
          'Configure field triggers',
          'Set trigger thresholds',
          'Adjust trigger sensitivity',
          'Trigger rule configuration'
        ],
        queryParams: { module: 'trigger', section: 'config' }
      },
      {
        id: 'priority-management',
        name: 'Priority Management',
        description: 'Manage suggestion priorities',
        keywords: ['priority', 'ranking', 'importance', 'weight', 'order'],
        examples: [
          'Set suggestion priorities',
          'Manage priority rankings',
          'Adjust importance weights',
          'Priority order configuration'
        ],
        queryParams: { module: 'priority', section: 'management' }
      },
      {
        id: 'feedback-loop',
        name: 'Feedback Loop',
        description: 'Field feedback integration',
        keywords: ['feedback', 'loop', 'response', 'adoption', 'completion'],
        examples: [
          'Review field feedback',
          'Feedback loop analysis',
          'Rep response tracking',
          'Adoption metrics'
        ],
        queryParams: { module: 'feedback', section: 'loop' }
      },
      {
        id: 'performance-dashboard',
        name: 'Performance Dashboard',
        description: 'Suggestion performance metrics',
        keywords: ['performance', 'dashboard', 'metrics', 'completion', 'effectiveness'],
        examples: [
          'Show suggestion performance',
          'Completion rate dashboard',
          'Effectiveness metrics',
          'Performance by trigger type'
        ],
        queryParams: { module: 'performance', section: 'dashboard' }
      }
    ]
  },
  {
    id: 'copilot',
    name: 'Field Copilot Agent',
    description: 'AI assistant for sales reps',
    route: '/agents/copilot',
    color: { primary: '#6B46C1', light: '#9F7AEA' },
    keywords: ['field', 'copilot', 'rep', 'call', 'pre-call', 'coaching', 'schedule'],
    modules: [
      {
        id: 'pre-call',
        name: 'Pre-call Planning',
        description: 'Prepare for HCP meetings',
        keywords: ['pre-call', 'planning', 'preparation', 'meeting', 'hcp', 'briefing'],
        examples: [
          'Prepare pre-call plan',
          'Pre-call briefing for Dr. Smith',
          'Meeting preparation checklist',
          'HCP insights for next call'
        ],
        queryParams: { module: 'precall', section: 'planning' }
      },
      {
        id: 'territory-summary',
        name: 'Territory Summary',
        description: 'Territory and region insights',
        keywords: ['territory', 'region', 'summary', 'insights', 'overview', 'performance'],
        examples: [
          'Show territory summary',
          'Regional performance overview',
          'Territory insights dashboard',
          'My territory metrics'
        ],
        queryParams: { module: 'territory', section: 'summary' }
      },
      {
        id: 'virtual-coaching',
        name: 'Virtual Coaching',
        description: 'AI-powered coaching scenarios',
        keywords: ['coaching', 'virtual', 'training', 'simulation', 'practice', 'roleplay'],
        examples: [
          'Start virtual coaching session',
          'Practice objection handling',
          'Coaching simulation',
          'Role-play scenarios'
        ],
        queryParams: { module: 'coaching', section: 'virtual' }
      },
      {
        id: 'call-assistant',
        name: 'Call Assistant',
        description: 'Call scheduling and email drafting',
        keywords: ['call', 'scheduling', 'email', 'draft', 'calendar', 'follow-up'],
        examples: [
          'Schedule next call',
          'Draft follow-up email',
          'Update call notes',
          'Calendar management'
        ],
        queryParams: { module: 'call', section: 'assistant' }
      }
    ]
  }
];

export function findAgentAndModule(query: string): {
  agent: AgentMapping | null;
  module: AgentModule | null;
  confidence: number;
} {
  const lowerQuery = query.toLowerCase();
  let bestMatch = { agent: null as AgentMapping | null, agentModule: null as AgentModule | null, confidence: 0 };

  for (const agent of agentMappings) {
    for (const agentModule of agent.modules) {
      let score = 0;
      
      for (const example of agentModule.examples) {
        if (lowerQuery.includes(example.toLowerCase()) || example.toLowerCase().includes(lowerQuery)) {
          score += 10;
        }
      }
      
      for (const keyword of agentModule.keywords) {
        if (lowerQuery.includes(keyword)) {
          score += 5;
        }
      }
      
      for (const keyword of agent.keywords) {
        if (lowerQuery.includes(keyword)) {
          score += 2;
        }
      }
      
      if (score > bestMatch.confidence) {
        bestMatch = { agent, agentModule, confidence: Math.min(score / 20, 1) };
      }
    }
  }
  
  if (bestMatch.confidence < 0.3) {
    for (const agent of agentMappings) {
      let score = 0;
      for (const keyword of agent.keywords) {
        if (lowerQuery.includes(keyword)) {
          score += 5;
        }
      }
      if (score > bestMatch.confidence * 20) {
        bestMatch = { agent, agentModule: null, confidence: Math.min(score / 20, 1) };
      }
    }
  }
  
  return { agent: bestMatch.agent, module: bestMatch.agentModule, confidence: bestMatch.confidence };
}