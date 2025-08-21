// Comprehensive Context Builder for Gemini Integration
// Provides full context including CLAUDE.md specs, backend data, and algorithms

import { PrismaClient } from '@prisma/client';
import fs from 'fs/promises';
import path from 'path';
import { PHARMA_BARRIERS } from '@/lib/types/pharma';

export interface AgentContext {
  agentSpecification: {
    name: string;
    purpose: string;
    specification: string;
    keyActions: string[];
    outputs: string[];
    businessInputs: string[];
  };
  moduleObjectives: {
    currentModule: string;
    objective: string;
    tools: string[];
    metrics: string[];
  };
  backendData: {
    totalHCPs: number;
    barriers: any[];
    performanceMetrics: any;
    opportunities: any;
    segments: string[];
  };
  algorithms: {
    name: string;
    description: string;
    steps: string[];
    formulas: any;
  }[];
  sessionState: any;
  historicalData: any;
  businessRules: any;
  outputSpecifications: any;
}

export class GeminiContextBuilder {
  private prisma: PrismaClient;
  private claudeMdContent: string = '';
  private agentSpecifications: Map<string, any> = new Map();
  
  constructor() {
    this.prisma = new PrismaClient();
    this.initialize();
  }
  
  private async initialize() {
    await this.loadClaudeMd();
    this.parseAgentSpecifications();
  }
  
  // Load CLAUDE.md content for context
  private async loadClaudeMd() {
    try {
      const claudeMdPath = path.join(process.cwd(), 'CLAUDE.md');
      this.claudeMdContent = await fs.readFile(claudeMdPath, 'utf-8');
    } catch (error) {
      console.warn('CLAUDE.md not found, using default specifications');
      this.claudeMdContent = this.getDefaultClaudeMd();
    }
  }
  
  // Parse agent specifications from CLAUDE.md
  private parseAgentSpecifications() {
    const agentSections = [
      { id: 'customer', name: 'Customer Planning Agent' },
      { id: 'engagement', name: 'Engagement Planning Agent' },
      { id: 'content-planning', name: 'Content Planning Agent' },
      { id: 'content-generation', name: 'Content Generation Agent' },
      { id: 'mlr-accelerator', name: 'MLR Accelerator' },
      { id: 'orchestration', name: 'AI-based Orchestration Agent' },
      { id: 'activation', name: 'Digital Activation Agent' },
      { id: 'suggestions', name: 'Field Suggestion Design Agent' },
      { id: 'copilot', name: 'Field Copilot Agent' }
    ];
    
    agentSections.forEach(agent => {
      const spec = this.extractAgentSpec(agent.name);
      this.agentSpecifications.set(agent.id, spec);
    });
  }
  
  // Build comprehensive context for any agent/module
  public async buildContext(agentId: string, moduleId: string, sessionId: string): Promise<string> {
    const context: AgentContext = {
      // 1. Agent specifications from CLAUDE.md
      agentSpecification: this.getAgentSpecification(agentId),
      
      // 2. Module objectives and workflow
      moduleObjectives: await this.getModuleObjectives(agentId, moduleId),
      
      // 3. Current backend data
      backendData: await this.getBackendData(agentId, moduleId, sessionId),
      
      // 4. Algorithm details
      algorithms: this.getAlgorithmContext(agentId, moduleId),
      
      // 5. Current session state
      sessionState: await this.getSessionState(sessionId),
      
      // 6. Historical context
      historicalData: await this.getHistoricalContext(agentId, sessionId),
      
      // 7. Business rules and constraints
      businessRules: this.getBusinessRules(agentId, moduleId),
      
      // 8. Expected outputs and formats
      outputSpecifications: this.getOutputSpecs(agentId, moduleId)
    };
    
    return this.formatContextForGemini(context);
  }
  
  // Extract agent specifications from CLAUDE.md
  private extractAgentSpec(agentName: string) {
    const pattern = new RegExp(`### \\d+\\. ${agentName}[\\s\\S]*?(?=###|##|$)`, 'i');
    const agentSection = this.claudeMdContent.match(pattern);
    
    if (!agentSection) {
      return this.getDefaultAgentSpec(agentName);
    }
    
    const content = agentSection[0];
    
    return {
      name: agentName,
      specification: content,
      purpose: this.extractField(content, 'Purpose'),
      keyActions: this.extractListField(content, 'Key Actions'),
      outputs: this.extractListField(content, 'Outputs'),
      businessInputs: this.extractListField(content, 'Business Inputs')
    };
  }
  
  private extractField(content: string, fieldName: string): string {
    const pattern = new RegExp(`\\*\\*${fieldName}\\*\\*:?\\s*(.+?)(?=\\n|\\*\\*|$)`, 'i');
    const match = content.match(pattern);
    return match ? match[1].trim() : '';
  }
  
  private extractListField(content: string, fieldName: string): string[] {
    const pattern = new RegExp(`\\*\\*${fieldName}\\*\\*:?[\\s\\S]*?(?=\\n\\n|\\*\\*|###|$)`, 'i');
    const match = content.match(pattern);
    if (!match) return [];
    
    const listItems = match[0].match(/^[\s]*[-•]\s*(.+)$/gm) || [];
    return listItems.map(item => item.replace(/^[\s]*[-•]\s*/, '').trim());
  }
  
  private getAgentSpecification(agentId: string) {
    return this.agentSpecifications.get(agentId) || this.getDefaultAgentSpec(agentId);
  }
  
  private getDefaultAgentSpec(agentName: string) {
    const defaults = {
      'customer': {
        name: 'Customer Planning Agent',
        purpose: 'Classifies and prioritizes high opportunity customers based on microsegments',
        keyActions: [
          'Barrier inferencing and HCP classification',
          'Performance metrics analysis',
          'ML-based opportunity forecasting',
          'Channel preference mapping',
          'Strategic microsegmentation'
        ],
        outputs: [
          'Prioritized HCP list',
          'Barrier analysis',
          'Opportunity scores',
          'Microsegments'
        ],
        businessInputs: [
          'Brand objectives',
          'Relevant barriers',
          'Importance weights'
        ]
      }
    };
    
    return (defaults as any)[agentName] || {
      name: agentName,
      purpose: 'AI-powered analysis and optimization',
      keyActions: [],
      outputs: [],
      businessInputs: []
    };
  }
  
  // Get module-specific objectives
  private async getModuleObjectives(agentId: string, moduleId: string) {
    const moduleMap = {
      'customer': {
        'persona': {
          currentModule: 'Persona Analysis',
          objective: 'Barrier inferencing and HCP classification using KPI analysis',
          tools: ['Barrier Detection ML Model', 'Pattern Recognition Engine', 'HCP Behavioral Analytics'],
          metrics: ['Barrier Distribution', 'Severity Scores', 'Confidence Levels', 'Multi-barrier Rate']
        },
        'performance': {
          currentModule: 'Performance Metrics',
          objective: 'Historical performance analysis using lagging indicators only',
          tools: ['Historical Data Analyzer', 'CEI Calculator', 'Claims Analysis Engine'],
          metrics: ['Historical Brand Sales', 'Market Share', 'CEI Score', 'Growth Trends']
        },
        'potential': {
          currentModule: 'Potential Prediction',
          objective: 'ML-based opportunity forecasting using ensemble models',
          tools: ['Predictive Analytics Suite', 'Model Tuning Framework', 'Opportunity Calculator'],
          metrics: ['Depth Opportunity', 'Breadth Opportunity', 'Total Opportunity', 'Model Accuracy']
        },
        'preference': {
          currentModule: 'Preference Mapping',
          objective: 'Channel and content affinity analysis',
          tools: ['Collaborative Filtering Engine', 'Engagement Analytics', 'Channel Optimizer'],
          metrics: ['Channel Affinity Scores', 'Content Preferences', 'Optimal Frequency']
        },
        'microsegmentation': {
          currentModule: 'Microsegmentation',
          objective: 'Strategic prioritization using 4P framework',
          tools: ['Segmentation Engine', 'Priority Matrix Builder', 'ROI Calculator'],
          metrics: ['Segment Distribution', 'Value Scores', 'ROI Impact']
        }
      }
    };
    
    return (moduleMap as any)[agentId]?.[moduleId] || {
      currentModule: moduleId,
      objective: 'Data analysis and optimization',
      tools: [],
      metrics: []
    };
  }
  
  // Get current backend data
  private async getBackendData(agentId: string, moduleId: string, sessionId: string) {
    try {
      // Get HCP data
      const hcpCount = await this.prisma.hCP.count();
      
      // Get barrier data
      const barriers = PHARMA_BARRIERS;
      
      // Get performance metrics if available
      const performanceMetrics = await this.prisma.performanceMetrics.findMany({
        where: { period: '2024-12' },
        take: 10
      });
      
      // Get opportunities if available
      const opportunities = await this.prisma.potentialPrediction.findMany({
        take: 10,
        orderBy: { totalOpportunity: 'desc' }
      });
      
      return {
        totalHCPs: hcpCount || 2847,
        barriers,
        performanceMetrics,
        opportunities,
        segments: ['Champions', 'Growers', 'Converters', 'Maintainers', 'Defenders']
      };
    } catch (error) {
      // Return default data if database is not accessible
      return {
        totalHCPs: 2847,
        barriers: PHARMA_BARRIERS,
        performanceMetrics: {},
        opportunities: { total: '$45M' },
        segments: ['Champions', 'Growers', 'Converters', 'Maintainers', 'Defenders']
      };
    }
  }
  
  // Get algorithm context for the module
  private getAlgorithmContext(agentId: string, moduleId: string) {
    const algorithms = {
      'customer-persona': [
        {
          name: 'Multi-Signal Barrier Detection',
          description: 'Probabilistic inference using KPI signals and field feedback',
          steps: [
            'Extract KPI values for each HCP',
            'Apply barrier-specific thresholds',
            'Calculate likelihood scores (0-1)',
            'Apply field feedback multiplier (2x)',
            'Identify multi-barrier patterns',
            'Generate confidence scores'
          ],
          formulas: {
            barrierScore: 'weighted_avg(kpis) * field_feedback_weight',
            multiBarrier: 'count(barriers > threshold) / total_barriers',
            confidence: 'min(data_quality * algorithm_certainty, 1.0)'
          }
        }
      ],
      'customer-performance': [
        {
          name: 'Quintile Segmentation',
          description: 'Performance-based HCP segmentation using historical data',
          steps: [
            'Calculate composite performance score',
            'Apply quintile analysis',
            'Identify trend patterns',
            'Calculate year-over-year changes',
            'Flag at-risk HCPs (>20% decline)'
          ],
          formulas: {
            performanceScore: 'w1*rx_volume + w2*market_share + w3*cei_score',
            trendScore: '(current_period - prev_period) / prev_period',
            riskFlag: 'decline_rate > 0.2 || cei_score < 30'
          }
        }
      ],
      'customer-potential': [
        {
          name: 'Ensemble ML Prediction',
          description: 'Random Forest + XGBoost ensemble for opportunity prediction',
          steps: [
            'Feature engineering from historical data',
            'Train Random Forest model',
            'Train XGBoost model',
            'Calculate weighted ensemble prediction',
            'Validate against holdout set'
          ],
          formulas: {
            ensemble: '0.6 * rf_prediction + 0.4 * xgb_prediction',
            depth: 'current_rx * growth_potential * price_per_rx',
            breadth: 'new_patient_potential * avg_rx_per_patient * price_per_rx'
          }
        }
      ]
    };
    
    const key = `${agentId}-${moduleId}`;
    return (algorithms as any)[key] || [{
      name: 'Standard Analysis',
      description: 'Data processing and analysis',
      steps: ['Load data', 'Process', 'Analyze', 'Generate insights'],
      formulas: {}
    }];
  }
  
  // Get current session state
  private async getSessionState(sessionId: string) {
    try {
      const session = await this.prisma.workflowSession.findUnique({
        where: { id: sessionId }
      });
      
      return session?.state || { status: 'active', progress: {} };
    } catch {
      return { status: 'new', progress: {} };
    }
  }
  
  // Get historical context
  private async getHistoricalContext(agentId: string, sessionId: string) {
    try {
      const recentExecutions = await this.prisma.moduleExecution.findMany({
        where: { sessionId },
        orderBy: { createdAt: 'desc' },
        take: 5
      });
      
      return {
        recentExecutions: recentExecutions.map(e => ({
          module: e.moduleId,
          timestamp: e.createdAt,
          status: e.status
        })),
        previousFindings: recentExecutions[0]?.outputData || {}
      };
    } catch {
      return { recentExecutions: [], previousFindings: {} };
    }
  }
  
  // Get business rules for the agent/module
  private getBusinessRules(agentId: string, moduleId: string) {
    return {
      barriers: {
        maxBarriersPerHCP: 5,
        minConfidenceThreshold: 0.3,
        fieldFeedbackMultiplier: 2.0
      },
      segments: {
        minSegmentSize: 50,
        maxSegments: 5,
        requiredCoverage: 0.8
      },
      budget: {
        minChannelAllocation: 0.05,
        maxChannelAllocation: 0.5,
        totalBudgetConstraint: 'must_equal_100_percent'
      }
    };
  }
  
  // Get output specifications
  private getOutputSpecs(agentId: string, moduleId: string) {
    return {
      format: 'structured_json',
      requiredFields: ['analysis', 'recommendations', 'metrics'],
      visualizations: ['charts', 'tables', 'heatmaps'],
      confidenceScores: true,
      explainability: 'required'
    };
  }
  
  // Format context into optimal prompt for Gemini
  private formatContextForGemini(context: AgentContext): string {
    return `You are operating as the ${context.agentSpecification.name} in the DCE OmniVerse pharmaceutical AI system.

## Your Core Purpose
${context.agentSpecification.purpose}

## Current Module: ${context.moduleObjectives.currentModule}
Objective: ${context.moduleObjectives.objective}

## Tools Available
${context.moduleObjectives.tools.map(t => `- ${t}`).join('\n')}

## Key Metrics to Track
${context.moduleObjectives.metrics.map(m => `- ${m}`).join('\n')}

## Current Data Context
- Total HCPs: ${context.backendData.totalHCPs}
- Active Barriers: ${context.backendData.barriers.length}
- Microsegments: ${context.backendData.segments.join(', ')}
- Total Opportunity: $45M

## Algorithms You Use
${context.algorithms.map(algo => `
### ${algo.name}
${algo.description}
Steps:
${algo.steps.map((s, i) => `${i + 1}. ${s}`).join('\n')}
`).join('\n')}

## Business Rules
- Maximum barriers per HCP: ${context.businessRules.barriers?.maxBarriersPerHCP || 5}
- Field feedback multiplier: ${context.businessRules.barriers?.fieldFeedbackMultiplier || 2.0}x
- Minimum segment size: ${context.businessRules.segments?.minSegmentSize || 50}

## Expected Output Format
- Format: ${context.outputSpecifications.format}
- Include confidence scores: ${context.outputSpecifications.confidenceScores}
- Explainability: ${context.outputSpecifications.explainability}

## Historical Context
Previous findings: ${JSON.stringify(context.historicalData.previousFindings || {}, null, 2)}

## Key Actions You Can Take
${context.agentSpecification.keyActions.map(a => `- ${a}`).join('\n')}

## Your Outputs Feed Into
${context.agentSpecification.outputs.map(o => `- ${o}`).join('\n')}

Remember to:
1. Be highly specific to your agent's role and current module
2. Use the actual data provided in context
3. Follow the business rules exactly
4. Apply the algorithms as specified
5. Format outputs according to specifications
6. Provide confidence scores and explanations
7. Consider the historical context for continuity
8. When user requests modifications (like adding barriers), provide specific implementation details

You have the ability to:
- Interpret natural language requests
- Modify backend logic dynamically
- Generate SQL queries
- Calculate impacts
- Update visualizations
- Provide detailed recommendations`;
  }
  
  private getDefaultClaudeMd(): string {
    return `# DCE OmniVerse
    
## Repository Overview
DCE OmniVerse is a next-generation omnichannel agentic AI solution for pharmaceutical companies.

## Core Modules (9 Agentic AI Agents)

### 1. Customer Planning Agent
**Purpose**: Classifies and prioritizes high opportunity customers based on microsegments
**Key Features**: 5-module workflow for comprehensive customer analysis
**Outputs**: Prioritized HCP list, barrier analysis, opportunity scores

### 2. Engagement Planning Agent  
**Purpose**: Optimal budget allocation across channels with ROI maximization
**Key Features**: Response curve analysis, channel optimization
**Outputs**: Budget allocation, ROI metrics, engagement plans`;
  }
}

// Export singleton instance
export const geminiContextBuilder = new GeminiContextBuilder();