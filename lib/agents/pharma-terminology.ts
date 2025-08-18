// Pharmaceutical Terminology Mapping and Synonym Dictionary

export interface TermMapping {
  canonical: string;
  synonyms: string[];
  context: string;
}

// Core pharmaceutical terminology mappings
export const pharmaTerminology: Record<string, TermMapping> = {
  // Customer-related terms
  customer: {
    canonical: 'hcp',
    synonyms: ['customer', 'customers', 'hcp', 'hcps', 'physician', 'physicians', 'doctor', 'doctors', 'provider', 'providers', 'prescriber', 'prescribers', 'healthcare provider', 'healthcare professional', 'clinician', 'specialist', 'practitioner'],
    context: 'healthcare_provider'
  },
  
  // Action terms for customer planning
  identify: {
    canonical: 'analyze',
    synonyms: ['identify', 'find', 'discover', 'determine', 'locate', 'select', 'analyze', 'assess', 'evaluate', 'review', 'examine', 'define', 'recognize'],
    context: 'action_analysis'
  },
  
  prioritize: {
    canonical: 'prioritize',
    synonyms: ['prioritize', 'prioritization', 'rank', 'ranking', 'classify', 'segment', 'segmentation', 'tier', 'tiering', 'stratify', 'categorize', 'sort', 'order'],
    context: 'action_prioritization'
  },
  
  // Value terms
  top: {
    canonical: 'high_value',
    synonyms: ['top', 'best', 'high-value', 'high value', 'highest', 'key', 'important', 'priority', 'critical', 'strategic', 'valuable', 'premium', 'vip', 'elite'],
    context: 'value_indicator'
  },
  
  // Barrier-related terms
  barrier: {
    canonical: 'barrier',
    synonyms: ['barrier', 'barriers', 'obstacle', 'obstacles', 'challenge', 'challenges', 'blocker', 'issue', 'constraint', 'limitation', 'hurdle', 'impediment', 'restriction'],
    context: 'prescribing_barrier'
  },
  
  // Budget and financial terms
  budget: {
    canonical: 'budget',
    synonyms: ['budget', 'spend', 'spending', 'investment', 'allocation', 'funding', 'resources', 'money', 'cost', 'expense', 'capital', 'funds'],
    context: 'financial'
  },
  
  roi: {
    canonical: 'roi',
    synonyms: ['roi', 'return', 'returns', 'mroi', 'efficiency', 'effectiveness', 'impact', 'value', 'performance', 'yield', 'benefit'],
    context: 'performance_metric'
  },
  
  // Content-related terms
  content: {
    canonical: 'content',
    synonyms: ['content', 'material', 'materials', 'asset', 'assets', 'creative', 'creatives', 'collateral', 'messaging', 'communication', 'message'],
    context: 'marketing_content'
  },
  
  approval: {
    canonical: 'approval',
    synonyms: ['approval', 'approve', 'review', 'mlr', 'compliance', 'clearance', 'sign-off', 'signoff', 'authorization', 'endorsement', 'validation'],
    context: 'regulatory_approval'
  },
  
  // Channel terms
  channel: {
    canonical: 'channel',
    synonyms: ['channel', 'channels', 'touchpoint', 'touchpoints', 'medium', 'platform', 'method', 'approach', 'tactic', 'vehicle'],
    context: 'engagement_channel'
  },
  
  // Field-related terms
  field: {
    canonical: 'field',
    synonyms: ['field', 'rep', 'reps', 'representative', 'sales', 'salesforce', 'team', 'force', 'territory'],
    context: 'field_force'
  },
  
  // Journey and orchestration terms
  journey: {
    canonical: 'journey',
    synonyms: ['journey', 'sequence', 'path', 'flow', 'process', 'orchestration', 'pathway', 'experience', 'timeline', 'progression'],
    context: 'customer_journey'
  },
  
  nba: {
    canonical: 'nba',
    synonyms: ['nba', 'next best action', 'next action', 'recommendation', 'suggestion', 'next step', 'what next', 'next move'],
    context: 'recommendation_engine'
  },
  
  // Activation terms
  activate: {
    canonical: 'activate',
    synonyms: ['activate', 'launch', 'execute', 'deploy', 'implement', 'run', 'start', 'initiate', 'trigger', 'enable', 'operationalize'],
    context: 'campaign_execution'
  },
  
  // Time-related terms
  quarter: {
    canonical: 'quarter',
    synonyms: ['quarter', 'q1', 'q2', 'q3', 'q4', 'quarterly', 'period', 'timeframe', 'timeline'],
    context: 'time_period'
  },
  
  // Microsegment terms
  microsegment: {
    canonical: 'microsegment',
    synonyms: ['microsegment', 'micro-segment', 'segment', 'subsegment', 'cohort', 'group', 'cluster', 'category'],
    context: 'segmentation'
  },
  
  // Performance terms
  performance: {
    canonical: 'performance',
    synonyms: ['performance', 'metrics', 'kpi', 'kpis', 'results', 'outcomes', 'achievement', 'success', 'effectiveness'],
    context: 'performance_measurement'
  },
  
  // Planning terms
  plan: {
    canonical: 'plan',
    synonyms: ['plan', 'planning', 'strategy', 'approach', 'design', 'blueprint', 'roadmap', 'framework'],
    context: 'strategic_planning'
  }
};

// Pharmaceutical business process patterns
export const businessProcessPatterns = [
  // Output-focused patterns (check these first for higher priority)
  
  // Specific module output patterns - very flexible matching
  {
    pattern: /(?:show|display|view|get|what are|give)\s+(?:me\s+)?(?:the\s+)?(?:outputs?|results?|summary|data)\s+(?:from|of|for)\s+(?:the\s+)?microsegmentation(?:\s+(?:step|module|stage|phase))?\s*(?:in|of|from)?\s*(?:customer\s+planning(?:\s+agent)?)?/i,
    agent: 'customer',
    module: 'microsegmentation',
    confidence: 0.98,
    reasoning: 'User wants microsegmentation outputs specifically',
    isOutput: true
  },
  {
    pattern: /microsegmentation\s+(?:step|module|stage)?\s*(?:outputs?|results?|summary|data)/i,
    agent: 'customer',
    module: 'microsegmentation',
    confidence: 0.95,
    reasoning: 'User asking for microsegmentation results',
    isOutput: true
  },
  {
    pattern: /(?:outputs?|results?|data|summary)\s+(?:from|of)\s+microsegmentation\s+(?:step|module|stage)?/i,
    agent: 'customer',
    module: 'microsegmentation',
    confidence: 0.95,
    reasoning: 'User wants outputs from microsegmentation',
    isOutput: true
  },
  {
    pattern: /(?:show|display|view|get|what are)\s+(?:me\s+)?(?:the\s+)?(?:customer\s+planning|customer\s+prioritization|hcp\s+prioritization)\s+(?:outputs?|results?|summary|recommendations?)/i,
    agent: 'customer',
    module: 'microsegmentation',
    confidence: 0.95,
    reasoning: 'User wants to see customer planning outputs',
    isOutput: true
  },
  {
    pattern: /(?:show|what is|what are)\s+(?:the\s+)?(?:final\s+)?(?:prioritization|segmentation|microsegmentation)\s+(?:strategy|results?|outputs?)/i,
    agent: 'customer',
    module: 'microsegmentation',
    confidence: 0.95,
    reasoning: 'User wants to see final prioritization strategy',
    isOutput: true
  },
  // Module-specific output patterns with agent context
  {
    pattern: /(?:outputs?|results?|summary)\s+(?:from|of)\s+(?:the\s+)?(?:persona|barrier)\s+(?:analysis\s+)?(?:step|module|stage)?\s+(?:in|of|from)?\s*(?:customer\s+planning)?/i,
    agent: 'customer',
    module: 'persona',
    confidence: 0.95,
    reasoning: 'User wants persona/barrier analysis outputs',
    isOutput: true
  },
  // New module output patterns
  {
    pattern: /(?:show|display|view|get)\s+(?:me\s+)?(?:the\s+)?attribution\s+analysis\s+(?:results?|outputs?|summary)/i,
    agent: 'engagement',
    module: 'attribution-analysis',
    confidence: 0.95,
    reasoning: 'User wants attribution analysis results',
    isOutput: true
  },
  {
    pattern: /(?:show|display|view|get)\s+(?:me\s+)?(?:the\s+)?content\s+strategy\s+(?:outputs?|results?|plan|roadmap)/i,
    agent: 'content-planning',
    module: 'content-strategy',
    confidence: 0.95,
    reasoning: 'User wants content strategy outputs',
    isOutput: true
  },
  {
    pattern: /(?:show|display|view|get)\s+(?:me\s+)?(?:the\s+)?(?:content\s+)?timeline\s+(?:planning|schedule|calendar)/i,
    agent: 'content-planning',
    module: 'timeline-planning',
    confidence: 0.95,
    reasoning: 'User wants timeline planning results',
    isOutput: true
  },
  {
    pattern: /(?:show|display|view|get)\s+(?:me\s+)?(?:the\s+)?(?:qa|quality\s+assurance)\s+(?:results?|outputs?|status|report)/i,
    agent: 'content-generation',
    module: 'quality-assurance',
    confidence: 0.95,
    reasoning: 'User wants QA results',
    isOutput: true
  },
  {
    pattern: /(?:show|display|view|get)\s+(?:me\s+)?(?:the\s+)?personalization\s+(?:engine\s+)?(?:results?|outputs?|status)/i,
    agent: 'content-generation',
    module: 'personalization-engine',
    confidence: 0.95,
    reasoning: 'User wants personalization engine results',
    isOutput: true
  },
  {
    pattern: /(?:show|display|view|get)\s+(?:me\s+)?(?:the\s+)?distribution\s+(?:planning|strategy|timeline)/i,
    agent: 'content-generation',
    module: 'distribution-planning',
    confidence: 0.95,
    reasoning: 'User wants distribution planning results',
    isOutput: true
  },
  {
    pattern: /(?:show|display|view|get)\s+(?:me\s+)?(?:the\s+)?human\s+review\s+(?:queue|status|workflow)/i,
    agent: 'content-approval',
    module: 'human-review-queue',
    confidence: 0.95,
    reasoning: 'User wants human review queue status',
    isOutput: true
  },
  {
    pattern: /(?:outputs?|results?|summary)\s+(?:from|of)\s+(?:the\s+)?performance\s+(?:metrics?\s+)?(?:step|module|stage)?\s+(?:in|of|from)?\s*(?:customer\s+planning)?/i,
    agent: 'customer',
    module: 'performance',
    confidence: 0.95,
    reasoning: 'User wants performance metrics outputs',
    isOutput: true
  },
  {
    pattern: /(?:outputs?|results?|summary)\s+(?:from|of)\s+(?:the\s+)?potential\s+(?:prediction\s+)?(?:step|module|stage)?\s+(?:in|of|from)?\s*(?:customer\s+planning)?/i,
    agent: 'customer',
    module: 'potential',
    confidence: 0.95,
    reasoning: 'User wants potential prediction outputs',
    isOutput: true
  },
  {
    pattern: /(?:outputs?|results?|summary)\s+(?:from|of)\s+(?:the\s+)?preference\s+(?:mapping\s+)?(?:step|module|stage)?\s+(?:in|of|from)?\s*(?:customer\s+planning)?/i,
    agent: 'customer',
    module: 'preference',
    confidence: 0.95,
    reasoning: 'User wants preference mapping outputs',
    isOutput: true
  },
  {
    pattern: /(?:show|display|review)\s+(?:the\s+)?barrier\s+analysis\s+(?:results?|outputs?|summary)/i,
    agent: 'customer',
    module: 'persona',
    confidence: 0.9,
    reasoning: 'User wants to see barrier analysis results',
    isOutput: true
  },
  {
    pattern: /(?:show|what are|display)\s+(?:the\s+)?budget\s+allocation\s+(?:results?|outputs?|recommendations?)/i,
    agent: 'engagement',
    module: 'roi-analysis',
    confidence: 0.95,
    reasoning: 'User wants to see budget allocation results',
    isOutput: true
  },
  {
    pattern: /(?:show|review|display)\s+(?:the\s+)?(?:content\s+)?approval\s+summary/i,
    agent: 'content-approval',
    module: 'approval-summary',
    confidence: 0.95,
    reasoning: 'User wants to see content approval summary',
    isOutput: true
  },
  {
    pattern: /(?:show|display|what are)\s+(?:the\s+)?customer\s+journey\s+(?:results?|outputs?|recommendations?)/i,
    agent: 'orchestration',
    module: 'journey-output',
    confidence: 0.9,
    reasoning: 'User wants to see customer journey results',
    isOutput: true
  },
  // Start workflow patterns (existing)
  {
    pattern: /(?:identify|find|discover|who are|show me|list|get)\s+(?:the\s+)?(?:top|best|high[\s-]?value|priority|key|important)\s+(?:customers?|hcps?|physicians?|doctors?|providers?)/i,
    agent: 'customer',
    module: 'microsegmentation',
    confidence: 0.95,
    reasoning: 'User wants to identify high-value customers/HCPs'
  },
  // New module start patterns
  {
    pattern: /(?:start|begin|run|perform|conduct)\s+attribution\s+analysis/i,
    agent: 'engagement',
    module: 'attribution-analysis',
    confidence: 0.9,
    reasoning: 'User wants to start attribution analysis'
  },
  {
    pattern: /(?:create|develop|define|build)\s+content\s+strategy/i,
    agent: 'content-planning',
    module: 'content-strategy',
    confidence: 0.9,
    reasoning: 'User wants to create content strategy'
  },
  {
    pattern: /(?:create|develop|plan|schedule)\s+(?:content\s+)?timeline/i,
    agent: 'content-planning',
    module: 'timeline-planning',
    confidence: 0.9,
    reasoning: 'User wants to create timeline planning'
  },
  {
    pattern: /(?:run|perform|execute|start)\s+(?:quality\s+assurance|qa)(?:\s+(?:checks?|testing|validation))?/i,
    agent: 'content-generation',
    module: 'quality-assurance',
    confidence: 0.9,
    reasoning: 'User wants to run quality assurance'
  },
  {
    pattern: /(?:start|configure|setup|initialize)\s+personalization\s+engine/i,
    agent: 'content-generation',
    module: 'personalization-engine',
    confidence: 0.9,
    reasoning: 'User wants to start personalization engine'
  },
  {
    pattern: /(?:plan|create|develop)\s+(?:content\s+)?distribution(?:\s+(?:strategy|plan))?/i,
    agent: 'content-generation',
    module: 'distribution-planning',
    confidence: 0.9,
    reasoning: 'User wants to plan distribution'
  },
  {
    pattern: /(?:review|check|process)\s+human\s+(?:review\s+)?queue/i,
    agent: 'content-approval',
    module: 'human-review-queue',
    confidence: 0.9,
    reasoning: 'User wants to process human review queue'
  },
  {
    pattern: /(?:prioritize|rank|segment|classify|tier)\s+(?:my\s+)?(?:customers?|hcps?|physicians?|providers?)/i,
    agent: 'customer',
    module: 'microsegmentation',
    confidence: 0.9,
    reasoning: 'User wants to prioritize or segment customers'
  },
  {
    pattern: /(?:barrier|obstacle|challenge|issue)\s+(?:analysis|assessment|identification|for\s+)?(?:hcps?|customers?|physicians?)/i,
    agent: 'customer',
    module: 'persona-analysis',
    confidence: 0.9,
    reasoning: 'User wants barrier analysis for customers'
  },
  {
    pattern: /(?:budget|spend|allocation|investment)\s+(?:optimization|planning|strategy|for\s+)?(?:channels?|marketing|promotion)/i,
    agent: 'engagement',
    module: 'budget-allocation',
    confidence: 0.9,
    reasoning: 'User wants budget allocation optimization'
  },
  {
    pattern: /(?:roi|return|efficiency|effectiveness)\s+(?:of|for|by|analysis)\s+(?:channels?|email|digital|field)/i,
    agent: 'engagement',
    module: 'roi-analysis',
    confidence: 0.9,
    reasoning: 'User wants ROI analysis by channel'
  },
  {
    pattern: /(?:content|asset|creative|material)\s+(?:approval|review|mlr|compliance|status)/i,
    agent: 'content-approval',
    module: 'approval-summary',
    confidence: 0.95,
    reasoning: 'User wants content approval status'
  },
  {
    pattern: /(?:generate|create|develop|build)\s+(?:new\s+)?(?:content|assets?|creatives?|materials?)/i,
    agent: 'content-generation',
    module: 'blueprint-creation',
    confidence: 0.9,
    reasoning: 'User wants to generate new content'
  },
  {
    pattern: /(?:content|asset)\s+(?:gap|gaps|missing|needed|requirements?)/i,
    agent: 'content-planning',
    module: 'gap-analysis',
    confidence: 0.9,
    reasoning: 'User wants content gap analysis'
  },
  {
    pattern: /(?:customer|hcp)\s+(?:journey|path|sequence|flow|experience)/i,
    agent: 'orchestration',
    module: 'journey-builder',
    confidence: 0.9,
    reasoning: 'User wants to build customer journeys'
  },
  {
    pattern: /(?:next\s+best\s+action|nba|recommendation|what\s+(?:should|to)\s+do\s+next)/i,
    agent: 'orchestration',
    module: 'nba-engine',
    confidence: 0.95,
    reasoning: 'User wants next best action recommendations'
  },
  {
    pattern: /(?:field|rep|sales)\s+(?:suggestion|recommendation|trigger|priority)/i,
    agent: 'suggestions',
    module: 'trigger-config',
    confidence: 0.9,
    reasoning: 'User wants field suggestions configuration'
  },
  {
    pattern: /(?:pre[\s-]?call|preparation|prepare\s+for|meeting)\s+(?:plan|planning|brief|for\s+)?(?:dr|doctor|hcp)/i,
    agent: 'copilot',
    module: 'pre-call',
    confidence: 0.95,
    reasoning: 'User wants pre-call planning assistance'
  },
  {
    pattern: /(?:activate|launch|execute|deploy)\s+(?:campaign|program|initiative)/i,
    agent: 'activation',
    module: 'campaign-setup',
    confidence: 0.9,
    reasoning: 'User wants to activate a campaign'
  }
];

// Normalize query using pharmaceutical terminology
export function normalizeQuery(query: string): string {
  let normalized = query.toLowerCase();
  
  // Replace synonyms with canonical terms
  Object.values(pharmaTerminology).forEach(mapping => {
    mapping.synonyms.forEach(synonym => {
      const regex = new RegExp(`\\b${synonym}\\b`, 'gi');
      normalized = normalized.replace(regex, mapping.canonical);
    });
  });
  
  return normalized;
}

// Extract pharmaceutical entities from query
export function extractPharmaEntities(query: string): {
  actions: string[];
  entities: string[];
  metrics: string[];
  timeframes: string[];
} {
  const lowerQuery = query.toLowerCase();
  
  const actions: string[] = [];
  const entities: string[] = [];
  const metrics: string[] = [];
  const timeframes: string[] = [];
  
  // Extract actions
  ['identify', 'prioritize', 'analyze', 'optimize', 'generate', 'approve', 'activate'].forEach(action => {
    if (pharmaTerminology[action]) {
      pharmaTerminology[action].synonyms.forEach(synonym => {
        if (lowerQuery.includes(synonym)) {
          actions.push(action);
        }
      });
    }
  });
  
  // Extract entities
  ['customer', 'content', 'budget', 'field', 'channel'].forEach(entity => {
    if (pharmaTerminology[entity]) {
      pharmaTerminology[entity].synonyms.forEach(synonym => {
        if (lowerQuery.includes(synonym)) {
          entities.push(entity);
        }
      });
    }
  });
  
  // Extract metrics
  ['roi', 'performance', 'barrier'].forEach(metric => {
    if (pharmaTerminology[metric]) {
      pharmaTerminology[metric].synonyms.forEach(synonym => {
        if (lowerQuery.includes(synonym)) {
          metrics.push(metric);
        }
      });
    }
  });
  
  // Extract timeframes
  const timeframePatterns = [
    /\b(q[1-4])\b/gi,
    /\b(quarter|monthly|weekly|daily|yearly|annual)\b/gi,
    /\b(january|february|march|april|may|june|july|august|september|october|november|december)\b/gi,
    /\b(2024|2025|2026)\b/gi
  ];
  
  timeframePatterns.forEach(pattern => {
    const matches = lowerQuery.match(pattern);
    if (matches) {
      timeframes.push(...matches);
    }
  });
  
  return {
    actions: [...new Set(actions)],
    entities: [...new Set(entities)],
    metrics: [...new Set(metrics)],
    timeframes: [...new Set(timeframes)]
  };
}

// Match query against business process patterns
export function matchBusinessPattern(query: string) {
  for (const pattern of businessProcessPatterns) {
    if (pattern.pattern.test(query)) {
      return {
        agent: pattern.agent,
        module: pattern.module,
        confidence: pattern.confidence,
        reasoning: pattern.reasoning,
        isOutput: pattern.isOutput || false
      };
    }
  }
  return null;
}